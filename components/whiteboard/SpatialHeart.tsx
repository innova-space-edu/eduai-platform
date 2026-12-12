import React from "react"
import { cardiacGeometry } from "./cardiac-geometry"
import type { MathModel } from "./smart-math"
import type { Vec3 } from "./spatial-science"
import { heartLandmarks, biologyPoints } from "./biology-hotspots"
import { chamberFrames } from "./myocardial-frames"
import { cardiacCycle } from "./cardiorespiratory"
const blue = "#225a9c",
  red = "#b72d43",
  teal = "#087466",
  ink = "#19394e"
const chamberIds = ["ad", "ai", "vd", "vi"]
const colors = [blue, red, "#194a9d", "#9f1c38"]
const { sin, cos, PI } = Math
const array = (n: number) => Array.from({ length: n }, (_, i) => i)
type Projected = { x: number; y: number; z: number }
const points = (p: Projected[]) =>
  p.map((v) => v.x.toFixed(1) + "," + v.y.toFixed(1)).join(" ")
function outline(vertices: Projected[]) {
  const sorted = vertices.slice().sort((a, b) => a.x - b.x || a.y - b.y)
  function half(vs: Projected[]) {
    const edge: Projected[] = []
    for (const p of vs) {
      while (edge.length >= 2) {
        const a = edge[edge.length - 2],
          b = edge[edge.length - 1]
        if ((b.x - a.x) * (p.y - a.y) > (b.y - a.y) * (p.x - a.x)) break
        edge.pop()
      }
      edge.push(p)
    }
    return edge.slice(0, -1)
  }
  return points([...half(sorted), ...half(sorted.reverse())])
}
const signal = (t: number) =>
  [
    [0.28, 4, 0.032],
    [0.418, -4, 0.012],
    [0.44, 17, 0.01],
    [0.46, -8, 0.012],
    [0.68, 6, 0.052],
  ].reduce((sum, [c, h, w]) => sum + h * Math.exp(-(((t - c) / w) ** 2)), 0)
