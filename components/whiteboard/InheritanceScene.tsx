import React from "react"
import { SceneText } from "./model-visuals"
import type { MathModel } from "./smart-math"
import { genotypes, inheritanceSummary, normalizeInheritanceLab } from "./inheritance-lab"
import { punnett } from "./advanced-science"
const label = (
  text: string,
  x: number,
  y: number,
  size = 12,
  color = "#334155",
  available = 150,
  weight = 400,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
const fmt = (n: number) => Number(n.toFixed(2)).toString()
const colors = ["#397c71", "#6d8db5", "#c58c49"]
export function InheritanceScene({ model: m, uid }: { model: MathModel; uid: string }) {
  const lab = normalizeInheritanceLab(m.inheritanceLab) || {
    observed: [0, 0, 0] as [number, number, number],
    sampleSize: 100,
    seed: 1,
  }
  const { cells } = punnett(m.a, m.b),
    s = inheritanceSummary(m.a, m.b, lab.observed)
  const step = Math.min(3, Math.floor(4 * m.d)),
    phase = 4 * m.d - step
  const playing = m.d > 0 && m.d < 1
  const row = Math.floor(step / 2),
    col = step % 2
  const t = Math.min(1, phase * 1.55),
    travel = t * t * (3 - 2 * t)
  const cx = 111.5 + col * 105,
    cy = 147.5 + row * 73
  return (
    <g data-inheritance-lab="true">
      <defs>
        {colors.map((c, i) => (
          <radialGradient key={i} id={uid + "-seed-" + i} cx="30%" cy="25%" r="85%">
            <stop stopColor="#f6f2cb" />
            <stop offset="50%" stopColor={c} />
            <stop offset="100%" stopColor="#395c4f" />
          </radialGradient>
        ))}
      </defs>
      {label("Herencia mendeliana · laboratorio de cruces", 280, 25, 18, "#17342f", 530, 700)}
      {label(genotypes[m.a] + " × " + genotypes[m.b], 151, 64, 16, "#285f51", 260, 700)}
      {label("Columnas · progenitor 2", 156, 85, 10, "#64748b", 260)}
      {[0, 1].map((i) => (
        <g key={i}>
          {label(genotypes[m.b][i], 111 + i * 105, 104, 15, "#334155", 90, 700)}
          {label(genotypes[m.a][i], 39, 151 + i * 73, 15, "#334155", 34, 700)}
        </g>
      ))}
      <text x="19" y="185" textAnchor="middle" transform="rotate(-90 19 185)" fontSize="10" fill="#536379">
        Filas · progenitor 1
      </text>
      {cells.map((v, i) => {
        const k = genotypes.indexOf(v as (typeof genotypes)[number]),
          x = 62 + (i % 2) * 105,
          y = 114 + Math.floor(i / 2) * 73
        return (
          <g key={i} data-cross-cell={i} opacity={playing && step !== i ? 0.48 : 1}>
            <rect
              {...{ x, y }}
              width="99"
              height="67"
              rx="8"
              fill={k === 2 ? "#fff3dc" : "#edf6ee"}
              stroke={playing && step === i ? "#00796b" : colors[k]}
              strokeWidth={playing && step === i ? 2.5 : 1}
            />
            <g opacity={playing && step === i ? Math.max(0, Math.min(1, (phase - 0.62) * 5)) : 1}>
              <ellipse
                cx={x + 27}
                cy={y + 31}
                rx="15"
                ry="20"
                transform={`rotate(-23 ${x + 27} ${y + 31})`}
                fill={"url(#" + uid + "-seed-" + (k === 2 ? 2 : 0) + ")"}
                stroke="#52785a"
              />
              <path
                d={`M${x + 18} ${y + 19}q-5 9 4 17`}
                stroke="white"
                strokeWidth="2.6"
                opacity=".55"
                fill="none"
                strokeLinecap="round"
              />
              <path d={`M${x + 33} ${y + 29}q-4 8 3 12`} stroke="#fff5c2" strokeWidth="2" fill="none" />
              {label(v, x + 70, y + 28, 17, "#334155", 51, 700)}
              {label(k === 2 ? "Recesivo" : "Dominante", x + 70, y + 44, 9, "#475569", 54)}
            </g>
          </g>
        )
      })}
      {playing && (
        <g data-gamete-pair={step} opacity={Math.min(1, phase * 10, Math.max(0, (0.77 - phase) * 8))}>
          {[
            [39, cy, cx - 13],
            [cx, 99, cx + 13],
          ].map(([x, y, end], i) => {
            const px = x + (end - x) * travel,
              py = y + (cy - y) * travel
            return (
              <g key={i}>
                <path
                  d={`M${x} ${y}L${px} ${py}`}
                  stroke={i ? "#7652ad" : "#037969"}
                  strokeDasharray="3 3"
                  fill="none"
                />
                <circle cx={px} cy={py} r="12" fill={i ? "#7652ad" : "#037969"} stroke="white" strokeWidth="2" />
                {label(i ? genotypes[m.b][col] : genotypes[m.a][row], px, py + 5, 14, "white", 20, 700)}
              </g>
            )
          })}
        </g>
      )}
      {label(
        "Dominante " + fmt(s.dominant * 100) + " % · recesivo " + fmt((1 - s.dominant) * 100) + " %",
        166,
        281,
        11,
        "#334155",
        300,
        700,
      )}
      {label(
        playing
          ? "Cruce " +
              (step + 1) +
              " de 4 · " +
              genotypes[m.a][row] +
              " + " +
              genotypes[m.b][col] +
              " → " +
              cells[step]
          : "Dominancia completa · un locus",
        166,
        299,
        10,
        "#64748b",
        300,
      )}
      <rect x="287" y="79" width="257" height="222" rx="10" fill="#fff" stroke="#d5e4df" />
      {label("Probabilidad vs. frecuencia", 415, 99, 13, "#17342f", 245, 700)}
      {genotypes.map((g, i) => {
        const y = 127 + i * 47
        return (
          <g key={g}>
            {label(g, 305, y + 12, 12, "#334155", 32, 700)}
            <rect x="325" y={y} width="148" height="9" rx="3" fill="#e8efeb" />
            <rect x="325" y={y} width={148 * s.probabilities[i]} height="9" rx="3" fill="#397c71" />
            <rect x="325" y={y + 13} width="148" height="9" rx="3" fill="#edf1f7" />
            {s.total > 0 && (
              <rect x="325" y={y + 13} width={148 * s.frequencies[i]} height="9" rx="3" fill="#6d8db5" />
            )}
            {label(fmt(s.probabilities[i] * 100) + " %", 507, y + 8, 10, "#285f51", 55)}
            {label(s.total ? fmt(s.frequencies[i] * 100) + " %" : "—", 507, y + 21, 10, "#5277a2", 55)}
          </g>
        )
      })}
      <rect x="301" y="269" width="9" height="9" fill="#397c71" />
      {label("Teórico", 344, 277, 10, "#334155", 65)}
      <rect x="386" y="269" width="9" height="9" fill="#6d8db5" />
      {label("Observado", 433, 277, 10, "#334155", 77)}
      {label(
        "n = " +
          s.total +
          " · " +
          (s.incompatible
            ? "Datos incompatibles con el cruce"
            : s.chiSquare === null
              ? "χ² no aplicable"
              : "χ² = " + fmt(s.chiSquare) + " · gl = " + s.df),
        280,
        320,
        11,
        s.incompatible ? "#a33b36" : "#334155",
        530,
      )}
      {label("Rasgo ficticio de semillas · no permite inferir genotipos humanos", 280, 338, 10, "#64748b", 530)}
    </g>
  )
}
