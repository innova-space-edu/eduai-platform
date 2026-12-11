#!/usr/bin/env python3
"""Fetch public MINEDUC program sources into a review-only artifact.
No curriculum file is modified, no proposed match is marked as official.
Run from repository root. Requires Python 3 and Poppler pdftotext.
"""
import argparse, concurrent.futures as cf, hashlib, json, re, subprocess, tempfile, time, unicodedata
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen, HTTPRedirectHandler, build_opener
from datetime import datetime, timezone

ROOT=Path("data/mineduc")
PORTAL="https://aprendoenlinea.mineduc.gob.cl"
HOSTS={"aprendoenlinea.mineduc.gob.cl","www.curriculumnacional.cl","curriculumnacional.cl","curriculumnacional.mineduc.cl"}
MAX_HTML=3*1024*1024
MAX_PDF=35*1024*1024

def norm(s):
    return re.sub(r"[^a-z0-9]+"," ",unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()).strip()

def allowed(url):
    u=urlsplit(url)
    return u.scheme=="https" and u.hostname in HOSTS and u.port in (None,443) and not u.username and not u.password

class OfficialRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl): raise ValueError("redirect outside official portal")
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def fetch(url,limit):
    if not allowed(url): raise ValueError("nonofficial URL")
    op=build_opener(OfficialRedirect())
    req=Request(url,headers={"User-Agent":"EDUAI curriculum source audit/1.0","Accept":"application/pdf,text/html;q=0.9,*/*;q=0.1"})
    with op.open(req,timeout=18) as f:
        if not allowed(f.geturl()): raise ValueError("nonofficial final URL")
        if int(f.headers.get("Content-Length") or 0)>limit: raise ValueError("file too large")
        data=f.read(limit+1)
        if len(data)>limit: raise ValueError("file too large")
        return data,f.geturl()

class Links(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True); self.links=[]; self.current=None
    def handle_starttag(self,tag,attrs):
        if tag=="a": self.current=[dict(attrs).get("href",""),[]]
    def handle_data(self,data):
        if self.current is not None: self.current[1].append(data)
    def handle_endtag(self,tag):
        if tag=="a" and self.current is not None:
            href,parts=self.current; self.links.append((href," ".join(parts).strip())); self.current=None

def links(html,base):
    parser=Links();parser.feed(html.decode("utf-8",errors="replace"))
    return [(urljoin(base,u),re.sub(r"\s+"," ",t)) for u,t in parser.links if u and allowed(urljoin(base,u))]

def listing(page):
    url=f"{PORTAL}/node?page={page}"
    try:
        data,final=fetch(url,MAX_HTML)
        found={u:t for u,t in links(data,final) if "/recursos/" in urlsplit(u).path and re.search(r"\b(?:programa|propuesta curricular)\b",norm(t))}
        return {"page":page,"url":url,"links":found}
    except Exception as exc: return {"page":page,"url":url,"error":str(exc),"links":{}}

def parse_title(title):
    t=norm(title)
    if not re.search(r"\b(?:programa|propuesta curricular)\b",t): return None
    if re.search(r"\b(?:especialidad|tecnico profesional|epja|adultos|extracto|taller de orientacion|priorizacion|modulo)\b",t): return None
    # Strip punctuation and ordinal suffixes without interpreting 3/4 as two levels in other subjects.
    m=re.search(r"\b([1-8])(?:o)?\s*(?:y\s+([1-8])(?:o)?\s*)?(basico|medio)\b",t)
    if not m:return None
    courses=[int(m[1])]+([int(m[2])] if m[2] else [])
    subject=(t[:m.start()]+" "+t[m.end():]).strip()
    subject=re.sub(r"^(?:programa(?: de estudio)?|propuesta curricular)\s*","",subject).strip()
    plan="HC" if re.search(r"\bhc\b",subject) else "FG" if re.search(r"\bfg\b",subject) else "regular"
    subject=re.sub(r"\b(?:fg|hc|electivo|formacion general|formacion diferenciada)\b","",subject)
    subject=re.sub(r"\s+"," ",subject).strip()
    return {"courses":courses,"level":"basica" if m[3]=="basico" else "media","subject":subject,"plan":plan,"proposal":"propuesta curricular" in t}

