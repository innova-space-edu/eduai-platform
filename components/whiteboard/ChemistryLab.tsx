"use client";
import React, { useEffect, useRef, useState } from "react";
import { LabJournal } from "./LabJournal";
import { LabTerminal } from "./LabTerminal";
import { phet, journal, missions, FIRE_DRILL_ID, readEvents, type LabEvent } from "./lab-missions";
import { readLabLog, appendLabEvent } from "./lab-link";
import {readNotebookView,notebookHref,journalHref,replaceDestination,type NotebookView} from "./notebook-navigation";
import {
  bottles,
  locations,
  initialBench,
  readBench,
  perform,
  volume,
  type Action,
} from "./bench";
import type { scene } from "./LabScene";

export default function ChemistryLab() {
  const [guided, setGuided] = useState(false),[initialMission,setInitialMission]=useState<number|undefined>(),
    [events, setEvents] = useState<LabEvent[]>([]),
    [note, setNote] = useState(""),
    [warning, warn] = useState(""),
    [gpu, status] = useState("Preparando mesa…");
  const [recording,setRecording]=useState(false), [savedEvents,setSavedEvents]=useState<LabEvent[]>([]);
  const recordingRef=useRef(false), runRef=useRef(""), eventsRef=useRef<LabEvent[]>([]);
  const [bench, set] = useState(initialBench),
    [tool, pick] = useState(-1);
  const [returnView,setReturnView]=useState<NotebookView>({book:"",page:"",mode:"notebook",locked:false});
  const [navigationReady,setNavigationReady]=useState(false);
  const live = useRef(bench);
  useEffect(() => {
    live.current = bench;
  }, [bench]);
  const canvas = useRef<HTMLCanvasElement>(null),
    view = useRef<ReturnType<typeof scene> | null>(null),
    book = useRef(""),
    handler = useRef<(f: number, t: number) => void>(() => {});
  useEffect(() => {
    const requested=readNotebookView(window.location.search);
    const log = readLabLog(requested.book||undefined);
    const origin={...requested,book:requested.book||log?.id||""};
    setReturnView(origin);
    if (log) {
      book.current = log.id;
      eventsRef.current=log.events.filter(e=>!e.simulation);
      setEvents(eventsRef.current);
      setSavedEvents(log.events);
    } else
      warn(
        "Práctica temporal. Abre la terminal desde un cuaderno para guardar tus registros.",
      );
    if(new URLSearchParams(window.location.search).get("resume")==="1"){
      try{
        const key="eduai-lab-return-v1:"+origin.book+":"+origin.page+":"+origin.mode
        const saved=JSON.parse(sessionStorage.getItem(key)||"null");sessionStorage.removeItem(key)
        const previous=readBench(saved?.bench)
        if(previous){live.current=previous;set(previous);pick(Number.isInteger(saved.tool)&&saved.tool>=-1&&saved.tool<bottles.length?saved.tool:-1);setNote(typeof saved.note==="string"?saved.note.slice(0,700):"");const recovered=readEvents(saved.events);if(recovered.length){eventsRef.current=recovered;setEvents(recovered)}}
      }catch{}
    }
    setNavigationReady(true);
    let alive = true;
    function unavailable() {
      status("Vista ligera · WebGL no disponible");
      setGuided(true);
    }
    import("./LabScene")
      .then(({ scene }) => {
        if (!alive || !canvas.current) return;
        view.current = scene(
          canvas.current,
          (a, b) => handler.current(a, b),
          unavailable,
        );
        view.current.update(live.current, -1, -1, false);
        status("3D local · Calidad automática");
      })
      .catch(() => {
        if (alive) unavailable();
      });
    return () => {
      alive = false;
      view.current?.dispose();
      view.current = null;
    };
  }, []);
  function toggleRecording(enabled:boolean){if(enabled&&!recordingRef.current)runRef.current=crypto.randomUUID();if(!enabled)runRef.current="";recordingRef.current=enabled;setRecording(enabled)}
  function record(e: LabEvent) {
    const prior=recordingRef.current&&!["mesa","apunte","incidente"].includes(e.key)?journal(eventsRef.current).records[e.id]:undefined;
    const stored:LabEvent=recordingRef.current?{...e,run:runRef.current,...(prior?{prior}:{})}:e;
    eventsRef.current=[...eventsRef.current,stored];setEvents(eventsRef.current);
    if (!recordingRef.current) return;
    setSavedEvents(prev=>[...prev,stored]);
    if (book.current)
      try {
        appendLabEvent(book.current, stored);
      } catch {
        warn(
          "No se pudo guardar en el cuaderno activo. Copia tus notas antes de salir.",
        );
      }
  }
  function log(key: string, text: string) {
    record({ id: 6, v: 2, key, text, at: Date.now() });
  }
  function run(a: Action) {
    if (bench.incident) return;
    const { state, bubbles } = perform(bench, a);
    set(state);
    pick(-1);
    const src = a.kind === "add" ? 2 + a.index! : a.cup;
    const dst =
      a.kind === "add"
        ? a.cup
        : a.kind === "pour"
          ? 1 - a.cup
          : a.kind === "station"
            ? 6 + a.index!
            : -1;
    view.current?.update(state, state.incident ? -1 : src, dst, bubbles);
    log(state.incident ? "incidente" : "mesa", state.reading);
  }
  function choose(i: number) {
    pick(-1);
    if (bench.cups[i].stored) {
      run({ cup: i, kind: "take" });
      return;
    }
    const next = { ...bench, selected: i };
    set(next);
    view.current?.update(next, -1, -1, false);
  }
  function interact(from: number, to: number) {
    if (bench.incident) return;
    if (from >= 6) {
      run({ kind: "station", cup: bench.selected, index: from - 6 });
      return;
    }
    if (from >= 2) {
      if (to === 0 || to === 1) run({ kind: "add", cup: to, index: from - 2 });
      else pick(from - 2);
      return;
    }
    if (to === -2) run({ kind: "drop", cup: from });
    else if (to >= 6) run({ kind: "station", cup: from, index: to - 6 });
    else if (to === 1 - from) run({ kind: "pour", cup: from });
    else if (tool >= 0) run({ kind: "add", cup: from, index: tool });
    else choose(from);
  }
  useEffect(() => {
    handler.current = interact;
  });
  const cup = bench.selected;
  const light = gpu.startsWith("Vista");
  return (
    <main className="clab" data-navigation-ready={navigationReady?"true":"false"}>
      <style>{`
 .clab{background:#eef5f6;color:#153648;min-height:100dvh;font:15px/1.45 system-ui;padding-bottom:32px}
 .clab>header,.clab .line{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 .clab>header{padding:14px 3%;background:white;border-bottom:1px solid #cfdee3}
 .clab h1{font-size:20px;font-weight:750;margin-right:auto}
 .clab .layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(290px,330px);gap:16px;max-width:1640px;margin:18px auto;padding:0 2%}
 .clab .card{background:white;padding:15px;border-radius:18px;border:1px solid #d2e2e5;min-width:0;align-self:start}
 .clab .card button,.clab>header :is(button,a),.clab .card select{font:inherit;font-size:14px;font-weight:600;cursor:pointer;background:white;color:#16465b;padding:9px 12px;border-radius:10px;border:1px solid #bdd2d9;text-decoration:none}
 .clab .card button:hover,.clab>header a:hover{background:#e1f4ef;color:#0b574d}
 .clab .card button[aria-pressed=true],.clab button.primary{background:#006e64;color:white;border-color:#006e64}
 .clab button:disabled{opacity:.55;cursor:default}
 .clab h2{font-size:18px;font-weight:700;margin:0 auto 0 0}
 .clab .workspace{display:block;width:100%;height:clamp(320px,56vh,740px);border-radius:12px;touch-action:none;cursor:grab;background:#e7f2f5;margin:12px 0}
 .clab .workspace:active{cursor:grabbing}
 .clab .card p{margin:10px 0;font-size:14px}
 .clab .muted{font-size:13px;color:#416172}
 .clab .feedback{border-radius:12px;background:#def4ed;padding:12px;margin:12px 0}
 .clab .danger{background:#fff0dd;color:#8a3811;padding:10px}
 .clab textarea{width:100%;padding:10px;border:1px solid #abc4cd;background:#fffef6;border-radius:10px;margin:8px 0}
 .clab .card .line+.line{margin-top:10px}
 @media(max-width:940px){.clab .layout{grid-template-columns:1fr}.clab .workspace{height:clamp(250px,66vw,540px)}.clab .card{padding:10px}.clab .card button{font-size:13px;padding:8px}.clab h1{width:100%}}
 `}</style>
      <header>
        <h1>⚗ Terminal de química</h1>
        <button className="primary" onClick={() => {toggleRecording(false);setInitialMission(undefined);setGuided(true)}}>
          Misiones guiadas · {missions.length}
        </button>
        <button onClick={()=>{toggleRecording(false);setInitialMission(FIRE_DRILL_ID);setGuided(true)}}>Simulacro de incendio</button>
        <a href={phet} target="_blank" rel="noopener noreferrer">
          PhET ↗
        </a>
        <label className="flex items-center gap-2"><input type="checkbox" checked={recording} onChange={e=>toggleRecording(e.target.checked)}/> Activar bitácora</label>
        <a href={journalHref(returnView,true)} onClick={e=>{e.preventDefault();if(!navigationReady)return;try{sessionStorage.setItem("eduai-lab-return-v1:"+returnView.book+":"+returnView.page+":"+returnView.mode,JSON.stringify({bench,tool,note,events:eventsRef.current}))}catch{warn("No se pudo conservar la mesa temporal. Revisa el almacenamiento del navegador.");return}window.location.assign(journalHref(returnView,true))}}>Bitácoras</a>
        <a href={notebookHref(returnView)} onClick={e=>{e.preventDefault();if(navigationReady)replaceDestination(notebookHref(returnView))}}>{returnView.mode==="class"?"Volver a la clase":"Volver al cuaderno"}</a>
      </header>
      {warning && (
        <div role="alert" className="danger">
          {warning}
        </div>
      )}
      <div className="layout">
        <section className="card">
          <div className="line">
            <h2>Mesa libre</h2>
            <span className="muted">{gpu}</span>
            {!light && (
              <button onClick={() => view.current?.reset()}>
                Centrar vista
              </button>
            )}
            <button
              onClick={() => {
                const b = initialBench();
                set(b);
                pick(-1);
                view.current?.update(b, -1, -1, false);
                log("mesa", "Mesa reiniciada");
                toggleRecording(false);
              }}
            >
              Reiniciar mesa
            </button>
          </div>
          <p>
            {light
              ? "Usa los controles de la mesa o abre una misión."
              : "Arrastra un frasco al vaso, un vaso al otro o al instrumento. Gira desde el fondo y acerca con dos dedos o la rueda."}
          </p>
          <canvas
            hidden={light}
            style={light ? { display: "none" } : undefined}
            className="workspace"
            ref={canvas}
            aria-label="Mesa tridimensional con dos vasos e instrumentos. Controles equivalentes debajo."
          />
          <div
            className={"feedback" + (bench.incident ? " danger" : "")}
            role="status"
          >
            <b>Clara · </b>
            {tool >= 0
              ? bottles[tool] + " · Toca el vaso de destino."
              : bench.reading}
          </div>
          <fieldset disabled={bench.incident}>
            <div className="line">
              {bench.cups.map((c, i) => (
                <button
                  key={i}
                  aria-pressed={i === cup}
                  onClick={() => (c.stored ? choose(i) : interact(i, -1))}
                >
                  {c.stored ? "Retirar " : ""}Vaso {i ? "B" : "A"} ·{" "}
                  {+volume(c).toFixed(1)} mL
                </button>
              ))}
              <label>
                Dosis{" "}
                <select
                  value={bench.dose}
                  onChange={(e) =>
                    set({ ...bench, dose: Number(e.target.value) })
                  }
                >
                  {[5, 10, 25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n} mL
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => run({ kind: "pour", cup })}>
                Trasvasar {cup ? "B → A" : "A → B"}
              </button>
            </div>
            <div className="line">
              {bottles.map((n, i) => (
                <button
                  key={n}
                  aria-pressed={tool === i}
                  onClick={() => pick(tool === i ? -1 : i)}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="line">
              {locations.map((n, i) => (
                <button
                  key={n}
                  onClick={() => run({ kind: "station", cup, index: i })}
                >
                  {n}
                </button>
              ))}
              <button onClick={() => run({ kind: "tare", cup })}>
                Tarar balanza
              </button>
            </div>
          </fieldset>
          <p className="muted">
            Modelo cualitativo a 22 °C. Volúmenes aditivos y equivalencias
            simplificadas. La tonalidad no mide el pH real.
          </p>
        </section>
        <aside className="card">
          <h2>
            Vaso {cup ? "B" : "A"} · {+volume(bench.cups[cup]).toFixed(1)} / 250
            mL
          </h2>
          <p>
            {bench.cups[cup].stored
              ? "Guardado"
              : bench.cups[cup].dirty
                ? "En uso · lavar al terminar"
                : "Limpio"}
          </p>
          {bench.cups[cup].ml.map(
            (v, i) =>
              v > 0 && (
                <p key={i}>
                  {bottles[i]} · {+v.toFixed(2)} mL aportados
                </p>
              ),
          )}
          <div className="feedback">
            <b>Reto de investigación</b>
            <p>
              Compara el color del extracto en dos vasos. Añade vinagre a uno y
              bicarbonato disuelto al otro. ¿Qué evidencia observas?
            </p>
            Al terminar, vacía en residuos, lava y guarda ambos vasos.
          </div>
          <p className="muted">
            ¿Primera vez? Empieza por Seguridad y limpieza en Misiones guiadas.
          </p>
          <label>
            <b>Mi bitácora</b>
            <textarea
              rows={3}
              maxLength={700}
              placeholder="Predije… Observé… Concluyo…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!recording||!note.trim()}
            onClick={() => {
              log("apunte", note.trim());
              setNote("");
            }}
          >
            Guardar observación
          </button>
          <p className="muted">
            Registro local. La sincronización se retoma al volver al cuaderno.
          </p>
          <LabJournal events={savedEvents} compact />
        </aside>
      </div>
      {guided && (
        <LabTerminal
          initialMission={initialMission}
          events={events}
          journalEvents={savedEvents}
          recording={recording}
          onRecordingChange={toggleRecording}
          open
          record={record}
          close={() => {toggleRecording(false);setGuided(false)}}
        />
      )}
    </main>
  );
}
