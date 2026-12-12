import { chloroplastImage, mitochondrionImage } from "./metabolism-assets"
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

export function MetabolismScene({ model: m }: { model: MathModel; uid: string }) {
  const photo = m.type === "photosynthesis",
    p = clamp(photo ? m.d : m.c)
  const ps = photosynthesisState(m.a, m.b, m.c, m.d),
    q = respiration(m.a, m.b, m.c)
  const active = photo ? ps.rate > 0 : m.a > 0 && m.b > 0
  const light = m.a > 0 && m.c > 0
  const stage = Math.min(2, Math.floor(p * 3))
  // The phase highlight guides reading. The mass balance describes simultaneous processes.
  const steps = photo
    ? [
        ["Tilacoides", "La luz impulsa la ruptura", "del agua y se libera O₂."],
        ["Energía química", "Se forman ATP y NADPH", "para el ciclo de Calvin."],
        ["Estroma", "El ciclo fija CO₂ y produce", "G3P para formar azúcares."],
      ]
    : [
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
                fill={color}
                stroke="white"
                strokeWidth={1.4}
              />
            )
          })}
      </g>
    )
  }
  const status = photo
    ? !m.a
      ? "Sin luz · se detiene la fase luminosa"
      : !m.c
        ? "Sin agua · no se libera O₂"
        : !m.b
          ? "Sin CO₂ · no se fija carbono"
          : "Limita " + ps.limiting + " · actividad " + ps.rate + " %"
    : !m.a
      ? "Sin glucosa para esta ruta"
      : !m.b
        ? "Sin O₂ · ruta aeróbica detenida"
        : "Balance aeróbico · " + Math.round(p * 100) + " %"
  return (
    <g data-biology-atlas={m.type} data-metabolism-process={m.type} data-active={active}>
      {title(photo ? "Fotosíntesis en el cloroplasto" : "Respiración celular aeróbica")}
      {label(status, 171, 53, 13, active ? teal : "#a23c17", 312, 700)}
      <rect x="11" y="69" width="356" height="212" rx="14" fill="white" stroke="#cde2de" />
      <image
        href={photo ? chloroplastImage : mitochondrionImage}
        x={photo ? 58 : 93}
        y={photo ? 104 : 111}
        width={photo ? 268 : 230}
        height={photo ? 134 : 115}
      />
      {photo ? (
        <g>
          {[-10, 0, 10].map((i) => (
            <g key={i}>{flow(54 + i, 101, 104 + i, 145, "#eea209", m.a > 0, m.a / 100)}</g>
          ))}
          {flow(50, 220, 112, 183, blue, light, m.c / 100)}
          {flow(141, 139, 161, 103, teal, light, Math.min(m.a, m.c) / 100)}
          {flow(179, 170, 233, 170, gold, active, ps.rate / 100)}
          {flow(304, 102, 266, 141, plum, active, ps.rate / 100)}
          {flow(264, 194, 304, 245, teal, active, ps.rate / 100)}
          {tag("☀ Luz", 48, 89, gold)}
          {tag("H₂O", 47, 237, blue)}
          {tag("O₂", 165, 89, teal)}
          {tag("CO₂", 310, 89, plum)}
          {tag("ATP + NADPH", 186, 199, gold, 92)}
          {tag("Calvin", 264, 160, teal)}
          {tag("Azúcares", 310, 259, teal, 85)}
          {label("El oxígeno procede del agua", 136, 264, 12, blue, 240, 700)}
        </g>
      ) : (
        <g>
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
      )}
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
      {photo ? (
        <g>
          {[
            ["Luz", m.a, gold],
            ["CO₂", m.b, plum],
            ["Agua", m.c, blue],
          ].map(([name, v, color], i) => (
            <g key={name}>
              {label(name + "  " + v + " %", 99 + 181 * i, 303, 12, String(color), 160, 700)}
              <rect x={25 + 181 * i} y="310" width="148" height="5" rx="2" fill="#dae6e7" />
              <rect x={25 + 181 * i} y="310" width={1.48 * Number(v)} height="5" rx="2" fill={String(color)} />
            </g>
          ))}
          {label("Modelo cualitativo · prueba bajar la luz a cero y observa el O₂", 280, 337, 11, "#45605e", 530)}
        </g>
      ) : (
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
          {label("C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O  ·  rendimiento de ATP variable", 280, 338, 11, "#45605e", 530)}
        </g>
      )}
    </g>
  )
}
