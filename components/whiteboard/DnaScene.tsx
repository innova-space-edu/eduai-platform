import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"

const colors = ["#31936a", "#d18a3a", "#4e83b3", "#9a60b0"]
const bases = "ATGC"
const label = (text: string, x: number, y: number, size = 12, available = 160, color = "#173b49") => (
  <SceneText {...{ text, x, y, size, available, color }} weight={600} />
)
export function dnaPoint(i: number, strand: number, count: number, degrees: number, open: number) {
  const t = (((i - (count - 1) / 2) * 2 * Math.PI) / 10.5) * (1 - open) + (degrees * Math.PI) / 180
  const sign = strand === 0 ? 1 : -1
  return {
    x: 185 + sign * (91 * Math.cos(t) * (1 - open) + 111 * open),
    y: 84 + (218 * i) / (count - 1),
    z: sign * Math.sin(t) * (1 - open),
  }
}
export function DnaScene({ model: m, uid }: { model: MathModel; uid: string }) {
  const { a, b, c } = m
  const pos = (i: number, k: number) => dnaPoint(i, k, a, b, c)
  const layers: { z: number; node: React.ReactNode; key: string }[] = []
  const grad = (i: number) => "url(#" + uid + "-dna-" + i + ")"
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < (a - 1) * 8; i++) {
      const p = pos(i / 8, k),
        q = pos((i + 1) / 8, k),
        z = (p.z + q.z) / 2
      const d = `M${p.x} ${p.y}L${q.x} ${q.y}`
      layers.push({
        key: k + "-" + i,
        z,
        node: (
          <g strokeLinecap="round">
            <path d={d} stroke={k ? "#753477" : "#075278"} strokeWidth={12 + z * 2} />
            <path d={d} stroke={k ? "#d670ad" : "#26b5cd"} strokeWidth={8 + z * 2} />
            <path transform="translate(-1 -1.5)" d={d} stroke="white" opacity=".6" strokeWidth={2.2} />
            {i % 4 === 2 && <circle cx={p.x} cy={p.y} r={4.2 + z} fill={grad(4)} />}
          </g>
        ),
      })
    }
  for (let i = 0; i < a; i++) {
    const pair = [pos(i, 0), pos(i, 1)],
      width = Math.abs(pair[0].x - 185)
    const gap = Math.min(width * 0.6, 8 + c * 50)
    const n = i % 4 < 2 ? 2 : 3
    layers.push({
      key: "b" + i,
      z: 0,
      node: (
        <g data-base-pair={i}>
          {pair.map((p, k) => {
            const end = 185 + Math.sign(p.x - 185) * gap
            const d = `M${p.x} ${p.y}H${end}`
            return (
              <g key={k} strokeLinecap="round">
                <path d={d} stroke={colors[(i % 4) ^ k]} strokeWidth="10" />
                <path d={d} transform="translate(0 -2)" stroke="white" opacity=".48" strokeWidth="2.5" />
              </g>
            )
          })}
          {width > 18 && c < 0.15 && (
            <g opacity={Math.min(1, (width - 18) / 12, 1 - c / 0.15)}>
              {Array.from({ length: n }, (_, j) => (
                <path
                  key={j}
                  d={`M${185 - gap + 4} ${pair[0].y + 3 * (j - (n - 1) / 2)}h${2 * gap - 8}`}
                  stroke="#546279"
                  strokeWidth="1.5"
                  strokeDasharray="2 1"
                />
              ))}
            </g>
          )}
        </g>
      ),
    })
    pair.forEach((p, k) => {
      const id = (i % 4) ^ k
      layers.push({
        key: "atom" + i + "-" + k,
        z: p.z + 0.43,
        node: (
          <g>
            <circle cx={p.x} cy={p.y} r={6.6 + p.z} fill={grad(id)} stroke="white" strokeWidth=".7" />
            {width > 11 && a <= 13 && label(bases[id], p.x, p.y + 3, 9, 13, "#fff")}
          </g>
        ),
      })
    })
  }
  return (
    <g data-biology-atlas="dna">
      <defs>
        {[...colors, "#e1a130"].map((v, i) => (
          <radialGradient key={i} id={uid + "-dna-" + i} cx="30%" cy="22%" r="85%">
            <stop stopColor="#fcf7dd" />
            <stop offset=".38" stopColor={v} />
            <stop offset="1" stopColor="#22384c" />
          </radialGradient>
        ))}
      </defs>
      {label("ADN · doble hélice", 280, 25, 18, 520)}
      <g data-dna-orbit="true" style={{ cursor: "grab" }}>
        <rect x="12" y="68" width="345" height="250" rx="16" fill="#fff" stroke="#cddfdf" />
        {layers
          .sort((a, b) => a.z - b.z)
          .map((l) => (
            <g key={l.key} opacity={Math.min(1, 0.86 + 0.13 * l.z)}>
              {l.node}
            </g>
          ))}
      </g>
      {label(a + " pares de bases", 456, 93, 14)}
      {[0, 2].map((i, j) => (
        <g key={i} transform={`translate(370 ${109 + j * 68})`}>
          <rect width="174" height="62" rx="11" fill="white" stroke="#ccdfdd" />
          {[0, 1].map((k) => (
            <g key={k}>
              <circle cx={38 + 98 * k} cy="21" r="14" fill={grad(i + k)} />
              {label(bases[i + k], 38 + 98 * k, 26, 14, 28, "white")}
            </g>
          ))}
          {Array.from({ length: 2 + j }, (_, k) => (
            <path
              key={k}
              d={`M57 ${21 + (k - (1 + j) / 2) * 6}h60`}
              stroke="#637488"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          ))}
          {label(2 + j + " puentes de hidrógeno", 87, 53, 11)}
        </g>
      ))}
      {label("Azúcar y fosfato", 457, 266)}
      {label("forman las hebras", 457, 282)}
      {label(c > 0 ? "Apertura ilustrativa" : "≈ 10,5 pares por vuelta", 457, 307, 11)}
      {label("Arrastra para girar · separar las hebras no simula la replicación", 280, 338, 11, 525)}
    </g>
  )
}