export function SpatialHeart({ m }: { m: MathModel }) {
  const uid = "sp" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const { project, centers, f, split } = cardiacGeometry(m)
  const markers = biologyPoints(m),
    focus = markers.find((p) => p.id === m.heartFocus)
  const inset =
    focus &&
    heartLandmarks({
      ...m,
      heartView: "inner",
      c: m.d,
      heartFocus: undefined,
    }).find((q) => q.id === focus.id)
  const labelOrder = chamberIds
    .slice()
    .sort((a, b) => project(centers[a]).x - project(centers[b]).x)
  const labels = [labelOrder.slice(0, 2), labelOrder.slice(2)].map((side) =>
    side.sort((a, b) => project(centers[a]).y - project(centers[b]).y),
  )
  const parts: { z: number; node: React.ReactNode }[] = []
  const vessel = (
    key: string,
    route: Vec3[],
    color: string,
    w: number,
    flow = false,
  ) => {
    const pts = route.map(project)
    if (key === "pulmonary" || key === "aorta")
      flow = cardiacCycle(m.d, 75, 70).semilunarOpen
    // Subdivide each bend while keeping vessel ends attached during rotation.
    let curve = pts
    for (let n = 0; n < 3; n++) {
      const smooth = [curve[0]]
      for (let i = 1; i < curve.length; i++) {
        const a = curve[i - 1],
          b = curve[i]
        for (const u of [0.25, 0.75])
          smooth.push({
            x: a.x + (b.x - a.x) * u,
            y: a.y + (b.y - a.y) * u,
            z: a.z + (b.z - a.z) * u,
          })
      }
      curve = [...smooth, curve[curve.length - 1]]
    }
    const lines = points(curve)
    parts.push({
      z: pts.reduce((s, v) => s + v.z, 0) / pts.length,
      node: (
        <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={lines} stroke={color} strokeWidth={w + 2} />
          <polyline
            points={lines}
            stroke={color === blue ? "#6794cb" : "#ed7569"}
            strokeWidth={w * 0.71}
          />
          <polyline
            points={lines}
            stroke="white"
            opacity=".35"
            strokeWidth={w * 0.2}
          />
          {flow && (
            <polyline
              points={lines}
              stroke="white"
              strokeWidth="2.8"
              strokeDasharray="1 15"
              strokeDashoffset={-m.d * 48}
            />
          )}
        </g>
      ),
    })
  }
  vessel(
    "aorta",
    [
      centers.vi,
      [15, -8, 0],
      [4, 64, 18],
      [1, 103, 22],
      centers.aorta,
      [43, 118, -12],
      [51, 88, -37],
      [48, -45, -58],
    ],
    red,
    20,
    true,
  )
  for (const x of [-15, 10, 44])
    vessel(
      "branch" + x,
      [
        [x * 0.62 + 9, 116, 8],
        [x, 144, 19],
      ],
      red,
      7,
    )
  vessel("cava", [centers.cava, centers.ad], blue, 16, true)
  vessel("inferior", [[-73, -75, -24], centers.ad], blue, 14, true)
  for (const side of [-1, 1]) {
    const [a, v] = side < 0 ? ["ad", "vd"] : ["ai", "vi"]
    vessel(
      a + "-valve",
      [centers[a], centers[v]],
      side < 0 ? blue : red,
      10,
      cardiacCycle(m.d, 75, 70).avOpen,
    )
  }
  vessel(
    "pulmonary",
    [
      centers.vd,
      [-29, 6, 43],
      [-9, 52, 53],
      centers.artery,
      [55, 90, 35],
      [94, 91, 44],
    ],
    blue,
    17,
    true,
  )
  vessel("branch", [centers.artery, [-26, 85, -6], [-101, 89, 9]], blue, 11)
  for (const side of [-1, 1])
    for (const y of [55, 27])
      vessel(
        "vein" + side + y,
        [[side * 111, y, 4], [side * 76, y - 10, -35], centers.ai],
        red,
        8,
      )
  chamberIds.forEach((id, i) => {
    const [x, y, z] = centers[id],
      vent = i >= 2,
      right = i % 2 === 0
    const scale = vent
      ? 1 - 0.19 * f
      : 1 - 0.1 * Math.max(0, 1 - Math.abs(m.d - 0.4) * 20)
    const ring = (t: number, a: number) => {
      const width =
        (vent ? 34 : 36) * Math.pow(sin(PI * t), vent ? 0.64 : 0.48) * scale
      const u = width * sin(a),
        v = (0.5 - t) * (vent ? 112 : 64) * scale
      return project([
        x + u + (vent ? (right ? -0.63 : 0.21) * v : 3 * sin(a * 2)),
        y + v,
        z + width * 0.87 * cos(a) + (vent ? 8 * sin(PI * t) : 0),
      ])
    }
    const skin = array(19).flatMap((j) =>
      array(26).map((k) => ring(j / 18, (k * PI) / 13)),
    )
    parts.push({
      z: project(centers[id]).z,
      node: (
        <g key={id} data-spatial-chamber={id}>
          <polygon
            points={outline(skin)}
            stroke={focus?.id === id ? "#f6b52e" : colors[i]}
            strokeWidth={focus?.id === id ? 4 : 1.6}
            fill={`url(#${uid + i})`}
          />
          {array(9).map((k) => (
            <polyline
              key={k}
              points={points(
                array(21).map((j) => ring(j / 20, k * 0.69 + j * 0.021)),
              )}
              stroke="#fff"
              strokeWidth=".8"
              opacity=".24"
              fill="none"
            />
          ))}
        </g>
      ),
    })
  })
  const wall = (t: number, a: number) => {
    const radius =
      103 *
      Math.pow(sin(PI * t), 0.64) *
      (1.15 - 0.41 * t) *
      (1 - 0.084 * f * t)
    return project([
      -25 + 70 * t * t + radius * sin(a),
      72 - 200 * t + 15 * f * t + 8 * sin(a) * sin(PI * t),
      radius * 0.85 * cos(a),
    ])
  }
  const shell = array(19).flatMap((j) =>
    array(28).map((k) => wall(j / 18, (k * PI) / 14)),
  )
  const text = (s: string, x: number, y: number, size = 10, color = ink) => (
    <text x={x} y={y} fontSize={size} fill={color} fontWeight="600">
      {s}
    </text>
  )
  return (
    <g textAnchor="middle" data-spatial-heart={split ? "apart" : "joined"}>
      <defs>
        {colors.map((c, i) => (
          <radialGradient key={i} id={uid + i} cx=".32" cy=".24" r=".82">
            <stop stopColor={i % 2 ? "#ffbfb0" : "#b4e6ff"} />
            <stop offset=".6" stopColor={c} />
            <stop offset="1" stopColor={i % 2 ? "#5f0f27" : "#102e63"} />
          </radialGradient>
        ))}
      </defs>
      {text("Corazón espacial", 96, 23, 16)}
      {["Unir", "Separar"].map((name, i) => (
        <g
          key={i}
          role="button"
          tabIndex={0}
          aria-label={name}
          pointerEvents="all"
          style={{ cursor: "pointer" }}
          data-anatomy-action={i ? "apart" : "joined"}
        >
          <rect
            x={202 + 80 * i}
            y="7"
            width="75"
            height="22"
            fill={m.a === i ? teal : "#ecf5f3"}
            rx="6"
          />
          {text(name, 239 + 80 * i, 22, 11, m.a === i ? "white" : ink)}
        </g>
      ))}
      {!split && (
        <polygon
          points={outline(shell)}
          fill="#e58b82"
          fillOpacity=".18"
          stroke="#b9685c"
          strokeWidth="1.7"
        />
      )}
      {parts.sort((a, b) => a.z - b.z).map((part) => part.node)}
      {!split && (
        <g fill="none" stroke="#83313e" opacity=".43">
          {array(14).map((k) => (
            <polyline
              key={k}
              points={points(
                array(25).map((j) =>
                  wall(j / 24, (k * PI) / 7 + (0.17 * j) / 24),
                ),
              )}
              strokeWidth=".7"
            />
          ))}
          {array(6).map((k) => (
            <polyline
              key={k}
              points={points(
                array(33).map((j) => wall(0.2 + 0.125 * k, (j * PI) / 16)),
              )}
              strokeWidth=".65"
            />
          ))}
        </g>
      )}
      {chamberIds.map((id, i) => {
        const point = markers.find((q) => q.id === id)!,
          side = labels[0].includes(id) ? 0 : 1,
          x = side ? 342 : 56,
          y = labels[side][0] === id ? 107 : 227
        return (
          <g
            key={id}
            role="button"
            tabIndex={0}
            aria-label={point.title}
            pointerEvents="all"
            style={{ cursor: "pointer" }}
            data-anatomy-action={id}
          >
            <path
              pointerEvents="none"
              d={`M${point.x} ${point.y} L${x} ${y}`}
              stroke={colors[i]}
              fill="none"
              strokeWidth="1.1"
              strokeDasharray={project(centers[id]).z < 0 ? "3 2" : undefined}
            />
            <rect
              x={x - 49}
              y={y - 10}
              width="98"
              height="20"
              fill="#fff"
              rx="6"
              stroke={colors[i]}
            />
            {text(point.title, x, y + 3, 9, colors[i])}
          </g>
        )
      })}
      <rect
        x="396"
        y="179"
        width="143"
        height="137"
        rx="9"
        fill="white"
        stroke="#bdd7d4"
      />
      {text(focus?.title ?? "Vista en corte", 467, 194, 10, teal)}
      <svg
        x="402"
        y="200"
        width="131"
        height="110"
        viewBox={
          inset ? `${inset.x - 108} ${inset.y - 80} 126 106` : "0 0 310 310"
        }
        overflow="hidden"
      >
        <image
          href={chamberFrames[Math.round(f * 8)]}
          width="310"
          height="310"
        />
        {inset && (
          <circle
            cx={inset.x - 45}
            cy={inset.y - 27}
            r="10"
            fill="none"
            stroke="white"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
        )}
      </svg>
      {text("ECG ilustrativo", 67, 300, 11, teal)}
      <path d="M119 298 H382" stroke="#a5c7c1" />
      <polyline
        points={array(201)
          .map((i) => 120 + i * 1.3 + "," + (298 - signal(i / 200)))
          .join(" ")}
        stroke={teal}
        strokeWidth="1.8"
        fill="none"
      />
      <circle
        cx={120 + 260 * m.d}
        cy={298 - signal(m.d)}
        r="4"
        fill="#e88923"
      />
      {text(cardiacCycle(m.d, 75, 70).stage, 201, 320, 10)}
      {text(
        focus
          ? focus.description
          : "Gira con el punto verde · selecciona una estructura para ver su función",
        280,
        341,
        10.4,
      )}
    </g>
  )
}