ALIASES={
 "historia geografia y cs sociales":{"historia geografia y ciencias sociales","historia geografia y cs sociales","historia"},
 "lenguaje":{"lenguaje y comunicacion","lenguaje"},
 "lengua literatura":{"lengua y literatura","lengua literatura"},
 "educacion fisica y salud":{"educacion fisica y salud","educacion fisica"},
 "artes visuales audiovisuales y multimediales":{"artes visuales audiovisuales y multimediales"},
 "expresion corporal":{"expresion corporal","expresion corporal y danza"},
 "ciencias para la ciudadania":{"ciencias para la ciudadania","ciencias de la ciudadania"},
 "ingles":{"ingles","idioma extranjero ingles"},
 "biologia":{"biologia","ciencias naturales"},
 "fisica":{"fisica","ciencias naturales"},
 "quimica":{"quimica","ciencias naturales"}
}
def matches(row,parsed,subject,plan):
    if not parsed or parsed["level"]!=row["nivel"] or int(row["curso"][0]) not in parsed["courses"]:return False
    if parsed["proposal"] and not (row["nivel"]=="basica" and int(row["curso"][0])<=4 and subject=="ingles"):return False
    if row["nivel"]=="media" and int(row["curso"][0])>=3:
        if plan=="formacion_diferenciada_hc" and parsed["plan"]!="HC":return False
        if plan!="formacion_diferenciada_hc" and parsed["plan"]=="HC":return False
        # Don't reuse the generic Ciencias Naturales aliases in senior electives.
        aliases={subject}
        if subject in ALIASES and subject not in {"biologia","fisica","quimica"}:aliases=ALIASES[subject]|{subject}
    else: aliases=ALIASES.get(subject,set())|{subject}
    return parsed["subject"] in aliases

def resource(url):
    data,final=fetch(url,MAX_HTML)
    pdfs={u:t for u,t in links(data,final) if urlsplit(u).path.lower().endswith(".pdf")}
    if len(pdfs)!=1: return {"resourceUrl":final,"pdfLinks":pdfs,"status":"ambiguous_pdf_links"}
    return {"resourceUrl":final,"pdfUrl":next(iter(pdfs)),"pdfLinks":pdfs,"status":"pdf_identified"}

OA_RE=re.compile(r"\bOA\s*0*(\d{1,2})\b",re.I)
SKILL_RE=re.compile(r"\bOA\s*([a-o])\b",re.I)
UNIT_RE=re.compile(r"^\s*unidad\s+([1-9])\b",re.I|re.M)
UNIT_ALL_RE=re.compile(r"\bunidad\s*([1-9])\b",re.I)
OVERVIEW_RE=re.compile(r"\bvision global\b")
def overview_review(pages):
    """Review evidence, not a certified unit assignment. Preserve column alignment and continuation pages."""
    starts=[i for i,t in enumerate(pages[:100]) if OVERVIEW_RE.search(norm(t)) and UNIT_ALL_RE.search(t) and OA_RE.search(t)]
    if not starts:
        # Some spreads have the heading on a preceding page.
        starts=[i for i,t in enumerate(pages[:100]) if OVERVIEW_RE.search(norm(t)) and any(UNIT_ALL_RE.search(x) and OA_RE.search(x) for x in pages[i:min(i+3,len(pages))])]
    if not starts:return []
    out=[]
    for j in range(starts[0],min(starts[0]+16,len(pages))):
        t=pages[j]; nt=norm(t)
        if j>starts[0] and re.search(r"\b(?:proposito de la unidad|proposito de esta unidad|actividades de aprendizaje y evaluacion|bibliografia|anexo 1)\b",nt) and not OVERVIEW_RE.search(nt):break
        # Retain continuations, including those with no explicit OA or unit heading.
        out.append({"page":j+1,"unitsMentioned":sorted({int(x) for x in UNIT_ALL_RE.findall(t)}),"oaNumbers":sorted({int(x) for x in OA_RE.findall(t)}),"text":t[:32000]})
    return out

def indicator_heading(text):
    nt=norm(text)
    compact=re.sub(r"\s+", "", nt)
    return bool(re.search(r"\b(?:indicadores (?:sugeridos )?de evaluacion|indicadores de evaluacion sugeridos|indicadores de logro|siguientes indicadores)\b",nt) or
                (re.search(r"indicadores(?:sugeridos)?deevaluacion|indicadoresdelogro",compact) and
                 re.search(r"objetivos?deaprendizaje|hanalcanzadoesteaprendizaje",compact)))

