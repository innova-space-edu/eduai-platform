import { journal, type LabEvent } from "./lab-missions";
import React, { useRef, useState, useEffect } from "react";
import { missions, phet, incidents, type Attempt } from "./lab-missions";
import { renders } from "./chem-assets";

const css = `
.labwin{width:min(1180px,97vw);max-width:97vw;height: min(770px,95dvh);max-height:95dvh;margin:auto;padding:0;background:#eef5f7;border:0;border-radius:20px;color:#183149;font:15px/1.45 system-ui;box-shadow:0 18px 90px #10234450;overflow:auto}
.labwin::backdrop{background:#0e274e88;backdrop-filter:blur(4px)}
.labwin *{box-sizing:border-box}
.labwin header,.labwin nav,.labwin footer{display:flex;align-items:center;gap:10px;padding:12px 18px;background:white;flex-wrap:wrap}
.labwin header{border-bottom:1px solid #dce7ee}
.labwin button,.labwin select,.labwin a{cursor:pointer;border:1px solid #c6d9df;border-radius:10px;color:#19405a;background:white;font:600 14px system-ui;padding:10px;text-decoration:none}
.labwin button:hover,.labwin a:hover{background:#edf8ff}
.labwin button:focus-visible,.labwin select:focus-visible{outline:3px solid #2289e0}
.labwin .primary{background:#067669;color:white;border-color:#067669}
.labwin .primary:hover{background:#095857}
.labwin .space{flex:1}
.labwin .labgrid{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,31%);gap:14px;padding:14px}
.labwin article,.labwin aside{border-radius:15px;overflow:hidden;background:white;box-shadow:0 1px 5px #12304614}
.labwin aside{padding:19px}
.labwin h2{font-size:20px;margin:8px 0;line-height:1.22}
.labwin p{margin:8px 0 14px}
.labwin small{color:#06685d;font-weight:700;letter-spacing:.06em}
.labwin .note{background:#eef7f9;border-radius:12px;padding:12px;margin:12px 0}
.labwin .tools{display:flex;justify-content:center;padding:10px;gap:7px;flex-wrap:wrap}
.labwin .tools button{padding:6px;min-width:20%;flex:1;touch-action:none;display:grid;justify-items:center;align-items:center;gap:4px;font-size:13px}
.labwin .tools button[aria-current=true]{border:2px solid teal;background:#eafff8}
.labwin .tools button:disabled{cursor:default;opacity:.55}
.labwin .tools button *{pointer-events:none;user-select:none}.labwin svg{display:block;width:100%}
.labwin .problem{background:#fff2e9;color:#942e16;padding:12px;border-radius:14px}
.labwin .pour{opacity:0;animation:labfade .25s ease-in, labpour 1.8s both}
@keyframes scatter{from{transform:translate(var(--dx),var(--dy)) rotate(0deg)}to{transform:var(--end) rotate(var(--turn))}}
.labwin .shard{animation:scatter .68s cubic-bezier(.19,.69,.26,1) both}
.labwin .splash{transform-box:fill-box;transform-origin:center;animation:labspread .65s both}
@keyframes labspread{from{transform:scale(.05)}to{transform:scale(1)}}
@keyframes labpour{0%,100%{opacity:0}15%,75%{opacity:1}}
.labwin .tools{position:absolute;left:0;right:0;bottom:0;background:#183148ac;z-index:1}
.labwin .tools button{min-width:0;background:#f8ffffed}
.labwin .tools .gear{height:30px;line-height:30px}
.labwin .tools img{height:30px;width:25px}
.labwin .tools button{padding:3px;font-size:clamp(10px,1vw,14px)}
.labwin .labscene{padding-bottom:70px;background:#41687a}
.labwin .tools{padding:5px}
.labwin .labscene .tools button{min-width:0}
.labwin .labscene .tools{flex-wrap:nowrap}
.labwin .labscene .tools button{overflow-wrap:anywhere}
.labwin .labscene .tools button:disabled{opacity:.83}
.labwin .labscene .tools button[aria-current=true]{background:#c9fff1}
.labwin .labscene .tools button{box-shadow:0 5px 10px #16304840}
.labwin .labscene .tools button:active{transform:translateY(-4px)}
.labwin .labscene .tools{background:linear-gradient(#789eaf,#274961)}
.labwin .labscene .tools button{border-radius:6px}
.labwin .labscene .tools button:focus-visible{outline:3px solid #ffd633}

.labwin .bubble{animation:labrise 2s linear infinite}
.labwin .reveal{animation:labfade 1.6s ease-out}
.labwin .gear{font-size:28px;height:48px;line-height:48px}
@keyframes labfall{from{transform:translateY(-55px)}to{transform:translateY(12px)}}
@keyframes labrise{from{transform:translateY(0);opacity:1}to{transform:translateY(-56px);opacity:0}}
@keyframes labfade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.labwin *{animation:none!important}}
@media(max-width:820px){.labwin .labgrid{grid-template-columns:1fr;padding:7px}.labwin header,.labwin nav{padding:8px}.labwin select{max-width:100%}.labwin .tools button{font-size:11px}.labwin aside{padding:12px}.labwin .tools{gap:3px;padding:5px}}
`;
const icons: Record<string, string> = {
  Gafas: "🥽",
  Lupa: "🔍",
  Tiempo: "⏱",
  Reposar: "⌛",
  Balanza: "⚖",
  Mezclar: "↻",
  Liberar: "🎈",
  Clavos: "🔩",
};
function Room({ id, s, zoom }: { id: number; s: Attempt; zoom: boolean }) {
  const k = s.step,
    gas = (id === 0 && k >= 3) || (id === 1 && k === 3),
    twins = id >= 3,
    balloon = id === 1 && k >= 3 && k <= 4;
  const liquid = (right: boolean) =>
    id === 4
      ? k < 2
        ? "none"
        : right
          ? k >= 4
            ? "#2978ce"
            : "#873caa"
          : k >= 3
            ? "#ea4782"
            : "#873caa"
      : id === 3
        ? right && k >= 3
          ? "#75cfee"
          : "none"
        : id === 2 && k === 3
          ? "#fcffff"
          : id === 1 || k >= 2
            ? "#78cbea"
            : "none";
  return (
    <svg
      viewBox={zoom ? "140 78 520 298" : "0 0 800 440"}
      role="img"
      aria-label={
        s.issue ? incidents[s.issue][0] : missions[id].name + " · paso " + k
      }
    >
      <defs>
        {[
          "#d7e9ef,#96b5c5",
          "#cbe0e6,#729aa9",
          "#345269,#182e45",
          "#e3fbff,#79b6d5",
        ].map((colors, i) => (
          <linearGradient key={i} id={"lab" + i} x2="0" y2="1">
            {colors.split(",").map((c, j) => (
              <stop key={c} offset={j} stopColor={c} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="globo" cx=".33" cy=".24" r=".85">
          <stop stopColor="#ffecba" />
          <stop offset=".38" stopColor="#fb9d4a" />
          <stop offset="1" stopColor="#c44931" />
        </radialGradient>
      </defs>
      <rect width="800" height="440" fill="url(#lab0)" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 80} 0v275 M0 ${i * 55}h800`}
          stroke="#fff"
          opacity=".32"
        />
      ))}
      {[0, 600].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect width="200" height="178" rx="7" fill="url(#lab2)" />
          {[0, 1].map((j) => (
            <g key={j}>
              <rect
                x={9 + j * 94}
                y="8"
                width="87"
                height="158"
                fill="#58798c"
              />
              {[0, 1].map((i) => (
                <g key={i}>
                  <path
                    d={`M${9 + j * 94} ${84 + i * 78}h87`}
                    stroke="#bacad1"
                    strokeWidth="5"
                  />
                  {[0, 1, 2].map((a) => (
                    <g
                      key={a}
                      transform={`translate(${14 + j * 94 + a * 26} ${47 + i * 78})`}
                    >
                      <rect
                        width="22"
                        height="32"
                        rx="4"
                        fill={["#d9eaf0", "#dda15d", "#6bb1b0"][a]}
                      />
                      <rect
                        x="3"
                        y="-8"
                        width="16"
                        height="10"
                        rx="2"
                        fill="#12334c"
                      />
                      <rect y="9" width="22" height="12" fill="white" />
                    </g>
                  ))}
                </g>
              ))}
              <path
                d={`M${20 + j * 94} 8h56l-67 98V36Z`}
                fill="#fff"
                opacity=".15"
              />
            </g>
          ))}
        </g>
      ))}
      <path d="M0 249H800V288H0Z" fill="#547789" />
      <path d="M0 270H800V440H0Z" fill="url(#lab1)" />
      <path d="M0 414H800V440H0Z" fill="url(#lab2)" />
      <path
        d="M245 273H555L652 397H148Z"
        fill="#e9f3f6"
        opacity=".88"
        stroke="white"
        strokeWidth="3"
      />
      <g transform="translate(42 220)">
        <path d="M0 49h100l14 57H-24Z" fill="#435e71" />
        <path
          d="M20 60V0q0 -34 34 -34T88 0v9"
          stroke="#effbff"
          strokeWidth="12"
          fill="none"
        />
      </g>
      <g transform="translate(699 231)">
        <rect x="-48" y="51" width="95" height="13" rx="6" fill="#30465a" />
        <path d="M0 53V-109M-42 -56H39" stroke="#536c78" strokeWidth="8" />
        <path d="M-3 53V-109M-42 -59H39" stroke="white" strokeWidth="2" />
      </g>
      <rect x="216" y="14" width="368" height="54" rx="10" fill="#143750" />
      <text
        x="400"
        y="47"
        fill="white"
        fontSize={Math.min(19, 600 / (missions[id].steps[k]?.[1].length || 20))}
        textAnchor="middle"
        fontWeight="600"
      >
        {s.issue
          ? "⚠   Simulación detenida"
          : s.done
            ? "✓   Misión completada"
            : k === 0
              ? "Primero, protege tus ojos"
              : missions[id].steps[k]?.[1] || "Observa el resultado"}
      </text>
      {id === 1 && (
        <g>
          <rect
            x="277"
            y="289"
            width="246"
            height="94"
            rx="15"
            fill="url(#lab2)"
          />
          <ellipse cx="400" cy="308" rx="117" ry="28" fill="#ccdee6" />
          <rect x="341" y="344" width="118" height="30" rx="4" fill="#b4fff0" />
          <text
            x="400"
            y="367"
            fontFamily="monospace"
            fontSize="21"
            textAnchor="middle"
          >
            {k < 2 ? "— g" : k === 5 ? "149,6 g" : "150,0 g"}
          </text>
        </g>
      )}
      <g data-glass="">
        {s.issue === "glass" ? (
          <g fill="#d0f5ff" stroke="#447185">
            <ellipse
              className="splash"
              cx="400"
              cy="352"
              rx="136"
              ry="25"
              fill="#449bbc88"
            />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                transform={`translate(${310 + i * 16} ${300 + 40 * Math.sin(i)}) rotate(${i * 54})`}
                d="M-18 0L12 -28L24 16Z"
                className="shard"
                style={
                  {
                    "--dx": "400px",
                    "--dy": "220px",
                    "--turn": 54 * i + "deg",
                    "--end": `translate(${310 + i * 16}px,${300 + 40 * Math.sin(i)}px)`,
                  } as React.CSSProperties
                }
              />
            ))}
          </g>
        ) : (
          (twins ? [300, 500] : [400]).map((x, i) => (
            <g key={i} transform={`translate(${x} ${id === 1 ? 206 : 223})`}>
              <ellipse cy="106" rx="92" ry="14" fill="#0e334a30" />
              {id === 3 && k >= 2 && (
                <g transform="rotate(18)" strokeLinecap="round">
                  <path
                    d="M10 -56V95M-5 -56H25"
                    stroke="#405970"
                    strokeWidth="13"
                  />
                  {i === 1 && k === 4 && (
                    <path
                      className="reveal"
                      d="M10 -45V95"
                      stroke="#b34e21"
                      strokeWidth="15"
                      strokeDasharray="22 4 5 3"
                    />
                  )}
                </g>
              )}
              <g key={k} className="reveal">
                <path
                  d={id <= 1 ? "M-70 94H70L44 31H-44Z" : "M-65 96H65L69 0H-69Z"}
                  fill={liquid(!!i)}
                  opacity=".81"
                />
                {id === 2 && k === 4 && (
                  <ellipse cy="89" rx="66" ry="12" fill="white" />
                )}
                {gas &&
                  Array.from({ length: 23 }, (_, j) => (
                    <circle
                      key={j}
                      className="bubble"
                      style={{ animationDelay: -j * 0.19 + "s" }}
                      cx={Math.sin(j * 31) * 38}
                      cy="88"
                      r={3 + (j % 5)}
                      fill="#fff9"
                      stroke="white"
                    />
                  ))}
              </g>
              <image
                href={id <= 1 ? renders.flask : renders.glass}
                x="-100"
                y="-122"
                width="200"
                height="244"
              />
              {id === 1 && (
                <g key={k} className="reveal">
                  <path d="M-23 -100H23L8 -129H-8Z" fill="#e77233" />
                  <ellipse
                    cy={balloon ? -137 : -123}
                    rx={balloon ? 68 : 23}
                    ry={balloon ? 57 : 13}
                    fill="url(#globo)"
                  />
                </g>
              )}
              <rect
                x="-79"
                y={id === 1 ? 56 : 123}
                width="158"
                height="31"
                rx="8"
                fill="#17334a"
              />
              <text
                textAnchor="middle"
                y={id === 1 ? 78 : 145}
                fontSize="17"
                fill="white"
              >
                {id === 3
                  ? i
                    ? "Húmedo"
                    : "Seco"
                  : id === 4
                    ? i
                      ? "Muestra B"
                      : "Muestra A"
                    : id === 2
                      ? "Precipitación"
                      : id === 1
                        ? "Sistema"
                        : "Matraz"}
              </text>
            </g>
          ))
        )}
      </g>
      {k > 1 && !s.issue && !icons[missions[id].steps[k - 1]?.[0]] && (
        <g key={k} className="pour" pointerEvents="none">
          <g
            transform={`translate(${id === 3 || (id === 4 && k === 4) ? 500 : id === 4 ? 300 : 400} ${id <= 1 ? 115 : 137})`}
          >
            <image
              href={renders.bottle}
              transform="rotate(-116)"
              x="-34"
              y="-6"
              width="68"
              height="86"
            />
            <path
              d="M0 0 Q-8 16 0 72"
              stroke="#48a8db"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
      )}
      {s.issue && s.issue !== "glass" && (
        <g fill="#158cc7" className="splash">
          <ellipse cx="230" cy="345" rx="103" ry="30" />
          {Array.from({ length: 16 }, (_, i) => (
            <circle
              key={i}
              cx={260 + Math.sin(i) * 126}
              cy={160 + i * 12}
              r={3 + (i % 8)}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
export function LabTerminal({
  open,
  events,
  record,
  close,
}: {
  open: boolean;
  events: LabEvent[];
  record: (e: LabEvent) => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    area = useRef<HTMLDivElement>(null);
  const [id, choose] = useState(events.at(-1)?.id ?? 0),
    [zoom, setZoom] = useState(false),
    { records } = React.useMemo(() => journal(events), [events]);
  const [ghost, move] = useState<{ x: number; y: number; name: string } | null>(
    null,
  );
  const drag = useRef<{ x: number; y: number; pointer: number } | null>(null);
  useEffect(() => {
    const d = dialog.current;
    if (open) {
      d?.showModal();
      d?.scrollTo(0, 0);
    } else d?.close();
  }, [open]);
  const m = missions[id],
    s = records[id],
    current = m.steps[s.step],
    previous = m.steps[s.step - 1],
    error = s.issue && incidents[s.issue];
  const send = (key: string) => record({ id, key, at: Date.now() });
  const items = Array.from(new Set(m.steps.map((a) => a[0])));
  return (
    <dialog
      ref={dialog}
      aria-label="Terminal de química"
      className="labwin"
      lang="es"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape") close();
      }}
    >
      {open && (
        <>
          <style>{css}</style>
          <header>
            <strong>⚗　Terminal de química</strong>
            <small>1.º MEDIO</small>
            <span className="space" />
            <a href={phet} target="_blank" rel="noopener noreferrer">
              PhET ↗
            </a>
            <button onClick={close}>Volver al cuaderno ×</button>
          </header>
          <nav>
            <label htmlFor="labpick">Misión</label>
            <select
              id="labpick"
              value={id}
              onChange={(e) => {
                choose(+e.target.value);
                setZoom(false);
              }}
            >
              {missions.map((v, i) => (
                <option key={i} value={i}>
                  {records[i].done ? "✓ " : ""}0{i + 1} · {v.name}
                </option>
              ))}
            </select>
            <span className="space" />
            <strong>
              {records.filter((v) => v.done).length} / {missions.length}{" "}
              completadas
            </strong>
            <button onClick={() => setZoom(!zoom)}>
              {zoom ? "Vista general" : "Acercar mesa"}
            </button>
          </nav>
          <div className="labgrid">
            <article>
              <div className="labscene" style={{ position: "relative" }}>
                <div ref={area} style={{ position: "relative" }}>
                  <Room id={id} s={s} zoom={zoom} />
                  {!error && current && (
                    <div
                      title="Mover recipiente"
                      data-vessel=""
                      style={{
                        position: "absolute",
                        left: "33%",
                        top: "31%",
                        width: "34%",
                        height: "50%",
                        touchAction: "none",
                        cursor: "grab",
                      }}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerMove={(e) => {
                        if (!e.currentTarget.hasPointerCapture(e.pointerId))
                          return;
                        const box = area.current!.getBoundingClientRect();
                        const x = (e.clientX - box.left) / box.width,
                          y = (e.clientY - box.top) / box.height;
                        area
                          .current!.querySelectorAll<SVGGElement>(
                            "[data-glass]",
                          )
                          .forEach(
                            (g) =>
                              (g.style.transform =
                                "translate(" +
                                (x - 0.5) * (zoom ? 520 : 800) +
                                "px," +
                                (y - 0.54) * (zoom ? 298 : 440) +
                                "px)"),
                          );
                      }}
                      onLostPointerCapture={() => {
                        area.current
                          ?.querySelectorAll<SVGGElement>("[data-glass]")
                          .forEach((g) => (g.style.transform = ""));
                      }}
                      onPointerUp={(e) => {
                        const box = area.current!.getBoundingClientRect();
                        const x = (e.clientX - box.left) / box.width,
                          y = (e.clientY - box.top) / box.height;
                        area.current
                          ?.querySelectorAll<SVGGElement>("[data-glass]")
                          .forEach((g) => (g.style.transform = ""));
                        if (x < 0.15 || x > 0.85 || y > 0.94) send("glass");
                        else if (y < 0.16 && s.step > 1) send("spill");
                      }}
                    />
                  )}
                  {ghost && (
                    <div
                      style={{
                        position: "absolute",
                        inset: "20% 25% 10%",
                        border: "3px dashed teal",
                        borderRadius: 20,
                        background: "#73ffcc22",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
                <div className="tools">
                  {items.map((name) => (
                    <button
                      key={name}
                      aria-current={current?.[0] === name}
                      disabled={!!error || !current}
                      onPointerDown={(e) => {
                        if (!e.isPrimary || e.button !== 0) return;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        drag.current = {
                          x: e.clientX,
                          y: e.clientY,
                          pointer: e.pointerId,
                        };
                      }}
                      onPointerMove={(e) => {
                        const p = drag.current;
                        if (
                          p?.pointer === e.pointerId &&
                          Math.hypot(p.x - e.clientX, p.y - e.clientY) > 8
                        )
                          move({ x: e.clientX, y: e.clientY, name });
                      }}
                      onPointerCancel={() => {
                        drag.current = null;
                        move(null);
                      }}
                      onPointerUp={(e) => {
                        const p = drag.current;
                        if (p?.pointer !== e.pointerId) return;
                        drag.current = null;
                        move(null);
                        if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < 9) {
                          send(name);
                          return;
                        }
                        const box = area.current!.getBoundingClientRect(),
                          x = (e.clientX - box.left) / box.width,
                          y = (e.clientY - box.top) / box.height;
                        if (x >= 0 && x <= 1 && y >= 0 && y <= 1)
                          send(
                            x >= 0.25 && x <= 0.75 && y >= 0.2 && y <= 0.9
                              ? name
                              : name === "Gafas"
                                ? "Gafas"
                                : icons[name]
                                  ? "glass"
                                  : "spill",
                          );
                      }}
                      onClick={(e) => {
                        if (e.detail === 0) send(name);
                      }}
                    >
                      {icons[name] ? (
                        <span className="gear">{icons[name]}</span>
                      ) : (
                        <img
                          draggable={false}
                          width="40"
                          height="48"
                          alt=""
                          src={renders.bottle}
                        />
                      )}{" "}
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <footer>
                <span style={{ fontSize: 13 }}>
                  Toca o arrastra un material al centro.
                </span>
                <span style={{ fontSize: 13 }}>
                  Evita el borde. Mueve el recipiente desde la imagen para
                  explorar qué sucede.
                </span>
              </footer>
            </article>
            <aside aria-live="polite">
              <small>
                INTENTO {s.tries}　·　
                {error
                  ? "INCIDENTE"
                  : current
                    ? "PASO " + (s.step + 1) + " DE " + m.steps.length
                    : s.done
                      ? "COMPLETADA"
                      : "RESULTADO"}
              </small>
              <progress
                style={{ width: "100%", accentColor: "#00806d" }}
                value={s.step}
                max={m.steps.length}
              />
              {error ? (
                <div className="problem">
                  <h2>{error[0]}</h2>
                  <p>{error[1]}</p>
                  <p>
                    Detén la práctica y avisa al docente. Sigue el protocolo de
                    tu laboratorio.
                  </p>
                </div>
              ) : (
                <>
                  <h2>{current ? current[1] : m.name}</h2>
                  {current ? (
                    <>
                      <p>{m.goal}</p>
                      <div className="note">
                        {previous ? previous[2] : current[2]}
                      </div>
                      {s.note && <p style={{ color: "#a53c12" }}>{s.note}</p>}
                      <details>
                        <summary style={{ cursor: "pointer" }}>
                          Ver todos los pasos
                        </summary>
                        {m.steps.map((item, j) => (
                          <p key={j}>
                            {j < s.step ? "✓" : j + 1}　{item[1]}
                          </p>
                        ))}
                      </details>
                    </>
                  ) : (
                    <>
                      <p>{previous[2]}</p>
                      <div className="note">{m.result}</div>
                      <p>{m.application}</p>
                      {s.done ? (
                        <>
                          <strong>✓ Respuesta correcta</strong>
                          <p>{m.quiz[m.answer + 1]}</p>
                          <button
                            className="primary"
                            onClick={() => {
                              choose((id + 1) % missions.length);
                              setZoom(false);
                            }}
                          >
                            Siguiente misión →
                          </button>
                        </>
                      ) : (
                        <>
                          <strong>{m.quiz[0]}</strong>
                          {m.quiz.slice(1).map((v, i) => (
                            <button
                              key={v}
                              style={{ width: "100%", marginTop: 7 }}
                              onClick={() => send(String(i))}
                            >
                              {v}
                            </button>
                          ))}
                          {s.wrong && (
                            <p>Revisa la observación y vuelve a responder.</p>
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
              <button
                style={{ marginTop: 15, width: "100%" }}
                className={error ? "primary" : ""}
                onClick={() => send("restart")}
              >
                {error ? "Reintentar desde el inicio" : "Reiniciar práctica"}
              </button>
              <LabJournal events={events} compact />
            </aside>
          </div>
          <footer>
            Simulación escolar · tiempos acelerados · bitácora automática en el
            cuaderno.
          </footer>
          {ghost && (
            <span
              style={{
                position: "fixed",
                left: ghost.x,
                top: ghost.y,
                transform: "translate(-50%,-80%)",
                background: "white",
                color: "#124",
                padding: 10,
                borderRadius: 12,
                pointerEvents: "none",
                boxShadow: "0 4px 20px #0003",
              }}
            >
              {icons[ghost.name] || (
                <img src={renders.bottle} alt="" width={46} />
              )}{" "}
              {ghost.name}
            </span>
          )}
        </>
      )}
    </dialog>
  );
}
export function LabJournal({
  events,
  compact = false,
}: {
  events: LabEvent[];
  compact?: boolean;
}) {
  const rows = React.useMemo(() => journal(events).rows, [events]);
  return (
    <section
      aria-label="Bitácora automática"
      style={{
        padding: 12,
        marginTop: 12,
        fontSize: 13,
        borderRadius: 12,
        background: "#fffef7",
        border: "1px solid #deddd1",
        color: "#243b4d",
      }}
    >
      <strong>Bitácora de investigación · {rows.length}</strong>
      {!rows.length && (
        <p>
          Al empezar una misión se registrarán los pasos, las observaciones y
          los resultados.
        </p>
      )}
      <div style={{ maxHeight: compact ? 150 : 460, overflowY: "auto" }}>
        {rows.map(({ id, at, detail, attempt, alert }, i) => (
          <div
            key={rows.length - i}
            style={{
              padding: "9px 0",
              borderBottom: "1px solid #cddce7",
              color: alert ? "#a22d14" : undefined,
            }}
          >
            <b>
              {missions[id].name} · Intento {attempt}
            </b>
            <div style={{ fontSize: 11, color: "#426c83" }}>
              {new Date(at).toLocaleString("es-CL")}
            </div>
            {detail}
          </div>
        ))}
      </div>
    </section>
  );
}
