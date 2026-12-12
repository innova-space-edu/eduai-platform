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
  [0, 215, 66],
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
  [4, 230, 390],
]
function position(t: number) {
  const i = route.findIndex((p) => p[0] >= t)
  if (i <= 0) return route[0].slice(1)
  const [a, x, y] = route[i - 1],
    [b, u, v] = route[i],
    f = (t - a) / (b - a)
  return [x + (u - x) * f, y + (v - y) * f]
}
const captions: Record<string, string[]> = {
  mouth: [
    "Los dientes trituran la comida.",
    "La saliva ayuda a formar el bolo.",
  ],
  esophagus: ["Una onda muscular empuja", "el bolo hacia el estómago."],
  stomach: [
    "El jugo gástrico y los movimientos",
    "de la pared forman el quimo.",
  ],
  small: [
    "Las vellosidades absorben nutrientes",
    "que pasan a la sangre o a la linfa.",
  ],
  ascending: [
    "Los residuos suben desde el ciego.",
    "El colon recupera agua y sales.",
  ],
  colon: ["El agua pasa a la sangre.", "Los residuos se vuelven más sólidos."],
  rectum: [
    "El recto almacena las heces hasta",
    "su expulsión a través del ano.",
  ],
  liver: [
    "El hígado produce bilis, que ayuda",
    "a dispersar las grasas en gotas.",
  ],
  gallbladder: [
    "Almacena la bilis y la libera",
    "cuando el quimo llega al duodeno.",
  ],
  pancreas: ["Envía enzimas y bicarbonato", "al duodeno por un conducto."],
}
function Process({ id, t }: { id: string; t: number }) {
  const f = t % 1,
    wave = Math.sin(f * 2 * Math.PI),
    particles = Array.from({ length: 8 }, (_, i) => i)
  const wall = "#b45252",
    pink = "#ffb099"
  if (id === "mouth")
    return (
      <g>
        {[1, -1].map((s) => (
          <g
            key={s}
            transform={`translate(0 ${s * (24 + 7 * wave)}) scale(1 ${s})`}
          >
            {particles.map((i) => (
              <rect
                key={i}
                x={-72 + i * 18}
                y="-12"
                width="17"
                height="22"
                rx="5"
                fill="white"
                stroke="#ae8270"
              />
            ))}
            <rect x="-78" y="1" width="156" height="12" rx="6" fill={wall} />
          </g>
        ))}
        {particles.map((i) => (
          <circle
            key={i}
            cx={(i - 3.5) * (12 - 4 * wave)}
            cy={Math.sin(i * 4) * 4}
            r={(i % 3) + 3}
            fill={i % 3 ? gold : "#309cd4"}
          />
        ))}
      </g>
    )
  if (id === "stomach")
    return (
      <g>
        <path
          d={`M-26 -41 V-19 C-5 -23 4 -48 40 -35 C87 -16 56 ${45 + wave * 6} 6 34 Q-43 20 -63 36 L-70 21 Q-28 6 -42 -18 V-41`}
          fill={pink}
          stroke={wall}
          strokeWidth="5"
        />
        {particles.map((i) => (
          <circle
            key={i}
            cx={10 + Math.cos(t * 6 + i * 2.4) * (16 + 3 * i)}
            cy={5 + Math.sin(t * 6 + i * 2.4) * 17}
            r={3 + (i % 4)}
            fill={i % 2 ? "#fff1af" : "#a24736"}
          />
        ))}
      </g>
    )
  if (id === "small")
    return (
      <g>
        {[-2, -1, 0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 32} 0)`}>
            <path
              d="M-16 34 Q-11 32 -11 -6 C-11 -38 11 -38 11 -6 Q11 32 16 34"
              fill={pink}
              stroke={wall}
              strokeWidth="2"
            />
            <path
              d="M-4 34 V-6 Q0 -22 4 -6 V34"
              stroke="#a7384d"
              strokeWidth="3"
              fill="none"
            />
            <circle
              cy={-39 + 72 * ((t + i * 0.37 + 1) % 1)}
              r="4"
              fill={gold}
              stroke="#915910"
            />
          </g>
        ))}
      </g>
    )
  if (["liver", "gallbladder", "pancreas"].includes(id)) {
    const bile = id !== "pancreas",
      color = bile ? "#578239" : "#c57814"
    return (
      <g>
        <path
          d="M-85 -30 Q-36 -57 -11 -25 L-25 -12 L-84 2Z"
          fill={bile ? "#a24d42" : "#efb248"}
        />
        {bile && (
          <ellipse cx="-42" cy="-9" rx={9 + 2 * wave} ry="15" fill={color} />
        )}
        <path
          d="M60 -34 C21 -34 21 32 66 32"
          stroke={wall}
          strokeWidth="24"
          fill="none"
        />
        <path
          d="M60 -34 C21 -34 21 32 66 32"
          stroke={pink}
          strokeWidth="17"
          fill="none"
        />
        <path d="M-42 -16 V0 H33" stroke={color} strokeWidth="7" fill="none" />
        {[0, 0.33, 0.66].map((i) => (
          <circle
            key={i}
            cx={-41 + 74 * ((t + i) % 1)}
            r="2.5"
            fill="#fff7c7"
          />
        ))}
        <text y="28" x="-39" fontSize="11" fill={color}>
          {bile ? "Bilis" : "Jugo pancreático"}
        </text>
      </g>
    )
  }
  const water = id === "colon" || id === "ascending"
  return (
    <g transform={water ? "rotate(-90)" : "rotate(0)"}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path
            d={`M26 -42 Q26 ${f * 68 - 54} 10 ${f * 68 - 42} T26 ${f * 68 - 15} V42`}
            fill="none"
            stroke={wall}
            strokeWidth="9"
          />
          {water &&
            [0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={34 + 43 * ((f + i / 3) % 1)}
                cy={i * 26 - 26}
                r="4"
                fill="#2799c1"
              />
            ))}
        </g>
      ))}
      <ellipse
        cy={f * 63 - 31}
        rx="12"
        ry="14"
        fill={id === "esophagus" ? gold : "#98613c"}
      />
    </g>
  )
}
export function DigestiveScene({ m }: { m: MathModel }) {
  const t = Math.min(4, Math.max(0, m.a + m.b)),
    index = t === 4 ? 6 : beats.findIndex((end) => end > t) - 1,
    phase = (t - beats[index]) / (beats[index + 1] - beats[index])
  const { focus, left, top, scale } = digestiveView(m.digestiveFocus)
  const active = focus ?? digestiveAtlas.find((p) => p.id === organs[index])!
  const button = (
    id: string,
    name: string,
    x: number,
    y: number,
    width: number,
    selected = false,
  ) => (
    <g
      key={id}
      data-digest-zoom={id}
      role="button"
      tabIndex={0}
      aria-label={id === "back" ? name : "Ampliar " + name}
      pointerEvents="all"
      style={{ cursor: "pointer" }}
    >
      <rect
        x={x - width / 2}
        y={y - 10}
        width={width}
        height="20"
        rx="6"
        fill={selected ? teal : "#fff"}
        stroke={selected ? teal : "#c1dcd9"}
      />
      <text
        x={x}
        y={y + 3.4}
        fontSize="10"
        fontWeight="600"
        fill={selected ? "white" : ink}
      >
        {name}
      </text>
    </g>
  )
  return (
    <g
      data-digestive-detail="true"
      data-organ={active.id}
      textAnchor="middle"
      fill={ink}
    >
      <text x="280" y="25" fontSize="17" fontWeight="700">
        Sistema digestivo · {focus ? active.title : "Recorrido del alimento"}
      </text>
      <svg
        x="10"
        y="41"
        width="312"
        height="277"
        viewBox="10 41 312 277"
        overflow="hidden"
      >
        <rect x="10" y="41" width="312" height="277" fill="white" />
        <g transform={`translate(${left} ${top}) scale(${scale})`}>
          <image href={digestiveImage} width="460" height="690" />
          {!focus &&
            [4, 3, 2, 1, 0].map((i) => {
              const [x, y] = position(Math.max(0, t - i * 0.007))
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={8 - i * 1.2}
                  fill={gold}
                  stroke={i ? "none" : "#803810"}
                  strokeWidth="2"
                  opacity={1 - i * 0.18}
                />
              )
            })}
        </g>
      </svg>
      {!focus &&
        digestiveAtlas.map((p) => {
          const x = p.side < 0 ? 55 : 277,
            name =
              p.id === "ascending"
                ? "Ascendente"
                : p.id === "small"
                  ? "I. delgado"
                  : p.id === "colon"
                    ? "I. grueso"
                    : p.title
          return (
            <g key={p.id}>
              <path
                d={`M${x} ${p.row} L${left + p.x * scale} ${top + p.y * scale}`}
                stroke={ink}
                strokeWidth=".85"
                opacity=".75"
              />
              {button(p.id, name, x, p.row, 86, p.id === active.id)}
            </g>
          )
        })}
      <rect
        x="332"
        y="72"
        width="216"
        height="246"
        rx="13"
        fill="white"
        stroke="#bddcd5"
      />
      <g transform="translate(440 0)">
        <text y="94" fontSize="10" fill={teal} fontWeight="700">
          {focus ? "FUNCIÓN DEL ÓRGANO" : `RECORRIDO   ·   ${index + 1} / 7`}
        </text>
        <text y="116" fontSize="16" fontWeight="700">
          {active.title}
        </text>
        <rect x="-96" y="126" rx="10" width="192" height="97" fill="#eff8f6" />
        <g transform="translate(0 175)">
          <Process id={active.id} t={Math.min(0.9999, phase)} />
        </g>
        {captions[active.id].map((line, i) => (
          <text key={i} y={245 + i * 15} fontSize="10.6">
            {line}
          </text>
        ))}
        {button(
          focus ? "back" : active.id,
          focus ? "← Volver al recorrido" : "＋ Ampliar órgano",
          0,
          292,
          153,
          true,
        )}
      </g>
      <text x="280" y="338" fontSize="10.5">
        {focus
          ? "Reproduce para observar la función · Esquema sin escala real"
          : "Toca un nombre o un punto para ampliar · Tiempo ilustrativo"}
      </text>
    </g>
  )
}