def indicator_review(pages):
    """Retain candidate tables and continuation pages; never certify a relation automatically."""
    hits={}
    for j,t in enumerate(pages):
        if not indicator_heading(t):continue
        # Exclude introductory references without an OA or a table-style heading.
        compact=re.sub(r"\s+","",norm(t))
        if j<15 and not OA_RE.search(t) and not re.search(r"objetivos?deaprendizaje|hanalcanzadoesteaprendizaje",compact):continue
        hits[j]="table_heading_candidate"
        if j+1<len(pages) and not re.search(r"\b(?:bibliografia|anexo 1)\b",norm(pages[j+1])):hits.setdefault(j+1,"continuation_candidate")
    return [{"page":j+1,"reason":hits[j],"oaNumbers":sorted({int(x) for x in OA_RE.findall(pages[j])}),"unitMentions":sorted({int(x) for x in UNIT_ALL_RE.findall(pages[j])}),"skillLetters":sorted({x.lower() for x in SKILL_RE.findall(pages[j])}),"text":pages[j][:32000]} for j in sorted(hits)]

def complementary_review(pages):
    """Candidate headings only; skills/attitudes/OAT must be reviewed against the source."""
    out=[]
    for j,t in enumerate(pages):
        headings=[]
        for line in t.splitlines():
            nt=norm(line).strip()
            compact=re.sub(r"\s+","",nt)
            if compact in ("habilidades","actitudes","objetivosdeaprendizajetransversales","objetivosdeaprendizajedehabilidades","objetivosdeaprendizajedeactitudes"):
                headings.append(compact)
        if headings:
            out.append({"page":j+1,"headings":sorted(set(headings)),"unitMentions":sorted({int(x) for x in UNIT_ALL_RE.findall(t)}),"skillLetters":sorted({x.lower() for x in SKILL_RE.findall(t)}),"text":t[:32000]})
    return out

def extract_pdf(url, full_review=False):
    data,final=fetch(url,MAX_PDF)
    if not data.startswith(b"%PDF-"):raise ValueError("not a PDF")
    digest=hashlib.sha256(data).hexdigest()
    with tempfile.TemporaryDirectory() as tmp:
        f=Path(tmp)/"source.pdf";f.write_bytes(data)
        result=subprocess.run(["pdftotext","-layout",str(f),"-"],capture_output=True,timeout=90,check=True)
    pages=result.stdout.decode("utf-8",errors="replace").split("\f")
    if pages and not pages[-1].strip():pages.pop()
    # Find actual annual overview pages, not an index or the appendix.
    starts=[i for i,t in enumerate(pages[:100]) if "vision global" in norm(t) and UNIT_RE.search(t) and OA_RE.search(t)]
    overview=[]
    if starts:
        start=starts[0]
        for j in range(start,min(start+12,len(pages))):
            t=pages[j]
            if j>start and re.search(r"vision global de las actitudes|bibliografia|anexo 1",norm(t)) and not UNIT_RE.search(t):break
            if UNIT_RE.search(t) and OA_RE.search(t):
                overview.append({"page":j+1,"unitsMentioned":[int(m) for m in UNIT_RE.findall(t)],"oaNumbers":sorted({int(x) for x in OA_RE.findall(t)}),"skillLetters":sorted(set(SKILL_RE.findall(t))),"text":t[:24000]})
            if j>start and re.search(r"proposito de la unidad|proposito de esta unidad",norm(t)):break
    indicator_pages=[]
    for j,t in enumerate(pages):
        nt=norm(t)
        if j<20:continue
        if indicator_heading(t) and OA_RE.search(t):
            indicator_pages.append({"page":j+1,"oaNumbers":sorted({int(x) for x in OA_RE.findall(t)}),"unitMentions":[int(m) for m in UNIT_RE.findall(t)]})
    result={"pdfUrl":final,"sha256":digest,"bytes":len(data),"pages":len(pages),"overviewCandidates":overview,"overviewReviewPages":overview_review(pages),"indicatorPageCandidates":indicator_pages,"indicatorReviewPages":indicator_review(pages),"complementaryReviewPages":complementary_review(pages),"status":"candidate_review_required"}
    # Pending programs: preserve every page (within existing PDF size and extraction limits)
    # so that split tables, missing continuation pages, and activities can be checked in context.
    if full_review:
        result["fullReviewPages"]=[{"page":i+1,"text":t} for i,t in enumerate(pages)]
    return result

