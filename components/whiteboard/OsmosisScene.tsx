import React from "react"
import { SceneText } from "./model-visuals"
import { osmoticDirection } from "./science-models"
import type { MathModel } from "./smart-math"

export function osmoticFrame(inside: number, outside: number, t: number) {
  // Closed compartments with equal initial volumes. Limit displacement before
  // concentrations can invert. This is a qualitative trajectory, not a time law.
  const delta = (inside - outside) / Math.max(1, inside + outside)
  const transfer = 0.3 * delta * t
  return { inside: 1 + transfer, outside: 1 - transfer, delta }
}
const text = (s: string, x: number, y: number, size = 12, color = "#17435a", available = 160, weight = 600) => (
  <SceneText text={s} x={x} y={y} size={size} color={color} available={available} weight={weight} />
)
export function OsmosisScene({ model: m, uid }: { model: MathModel; uid: string }) {
  const { a, b, c } = m,
    { inside, outside, delta } = osmoticFrame(a, b, c)
  const paint = (name: string) => "url(#" + uid + "-" + name + ")"
  const blue = "#0266a2",
    violet = "#76379a"
  function water(x: number, y: number) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r={5} fill={paint("blue")} />
        {[-1, 1].map((i) => (
          <circle key={i} cx={4 * i} cy={-4} r={2.7} fill={paint("hydrogen")} stroke="#7db2ce" strokeWidth={0.5} />
        ))}
      </g>
    )
  }
  function chamber(left: boolean) {
    const x = left ? 17 : 210,
      count = left ? a : b,
      volume = left ? inside : outside,
      y = 267 - 128 * volume
    return (
      <g data-volume={volume}>
        {text((left ? "Interior" : "Exterior") + " · " + count, x + 89, 87)}
        <rect x={x} y={y} width="178" height={267 - y} fill={paint("fluid")} />
        <ellipse cx={x + 89} cy={y} rx={89} ry={4} fill="#93dced" stroke="#48a3c2" />
        {Array.from({ length: count }, (_, i) => (
          <circle
            data-solute="true"
            key={i}
            cx={x + 17 + (i % 5) * 35 + 2 * Math.sin(i + c * 6)}
            cy={250 - Math.floor(i / 5) * 24 + 3 * Math.cos(i + c * 8)}
            r={9}
            fill={paint("purple")}
          />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            {water(
              x + 14 + (i % 6) * 29 + 5 * Math.sin(i + 7 * c),
              y + (260 - y) * (0.13 + 0.4 * Math.floor(i / 6)) + 4 * Math.sin(i * 8 + c * 4),
            )}
          </g>
        ))}
      </g>
    )
  }
  function channel(toRight: boolean) {
    const y = toRight ? 186 : 204,
      dir = toRight ? 1 : -1,
      strong = toRight ? delta < 0 : delta > 0
    const n = strong ? 4 : 2
    return (
      <g data-stream={toRight ? "out" : "in"}>
        <path d={`M${202 - dir * 70} ${y}h${dir * 140}`} stroke="#fff" strokeWidth="14" strokeLinecap="round" />
        <path
          d={`M${202 - dir * 70} ${y}h${dir * 140}m${-dir * 7} -5l${dir * 7} 5 ${-dir * 7} 5`}
          stroke={blue}
          strokeWidth={strong ? 3 : 1.5}
          fill="none"
        />
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>{water(202 + dir * 124 * (((c + i / n) % 1) - 0.5), y)}</g>
        ))}
      </g>
    )
  }
  return (
    <g data-biology-atlas="osmosis" data-osmosis={Math.sign(delta)}>
      <defs>
        <linearGradient id={uid + "-fluid"} x2="0" y2="1">
          <stop stopColor="#dff7ff" />
          <stop offset="1" stopColor="#74c4de" />
        </linearGradient>
      </defs>
      {text("Ósmosis · " + osmoticDirection(a, b), 280, 25, 18, "#17342f", 530, 700)}
      {text(
        delta === 0
          ? "Sin flujo neto"
          : delta > 0
            ? "Flujo neto hacia el interior"
            : "Flujo neto hacia el exterior",
        164,
        54,
        14,
        blue,
        307,
      )}
      <rect x="15" y="68" width="375" height="201" rx="10" fill="white" stroke="#86adba" strokeWidth="2" />
      {chamber(true)}
      {chamber(false)}
      <path d="M18 139H387" stroke="#437e8f" strokeDasharray="5 4" opacity=".7" />
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i} transform={`translate(202 ${75 + 9.8 * i})`}>
          <path d="M-8 -2H8 M-8 2H8" stroke="#be8b52" strokeWidth="1.6" />
          {[-9, 9].map((x) => (
            <circle key={x} cx={x} r="4.8" fill={paint("amber")} />
          ))}
        </g>
      ))}
      {channel(true)}
      {channel(false)}
      <rect x="400" y="68" width="147" height="201" rx="12" fill="white" stroke="#cedfe0" />
      {text("Célula animal", 474, 89)}
      <circle cx="474" cy="161" r={47 * Math.cbrt(inside)} fill={paint("cyto")} stroke="#278e99" strokeWidth="3" />
      {Array.from({ length: 32 }, (_, i) => {
        const t = i * 2.39996,
          d = (22 + (18 * (i % 6)) / 6) * Math.cbrt(inside)
        return (
          <circle
            key={i}
            cx={474 + d * Math.cos(t)}
            cy={161 + d * Math.sin(t)}
            r={1.5 + (i % 4)}
            fill={paint(i % 3 ? "water" : "amber")}
          />
        )
      })}
      <circle cx="468" cy="158" r="17" fill={paint("purple")} />
      <circle cx="463" cy="154" r="6" fill={paint("nucleus")} />
      <circle cx="474" cy="161" r="47" fill="none" stroke="#345869" strokeDasharray="3 3" />
      {text(delta > 0 ? "Gana agua" : delta < 0 ? "Pierde agua" : "Volumen estable", 474, 236, 13, blue, 138)}
      {text("Trazo · tamaño inicial", 474, 254, 10, "#475569", 140)}
      {water(41, 288)}
      {text("Agua", 72, 292, 11, blue, 45)}
      <circle cx="122" cy="288" r="7" fill={paint("purple")} />
      {text("Soluto retenido", 178, 292, 11, violet, 96)}
      <circle cx="250" cy="288" r="6" fill={paint("amber")} />
      {text("Membrana selectiva", 318, 292, 11, "#865215", 122)}
      {text("Valores iniciales relativos", 473, 292, 10, "#475569", 146)}
      {text(
        delta === 0
          ? "A igual concentración, el agua sigue cruzando en ambos sentidos."
          : "El agua cruza en ambos sentidos. Pasa más hacia donde hay más soluto.",
        280,
        317,
        12,
        "#17435a",
        530,
      )}
      {text("Modelo cualitativo · la línea discontinua marca el nivel inicial", 280, 337, 11, "#475569", 529, 400)}
    </g>
  )
}
