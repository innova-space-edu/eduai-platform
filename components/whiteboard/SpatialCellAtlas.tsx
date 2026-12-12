import { biologyPoints } from "./biology-hotspots"
import React from "react"
import { rotate3, type Vec3 } from "./spatial-science"
import { SceneText } from "./model-visuals"
import type { MathModel } from "./smart-math"

type Organelle = { name: string; kind: string; center: Vec3; radii: Vec3; color: string }
const tau = 2 * Math.PI
const palette: Record<string, [string, string, string]> = {
  cyto: ["#f4fffa", "#7fe1d8", "#008f90"],
  wall: ["#eff8d5", "#8eba77", "#416f43"],
  nucleus: ["#f9e7ff", "#a658d9", "#481378"],
  nucleolus: ["#f3cdeb", "#a865aa", "#623966"],
  mito: ["#fff0c3", "#ff8625", "#b63313"],
  er: ["#e9f3fc", "#439efa", "#144696"],
  golgi: ["#fff1d7", "#31bc84", "#036547"],
  chloroplast: ["#edf8bd", "#80cd35", "#207239"],
  vacuole: ["#f7ffff", "#52ccfc", "#5d9ca8"],
  vesicle: ["#fff5db", "#d6b48f", "#a57359"],
  ribo: ["#b8c6c6", "#de4869", "#81143c"],
}
export function organelles(plant: boolean, spread: number): Organelle[] {
  const s = 1 + 0.38 * Math.max(0, Math.min(1, spread))
  const o = (name: string, kind: string, center: Vec3, radii: Vec3): Organelle => ({
    name,
    kind,
    center: center.map((x) => x * s) as Vec3,
    radii,
    color: palette[kind][1],
  })
  const result = [
    o("Núcleo", "nucleus", plant ? [-0.91, 0.05, 0.04] : [-0.48, 0.12, 0.05], [0.37, 0.4, 0.35]),
    o("Retículo", "er", plant ? [-0.77, 0.55, -0.02] : [-0.2, 0.47, -0.03], [0.37, 0.19, 0.28]),
    o("Golgi", "golgi", plant ? [-0.68, -0.55, 0.34] : [0.47, -0.1, 0.24], [0.28, 0.24, 0.22]),
    ...(
      [
        [-0.82, -0.48, -0.3],
        [0.52, -0.57, 0.31],
        [0.69, 0.34, -0.34],
        [-0.1, 0.7, 0.38],
      ] as Vec3[]
    ).map((p) => o("Mitocondrias", "mito", p, [0.26, 0.13, 0.16])),
    ...Array.from({ length: plant ? 5 : 9 }, (_, i) => {
      const t = i * 2.39996
      return o(
        "Vesículas",
        "vesicle",
        [0.86 * Math.cos(t), 0.69 * Math.sin(t), 0.52 * Math.sin(t * 1.7)],
        [0.065, 0.069, 0.066],
      )
    }),
    ...Array.from({ length: 24 }, (_, i) => {
      const t = i * 2.39996,
        r = Math.sqrt((i + 0.5) / 24)
      return o(
        "Ribosomas",
        "ribo",
        [1.05 * r * Math.cos(t), 0.78 * r * Math.sin(t), 0.55 * Math.sin(t * 1.9)],
        [0.022, 0.022, 0.022],
      )
    }),
  ]
  if (plant) {
    result.push(o("Vacuola", "vacuole", [0.35, 0.02, -0.06], [0.63, 0.8, 0.54]))
    result.push(
      ...(
        [
          [0.92, 0.68, 0.22],
          [0.96, -0.53, -0.2],
          [-0.26, -0.8, 0.34],
          [-1.04, 0.57, -0.25],
          [0.38, 0.78, -0.39],
        ] as Vec3[]
      ).map((p) => o("Cloroplastos", "chloroplast", p, [0.23, 0.13, 0.16])),
    )
  }
  return result
}
export function projectedEllipsoid(r: Vec3, yaw: number, pitch: number, scale: number) {
  const axes: Vec3[] = [
    [r[0], 0, 0],
    [0, r[1], 0],
    [0, 0, r[2]],
  ]
  const a = axes.map((v) => rotate3(v, yaw, pitch))
  const xx = a.reduce((n, v) => n + v[0] ** 2, 0),
    yy = a.reduce((n, v) => n + v[1] ** 2, 0),
    xy = -a.reduce((n, v) => n + v[0] * v[1], 0)
  const delta = Math.hypot(xx - yy, 2 * xy)
  return {
    rx: scale * Math.sqrt(Math.max(0, (xx + yy + delta) / 2)),
    ry: scale * Math.sqrt(Math.max(0, (xx + yy - delta) / 2)),
    angle: (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI,
  }
}
// Project the support points of a rounded box (fourth-power superellipsoid).
// The inverse-rotated screen normal locates a tangent point on the wall.
export function wallContour(yaw: number, pitch: number) {
  const basis = (
    [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ] as Vec3[]
  ).map((p) => rotate3(p, yaw, pitch))
  const axes = [1.48, 1.19, 0.94]
  return Array.from({ length: 96 }, (_, i) => {
    const t = (tau * i) / 96
    const v = basis.map(([x, y], j) => axes[j] * (x * Math.cos(t) - y * Math.sin(t)))
    const norm = v.reduce((s, n) => s + Math.abs(n) ** (4 / 3), 0) ** 0.25
    const p = rotate3(v.map((n, j) => (axes[j] * Math.cbrt(n)) / norm) as Vec3, yaw, pitch)
    return [p[0], -p[1]]
  })
}
const label = (
  text: string,
  x: number,
  y: number,
  size = 11,
  color = "#334155",
  available = 150,
  weight = 400,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
export function SpatialCellAtlas({ model: m, uid }: { model: MathModel; uid: string }) {
  const plant = m.a === 1,
    yaw = m.b,
    pitch = m.c,
    spread = m.d,
    detailed = m.bioStyle !== "realistic",
    wall = plant ? wallContour(yaw, pitch) : []
  const scale = Math.min(86 - 19 * spread, ...wall.map(([, y]) => 125 / Math.max(0.01, Math.abs(y))))

  const legend = biologyPoints(m)
  const tones: Record<string, string> = {
    nucleus: "nucleus",
    mitochondrion: "mito",
    er: "er",
    golgi: "golgi",
    ribosome: "ribo",
    membrane: "cyto",
    cytoplasm: "cyto",
    chloroplast: "chloroplast",
    vacuole: "vacuole",
    wall: "wall",
  }
  const paint = (kind: string) => "url(#" + uid + "-spcell-" + kind + ")"
  const project = (p: Vec3) => {
    const v = rotate3(p, yaw, pitch)
    return { x: 212 + v[0] * scale, y: 181 - v[1] * scale, z: v[2] }
  }
  const trace = (o: Organelle, points: Vec3[]) =>
    points
      .map((p, i) => {
        const v = project(p.map((n, k) => o.center[k] + n * o.radii[k]) as Vec3)
        return (i ? "L" : "M") + v.x.toFixed(2) + " " + v.y.toFixed(2)
      })
      .join(" ")
  const stroke = (o: Organelle, points: Vec3[], color: string, width: number, key: string) => (
    <path
      key={key}
      d={trace(o, points)}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  )
  const shell = projectedEllipsoid(plant ? [1.48, 1.24, 0.95] : [1.52, 1.27, 1.05], yaw, pitch, scale)
  const angle = plant ? 0 : shell.angle
  const outline = (r: number) =>
    plant ? (
      <polygon
        points={wall.map(([x, y]) => (x * r * scale).toFixed(2) + "," + (y * r * scale).toFixed(2)).join(" ")}
        strokeLinejoin="round"
      />
    ) : (
      <ellipse rx={shell.rx * r} ry={shell.ry * r} />
    )
  const all = organelles(plant, spread)
    .filter((o) => detailed || o.kind !== "ribo" || o.center[0] > 0)
    .map((o) => ({ ...o, pos: project(o.center), shape: projectedEllipsoid(o.radii, yaw, pitch, scale) }))
    .sort((a, b) => a.pos.z - b.pos.z)
  const renderOrg = (o: (typeof all)[number], i: number) => {
    const { pos, shape } = o,
      front = rotate3([0, 0, 1], yaw, pitch)[2] >= 0 ? 1 : -1
    const ell = (
      <ellipse
        rx={shape.rx}
        ry={shape.ry}
        fill={paint(o.kind)}
        stroke={palette[o.kind][2]}
        strokeWidth={o.kind === "ribo" ? 0.3 : 1.1}
      />
    )
    const detail = (
      <g transform={`translate(${pos.x} ${pos.y}) rotate(${shape.angle})`}>
        {ell}
        {o.kind !== "ribo" && (
          <ellipse
            cx={-shape.rx * 0.2}
            cy={-shape.ry * 0.34}
            rx={shape.rx * 0.55}
            ry={shape.ry * 0.2}
            fill="#fff"
            opacity=".23"
          />
        )}
      </g>
    )
    if (o.kind === "mito" || o.kind === "chloroplast")
      return (
        <g key={i} data-organelle={o.kind}>
          {detail}
          {o.kind === "mito"
            ? Array.from({ length: 7 }, (_, j) =>
                stroke(
                  o,
                  Array.from({ length: 13 }, (_, k) => {
                    const t = k / 12
                    return [-0.72 + j * 0.24 + 0.1 * Math.sin(t * tau), -0.62 + 1.24 * t, front * 0.47] as Vec3
                  }),
                  "#ae4016",
                  1.8,
                  "crista" + j,
                ),
              )
            : Array.from({ length: 4 }, (_, j) => (
                <g key={j}>
                  {Array.from({ length: 4 }, (_, k) =>
                    stroke(
                      o,
                      Array.from({ length: 21 }, (_, l) => {
                        const t = (l * tau) / 20
                        return [
                          -0.57 + j * 0.38 + 0.16 * Math.cos(t),
                          -0.35 + k * 0.19 + 0.09 * Math.sin(t),
                          front * 0.52,
                        ] as Vec3
                      }),
                      "#347047",
                      1.55,
                      "granum" + k,
                    ),
                  )}
                </g>
              ))}
        </g>
      )
    if (o.kind === "er" || o.kind === "golgi")
      return (
        <g key={i} data-organelle={o.kind}>
          {Array.from({ length: 6 }, (_, j) => {
            const pts = Array.from({ length: 33 }, (_, k) => {
              const t = k / 32
              return [
                (t - 0.5) * 1.85,
                -0.77 + j * 0.28 + 0.23 * Math.sin(t * Math.PI),
                0.32 * Math.sin(t * tau) + front * 0.14,
              ] as Vec3
            })
            return (
              <g key={j}>
                {stroke(o, pts, palette[o.kind][2], o.kind === "er" ? 5.5 : 6.5, "rim")}
                {stroke(o, pts, palette[o.kind][1], o.kind === "er" ? 3.4 : 4.2, "fill")}
                <g transform="translate(0 -1.1)" opacity=".85">
                  {stroke(o, pts, "#e2ffff", 1, "shine")}
                </g>
                {o.kind === "er" &&
                  j < 3 &&
                  pts
                    .filter((_, k) => k % 5 === 0)
                    .map((p, k) => {
                      const v = project(p.map((n, i) => o.center[i] + n * o.radii[i]) as Vec3)
                      return <circle key={k} cx={v.x} cy={v.y} r="1.4" fill="#42596e" />
                    })}
              </g>
            )
          })}
        </g>
      )
    if (o.kind === "nucleus")
      return (
        <g key={i} data-organelle="nucleus">
          {detail}
          {Array.from({ length: 76 }, (_, j) => {
            const z = 1 - (2 * (j + 0.5)) / 76,
              t = j * 2.39996,
              r = Math.sqrt(1 - z * z)
            const p = rotate3([r * Math.cos(t), r * Math.sin(t), z], yaw, pitch)
            if (p[2] < 0) return null
            return (
              <circle
                key={j}
                cx={pos.x + p[0] * shape.ry * 0.86}
                cy={pos.y - p[1] * shape.ry * 0.86}
                r={shape.ry * (0.08 + 0.1 * p[2])}
                fill={paint("nucleus")}
                opacity=".75"
              />
            )
          })}
          <g transform={`translate(${pos.x} ${pos.y}) rotate(${shape.angle})`}>
            <ellipse rx={shape.rx * 0.9} ry={shape.ry * 0.9} fill="none" stroke="#f4e6f8" strokeWidth="1.2" />
            {Array.from({ length: detailed ? 20 : 10 }, (_, j) => {
              const t = j * 2.39996,
                r = Math.sqrt((j + 0.5) / (detailed ? 20 : 10))
              return (
                <path
                  key={j}
                  d={`M${shape.rx * 0.67 * r * Math.cos(t) - 3} ${shape.ry * 0.67 * r * Math.sin(t)} q5 -7 9 0 t-7 5`}
                  stroke="#71538d"
                  fill="none"
                  strokeWidth=".9"
                  opacity=".32"
                />
              )
            })}
            <circle
              cx={shape.rx * 0.17}
              cy={-shape.ry * 0.14}
              r={Math.min(shape.rx, shape.ry) * 0.29}
              fill={paint("nucleolus")}
            />
            {Array.from({ length: 24 }, (_, j) => (
              <circle
                key={j}
                cx={shape.rx * 0.95 * Math.cos((j * tau) / 24)}
                cy={shape.ry * 0.95 * Math.sin((j * tau) / 24)}
                r="1.25"
                fill="#e4d5eb"
                stroke="#8e75a4"
                strokeWidth=".4"
              />
            ))}
          </g>
        </g>
      )
    return (
      <g key={i} data-organelle={o.kind}>
        {detail}
      </g>
    )
  }
  return (
    <g data-cell-architecture={plant ? "plant" : "animal"}>
      <defs>
        <radialGradient id={uid + "-rim"} cx="47%" cy="43%" r="59%">
          <stop offset=".48" stopColor="#ffffff" stopOpacity="0" />
          <stop offset=".82" stopColor={plant ? "#23591d" : "#006364"} stopOpacity=".37" />
          <stop offset=".94" stopColor="#eaffff" stopOpacity=".48" />
          <stop offset="1" stopColor="#123f4b" stopOpacity=".26" />
        </radialGradient>
        {Object.entries(palette).map(([kind, [l, mid, dark]]) => (
          <radialGradient key={kind} id={uid + "-spcell-" + kind} cx="31%" cy="24%" r="86%">
            <stop offset="0%" stopColor={l} />
            <stop offset="57%" stopColor={mid} />
            <stop offset="100%" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
      {label(
        plant ? "Célula vegetal · exploración espacial" : "Célula animal · exploración espacial",
        280,
        25,
        17,
        "#17342f",
        530,
        700,
      )}
      <rect x="12" y="38" width="350" height="277" rx="15" fill="#fff" stroke="#cee1df" />
      <svg
        x="12"
        y="38"
        width="350"
        height="277"
        viewBox="44 48 336 266"
        overflow="hidden"
        data-cell-orbit="true"
        style={{ cursor: "grab" }}
      >
        <rect x="44" y="48" width="336" height="266" fill="transparent" />
        <ellipse cx="212" cy="307" rx="122" ry="8" fill="#365b52" opacity=".13" />
        <g transform={`translate(212 181) rotate(${angle})`}>
          <g
            fill={paint(plant ? "wall" : "cyto")}
            stroke={plant ? "#57834d" : "#528c82"}
            strokeWidth={plant ? 6 : 3}
            opacity={0.91 - 0.62 * spread}
          >
            {outline(1)}
          </g>
          <g fill="none" stroke="#ecfbf2" strokeWidth="3" opacity=".8">
            {outline(0.956)}
          </g>
          <g fill={"url(#" + uid + "-rim)"}>{outline(0.98)}</g>
        </g>
        {Array.from({ length: detailed ? 92 : 40 }, (_, i) => {
          const t = i * 2.39996,
            r = Math.sqrt((i + 0.5) / (detailed ? 92 : 40)),
            v = project([1.29 * r * Math.cos(t), 1.02 * r * Math.sin(t), 0.4 * Math.sin(t * 1.5)])
          return <circle key={i} cx={v.x} cy={v.y} r={1 + (i % 3) * 0.5} fill="#538f84" opacity=".16" />
        })}
        {Array.from({ length: 16 }, (_, j) => {
          const t = j * 2.39996
          const v = project([1.12 * Math.cos(t), 0.89 * Math.sin(t), 0.32 * Math.sin(3 * t)])
          const q = project([0.3 * Math.cos(t), 0.3 * Math.sin(t), 0])
          return (
            <path
              key={j}
              d={`M${q.x} ${q.y} Q${v.x + 16} ${q.y + 24} ${v.x} ${v.y}`}
              stroke="#fff"
              strokeWidth="1.3"
              fill="none"
              opacity=".41"
            />
          )
        })}
        {all.map((o, i) => (
          <g key={i} opacity={Math.min(1, 0.94 + 0.24 * o.pos.z)}>
            {o.kind !== "ribo" && (
              <ellipse
                cx={o.pos.x + 2}
                cy={o.pos.y + 4}
                rx={o.shape.rx}
                ry={o.shape.ry}
                transform={`rotate(${o.shape.angle} ${o.pos.x} ${o.pos.y})`}
                fill="#103f52"
                opacity=".18"
              />
            )}
            {renderOrg(o, i)}
          </g>
        ))}
        <g transform={`translate(212 181) rotate(${angle})`} fill="none">
          {Array.from({ length: 5 }, (_, i) => (
            <g key={i} stroke={i % 2 ? "#f6ffff" : plant ? "#307d21" : "#008586"} strokeWidth={1.5} opacity=".48">
              {outline(0.96 + i * 0.012)}
            </g>
          ))}
        </g>
        {!plant &&
          Array.from({ length: 84 }, (_, i) => {
            const t = (tau * i) / 84 + (yaw * Math.PI) / 180
            return (
              <circle
                key={i}
                transform={`translate(212 181) rotate(${angle})`}
                cx={shell.rx * Math.cos(t)}
                cy={shell.ry * Math.sin(t)}
                r={i % 4 === 0 ? 4 : 2.4}
                fill={paint("cyto")}
              />
            )
          })}

        <g
          transform={`translate(212 181) rotate(${angle})`}
          fill="none"
          stroke={plant ? "#4b854d" : "#538f85"}
          strokeWidth={plant ? 3 : 2}
          opacity=".75"
        >
          {outline(1)}
          {plant && outline(0.92)}
        </g>
      </svg>
      <rect x="372" y="38" width="177" height="277" rx="13" fill="white" stroke="#cee1df" />
      {label("Estructuras", 460, 58, 13, "#00665d", 158, 700)}
      {legend.map(({ id, title, x, y }) => (
        <g key={id}>
          <circle cx={x} cy={y} r="6" fill={paint(tones[id])} />
          {label(title, 468, y + 4, 11, "#233c50", 145, 600)}
        </g>
      ))}
      {label("Arrastra la célula para girarla", 149, 335, 12, "#00665d", 275, 700)}
      {label("Separación " + Math.round(spread * 100) + " % · modelo sin escala", 418, 335, 11, "#475569", 262)}
    </g>
  )
}