def check():
    p=parse_title("Programa HC: Biología celular y molecular 3° y 4° medio")
    assert p["plan"]=="HC" and p["courses"]==[3,4] and p["subject"]=="biologia celular y molecular",p
    assert parse_title("Programa de Estudio Especialidad Programación") is None
    assert parse_title("Programa de Estudio EPJA: Matemática 1° básico") is None
    p=parse_title("Programa de Estudio Matemática 1° básico")
    assert p["subject"]=="matematica" and p["courses"]==[1],p
    assert not allowed("https://aprendoenlinea.mineduc.gob.cl.evil.example/test")
    assert not allowed("https://evil.example/")
    assert links('<a href="/recursos/test">Programa de Estudio Matemática</a>'.encode("utf-8"),PORTAL)[0][0]==PORTAL+"/recursos/test"
    sample=["Visión global del año\n Unidad 1       Unidad 2\n OA 1           OA 2"," continuación OA 3"," Unidad 3       Unidad 4\n OA 4           OA 5","Propósito de la unidad\n OA 2"]
    review=overview_review(sample)
    assert [p["page"] for p in review]==[1,2,3],review
    assert review[0]["unitsMentioned"]==[1,2] and review[2]["unitsMentioned"]==[3,4],review
    five=["Visión global del año\nUnidad 1\nOA 1"]+[f"Unidad {i}\nOA {i}" for i in range(2,6)]
    assert overview_review(five)[-1]["unitsMentioned"]==[5]
    testpages=[""]*15+["Indicadores de evaluación sugeridos\nOA 1","Continuación de tabla","Otra página"]
    assert [p["page"] for p in indicator_review(testpages)]==[16,17]
    spaced=["O b j e t i v o s   d e  a p r e n d i z a j e   I n d i c a d o r e s   d e   e v a l u a c i ó n\nOA 1","continuación"]
    assert [p["page"] for p in indicator_review(spaced)]==[1,2]
    assert indicator_review(spaced)[1]["reason"]=="continuation_candidate"
    assert complementary_review(["Unidad 2\n A c t i t u d e s \n OA a"])[0]["headings"]==["actitudes"]
    print("PASS: scope, titles, source host, multi-column, indicator and complementary evidence")

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--self-test",action="store_true")
    ap.add_argument("--output",default="program-review")
    ap.add_argument("--max-pdfs",type=int,default=160)
    args=ap.parse_args()
    check()
    if args.self_test:return
    out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    seeds=json.loads((ROOT/"meta/program-sources.json").read_text())
    idx=json.loads((ROOT/"index.json").read_text())
    manifest=json.loads((ROOT/"references/media-2026-manifest.json").read_text())
    plans={x["path"]:x["plan"] for x in manifest}
    mapped=json.loads((ROOT/"meta/official-program-units.json").read_text())["programs"]
    records=[f for level in idx["niveles"] if level["id"] in ("basica","media") for f in level["files"]]
    with cf.ThreadPoolExecutor(max_workers=3) as pool: listings=list(pool.map(listing,seeds["scanListingPages"]))
    found={u:t for l in listings for u,t in l["links"].items()}
    parsed={u:parse_title(t) for u,t in found.items()}
    rows=[]
    for f in records:
        path=f["path"];subject=norm(f["asignatura"])
        candidates=[{"url":u,"title":found[u]} for u,p in parsed.items() if matches(f,p,subject,plans.get(path,""))]
        explicit=seeds["verifiedResourcePages"].get(path) or seeds.get("reviewOnlyResourcePages",{}).get(path)
        direct_review=seeds.get("reviewOnlyPdfUrls",{}).get(path)
        if explicit:candidates=[{"url":explicit,"title":"Ficha verificada anteriormente"}]+[c for c in candidates if c["url"]!=explicit]
        old=mapped.get("data/mineduc/"+path)
        rows.append({"path":path,"currentMapping":bool(old),"currentPdf":old.get("sourceUrl") if old else None,"reviewOnlyPdf":direct_review,"reviewOnly":bool(direct_review or path in seeds.get("reviewOnlyResourcePages",{})),"candidates":candidates,"selectedResource":explicit or (candidates[0]["url"] if len(candidates)==1 else None),"status":"source_candidate" if candidates or old or direct_review else "not_found"})
    urls=sorted({r["selectedResource"] for r in rows if r["selectedResource"]})
    def safe_resource(u):
        try:return resource(u)
        except Exception as e:return {"resourceUrl":u,"status":"fetch_error","error":str(e)}
    with cf.ThreadPoolExecutor(max_workers=3) as pool: resources=dict(zip(urls,pool.map(safe_resource,urls)))
    pdfs=sorted({r["pdfUrl"] for r in resources.values() if r.get("pdfUrl")}|{r["currentPdf"] for r in rows if r["currentPdf"] and urlsplit(r["currentPdf"]).path.lower().endswith(".pdf")}|{r["reviewOnlyPdf"] for r in rows if r.get("reviewOnlyPdf")})
    extra=seeds.get("reviewOnlyAdditionalPdfs",[])
    pending_sources={r.get("reviewOnlyPdf") or resources.get(r.get("selectedResource"),{}).get("pdfUrl") for r in rows if not r["currentMapping"]}
    pending_sources.discard(None)
    pending_sources.update(x["url"] for x in extra)
    alternatives=seeds.get("reviewOnlyPdfAlternatives",{})
    pending_sources.update(u for r in rows if not r["currentMapping"] for u in alternatives.get(r["path"],[]))
    pdfs=sorted(set(pdfs)|pending_sources|{x["url"] for x in extra}, key=lambda u:(u not in pending_sources,u))
    def safe_pdf(u):
        try:return extract_pdf(u,full_review=u in pending_sources)
        except Exception as e:return {"pdfUrl":u,"status":"fetch_or_extract_error","error":str(e)}
    with cf.ThreadPoolExecutor(max_workers=3) as pool: extracted=dict(zip(pdfs[:max(0,args.max_pdfs)],pool.map(safe_pdf,pdfs[:max(0,args.max_pdfs)])))
    # Write candidates by PDF (content hash filename) and a compact per-course index.
    for u,p in extracted.items():
        if p.get("sha256"):
            (out/(p["sha256"]+".json")).write_text(json.dumps(p,ensure_ascii=False,indent=2))
    for r in rows:
        x=resources.get(r["selectedResource"],{})
        options=list(dict.fromkeys(u for u in [x.get("pdfUrl"),r.get("reviewOnlyPdf"),r["currentPdf"],*alternatives.get(r["path"],[])] if u))
        u=next((u for u in options if extracted.get(u,{}).get("sha256")),options[0] if options else None)
        p=extracted.get(u,{})
        r["pdfAttempts"]=[{"url":v,"status":extracted.get(v,{}).get("status","not_attempted")} for v in options]
        r["resource"]=x;r["pdfUrl"]=u;r["pdfSha256"]=p.get("sha256");r["pdfStatus"]=p.get("status","pending")
        r["overviewPages"]=[x["page"] for x in p.get("overviewCandidates",[])]
        r["indicatorPages"]=[x["page"] for x in p.get("indicatorPageCandidates",[])]
        r["overviewReviewPages"]=[x["page"] for x in p.get("overviewReviewPages",[])]
        r["indicatorReviewPages"]=[x["page"] for x in p.get("indicatorReviewPages",[])]
    report={"generatedAt":datetime.now(timezone.utc).isoformat(),"status":"candidate_review_required","scope":seeds["scope"],"listings":listings,"resources":resources,"pdfResults":{u:{k:v for k,v in p.items() if k not in ("overviewCandidates","indicatorPageCandidates","overviewReviewPages","indicatorReviewPages","fullReviewPages")} for u,p in extracted.items()},"rows":rows}
    counts={"catalogueRows":len(rows),"existingMapped":sum(r["currentMapping"] for r in rows),"listingPagesOK":sum("error" not in l for l in listings),"candidateRows":sum(bool(r["candidates"] or r["currentPdf"] or r.get("reviewOnlyPdf")) for r in rows),"uniqueResourcePages":len(urls),"identifiedPDFs":len(pdfs),"downloadedPDFs":sum(bool(p.get("sha256")) for p in extracted.values()),"rowsWithOverviewCandidates":sum(bool(r["overviewPages"]) for r in rows),"rowsWithIndicatorPageCandidates":sum(bool(r["indicatorPages"]) for r in rows),"ambiguousOrMissing":sum(not r["selectedResource"] and not r["currentPdf"] and not r.get("reviewOnlyPdf") for r in rows)}
    counts["rowsWithOverviewReviewEvidence"]=sum(bool(r["overviewReviewPages"]) for r in rows)
    counts["rowsWithIndicatorReviewEvidence"]=sum(bool(r["indicatorReviewPages"]) for r in rows)
    counts["fullReviewPDFs"]=sum("fullReviewPages" in p for p in extracted.values())
    report["reviewOnlyAdditionalPdfs"]=[{**x,"sha256":extracted.get(x["url"],{}).get("sha256"),"status":extracted.get(x["url"],{}).get("status","pending")} for x in extra]
    report["counts"]=counts
    (out/"index.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print("PROGRAM_REVIEW_COUNTS "+json.dumps(counts))
    if not counts["downloadedPDFs"]:raise SystemExit("No PDF retrieved; do not treat discovery as completed.")

if __name__=="__main__":main()
