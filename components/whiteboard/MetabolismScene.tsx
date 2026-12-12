import { PhotosynthesisScene } from "./PhotosynthesisScene"
import { mitochondrionImage } from "./metabolism-assets"
import React from "react"
import type { MathModel } from "./smart-math"
import { respiration } from "./advanced-science"
import { SceneText } from "./model-visuals"

export const metabolismKinds = new Set<string>(["photosynthesis", "respiration"])
const label = (
  text: string,
  x: number,
  y: number,
  size = 12,
  color = "#334155",
  available = 130,
  weight = 400,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
const title = (s: string) => label(s, 280, 25, 18, "#17342f", 530, 700)
const f = (v: number) => Number(v.toPrecision(4)).toString()
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const lerp = (x: number, y: number, t: number) => x + (y - x) * t
export function photosynthesisState(light: number, co2: number, water: number, progress: number) {
  const rate = Math.max(0, Math.min(100, light, co2, water)),
    p = clamp(progress)
  return {
    rate,
    progress: p,
    output: rate * p,
    limiting: ["Luz", "CO₂", "Agua"].filter((_, i) => [light, co2, water][i] === rate).join(" / "),
  }
}

const teal = "#00675b",
  blue = "#0369a1",
  gold = "#995309",
  plum = "#7343a2"
function tag(text: string, x: number, y: number, color: string, w = 58) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 11} width={w} height={22} rx={10} fill="white" stroke={color} />
      {label(text, x, y + 4, 11, color, w - 6, 700)}
    </g>
  )
}

export function MetabolismScene({ model: m, uid }: { model: MathModel; uid: string }) {
  if (m.type === "photosynthesis") {
    const { rate, limiting } = photosynthesisState(m.a, m.b, m.c, m.d)
    return <PhotosynthesisScene model={m} uid={uid} rate={rate} limiting={limiting} />
  }
  const p = clamp(m.c),
    q = respiration(m.a, m.b, m.c)
  const active = m.a > 0 && m.b > 0
  const stage = Math.min(2, Math.floor(p * 3))
  const steps = [
    ["Glucólisis · citosol", "La glucosa se divide en", "dos piruvatos."],
    ["Matriz", "Al oxidar piruvato y en", "Krebs se libera CO₂."],
    ["Crestas", "El O₂ acepta electrones.", "Se forma agua y se genera ATP."],
  ]
  function flow(x: number, y: number, X: number, Y: number, color: string, on: boolean, rate = 1) {
    const angle = (Math.atan2(Y - y, X - x) * 180) / Math.PI
    return (
      <g opacity={on ? 1 : 0.22}>
        <path d={`M${x} ${y} L${X} ${Y}`} stroke="white" strokeWidth={5} />
        <path d={`M${x} ${y} L${X} ${Y}`} stroke={color} strokeWidth={2.4} strokeDasharray="4 3" />
        <path
          transform={`translate(${X} ${Y}) rotate(${angle})`}
          d="M-9 -5 L1 0 -9 5Z"
          fill={color}
          stroke="white"
          strokeWidth=".7"
        />
        {on &&
          [0, 0.5].map((i) => {
            const t = (p * (1 + 2 * rate) + i) % 1
            return (
              <circle
                key={i}
                cx={lerp(x, X, t)}
                cy={lerp(y, Y, t)}
                r={4.1}
                opacity={Math.min(1, t * 12, (1 - t) * 12)}
                fill={color}
                stroke="white"
                strokeWidth={1.4}
              />
            )
          })}
      </g>
    )
  }
  const status = !m.a
    ? "Sin glucosa para esta ruta"
    : !m.b
      ? "Sin O₂ · ruta aeróbica detenida"
      : "Balance aeróbico · " + Math.round(p * 100) + " %"
  return (
    <g data-biology-atlas={m.type} data-metabolism-process={m.type} data-active={active}>
      {title("Respiración celular aeróbica")}
      {label(status, 171, 53, 13, active ? teal : "#a23c17", 312, 700)}
      <rect x="11" y="69" width="356" height="212" rx="14" fill="white" stroke="#cde2de" />
      <g>
        <image href={mitochondrionImage} x="93" y="111" width="230" height="115" />
        {flow(54, 123, 54, 193, plum, active)}
        {flow(85, 206, 145, 173, plum, active)}
        {flow(169, 151, 173, 104, gold, active)}
        {flow(299, 103, 271, 143, blue, active)}
        {flow(195, 171, 251, 171, gold, active)}
        {flow(272, 185, 319, 231, blue, active)}
        {flow(245, 199, 219, 239, teal, active)}
        {tag("Glucosa", 54, 110, plum, 72)}
        {tag("Piruvato", 54, 207, plum, 72)}
        {tag("Krebs", 164, 166, gold)}
        {tag("CO₂", 174, 89, gold)}
        {tag("O₂", 300, 89, blue)}
        {tag("H₂O", 324, 245, blue)}
        {tag("ATP", 215, 252, teal)}
        {label("Citosol", 54, 250, 12, plum, 78, 700)}
      </g>
      {steps.map(([head, a, b], i) => {
        const y = 69 + i * 72,
          focus = active && stage === i
        return (
          <g key={head}>
            <rect
              x={375}
              y={y}
              width={174}
              height={67}
              rx={10}
              fill={focus ? "#dcf7ec" : "#fff"}
              stroke={focus ? "#38a687" : "#d4e4df"}
            />
            {label(i + 1 + "  " + head, 462, y + 18, 12, teal, 164, 700)}
            {label(a, 462, y + 37, 11, "#354858", 162)}
            {label(b, 462, y + 52, 11, "#354858", 162)}
          </g>
        )
      })}
      <g>
        {[q.glucose, q.oxygen, q.co2, q.water].map((v, i) => (
          <g key={i}>
            {label(
              ["Glucosa restante", "O₂ restante", "CO₂ producido", "H₂O neta"][i],
              74 + i * 137,
              300,
              11,
              teal,
              128,
              700,
            )}
            {label(f(v) + " mol", 74 + i * 137, 317, 13, "#26384d", 125, 600)}
          </g>
        ))}
        {label(
          "C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O  ·  rendimiento de ATP variable",
          280,
          338,
          11,
          "#45605e",
          530,
        )}
      </g>
    </g>
  )
}
