import { digestiveBeats as beats } from "./demo-playback"
import React from "react"
import type { MathModel } from "./smart-math"
import { digestiveAtlas, digestiveView } from "./biology-hotspots"
import { digestiveImage } from "./atlas-digestive-asset"

const teal = "#076b60",
  ink = "#19384a",
  gold = "#ffbd39"
const organs = [
  "mouth",
  "esophagus",
  "stomach",
  "small",
  "ascending",
  "colon",
  "rectum",
]
// Each stop is also a beat in the teaching timeline.
const route = [
  [0, 188, 64],
  [0.13, 215, 66],
  [0.28, 225, 67],
  [0.42, 237, 72],
  [0.54, 233, 87],
  [1, 232, 137],
  [1.36, 234, 183],
  [1.52, 247, 206],
  [1.7, 264, 214],
  [1.84, 259, 232],
  [2, 245, 237],
  [2.12, 258, 222],
  [2.22, 257, 234],
  [2.35, 233, 238],
  [2.44, 215, 240],
  [2.5, 210, 256],
  [2.55, 218, 265],
  [2.6, 236, 266],
  [2.65, 240, 287],
  [2.7, 211, 288],
  [2.75, 205, 298],
  [2.8, 247, 302],
  [2.85, 257, 294],
  [2.9, 256, 315],
  [2.95, 238, 310],
  [3, 220, 311],
  [3.05, 207, 307],
  [3.1, 202, 320],
  [3.15, 214, 333],
  [3.2, 224, 322],
  [3.25, 249, 333],
  [3.3, 259, 324],
  [3.35, 227, 317],
  [3.4, 206, 317],
  [3.45, 186, 329],
  [3.55, 184, 270],
  [3.61, 194, 265],
  [3.68, 227, 279],
  [3.74, 251, 276],
  [3.8, 273, 261],
  [3.86, 275, 323],
  [3.91, 259, 346],
  [3.94, 232, 346],
  [3.97, 229, 371],
  [4, 230, 399],
]
function position(t: number) {
  const i = route.findIndex((p) => p[0] >= t)
  if (i <= 0) return route[0].slice(1)
  const [a, x, y] = route[i - 1],
    [b, u, v] = route[i],
    f = (t - a) / (b - a)
  return [x + (u - x) * f, y + (v - y) * f]
}
// Anatomical coordinates are shared by the overview and the live magnifier.
const notes: Record<string, string[]> = {
  mouth: [
    "Masticación",
    "Los dientes trituran el alimento.",
    "La saliva lo humedece y la lengua",
    "forma el bolo para tragarlo.",
  ],
  esophagus: [
    "Peristaltismo",
    "La pared se contrae detrás del bolo",
    "y se relaja delante de él. Esta onda",
    "lo empuja hasta el estómago.",
  ],
  stomach: [
    "Mezcla gástrica",
    "El estómago amasa el bolo con ácido",
    "y enzimas. La mezcla, llamada quimo,",
    "sale poco a poco hacia el duodeno.",
  ],
  liver: [
    "Producción de bilis",
    "El hígado produce bilis. En el intestino",
    "esta dispersa las grasas en gotas",
    "que las enzimas pueden atacar.",
  ],
  gallbladder: [
    "Liberación de bilis",
    "La vesícula concentra y guarda bilis.",
    "Al contraerse, la envía por un conducto",
    "hacia el duodeno.",
  ],
  pancreas: [
    "Secreción pancreática",
    "El páncreas envía al duodeno enzimas",
    "que digieren alimentos y bicarbonato",
    "que neutraliza la acidez del quimo.",
  ],
  small: [
    "Absorción de nutrientes",
    "La digestión continúa en el intestino.",
    "Las vellosidades captan nutrientes",
    "que pasan a la sangre o a la linfa.",
  ],
  ascending: [
    "Transporte y absorción",
    "Los residuos entran por el ciego.",
    "Las contracciones los hacen subir",
    "mientras se absorben agua y sales.",
  ],
  colon: [
    "Recuperación de agua",
    "El colon absorbe agua y sales.",
    "Al perder agua, los residuos se vuelven",
    "más sólidos y avanzan hacia el recto.",
  ],
  rectum: [
    "Almacenamiento y salida",
    "El recto se distiende al recibir heces.",
    "Durante la defecación, los esfínteres",
    "se relajan y permiten su salida.",
  ],
}
const segments = Array.from({ length: 9 }, (_, i) => i)
function Meal({ t, large = false }: { t: number; large?: boolean }) {
  const [x, y] = position(t),
    r = large ? 3.5 : 6.5
  return (
    <g data-digest-flow="meal">
      <circle cx={x} cy={y} r={r + 2} fill="#fff" opacity=".45" />
      {segments.map((i) => {
        const [u, v] = position(
          Math.max(0, t - i * (t < 0.44 ? 0.003 : t < 2.4 ? 0.008 : 0.002)),
        )
        const spread =
          t < 0.13 ? 1 : t < 0.44 ? 1.8 : t > 1.56 && t < 3.45 ? 1.6 : 0.6
        return (
          <circle
            key={i}
            cx={u + Math.sin(i * 4) * spread}
            cy={v + Math.cos(i * 4) * spread}
            r={r * (i === 0 ? 0.86 : 0.48 - i * 0.026)}
            fill={t > 3.8 ? "#b86526" : i % 2 ? "#fff29a" : gold}
            stroke={i === 0 ? "#82400b" : "#ffe593"}
            strokeWidth={large ? 0.45 : 0.9}
          />
        )
      })}
    </g>
  )
}
function Ducts({ id, f }: { id: string; f: number }) {
  const pancreas = id === "pancreas",
    liver = id === "liver"
  const path = pancreas
    ? [
        [264, 250],
        [251, 254],
        [232, 256],
        [220, 257],
        [211, 257],
      ]
    : liver
      ? [
          [188, 211],
          [204, 222],
          [218, 227],
          [217, 244],
          [211, 257],
        ]
      : [
          [192, 241],
          [202, 234],
          [217, 231],
          [217, 244],
          [211, 257],
        ]
  const color = pancreas ? "#0874bc" : "#388411"
  return (
    <g data-digest-flow={pancreas ? "enzymes" : "bile"}>
      <polyline
        points={path.join(" ")}
        fill="none"
        stroke="white"
        strokeWidth="3.3"
      />
      <polyline
        points={path.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
      />
      {segments.slice(0, 4).map((i) => {
        const a = ((i / 4 + f) % 1) * 4,
          j = Math.floor(a),
          [x, y] = path[j],
          [u, v] = path[j + 1]
        return (
          <circle
            key={i}
            cx={x + (u - x) * (a - j)}
            cy={y + (v - y) * (a - j)}
            r="1.65"
            fill={pancreas ? "#95faff" : "#daff48"}
            stroke={color}
            strokeWidth=".5"
          />
        )
      })}
    </g>
  )
}
function Action({ id, t, f }: { id: string; t: number; f: number }) {
  const [x, y] = position(t),
    wave = Math.cos(4 * Math.PI * f)
  if (!organs.includes(id)) return <Ducts id={id} f={f} />
  return (
    <g>
      {id === "mouth" &&
        [-1, 1].map((s) => (
          <path
            key={s}
            d={`M216 ${67 + s * (4 + wave)} q12 ${s * 3} 23 0`}
            stroke="#fff9df"
            fill="none"
            strokeWidth="1.3"
          />
        ))}
      {id === "esophagus" && (
        <g transform={`translate(${x} ${y - 8})`}>
          {[-1, 1].map((s) => (
            <path
              key={s}
              d={`M${s * 7} -6 Q${-s * 2} 0 ${s * 7} 6`}
              stroke="#fff4c2"
              strokeWidth="2"
              fill="none"
            />
          ))}
        </g>
      )}
      {id === "stomach" &&
        segments.map((i) => (
          <circle
            key={i}
            cx={261 + Math.cos(i + f * 9) * (6 + i)}
            cy={223 + Math.sin(i + f * 9) * 13}
            r="1.65"
            fill="#ffe590"
            stroke="#b05b15"
            strokeWidth=".45"
          />
        ))}
      {id === "small" && f < 0.28 && (
        <>
          <Ducts id="gallbladder" f={f * 4} />
          <Ducts id="pancreas" f={f * 4} />
        </>
      )}
      {["small", "ascending", "colon"].includes(id) &&
        segments.map((i) => {
          const a = (f * 3 + i / 9) % 1,
            angle = i * 2.4
          return (
            <circle
              key={i}
              cx={x + Math.cos(angle) * (5 + a * 12)}
              cy={y + Math.sin(angle) * (5 + a * 12)}
              r="2"
              opacity={1 - a * a}
              stroke="white"
              strokeWidth=".65"
              fill={id === "small" ? "#66ef93" : "#23cafa"}
            />
          )
        })}
      {id === "rectum" && (
        <ellipse
          cx="230"
          cy="386"
          rx={3 + f * 3}
          ry="2"
          stroke="white"
          fill="none"
        />
      )}
      <Meal t={t} large />
    </g>
  )
}
// Closed outlines in the same anatomical space as the atlas. Even-odd fill
// keeps the organ clear while fading nearby tissue, including the colon lumen.
const outline: Record<string, string> = {
  mouth: "M207 58 Q227 38 251 57 L248 79 Q232 91 211 79Z",
  esophagus:
    "M226 82 C231 132 216 183 246 213 L254 206 C231 183 242 117 239 82Z",
  stomach:
    "M239 202 Q250 210 260 198 C295 195 289 249 253 250 L215 244 Q208 238 218 232 Q254 232 239 202Z",
  liver:
    "M178 256 C163 189 196 184 235 190 Q274 189 272 200 Q259 195 250 204 L244 203 Q245 225 209 230 Q190 232 178 256Z",
  gallbladder: "M189 249 Q183 235 199 230 L212 231 Q203 250 189 249Z",
  pancreas:
    "M214 255 Q220 244 237 248 Q256 249 275 241 Q267 258 239 260 Q217 269 214 255Z",
  small:
    "M204 244 Q213 233 223 235 L223 243 Q208 265 234 260 L245 270 L244 278 Q266 268 266 298 L266 326 Q259 346 228 340 Q198 352 192 315 L192 279 Q212 284 226 281 L225 275 Q199 275 204 244Z",
  ascending:
    "M198 335 Q173 361 174 309 L176 273 Q178 249 200 262 L194 281 Q190 312 198 335Z",
  colon:
    "M176 339 Q172 316 177 270 Q181 249 205 262 Q232 278 258 255 Q282 238 282 279 L285 323 Q280 367 236 355 L222 357 Q220 336 243 337 Q268 342 266 311 L263 276 Q232 299 195 279 Q191 314 200 332 Q192 348 176 339Z",
  rectum:
    "M220 350 Q220 338 247 337 L247 355 Q238 354 234 389 Q230 398 226 389Z",
}
export function DigestiveScene({ m }: { m: MathModel }) {
  const t = Math.min(4, Math.max(0, m.a + m.b)),
    index = t >= 4 ? 6 : beats.findIndex((end) => end > t) - 1
  const progress = (t - beats[index]) / (beats[index + 1] - beats[index])
  const focus = digestiveAtlas.find((p) => p.id === m.digestiveFocus)
  const current = digestiveAtlas.find((p) => p.id === organs[index])!,
    active = focus ?? current
  const { id, cx, cy, height } = active,
    step = organs.indexOf(id)
  // A pinned organ replays its own function while the complete journey remains visible.
  const phase = focus ? (progress + 0.5) % 1 : progress
  const localTime =
    step < 0 ? t : beats[step] + phase * (beats[step + 1] - beats[step])
  const [action, ...lines] = notes[id],
    { left, top, scale } = digestiveView
  const h = focus ? 145 : 121,
    z = h / height
  const x = left + active.x * scale,
    y = top + active.y * scale
  const control = (
    key: string,
    label: string,
    x: number,
    y: number,
    w: number,
    on = false,
  ) => (
    <g
      data-digest-zoom={key}
      role="button"
      tabIndex={0}
      aria-label={label}
      pointerEvents="all"
      style={{ cursor: "pointer" }}
    >
      <rect
        x={x - w / 2}
        y={y - 10}
        width={w}
        height="20"
        rx="6"
        fill={on ? teal : "white"}
        stroke={on ? teal : "#c3dad9"}
      />
      <text
        x={x}
        y={y + 3.2}
        fontSize="9.5"
        fontWeight="600"
        fill={on ? "white" : ink}
      >
        {label}
      </text>
    </g>
  )
  return (
    <g
      data-digestive-detail="true"
      data-organ={id}
      textAnchor="middle"
      fill={ink}
    >
      <text x="280" y="25" fontSize="17" fontWeight="700">
        Sistema digestivo · Recorrido del alimento
      </text>
      <svg
        x="9"
        y="41"
        width="258"
        height="282"
        viewBox="9 41 258 282"
        overflow="hidden"
      >
        <rect x="9" y="41" width="258" height="282" fill="white" />
        <g transform={`translate(${left} ${top}) scale(${scale})`}>
          <image href={digestiveImage} width="460" height="690" />
          <path
            d={
              "M" +
              route
                .filter((p) => p[0] <= t)
                .map((p) => p.slice(1).join(" "))
                .join(" L") +
              " L" +
              position(t).join(" ")
            }
            stroke="#fff2ab"
            strokeDasharray="3 4"
            strokeWidth="1.7"
            fill="none"
          />
          {t >= 2.4 && t < 2.65 && (
            <>
              <Ducts id="gallbladder" f={progress * 4} />
              <Ducts id="pancreas" f={progress * 4} />
            </>
          )}
          <Meal t={t} />
        </g>
      </svg>
      {digestiveAtlas.map((p) => {
        const u = p.side < 0 ? 49 : 227,
          v = p.row
        const label =
          p.id === "ascending"
            ? "C. ascendente"
            : p.id === "small"
              ? "I. delgado"
              : p.id === "colon"
                ? "I. grueso"
                : p.title
        return (
          <g key={p.id}>
            <path
              d={`M${u} ${v} L${left + p.x * scale} ${top + p.y * scale}`}
              stroke={p.id === id ? teal : ink}
              strokeWidth=".8"
            />
            {control(p.id, label, u, v, 77, p.id === id)}
          </g>
        )
      })}
      <circle
        cx={x}
        cy={y}
        r="6"
        fill="none"
        stroke="white"
        strokeWidth="1.1"
      />
      <rect
        x="274"
        y="71"
        width="277"
        height="252"
        rx="10"
        fill="white"
        stroke="#b5d5d0"
      />
      <text
        x="412"
        y="88"
        fontSize={active.title.length + action.length > 31 ? 10.9 : 12.2}
        fontWeight="700"
        fill={teal}
      >
        {active.title} · {action}
      </text>
      <svg
        data-digest-section={id}
        x="280"
        y="94"
        width="265"
        height={h}
        viewBox={`0 0 265 ${h}`}
        preserveAspectRatio="none"
        overflow="hidden"
      >
        <g
          transform={`translate(${132.5 - cx * z} ${h / 2 - cy * z}) scale(${z})`}
        >
          <image href={digestiveImage} width="460" height="690" />
          <path
            d={"M0 0H460V690H0Z " + outline[id]}
            fill="#f3faf9"
            fillOpacity=".80"
            fillRule="evenodd"
          />
          <path
            d={outline[id]}
            stroke="#166663"
            strokeOpacity=".8"
            strokeWidth={1 / z}
            fill="none"
          />
          <Action id={id} f={phase} t={localTime} />
        </g>
      </svg>
      {lines.map((line, i) => (
        <text key={line} x="412" y={108 + h + 13 * i} fontSize="10.8">
          {line}
        </text>
      ))}
      {!focus && (
        <text x="412" y="276" fontSize="10" fill={teal} fontWeight="600">
          {step === 3
            ? "Ver también hígado, vesícula y páncreas"
            : step === 4 || step === 5
              ? "Azul · agua absorbida"
              : "Dorado · contenido del tubo digestivo"}
        </text>
      )}
      {control(
        focus ? "back" : id,
        focus ? "← Seguir el recorrido" : "Ampliar y fijar órgano",
        412,
        303,
        155,
        true,
      )}
      <text x="280" y="339" fontSize="10.5" fontWeight="600">
        {index + 1}/7 · {current.title} ·{" "}
        {focus
          ? step < 0
            ? "El alimento no entra en este órgano"
            : "Detalle fijado · ciclo ilustrativo"
          : "Selecciona un órgano para observar su función"}
      </text>
    </g>
  )
}
