import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { baseColors, baseIds, baseNames, strandModes, strandPoint } from "./nucleic-acids"
export { dnaPoint } from "./nucleic-acids"
const label = (text: string, x: number, y: number, size = 11, available = 155, color = "#163e4a") => (
  <SceneText {...{ text, x, y, size, available, color }} weight={600} />
)
export function DnaScene({ model: m, uid }: { model: MathModel; uid: string }) {
  const double = !m.d,
    rna = m.d === 2,
    ids = baseIds(rna),
    strands = double ? [0, 1] : [0],
    mid = 173
  const paint = (id: number) => "url(#" + uid + "-acid-" + id + ")"
  const focus = ids.find((id) => m.acidFocus === "base-" + id)
  const sample = focus ?? (rna ? 4 : 1)
  const accent = rna ? "#ab435e" : "#106479"
  const layers: { z: number; node: React.ReactElement }[] = []
  const add = (z: number, node: React.ReactElement) => layers.push({ z, node })
  const pos = (i: number, k: number) => strandPoint(m, i, k)
  // Depth-sorted short curves keep the foreground strand in front of the base pairs.
  for (const k of strands) {
    for (let i = 0; i < m.a - 1; i++) {
      for (let j = 0; j < 3; j++) {
        const a = pos(i + j / 3, k),
          b = pos(i + (j + 1) / 3, k),
          h = pos(i + (j + 0.5) / 3, k),
          z = h.z
        const d = `M${a.x} ${a.y}Q${2 * h.x - (a.x + b.x) / 2} ${h.y} ${b.x} ${b.y}`
        add(
          z,
          <g key={`s${k}-${i}-${j}`} fill="none" strokeLinecap="round">
            <path d={d} stroke={k ? "#713975" : rna ? "#88385b" : "#075878"} strokeWidth={12 + z * 2} />
            <path d={d} stroke={k ? "#c16ba8" : rna ? "#ed8896" : "#21abc2"} strokeWidth={9 + z * 2} />
            <path d={d} transform="translate(-1 -1.5)" stroke="white" strokeWidth="2" opacity=".52" />
          </g>,
        )
      }
      const p = pos(i + 0.5, k)
      add(
        p.z + 0.04,
        <circle
          key={`p${k}-${i}`}
          cx={p.x}
          cy={p.y}
          r={3.7 + p.z * 0.55}
          fill={paint(5)}
          stroke={m.acidFocus === "phosphate" ? "#b45309" : "#fff"}
          strokeWidth={m.acidFocus === "phosphate" ? 2 : 0.6}
        />,
      )
    }
  }
  for (let i = 0; i < m.a; i++) {
    const a = pos(i, 0),
      width = Math.abs(a.x - mid),
      n = i % 4 < 2 ? 2 : 3
    const gap = Math.min(width * 0.6, 10 + (double ? m.c * 40 : 0))
    if (double && width > 16 && m.c < 0.2)
      add(
        0,
        <g key={"h" + i} data-base-pair={i} opacity={Math.min(1, (width - 16) / 15, 1 - m.c * 5)}>
          {Array.from({ length: n }, (_, j) => (
            <path
              key={j}
              d={`M${mid - gap + 3} ${a.y + 3 * (j - (n - 1) / 2)}h${2 * gap - 6}`}
              stroke="#536584"
              strokeDasharray="2 2"
              strokeWidth="1.6"
            />
          ))}
        </g>,
      )
    for (const k of strands) {
      const p = pos(i, k),
        id = ids[(i % 4) ^ k],
        end = double ? mid + Math.sign(p.x - mid) * gap : p.x + 131 + 12 * p.z
      const x = double ? p.x * 0.38 + end * 0.62 : end - 13
      add(
        p.z * 0.45,
        <g key={`b${k}-${i}`} data-nucleotide={baseNames[id]} strokeLinecap="round">
          {focus === id && <path d={`M${p.x} ${p.y}H${end}`} stroke="#ffbe38" strokeWidth="14" />}
          <path d={`M${p.x} ${p.y}H${end}`} stroke={paint(7 + id)} strokeWidth="11" />
          <path d={`M${p.x} ${p.y - 3}H${end}`} stroke="white" strokeWidth="2" opacity=".4" />
          {(!double || width > 30) && (
            <g opacity={double ? Math.min(1, (width - 30) / 16) : 1}>
              {label(baseNames[id][0], x, p.y + 3.3, 9, 14, "white")}
            </g>
          )}
        </g>,
      )
      add(
        p.z + 0.06,
        <polygon
          key={`a${k}-${i}`}
          transform={`translate(${p.x} ${p.y}) scale(${0.9 + p.z * 0.12})`}
          points="0,-7 7,-2 4,6 -4,6 -7,-2"
          fill={paint(6)}
          stroke={m.acidFocus === "sugar" ? "#f59e0b" : "#fff"}
          strokeWidth={m.acidFocus === "sugar" ? 2 : 0.8}
        />,
      )
      if (i === 0 || i === m.a - 1) {
        const offset = !double ? 0 : (k ? -1 : 1) * Math.sign(a.x - mid || 1) * Math.max(0, 14 - width)
        add(
          2,
          <g key={`e${k}-${i}`}>
            {label(
              (i === 0) === (k === 0) ? "5′" : "3′",
              p.x + offset,
              p.y + (i ? 21 : -13),
              11,
              22,
              k ? "#863867" : "#065a78",
            )}
          </g>,
        )
      }
    }
  }
  return (
    <g data-biology-atlas="dna" data-strands={strands.length}>
      <defs>
        {baseColors.map((color, i) => (
          <linearGradient
            key={i}
            id={uid + "-acid-" + (i + 7)}
            gradientUnits="userSpaceOnUse"
            x1="45"
            x2="300"
          >
            <stop stopColor={color} />
            <stop offset=".5" stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity=".88" />
          </linearGradient>
        ))}
        <radialGradient id={uid + "-acid-12"} r=".7">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor={rna ? "#fff0f3" : "#e3f5fa"} />
        </radialGradient>
        {[...baseColors, "#e1a130", "#7d62c2"].map((c, i) => (
          <radialGradient key={i} id={uid + "-acid-" + i} cx="30%" cy="23%" r="85%">
            <stop stopColor="#fff" />
            <stop offset=".45" stopColor={c} />
            <stop offset="1" stopColor="#273950" />
          </radialGradient>
        ))}
      </defs>
      {label(
        double ? "ADN · doble hélice" : rna ? "ARN · una hebra" : "ADN · una hebra",
        168,
        25,
        17,
        306,
        accent,
      )}
      <g
        role="button"
        tabIndex={0}
        aria-pressed={!!m.acidCompare}
        data-acid-compare="true"
        aria-label={m.acidCompare ? "Ver estructuras" : "Comparar ADN y ARN"}
        style={{ cursor: "pointer" }}
      >
        <rect
          x="333"
          y="7"
          width="215"
          height="25"
          rx="9"
          fill={m.acidCompare ? "#114b60" : "#e1effb"}
          stroke="#b9d9e7"
        />
        {label(
          m.acidCompare ? "← Ver estructuras" : "Comparar ADN y ARN",
          440,
          24,
          12,
          198,
          m.acidCompare ? "white" : "#175574",
        )}
      </g>
      {strandModes.map((name, i) => (
        <g
          key={name}
          role="button"
          tabIndex={0}
          aria-label={name}
          aria-pressed={(m.d || 0) === i}
          data-strand-mode={i}
          style={{ cursor: "pointer" }}
        >
          <rect
            x={13 + i * 102}
            y="39"
            width="98"
            height="24"
            rx="8"
            fill={(m.d || 0) === i ? accent : "#e2f2ef"}
          />
          {label(name, 62 + i * 102, 55, 11, 94, (m.d || 0) === i ? "white" : "#146256")}
        </g>
      ))}
      <g data-dna-orbit="true" style={{ cursor: "grab" }}>
        <rect x="12" y="68" width="313" height="250" rx="14" fill={paint(12)} stroke="#bddedb" />
        {layers
          .sort((a, b) => a.z - b.z)
          .map(({ node, z }) => (
            <g key={node.key} opacity={Math.min(1, 0.91 + 0.18 * z)}>
              {node}
            </g>
          ))}
      </g>
      {m.acidCompare ? (
        <g data-acid-table="true">
          <rect x="333" y="68" width="215" height="250" rx="12" fill="#fff" stroke="#bddedb" />
          {["ADN", "ARN"].map((name, i) => (
            <g key={name}>
              <rect
                x={338 + i * 105}
                y="74"
                width="100"
                height="24"
                rx="7"
                fill={i ? "#a63754" : "#106479"}
              />
              {label(name, 388 + i * 105, 90, 13, 95, "white")}
            </g>
          ))}
          {[
            ["Azúcar", ["Desoxirribosa", "H en 2′"], ["Ribosa", "OH en 2′"]],
            ["Bases", ["A · T · G · C", "Timina"], ["A · U · G · C", "Uracilo"]],
            ["Forma habitual", ["Dos hebras", "Doble hélice"], ["Una hebra", "Puede plegarse"]],
            [
              "Función en la célula",
              ["Almacena la", "información genética"],
              ["Ayuda a expresar", "y regular genes"],
            ],
          ].map(([name, left, right], i) => (
            <g key={i} transform={`translate(0 ${103 + i * 53})`}>
              <rect x="339" width="203" height="16" rx="5" fill="#eef4f6" />
              {label(String(name), 440, 12, 10)}
              {[left, right].map((lines, j) => (
                <g key={j}>
                  {label(lines[0], 388 + j * 105, 30, 11, 99, j ? "#a63754" : "#106479")}
                  {label(lines[1], 388 + j * 105, 43, 10, 99)}
                </g>
              ))}
            </g>
          ))}
        </g>
      ) : (
        <>
          <rect x="333" y="68" width="215" height="99" rx="12" fill="#fff" stroke="#bddedb" />
          {label("Un nucleótido", 444, 89, 13)}
          <path d="M365 111H506" stroke="#546981" strokeWidth="3" />
          <circle cx="365" cy="111" r="14" fill={paint(5)} />
          {label("P", 365, 115, 12, 22, "white")}
          <polygon points="437,93 455,106 448,125 426,125 419,106" fill={paint(6)} />
          <rect x="490" y="98" width="40" height="26" rx="8" fill={baseColors[sample]} />
          {label(baseNames[sample][0], 510, 116, 13, 30, "white")}
          {label("Fosfato", 365, 146, 10, 58)}
          {label(rna ? "Ribosa" : "Desoxirribosa", 437, 146, 10, 82)}
          {label(baseNames[sample], 510, 146, 10, 55)}
          <rect x="333" y="173" width="215" height="145" rx="12" fill="#fff" stroke="#bddedb" />
          {ids.map((id, j) => (
            <g key={id} transform={`translate(${363 + (j % 2) * 104} ${196 + Math.floor(j / 2) * 29})`}>
              <circle r="10" fill={baseColors[id]} />
              {label(baseNames[id][0], 0, 4, 11, 17, "white")}
              {label(baseNames[id], 41, 4, 10, 58)}
            </g>
          ))}
          <path d="M345 243H536" stroke="#d4e7e6" />
          {double ? (
            <>
              {label("Puentes de hidrógeno", 444, 261, 11, 175)}
              {label("A–T  ·  2       G–C  ·  3", 444, 279, 12, 184, "#117869")}
            </>
          ) : (
            <>
              {label(rna ? "Uracilo en lugar de timina" : "Timina en lugar de uracilo", 441, 261, 11, 200)}
              {label("Puede plegarse sobre sí misma", 441, 279, 10, 204)}
            </>
          )}
          {label(double ? "5′ → 3′   ·   3′ → 5′" : "Sentido 5′ → 3′", 445, 305, 11, 174)}
        </>
      )}
      {label(
        m.a +
          (double ? " pares" : " bases") +
          "   ·   Arrastra para girar   ·   " +
          (m.acidCompare
            ? "A, G y C son comunes a ambos"
            : double
              ? m.c
                ? "Apertura ilustrativa"
                : "≈ 10,5 pares por vuelta"
              : "Forma ilustrativa de una hebra"),
        280,
        338,
        11,
        526,
      )}
    </g>
  )
}
