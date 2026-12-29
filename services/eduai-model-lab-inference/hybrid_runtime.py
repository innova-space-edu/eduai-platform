"""EDUAI Hybrid D33.2/P6 lab. No provider fallback; CPU policy or certified local artifact only."""
from __future__ import annotations
import hashlib
import importlib.util
import importlib.metadata
import json
import os
from pathlib import Path
import re
import threading
import time
from typing import Any

from hybrid_policy import dispatch332, system332, user332

MODEL = "eduai-hybrid-d332-p6"
VERSION = "D33.2"
POLICY = "P6"
CHECKPOINT = "K1"
ADAPTER_CONFIG = "445f4745aae6ed46625e870a1d603e877ae2544865eb88480d473d7affcdc035"
ADAPTER_WEIGHTS = "e1f92474a7070bd839918e94fba5ef073a234cfe1892a081b84ffdf2ea552c0f"
AREAS = ("matematica", "ciencias", "lenguaje", "tecnologia", "ingles", "artes",
         "historia", "musica", "parvularia", "seguridad", "general")
HEX = re.compile(r"^[a-f0-9]{64}$")
LOCK = threading.RLock()
_ACTIVE: dict[str, Any] = {}
MAX_TOKENS = 512

class HybridUnavailable(RuntimeError):
    pass

def _sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024), b""):
            h.update(chunk)
    return h.hexdigest()

def _configuration():
    """Require an operator-pinned reviewed artifact manifest before even attempting LLM inference."""
    expected = os.getenv("EDUAI_HYBRID_APPROVED_MANIFEST_SHA256", "").strip()
    if not HEX.fullmatch(expected) or not importlib.util.find_spec("llama_cpp"):
        return None
    root = Path(os.getenv("EDUAI_MODEL_LAB_MODELS_DIR", "/models")) / MODEL
    manifest = root / "manifest.json"
    try:
        raw=manifest.read_bytes()
        if len(raw)>32768 or hashlib.sha256(raw).hexdigest()!=expected:return None
        m=json.loads(raw)
        if (m.get("model"),m.get("benchmark"),m.get("policy"),m.get("checkpoint")) != (MODEL,VERSION,POLICY,CHECKPOINT):return None
        if m.get("source_adapter_config_sha256")!=ADAPTER_CONFIG or m.get("source_adapter_sha256")!=ADAPTER_WEIGHTS:return None
        if m.get("source_model")!="arthurchariyasathian/qwen3-5-9b/PyTorch/fp16/1":return None
        shards=m.get("source_base_shards")
        if not isinstance(shards,list) or len(shards)!=4:return None
        sizes=[5276436216,5335161512,5368717440,3325995712]
        if any(not isinstance(s,dict) or s.get("bytes")!=sizes[i] or not HEX.fullmatch(str(s.get("sha256",""))) for i,s in enumerate(shards)):return None
        # The conversion and new runtime must pass a separately reviewed diagnostic before approval.
        if m.get("runtime_evaluation_reviewed") is not True:return None
        if m.get("llama_cpp_python_version")!=importlib.metadata.version("llama-cpp-python"):return None
        if not HEX.fullmatch(str(m.get("gguf_sha256",""))) or not HEX.fullmatch(str(m.get("evaluation_sha256",""))):return None
        gguf=root/"model.gguf"
        if not gguf.is_file() or gguf.stat().st_size!=m.get("gguf_bytes") or not 0<gguf.stat().st_size<=8*1024**3:return None
        tokenfiles=m.get("tokenizer_files")
        if not isinstance(tokenfiles,dict) or not {"tokenizer.json","tokenizer_config.json"}.issubset(tokenfiles):return None
        if any(not isinstance(k,str) or not re.fullmatch(r"[A-Za-z0-9_.-]+",k) or k in (".","..") or not HEX.fullmatch(str(v)) for k,v in tokenfiles.items()):return None
        if not all((root/"tokenizer"/k).is_file() for k in tokenfiles):return None
        if {p.name for p in (root/"tokenizer").iterdir()}!=set(tokenfiles):return None
        return root,m,expected
    except (OSError,ValueError,TypeError,AttributeError,importlib.metadata.PackageNotFoundError):
        return None

def status():
    cfg=_configuration()
    return {"model":MODEL,"version":VERSION,"policy":POLICY,"cpu_available":True,
            "llm_available":cfg is not None,"llm_loaded":cfg is not None and _ACTIVE.get("manifest")==cfg[2],
            "checkpoint":CHECKPOINT if cfg is not None else None,
            "reason":None if cfg else "Artefacto cuantizado K1 aún no certificado en Dell."}

