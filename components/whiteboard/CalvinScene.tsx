import React from "react"
import { SceneText } from "./model-visuals"
import type { MathModel } from "./smart-math"

const ink = "#173944",
  teal = "#006c5d",
  gold = "#924900",
  blue = "#165d9b"
const stages = [
  {
    name: "Fijación",
    color: teal,
    lines: ["La rubisco une 3 CO₂ a", "3 RuBP y se forman", "6 moléculas de 3-PGA."],
  },
  {
    name: "Reducción",
    color: blue,
    lines: ["Con 6 ATP y 6 NADPH,", "los 6 3-PGA se convierten", "en 6 moléculas de G3P."],
  },
  {
    name: "Regeneración",
    color: gold,
    lines: ["Se usan 3 ATP para", "reorganizar 5 G3P y", "recuperar las 3 RuBP."],
  },
]
const label = (text: string, x: number, y: number, size = 12, color = ink, available = 150, weight = 600) => (
  <SceneText {...{ text, x, y, size, color, available, weight }} />
)
const point = (angle: number, r = 80) => [
  163 + r * Math.cos((angle * Math.PI) / 180),
  187 + r * Math.sin((angle * Math.PI) / 180),
]
export function calvinFrame(d: number) {
  const t = Math.max(0, Math.min(1, d)) * 3,
    stage = Math.min(2, Math.floor(t))
  return { stage, phase: t - stage }
}
export function CalvinScene({ model: m, uid, rate }: { model: MathModel; uid: string; rate: number }) {
  const { stage, phase } = calvinFrame(m.d),
    active = rate > 0,
    color = stages[stage].color
  const paint = (n: number) => "url(#" + uid + "-calvin-" + n + ")"
  const carbon = (x: number, y: number, count: number, tone = 0) => (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={(i - (count - 1) / 2) * 9} r="5" fill={paint(tone)} stroke="white" strokeWidth=".8" />
      ))}
    </g>
  )
  function pool(x: number, y: number, name: string, count: number, tone: number) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <rect x="-42" y="-22" width="84" height="44" rx="12" fill="white" stroke="#b7d3d4" />
        {label(name, 0, -4, 13, ink, 78, 700)}
        {carbon(0, 10, count, tone)}
      </g>
    )
  }
  return (
    <g
      data-calvin-detail="true"
      data-calvin-stage={stage}
      data-active={active}
      data-metabolism-process="photosynthesis"
      data-biology-atlas="photosynthesis"
    >
      <defs>
        {["#078873", "#2278bf", "#ce7105", "#d64133"].map((v, i) => (
          <radialGradient key={v} id={uid + "-calvin-" + i} cx="32%" cy="22%" r="80%">
            <stop stopColor="#fff" />
            <stop offset=".44" stopColor={v} />
            <stop offset="1" stopColor="#153344" />
          </radialGradient>
        ))}
      </defs>
      {label("Ciclo de Calvin", 190, 26, 19, ink, 310, 700)}
      <g
        data-calvin-action="back"
        role="button"
        tabIndex={0}
        aria-label="Volver a la planta"
        style={{ cursor: "pointer" }}
      >
        <rect x="378" y="7" width="161" height="25" rx="10" fill={teal} />
        {label("←  Volver a la planta", 458, 24, 12, "white")}
      </g>
      {label(
        active
          ? "Estroma del cloroplasto"
          : !m.a
            ? "Sin luz · falta energía"
            : !m.c
              ? "Sin agua · falta energía"
              : "Sin CO₂ · sin fijación",
        166,
        54,
        13,
        active ? teal : "#a5391a",
        300,
        700,
      )}
      <rect x="11" y="68" width="326" height="235" rx="14" fill="#fff" stroke="#c5ddd6" />
      <circle cx="163" cy="187" r="80" fill="#f5fbf9" stroke="#e6efed" strokeWidth="15" />
      {stages.map(({ color: c }, i) => {
        const start = -150 + i * 120,
          [x, y] = point(start),
          [X, Y] = point(start + 120)
        const selected = active && stage === i,
          angle = start + 120 * phase
        const [u, v] = point(angle)
        const [ax, ay] = point(start + (i === 0 ? 78 : 60))
        return (
          <g key={i} opacity={selected ? 1 : 0.46}>
            <path
              d={`M${x} ${y}A80 80 0 0 1 ${X} ${Y}`}
              stroke={c}
              strokeWidth={selected ? 9 : 5}
              fill="none"
              strokeLinecap="round"
            />
            <path
              transform={`translate(${ax} ${ay}) rotate(${start + (i === 0 ? 78 : 60) + 90})`}
              d="M-7 -10L11 0 -7 10Z"
              fill={c}
              stroke="white"
            />
            {selected && (
              <g data-carbon-motion="true" transform={`translate(${u} ${v}) rotate(${angle + 90})`}>
                {carbon(0, 0, (i === 0 && phase < 0.5) || (i === 2 && phase > 0.62) ? 5 : 3, i)}
              </g>
            )}
          </g>
        )
      })}
      {label("3 CO₂", 163, 84, 13, teal, 80, 700)}
      <path d="M163 87V105" stroke={teal} strokeWidth="2.6" />
      <path d="M157 99l6 9 6-9" fill={teal} />
      {active &&
        stage === 0 &&
        [0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={153 + i * 10}
            cy={91 + 8 * Math.min(1, phase * 2)}
            r="4"
            fill={paint(3)}
            stroke="white"
            opacity={Math.min(1, phase * 8, Math.max(0, (0.54 - phase) * 10))}
          />
        ))}
      {pool(94, 147, "3 RuBP", 5, 0)}
      {pool(232, 147, "6 3-PGA", 3, 1)}
      {pool(163, 267, "6 G3P", 3, 2)}
      {label("3 ATP", 46, 192, 12, gold, 62, 700)}
      {label("6 ATP", 289, 185, 12, blue, 72, 700)}
      {label("6 NADPH", 289, 201, 11, blue, 74, 700)}
      {label("5 G3P", 65, 251, 12, gold, 76, 700)}
      {label("Rubisco", 163, 128, 10, teal, 68)}
      {label(active ? stages[stage].name : "En pausa", 163, 193, 14, active ? color : ink, 126, 700)}
      {label("Una esfera = 1 carbono", 163, 211, 10, ink, 129, 500)}
      <path d="M206 267H251" stroke={teal} strokeWidth="2.6" />
      <path d="M246 261L256 267 246 273Z" fill={teal} />
      {active && stage === 2 && carbon(218 + 21 * Math.min(1, phase * 2), 267, 3, 2)}
      {label("1 G3P", 290, 267, 13, teal, 68, 700)}
      {label("para azúcares", 286, 284, 10, teal, 94)}
      {stages.map(({ name, color: c, lines }, i) => {
        const selected = stage === i
        return (
          <g
            key={name}
            transform={`translate(346 ${68 + i * 80})`}
            role="button"
            tabIndex={0}
            data-calvin-action={i}
            aria-label={"Explorar " + name}
            aria-pressed={selected}
            style={{ cursor: "pointer" }}
          >
            <rect
              width="203"
              height="75"
              rx="11"
              fill={selected ? ["#ddf7ee", "#e7f3ff", "#fff3db"][i] : "#fff"}
              stroke={selected ? c : "#ccdeda"}
              strokeWidth={selected ? 1.7 : 1}
            />
            {label(i + 1 + "  " + name, 101, 18, 13, c, 190, 700)}
            {lines.map((line, j) => (
              <g key={line}>{label(line, 101, 35 + j * 14, 11.5, ink, 189, 500)}</g>
            ))}
          </g>
        )
      })}
      {label("Balance por 3 CO₂ fijados · 9 ATP y 6 NADPH consumidos · 1 G3P neto", 280, 330, 12, ink, 528, 600)}
    </g>
  )
}
