import {
  order,
  closing,
  extras,
  seconds,
  journal,
  type LabEvent,
} from "./lab-missions";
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
.labwin .problem{background:#fff2e9;color:#942e16;padding:12px;border-radius:14px}
.labwin .pour{opacity:0;animation:labfade .25s ease-in, labpour 1.8s both}
@keyframes scatter{from{transform:translate(var(--dx),var(--dy)) rotate(0deg)}to{transform:var(--end) rotate(var(--turn))}}
.labwin .shard{animation:scatter .68s cubic-bezier(.19,.69,.26,1) both}
.labwin .splash{transform-box:fill-box;transform-origin:center;animation:labspread .65s both}
@keyframes labspread{from{transform:scale(.05)}to{transform:scale(1)}}
@keyframes labpour{0%,100%{opacity:0}15%,75%{opacity:1}}

.labwin .bubble{animation:labrise 2s linear infinite}
.labwin .reveal{animation:labfade 1.6s ease-out}
.labwin .gear{font-size:28px;height:48px;line-height:48px}
@keyframes tumble{from{transform:translateY(var(--drop)) rotate(-8deg);opacity:1}to{transform:translateY(0) rotate(66deg);opacity:1}}
@keyframes impactReveal{0%,98%{opacity:0}100%{opacity:1}}
.labwin .tumble{opacity:0;transform-box:fill-box;transform-origin:center;animation:tumble var(--travel) ease-in backwards}
.labwin .fall [data-glass]{animation:impactReveal var(--travel) both}
.labwin .fall .shard,.labwin .fall .splash{animation-delay:var(--travel)}
@keyframes labfall{from{transform:translateY(-55px)}to{transform:translateY(12px)}}
@keyframes labrise{from{transform:translateY(0);opacity:1}to{transform:translateY(-56px);opacity:0}}
@keyframes labfade{from{opacity:0}to{opacity:1}}
.labwin svg{width:100%;display:block;user-select:none}
.labwin .teach{transform-origin:-56px 60px;animation:pointing 4s infinite ease-in-out}
@keyframes pointing{50%{transform:rotate(8deg)}}
.labwin .flames,.labwin .shock{transform-box:fill-box;transform-origin:bottom center}
.labwin .shock{transform-origin:center;opacity:0;animation:blast .8s ease-out}
@keyframes blast{from{opacity:.95;transform:scale(.12)}to{opacity:0;transform:scale(1.6)}}
.labwin .flames{animation:ignite .3s ease-out backwards,firemove .45s ease-in-out alternate 8}
@keyframes ignite{from{transform:scale(0)}}
@keyframes firemove{to{transform:skewX(9deg) scaleY(.78)}}
.labwin textarea{display:block;width:100%;border:1px solid #8baab6;border-radius:10px;color:#123;background:repeating-linear-gradient(#fffef5 0 23px,#c1ddec 23px 24px);line-height:24px;margin:8px 0;padding:0 8px;resize:vertical}
.labwin .labgrid{align-items:start}
.labwin .labgrid>article{position:sticky;top:0}
@media(max-width:820px){.labwin .labgrid>article{position:static}}
@media(prefers-reduced-motion:reduce){.labwin *{animation:none!important}}
@media(max-width:820px){.labwin .labgrid{grid-template-columns:1fr;padding:7px}.labwin header,.labwin nav{padding:8px}.labwin select{max-width:100%}.labwin .tools button{font-size:11px}.labwin aside{padding:12px}.labwin .tools{gap:3px;padding:5px}}
`;
const icons: Record<string, string> = {
  Delantal: "🥼",
  Guantes: "🧤",
  Residuos: "♻",
  Lavar: "🚿",
  Guardar: "▦",
  Retirar: "🥼",
  Manos: "🧼",
  Gafas: "🥽",
  Lupa: "🔍",
  Tiempo: "⏱",
  Reposar: "⌛",
  Balanza: "⚖",
  Mezclar: "↻",
  Liberar: "🎈",
  Etiquetas: "▤",
  Detener: "⏹",
  Sensor: "°C",
  Clavos: "🔩",
};
const safety: Record<string, string> = {
  Vinagre:
    "Vinagre doméstico · evita salpicaduras en los ojos. No equivale al ácido acético concentrado.",
  Bicarbonato:
    "Bicarbonato de sodio · evita levantar polvo y el contacto ocular.",
  "CaCl₂":
    "Cloruro de calcio · riesgo de irritación ocular. Consulta la ficha de la solución utilizada.",
  "Na₂CO₃":
    "Carbonato de sodio · puede irritar los ojos. Revisa la concentración y su ficha de seguridad.",
  Extracto: "Extracto de col · no ingieras muestras del laboratorio.",
  Agua: "Agua · seca los derrames según el protocolo del laboratorio.",
  Clavos: "Clavos · precaución con las puntas.",
  Sal: "Cloruro de sodio · no es intercambiable con el cloruro de calcio. No añadas reactivos ajenos al protocolo.",
  Azúcar: "Sacarosa · no la pruebes. Mantén las muestras separadas.",
  Etiquetas:
    "No mezcles hipoclorito de sodio con vinagre ni con otros limpiadores. Lee la ficha de seguridad.",
};
function Tutor({
  fire,
  level,
  good,
}: {
  fire: boolean;
  level: number;
  good: boolean;
}) {
  return (
    <g transform="translate(682 127)" aria-label="Clara, tutora de química">
      <ellipse cy="-20" rx="48" ry="61" fill="#362b41" />
      <circle cx="34" cy="-62" r="25" fill="#362b41" />
      <path
        d="M-76 120L-69 53Q-64 22 0 17Q65 22 69 53L78 120Z"
        fill={level ? "#fafcff" : "#268682"}
        stroke="#a2c1d1"
        strokeWidth="3"
      />
      <path d="M-27 21L0 98L27 21" fill="#057f81" />
      <path
        d="M-35 28L-44 58L-24 61L-29 74L0 107L30 74L24 61L44 58L35 28"
        fill="none"
        stroke="#b3cfda"
        strokeWidth="3"
      />
      <rect x="-14" y="3" width="28" height="34" rx="9" fill="#c68159" />
      <ellipse cy="-23" rx="36" ry="43" fill="#efb28a" />
      <path
        d="M-39 -29 Q-34 -100 32 -59L41 -28Q8 -38 -9 -57Q-24 -33 -39 -29"
        fill="#362b41"
      />
      {[-1, 1].map((i) => (
        <g key={i}>
          {level >= 2 && (
            <rect
              x={i * 19 - 18}
              y="-36"
              width="36"
              height="24"
              rx="9"
              fill="#d3f5ff88"
              stroke="#275670"
              strokeWidth="3"
            />
          )}
          <circle cx={i * 16} cy="-24" r="4" fill="#283347" />
        </g>
      ))}
      <path
        d={
          fire
            ? "M-9 2Q0 -7 9 2"
            : good
              ? "M-12 -4Q0 13 12 -4Z"
              : "M-10 -3Q0 7 10 -3"
        }
        fill="none"
        stroke="#904842"
        strokeWidth="3"
      />
      <g className={fire ? "" : "teach"}>
        <path
          d="M-56 60L-89 98L-121 67"
          fill="none"
          stroke={level ? "#effaff" : "#268682"}
          strokeWidth="30"
          strokeLinecap="round"
        />
        <path
          d="M-121 69l-9 -21m8 23l12 -9"
          stroke={level >= 3 ? "#198bb5" : "#efb28a"}
          strokeWidth="14"
          strokeLinecap="round"
        />
      </g>
      <rect x="-56" y="104" width="112" height="26" rx="10" fill="#103c54" />
      <text y="122" textAnchor="middle" fontSize="14" fill="white">
        {good ? "¡Muy bien!" : "Prof. Clara"}
      </text>
    </g>
  );
}
function Fire() {
  return (
    <g pointerEvents="none">
      <circle
        className="shock"
        cx="400"
        cy="211"
        r="114"
        stroke="#fc9729"
        strokeWidth="14"
        fill="#ffc45488"
      />
      {[400, 430, 368, 548, 564].map((x, i) => (
        <g
          key={x}
          transform={`translate(${x} ${i < 3 ? 280 : 232}) scale(${i < 3 ? 1 : 0.56})`}
        >
          <g
            className="flames"
            style={{ animationDelay: i < 3 ? "0s" : ".5s" }}
          >
            <path
              fill="#f55317"
              d="M0 0Q-61 -5 -36 -89L-14 -55Q-33 -102 5 -147Q4 -93 29 -67L41 -96Q66 -3 0 0"
            />
            <path
              fill="#ffdd58"
              d="M0 0Q-30 -5 -14 -55L-4 -38L8 -84Q42 -10 0 0"
            />
          </g>
        </g>
      ))}
      <rect x="137" y="363" width="526" height="42" rx="12" fill="#9f2e17" />
      <text
        x="400"
        y="390"
        fill="white"
        fontSize="18"
        fontWeight="700"
        textAnchor="middle"
      >
        SIMULACRO · Incendio en la mesa y la manga
      </text>
    </g>
  );
}
type Pos = { x: number; y: number };
function Material({ name }: { name: string }) {
  if (name === "Gafas")
    return (
      <g stroke="#1e4860" strokeWidth="5" fill="#a4ebff">
        <path d="M-41 -30H41L36 2Q26 23 7 4L0 -6L-7 4Q-26 23 -36 2Z" />
        <path d="M-27 -19l9 10m33 -10l9 10" stroke="white" />
      </g>
    );
  if (name === "Sensor" || name === "Balanza")
    return (
      <g>
        {name === "Balanza" ? (
          <ellipse
            cy="-45"
            rx="39"
            ry="7"
            fill="#d7e5ec"
            stroke="#58768a"
            strokeWidth="3"
          />
        ) : (
          <path
            d="M39 0Q64 0 53 -21L46 -48"
            fill="none"
            stroke="#557182"
            strokeWidth="4"
          />
        )}
        <rect x="-40" y="-44" width="80" height="58" rx="10" fill="#33556b" />
        <rect x="-32" y="-35" width="64" height="25" rx="4" fill="#b6f8e1" />
        <text y="-17" textAnchor="middle" fontSize="15">
          {name === "Sensor" ? "°C" : "0.0 g"}
        </text>
        <circle cy="2" r="6" fill="#69e6d4" />
      </g>
    );
  if (name === "Lupa")
    return (
      <g stroke="#174361" strokeWidth="6">
        <path d="M9 -6L32 16" strokeWidth="12" strokeLinecap="round" />
        <circle cx="-8" cy="-21" r="23" fill="#a4e8ff" />
        <path d="M-21 -19Q-20 -31 -9 -33" stroke="white" fill="none" />
      </g>
    );
  if (name === "Delantal")
    return (
      <g stroke="#476f84" strokeWidth="2" fill="white">
        <path d="M-10 -44L-30 -34L-43 1L-29 5L-19 -16L-21 17H21L19 -16L29 5L43 1L30 -34L10 -44Z" />
        <path d="M-10 -44L0 -15L10 -44Z" fill="#1a917f" />
        <path d="M0 -15V17M6 -3h10v10H6Z" />
      </g>
    );
  if (name === "Guantes")
    return (
      <g>
        {[-1, 1].map((d) => (
          <path
            key={d}
            transform={"scale(" + d + " 1) translate(21 0) rotate(12)"}
            fill="#35acda"
            stroke="#135981"
            strokeWidth="2"
            d="M-10 16V5L-21 -15Q-21 -22 -16 -19L-11 -12V-36Q-8 -44 -5 -36V-20V-44Q-1 -50 2 -44V-20V-40Q6 -46 9 -40V-18V-33Q15 -40 16 -32V-8L11 6V16Z"
          />
        ))}
      </g>
    );
  if (icons[name])
    return (
      <text textAnchor="middle" y="3" fontSize="47" fill="#133e57">
        {icons[name]}
      </text>
    );
  return (
    <g>
      <rect
        x="-22"
        y="-24"
        width="44"
        height="42"
        rx="6"
        fill={
          name === "Extracto"
            ? "#823cbc"
            : name === "Vinagre"
              ? "#e3ab4c"
              : name === "Agua"
                ? "#74caec"
                : "#dee7ef"
        }
      />
      <image x="-38" y="-68" width="76" height="94" href={renders.bottle} />
      <rect x="-20" y="-16" width="40" height="25" fill="white" />
      <text
        y="2"
        fontSize="17"
        fontWeight="700"
        fill="#a32c27"
        textAnchor="middle"
      >
        {(
          {
            Sal: "NaCl",
            Azúcar: "Sac.",
            Agua: "H₂O",
            Vinagre: "Ac.",
            Bicarbonato: "Bic.",
            Extracto: "Col",
          } as Record<string, string>
        )[name] || "!"}
      </text>
    </g>
  );
}
function Room({
  progress,
  id,
  s,
  zoom,
  send,
}: {
  id: number;
  s: Attempt;
  zoom: boolean;
  progress: number;
  send: (name: string) => void;
}) {
  const end = closing(id),
    clean = s.step - end,
    prep = s.step < 3,
    working = !prep && clean < 0;
  const k = clean > 0 ? 0 : Math.max(0, s.step - 2),
    gas = (id === 0 && k >= 3) || (id === 1 && k === 3),
    twins = id === 3 || id === 4,
    balloon =
      id === 1
        ? k === 3
          ? progress
          : k === 4
            ? 1
            : k === 5
              ? 1 - progress
              : 0
        : 0;
  const level = clean >= 4 ? 0 : Math.min(3, s.step);
  const destination: Record<string, Pos> = {
    Delantal: { x: 684, y: 191 },
    Gafas: { x: 681, y: 105 },
    Guantes: { x: 556, y: 181 },
    Residuos: { x: 109, y: 123 },
    Lavar: { x: 76, y: 267 },
    Guardar: { x: 99, y: 90 },
    Retirar: { x: 680, y: 160 },
    Manos: { x: 76, y: 267 },
  };

  const liquid = (right: boolean) =>
    clean > 0
      ? "none"
      : id === 5
        ? k < 2
          ? "none"
          : "#87d0ec"
        : id === 6
          ? k >= 3
            ? "#87d0ec"
            : "none"
          : id === 4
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
  const current = missions[id].steps[s.step]?.[0],
    dest = destination[current];
  const items = prep
    ? ["Delantal", "Gafas", "Guantes", "Agua"]
    : clean >= 0
      ? ["Residuos", "Lavar", "Guardar", "Retirar", "Manos"]
      : [
          ...new Set([
            ...missions[id].steps.slice(3, end).map((a) => a[0]),
            ...extras[id],
          ]),
        ];
  const [positions, place] = useState<Record<string, Pos>>({});
  const [selected, select] = useState("");
  const [hint, setHint] = useState("");
  const moving = useRef<{
    name: string;
    pointer: number;
    start: Pos;
    origin: Pos;
    old: Pos;
  } | null>(null);
  const [impact, setImpact] = useState<Pos | null>(null);
  const crash = s.issue === "glass" ? impact : null;
  const travel = {
    "--travel": (crash ? Math.sqrt(350 - crash.y) / 27 : 0) + "s",
    "--drop": (crash?.y ?? 290) - 312 + "px",
  } as React.CSSProperties;
  const target = crash
    ? { x: crash.x, y: 240 }
    : (positions.vessel ?? { x: 400, y: 240 });
  const locked = !!s.issue || !current || progress < 1;
  const home = (name: string) => ({
    x: ((items.indexOf(name) + 0.5) * 800) / items.length,
    y: 496,
  });
  function focus(name: string) {
    select(name);
    setHint("");
  }
  function applyTool(name: string) {
    if (!name || locked) return;
    send(name);
    select("");
    setHint("");
    place((p) =>
      name === current && ["Guantes", "Guardar", "Residuos"].includes(name)
        ? {}
        : { ...p, [name]: home(name) },
    );
  }
  function position(e: React.PointerEvent<SVGGElement>) {
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse(),
    );
    return { x: point.x, y: point.y };
  }
  function control(name: string) {
    const vessel = name === "vessel",
      old = positions[name] ?? (vessel ? target : home(name));
    function activate() {
      if (vessel) {
        if (selected) applyTool(selected);
        else setHint("Selecciona primero un material de la mesa.");
      } else focus(name);
    }
    return {
      tabIndex: locked ? -1 : 0,
      role: "button",
      "aria-label": vessel ? "Montaje" : name,
      "aria-disabled": locked,
      style: {
        ...(vessel ? travel : {}),
        cursor: locked ? "default" : "grab",
        touchAction: "none",
        outlineOffset: "3px",
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (!locked && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          activate();
        }
      },
      onPointerDown: (e: React.PointerEvent<SVGGElement>) => {
        if (locked || e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const start = position(e);
        moving.current = {
          name,
          pointer: e.pointerId,
          start,
          origin: old,
          old,
        };
        if (!vessel) focus(name);
      },
      onPointerMove: (e: React.PointerEvent<SVGGElement>) => {
        const p = moving.current;
        if (p?.pointer !== e.pointerId || p.name !== name) return;
        const q = position(e);
        const x = Math.max(50, Math.min(750, p.origin.x + q.x - p.start.x)),
          y = Math.max(90, Math.min(504, p.origin.y + q.y - p.start.y));
        place((v) => ({ ...v, [name]: { x, y } }));
      },
      onPointerCancel: () => {
        const p = moving.current;
        if (p) place((v) => ({ ...v, [name]: p.old }));
        moving.current = null;
      },
      onPointerUp: (e: React.PointerEvent<SVGGElement>) => {
        const p = moving.current;
        if (p?.pointer !== e.pointerId || p.name !== name) return;
        moving.current = null;
        const q = position(e),
          dx = q.x - p.start.x,
          dy = q.y - p.start.y;
        const put = (pos: Pos) => place((v) => ({ ...v, [name]: pos }));
        if (Math.hypot(dx, dy) < 8) {
          put(p.old);
          activate();
          return;
        }
        if (
          vessel &&
          dest &&
          clean >= 0 &&
          clean < 3 &&
          Math.hypot(q.x - dest.x, q.y - dest.y) < 94
        ) {
          put(p.old);
          applyTool(current);
          return;
        }
        if (
          !vessel &&
          destination[name] &&
          Math.hypot(q.x - destination[name].x, q.y - destination[name].y) <
            (name === "Gafas" ? 51 : 71)
        ) {
          put(p.old);
          applyTool(name);
          return;
        }
        if (!vessel && destination[name] && q.y < 265) {
          put(p.old);
          setHint("Acerca el objeto al lugar señalado por Clara.");
          return;
        }
        if (vessel && (q.y < 130 || q.x < 29 || q.x > 771 || q.y > 551)) {
          put(p.old);
          setImpact({
            x: Math.min(704, Math.max(96, q.x)),
            y: Math.min(290, Math.max(55, q.y)),
          });
          send("glass");
          return;
        }
        if (q.x < 29 || q.x > 771 || q.y > 551) {
          put(p.old);
          if (!vessel && icons[name]) {
            setHint("Deja el instrumento sobre la mesa, lejos del borde.");
            return;
          }
          send("spill");
          return;
        }
        if (vessel) {
          if (q.y < 160 && k > 1) {
            put(p.old);
            send("spill");
            return;
          }
          put({
            x: Math.max(
              twins ? 228 : 160,
              Math.min(twins ? 572 : 640, p.old.x + dx),
            ),
            y: Math.max(206, Math.min(273, p.old.y + dy)),
          });
          return;
        }
        if (
          Math.abs(q.x - target.x) < (twins ? 188 : 94) &&
          Math.abs(q.y - target.y) < 133
        ) {
          if (
            twins &&
            ((((id === 3 && name === "Agua") ||
              (id === 4 && name === "Bicarbonato")) &&
              q.x < target.x) ||
              (id === 4 && name === "Vinagre" && q.x > target.x))
          ) {
            put(p.old);
            setHint("Revisa qué vaso indica la tutora.");
            return;
          }
          if (destination[name]) {
            put(p.old);
            setHint("Busca el círculo de destino.");
            return;
          }
          applyTool(name);
          return;
        }
        const next = {
          x: Math.max(57, Math.min(743, p.old.x + dx)),
          y: Math.min(501, Math.max(284, p.old.y + dy)),
        };
        if (
          items.some(
            (n) =>
              n !== name &&
              Math.abs((positions[n] ?? home(n)).x - next.x) < 94 &&
              Math.abs((positions[n] ?? home(n)).y - next.y) < 100,
          ) ||
          (Math.abs(next.x - target.x) < (twins ? 215 : 137) &&
            Math.abs(next.y - target.y) < 190)
        ) {
          put(p.old);
          setHint("Ese espacio está ocupado. Busca una zona libre.");
          return;
        }
        put(next);
        setHint("Material colocado. Arrástralo al montaje para usarlo.");
      },
    };
  }
  return (
    <>
      <svg
        viewBox="0 0 800 565"
        role="group"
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
        {s.alerted ? (
          <g className="reveal">
            <rect
              x="594"
              y="129"
              width="198"
              height="98"
              rx="12"
              fill="#065c58"
            />
            <text
              x="693"
              y="168"
              textAnchor="middle"
              fill="white"
              fontSize="17"
            >
              Clara sigue el
            </text>
            <text
              x="693"
              y="194"
              textAnchor="middle"
              fill="white"
              fontSize="17"
            >
              protocolo de seguridad
            </text>
          </g>
        ) : (
          <Tutor
            level={level}
            good={!!s.done || (!s.issue && !s.note && s.step > 0)}
            fire={!!s.issue || !!s.note}
          />
        )}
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
        <g display="none">
          <rect x="-48" y="51" width="95" height="13" rx="6" fill="#30465a" />
          <path d="M0 53V-109M-42 -56H39" stroke="#536c78" strokeWidth="8" />
          <path d="M-3 53V-109M-42 -59H39" stroke="white" strokeWidth="2" />
        </g>
        <rect x="216" y="14" width="368" height="54" rx="10" fill="#143750" />
        <text
          x="400"
          y="47"
          fill="white"
          fontSize={Math.min(
            19,
            600 / (missions[id].steps[s.step]?.[1].length || 20),
          )}
          textAnchor="middle"
          fontWeight="600"
        >
          {s.issue
            ? "⚠ " + incidents[s.issue][0]
            : s.done
              ? "✓   Misión completada"
              : progress < 1
                ? "Observa el cambio…"
                : s.step === 0
                  ? "Viste a Clara con el delantal."
                  : missions[id].steps[s.step]?.[1] || "Observa el resultado"}
        </text>
        {crash && (
          <g
            pointerEvents="none"
            transform={"translate(" + crash.x + " 312)"}
            style={travel}
          >
            <image
              className="tumble"
              href={id <= 1 ? renders.flask : renders.glass}
              x="-85"
              y="-104"
              width="170"
              height="208"
            />
          </g>
        )}
        {moving.current?.name === "vessel" && target.y < 200 && !s.issue && (
          <ellipse
            pointerEvents="none"
            cx={target.x}
            cy="355"
            rx={Math.max(26, target.y * 0.42)}
            ry="12"
            fill="#12354a44"
          />
        )}
        <g
          data-vessel=""
          className={s.issue === "glass" ? "fall" : ""}
          opacity={clean >= 3 && !s.issue ? 0 : 1}
          pointerEvents={clean >= 3 ? "none" : undefined}
          {...control("vessel")}
          transform={`translate(${target.x} ${target.y}) scale(${zoom ? 1.13 : 0.87}) translate(-400 -240)`}
        >
          <rect
            x={twins ? 220 : 302}
            y="108"
            width={twins ? 360 : 196}
            height="270"
            rx="26"
            fill="transparent"
            stroke={selected ? "#017562" : "none"}
            strokeWidth="4"
            strokeDasharray="10 7"
          />
          {id === 5 && k >= 3 && (
            <g>
              <path d="M408 128L418 274" stroke="#456373" strokeWidth="8" />
              <rect
                x="349"
                y="95"
                width="120"
                height="40"
                rx="8"
                fill="#143750"
              />
              <text
                x="409"
                y="122"
                fill="white"
                fontSize="22"
                textAnchor="middle"
              >
                {(20 + 8 * (k === 4 ? progress : k > 4 ? 1 : 0))
                  .toFixed(1)
                  .replace(".", ",") + " °C"}
              </text>
            </g>
          )}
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
              <rect
                x="341"
                y="344"
                width="118"
                height="30"
                rx="4"
                fill="#b4fff0"
              />
              <text
                x="400"
                y="367"
                fontFamily="monospace"
                fontSize="21"
                textAnchor="middle"
              >
                {k < 2
                  ? "— g"
                  : k === 5
                    ? (150 - 0.4 * progress).toFixed(1).replace(".", ",") + " g"
                    : "150,0 g"}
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
                <g
                  key={i}
                  transform={`translate(${x} ${id === 1 ? 206 : 223})`}
                >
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
                          opacity={progress}
                          stroke="#b34e21"
                          strokeWidth="15"
                          strokeDasharray="22 4 5 3"
                        />
                      )}
                    </g>
                  )}
                  <g key={k} className="reveal">
                    <path
                      d={
                        id <= 1
                          ? "M-70 94H70L44 31H-44Z"
                          : "M-65 96H65L69 0H-69Z"
                      }
                      fill={liquid(!!i)}
                      opacity=".81"
                    />
                    {id === 2 && k === 4 && (
                      <>
                        <ellipse
                          cy="89"
                          rx="66"
                          ry={12 * progress}
                          fill="white"
                        />
                        {Array.from({ length: 40 }, (_, j) => (
                          <circle
                            key={j}
                            cx={Math.sin(j * 43) * 61}
                            cy={
                              ((j * 17) % 80) * (1 - progress) + 85 * progress
                            }
                            r="3"
                            fill="white"
                          />
                        ))}
                      </>
                    )}
                    {id === 0 && k === 3 && (
                      <g fill="#f6ffff" opacity=".94">
                        {Array.from({ length: 48 }, (_, j) => (
                          <circle
                            key={j}
                            cx={Math.sin(j * 7) * (19 + (12 * (j % 5)) / 5)}
                            cy={43 - (j % 15) * 6 * Math.sin(progress * 2.6)}
                            r={5 + 2 * Math.sin(j)}
                            stroke="#b0d8e2"
                          />
                        ))}
                      </g>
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
                        cy={-123 - 14 * balloon}
                        rx={23 + 45 * balloon}
                        ry={13 + 44 * balloon}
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
                          ? k >= 4
                            ? "Con bicarbonato"
                            : "Vaso de base"
                          : k >= 3
                            ? "Con vinagre"
                            : "Vaso de ácido"
                        : id === 2
                          ? "Precipitación"
                          : id === 1
                            ? "Sistema"
                            : id === 5
                              ? "Disolución"
                              : id === 6
                                ? "Vaso"
                                : "Matraz"}
                  </text>
                </g>
              ))
            )}
          </g>
          {id === 0 && k === 4 && !s.issue && (
            <g className="reveal" transform="translate(415 250)">
              <path
                d="M35 35L90 93"
                stroke="#164764"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <circle
                r="56"
                fill="#aee6ff50"
                stroke="#327087"
                strokeWidth="7"
              />
              {[0, 1, 2, 3, 4].map((j) => (
                <circle
                  key={j}
                  cx={29 * Math.cos(1.25 * j)}
                  cy={29 * Math.sin(1.25 * j)}
                  r={7 + j}
                  fill="#ffffff9a"
                  stroke="white"
                />
              ))}
            </g>
          )}
          {k > 1 && !s.issue && !icons[missions[id].steps[s.step - 1]?.[0]] && (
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
          {(s.issue === "spill" || s.issue === "eyes") && (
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
        </g>
        <rect y="422" width="800" height="143" fill="url(#lab1)" />
        <path d="M0 558H800" stroke="#2d5267" strokeWidth="14" />
        {dest && !s.issue && (
          <g
            data-destination={current}
            onClick={() => {
              if (selected && !locked) applyTool(selected);
            }}
            style={{ cursor: "pointer" }}
            transform={`translate(${dest.x} ${dest.y})`}
          >
            <circle
              r="45"
              fill="#36eabe22"
              stroke="#04a67f"
              strokeWidth="4"
              strokeDasharray="9 5"
            />
            {clean >= 0 && clean < 3 && (
              <>
                <rect
                  x="-66"
                  y="-14"
                  width="132"
                  height="29"
                  fill="#125479"
                  rx="10"
                />
                <text y="6" textAnchor="middle" fill="white" fontSize="16">
                  {current}
                </text>
              </>
            )}
          </g>
        )}
        {(clean === 2 || clean === 5) && progress < 1 && (
          <g>
            {Array.from({ length: 18 }, (_, j) => (
              <circle
                key={j}
                cx={86 + 14 * Math.sin(j)}
                cy={216 + ((j * 13 + progress * 290) % 86)}
                r="5"
                fill="#adf5ff"
              />
            ))}
          </g>
        )}
        {clean >= 3 && (
          <image x="70" y="60" width="63" height="92" href={renders.glass} />
        )}
        {items.map((name) => {
          const p = positions[name] ?? home(name),
            active = selected === name,
            next = !working && current === name;
          return (
            <g
              key={name}
              data-tool={name}
              {...control(name)}
              aria-pressed={active}
              transform={`translate(${p.x} ${p.y})`}
            >
              <ellipse rx="43" ry="9" cy="19" fill="#18394b36" />
              <rect
                x="-51"
                y="-67"
                width="102"
                height="118"
                rx="15"
                fill={active ? "#ecffff80" : "transparent"}
                stroke={active ? "#176a94" : next ? "#00675f" : "none"}
                strokeWidth="3"
                strokeDasharray={active ? "" : "6 5"}
              />
              <Material name={name} />
              <rect
                x="-51"
                y="23"
                width="102"
                height="27"
                rx="9"
                fill={next ? "#00675f" : "#fcfeff"}
              />
              <text
                y="42"
                textAnchor="middle"
                fontSize="15"
                fontWeight="600"
                fill={next ? "white" : "#103b55"}
              >
                {name}
              </text>
            </g>
          );
        })}
        {s.issue === "fire" && !s.alerted && <Fire />}
        {s.alerted && (
          <g className="reveal">
            <rect
              x="145"
              y="350"
              width="510"
              height="58"
              rx="14"
              fill="#123d58"
            />
            <text
              x="400"
              y="385"
              textAnchor="middle"
              fill="white"
              fontSize="18"
            >
              Alerta activada · práctica suspendida
            </text>
          </g>
        )}
      </svg>
      <div style={{ padding: "10px 16px", fontSize: 14 }}>
        <b>Clara · </b>
        {s.issue
          ? "Práctica detenida. Lee la advertencia antes de reiniciar."
          : hint ||
            (!current
              ? "Escribe qué observaste y qué evidencia apoya tu conclusión."
              : selected
                ? "Arrastra al recipiente o tócalo para aplicar. Suelta sobre la mesa para dejar el material."
                : "Elige el material correcto. Arrástralo al destino o selecciónalo y toca Usar.")}
        {!locked && safety[selected || current || ""] && (
          <div
            role="status"
            style={{
              marginTop: 8,
              borderRadius: 9,
              padding: 9,
              background: "#fff4d8",
              color: "#804313",
            }}
          >
            ⚠ {safety[selected || current || ""]}
          </div>
        )}
        {selected && !locked && (
          <button style={{ marginTop: 7 }} onClick={() => applyTool(selected)}>
            Usar {selected}
          </button>
        )}{" "}
        <button
          onClick={() => {
            place({});
            select("");
            setHint("");
          }}
        >
          Ordenar mesa
        </button>
      </div>
    </>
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
  const dialog = useRef<HTMLDialogElement>(null);
  const [id, choose] = useState(
      events.filter((e) => e.v === 2).at(-1)?.id ?? 6,
    ),
    [zoom, setZoom] = useState(false),
    { records } = React.useMemo(() => journal(events), [events]);
  const [drafts, write] = useState<Record<string, string>>({});
  const [kind, setKind] = useState("Hipótesis");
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
  const last = [...events]
    .reverse()
    .find((e) => e.id === id && e.v === 2 && e.key !== "nota");
  const duration = seconds(id, s.step);
  const [clock, tick] = useState(0);
  const progress =
    duration && last && last.key === previous?.[0] && !s.issue
      ? Math.max(0, Math.min(1, (clock - last.at) / (duration * 1000)))
      : 1;
  useEffect(() => {
    if (!open || progress >= 1) return;
    const timer = setInterval(() => tick(Date.now()), 45);
    return () => clearInterval(timer);
  }, [open, progress < 1]);
  const send = (key: string) => {
    record({ v: 2, id, key, at: Date.now() });
    if (key === "restart") setKind("Hipótesis");
    else if (
      key === "alerta" ||
      extras[id].includes(key) ||
      key === "glass" ||
      key === "spill" ||
      (s.step < 3 && key !== current?.[0])
    )
      setKind("Seguridad");
    else if (key === current?.[0])
      setKind(s.step + 1 >= closing(id) ? "Conclusión" : "Observación");
  };
  const draftKey = id + "-" + s.tries + "-" + kind;
  const draft = drafts[draftKey] || "";
  const prompts: Record<string, string> = {
    Hipótesis: "Creo que… porque…",
    Observación: "Al usar… observé…",
    Conclusión: "La evidencia indica que…",
    Seguridad: "El riesgo fue… Para evitarlo…",
  };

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
              {order.map((i, idx) => (
                <option key={i} value={i}>
                  {records[i].done ? "✓ " : ""}0{idx + 1} · {missions[i].name}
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
              <Room
                progress={progress}
                key={id + "-" + s.tries}
                id={id}
                s={s}
                zoom={zoom}
                send={send}
              />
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
                  {s.issue === "fire" &&
                    (s.alerted ? (
                      <strong>
                        Alerta registrada. No regreses al área hasta recibir
                        autorización.
                      </strong>
                    ) : (
                      <button
                        className="primary"
                        onClick={() => send("alerta")}
                      >
                        Dar la alerta y pedir ayuda
                      </button>
                    ))}
                  <p>
                    Detén la práctica y avisa al docente. Sigue el protocolo de
                    tu laboratorio.
                  </p>
                </div>
              ) : (
                <>
                  <h2>
                    {progress < 1
                      ? "Observa el proceso"
                      : current
                        ? current[1]
                        : m.name}
                  </h2>
                  {duration > 0 && (
                    <div
                      data-clock=""
                      style={{
                        background: "#124452",
                        padding: 10,
                        borderRadius: 10,
                        color: "white",
                      }}
                    >
                      {id === 3 && s.step === 6
                        ? "Día virtual " + Math.floor(progress * 5)
                        : "Tiempo didáctico · " +
                          (progress * duration).toFixed(1) +
                          " / " +
                          duration +
                          " s"}
                      <progress
                        value={progress}
                        max={1}
                        style={{ width: "100%" }}
                      />
                    </div>
                  )}
                  {current ? (
                    <>
                      <p>{m.goal}</p>
                      <div className="note">
                        {previous
                          ? previous[2]
                          : "Primero equipa a Clara. Arrastra el delantal al torso, las gafas al rostro y los guantes a la mano."}
                      </div>
                      {s.step >= closing(id) && <p>{m.result}</p>}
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
                      {progress < 1 ? null : s.done ? (
                        <>
                          <strong>✓ Respuesta correcta</strong>
                          <p>
                            Clara · ¡Excelente trabajo! Observaste el proceso y
                            dejaste el laboratorio en orden.
                          </p>
                          <p>{m.quiz[m.answer + 1]}</p>
                          <button
                            className="primary"
                            onClick={() => {
                              choose(
                                order[(order.indexOf(id) + 1) % order.length],
                              );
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
                disabled={s.issue === "fire" && !s.alerted}
                onClick={() => send("restart")}
              >
                {error ? "Reintentar desde el inicio" : "Reiniciar práctica"}
              </button>
              <form
                className="note"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  record({
                    v: 2,
                    id,
                    key: "nota",
                    at: Date.now(),
                    text: kind + " · " + draft.trim(),
                  });
                  write((v) => ({ ...v, [draftKey]: "" }));
                }}
              >
                <label htmlFor="labentry">
                  <strong>Escribir en la bitácora</strong>
                </label>
                <select
                  aria-label="Tipo de registro"
                  style={{ width: "100%", marginTop: 8 }}
                  value={kind}
                  onChange={(e) => setKind(e.target.value)}
                >
                  {Object.keys(prompts).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
                <p style={{ fontSize: 13 }}>
                  {kind === "Hipótesis"
                    ? "Antes de empezar, predice un cambio y explica por qué."
                    : kind === "Observación"
                      ? "Describe lo que viste. Incluye medidas y unidades si las hay."
                      : kind === "Conclusión"
                        ? "Compara tu predicción con una evidencia de la mesa."
                        : "Explica qué acción fue insegura y cómo la evitarías."}
                </p>
                <textarea
                  id="labentry"
                  rows={3}
                  maxLength={600}
                  placeholder={prompts[kind]}
                  value={draft}
                  onChange={(e) => {
                    const value = e.target.value;
                    write((v) => ({ ...v, [draftKey]: value }));
                  }}
                />
                <button className="primary" disabled={!draft.trim()}>
                  Guardar registro
                </button>
              </form>
              <LabJournal events={events} compact />
            </aside>
          </div>
          <footer>
            Simulación escolar · tiempos acelerados · bitácora automática en el
            cuaderno.
          </footer>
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
  const rows = React.useMemo(
    () =>
      journal(events).rows.sort((a, b) => Number(b.manual) - Number(a.manual)),
    [events],
  );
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
        {rows.map(
          ({ title, archive, manual, at, detail, attempt, alert }, i) => (
            <div
              key={rows.length - i}
              style={{
                background: manual ? "#dbf8ed" : undefined,
                padding: "9px 4px",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                borderBottom: "1px solid #cddce7",
                color: alert ? "#a22d14" : undefined,
              }}
            >
              <b>
                {manual ? "✎ Mi bitácora · " : alert ? "⚠ Incidente · " : ""}
                {title} · Intento {attempt}
                {archive ? " · anterior" : ""}
              </b>
              <div style={{ fontSize: 11, color: "#426c83" }}>
                {new Date(at).toLocaleString("es-CL")}
              </div>
              {detail}
            </div>
          ),
        )}
      </div>
    </section>
  );
}