def parse(payload:Any):
    if not isinstance(payload,dict) or payload.get("model")!=MODEL:
        raise ValueError("UNKNOWN_MODEL")
    prompt=payload.get("prompt")
    if not isinstance(prompt,str) or not prompt.strip() or len(prompt)>2500:
        raise ValueError("INVALID_PROMPT")
    area=payload.get("area","auto")
    if area!="auto" and area not in AREAS:
        raise ValueError("INVALID_AREA")
    history=payload.get("history",[])
    if not isinstance(history,list) or len(history)>6 or len(history)%2:
        raise ValueError("INVALID_HISTORY")
    for i,m in enumerate(history):
        if not isinstance(m,dict) or m.get("role")!=("user" if i%2==0 else "assistant") or not isinstance(m.get("content"),str) or not m["content"].strip() or len(m["content"])>1500:
            raise ValueError("INVALID_HISTORY")
    return prompt.strip(),area,[{"role":m["role"],"content":m["content"]} for m in history]

def prepare(prompt,area,history):
    """Unambiguous automatic CPU routing; with history the tested dispatcher abstains."""
    if area!="auto":
        return area,dispatch332(POLICY,area,prompt,history)
    matches=[]
    for a in AREAS[:-1]:
        result=dispatch332(POLICY,a,prompt,history)
        if result is not None:matches.append((a,result))
    # Some general document routes are equal across all areas; differing routes abstain.
    if matches and all(x[1]==matches[0][1] for x in matches):
        return matches[0][0] if len(matches)==1 else "general",matches[0][1]
    return "general",None

def cpu_answer(prompt,area,history):
    start=time.monotonic()
    actual,result=prepare(prompt,area,history)
    if result is None:return actual,None
    route,text=result
    return actual,{"model":MODEL,"version":VERSION,"policy":POLICY,"checkpoint":None,
        "artifact_sha256":None,"area":actual,"route":route,"engine":"python-p6",
        "text":text,"latency_ms":round((time.monotonic()-start)*1000),
        "prompt_tokens":0,"completion_tokens":0,"truncated":False}

def release():
    with LOCK:
        old=_ACTIVE.pop("model",None)
        _ACTIVE.clear()
        if old is not None:old.close()


def _load():
    cfg=_configuration()
    if cfg is None:raise HybridUnavailable("LLM_NOT_CERTIFIED")
    root,m,manifest_sha=cfg
    gguf=root/"model.gguf"
    stat=gguf.stat()
    fingerprint=(manifest_sha,stat.st_size,stat.st_mtime_ns)
    if _ACTIVE.get("fingerprint")==fingerprint:
        return _ACTIVE["model"],_ACTIVE["tokenizer"],m
    release()
    if _sha(gguf)!=m["gguf_sha256"]:raise HybridUnavailable("ARTIFACT_HASH_MISMATCH")
    folder=root/"tokenizer"
    if any(_sha(folder/k)!=v for k,v in m["tokenizer_files"].items()):
        raise HybridUnavailable("TOKENIZER_HASH_MISMATCH")
    # No downloads, no remote code, no external provider.
    from llama_cpp import Llama
    from transformers import AutoTokenizer
    tokenizer=AutoTokenizer.from_pretrained(str(folder),local_files_only=True,trust_remote_code=False)
    runtime=Llama(model_path=str(gguf),n_ctx=4096,n_threads=max(1,min(4,os.cpu_count() or 1)),
                  n_gpu_layers=0,verbose=False,use_mmap=True)
    _ACTIVE.update(model=runtime,tokenizer=tokenizer,manifest=manifest_sha,fingerprint=fingerprint)
    return runtime,tokenizer,m

def generate(prompt,area,history):
    with LOCK:
        start=time.monotonic()
        runtime,tok,manifest=_load()
        actual=area if area in AREAS else "general"
        # Preserve benchmark P6 system and user formatting. Context is a bounded,
        # separately unvalidated chat extension; old replies are never CPU shortcuts.
        messages=[{"role":"system","content":system332(POLICY,actual,prompt)}]+history+[
            {"role":"user","content":user332(POLICY,{"area":actual,"q":prompt})}]
        formatted=tok.apply_chat_template(messages,tokenize=False,add_generation_prompt=True,enable_thinking=False)
        prompt_ids=runtime.tokenize(formatted.encode("utf-8"),add_bos=False,special=True)
        if len(prompt_ids)>3584:raise HybridUnavailable("CONTEXT_TOO_LONG")
        result=runtime.create_completion(prompt=prompt_ids,max_tokens=MAX_TOKENS,temperature=0.0,
                                         stop=["<|im_end|>","<|endoftext|>"],echo=False)
        choice=result["choices"][0]; text=str(choice["text"]).strip()
        if not text or len(text)>15000:raise HybridUnavailable("INVALID_GENERATION")
        usage=result.get("usage",{})
        return {"model":MODEL,"version":VERSION,"policy":POLICY,"checkpoint":CHECKPOINT,
            "artifact_sha256":manifest["gguf_sha256"],"area":actual,"route":"model",
            "engine":"llama.cpp-gguf-cpu","text":text,"latency_ms":round((time.monotonic()-start)*1000),
            "prompt_tokens":usage.get("prompt_tokens"),"completion_tokens":usage.get("completion_tokens"),
            "truncated":choice.get("finish_reason")=="length"}
