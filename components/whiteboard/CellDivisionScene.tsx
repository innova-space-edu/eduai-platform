import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import {
  mitoticPosition,
  unwind,
  divisionProgress,
  divisionFrame,
  divisionPhases,
  divisionFrameBox,
  divisionCamera,
  divisionPoints,
  lerp,
  smooth,
} from "./division-timeline"
export { divisionProgress, divisionFrame } from "./division-timeline"
const label = (
  text: string,
  x: number,
  y: number,
  size = 11,
  color = "#334155",
  available = 180,
  weight = 400,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
const wrap = (s: string, limit = 34) => {
  const out: string[] = []
  let line = ""
  for (const word of s.split(" ")) {
    if (line && line.length + word.length + 1 > limit) {
      out.push(line)
      line = word
    } else line += (line ? " " : "") + word
  }
  if (line) out.push(line)
  return out
}
// One mirrored contour throughout cytokinesis. Start with an ellipse and
// finish with two equal lobes joined at a narrow division furrow.
export function cleavageContour(rx: number, ry: number, t: number, extension: number) {
  const w = rx + extension * t,
    h = ry * (1 - 0.1 * t),
    neck = ry * (1 - 0.98 * t)
  const x = w * (0.7071 - 0.17 * t),
    y = h * (0.7071 + 0.293 * t)
  const side = (sx: number, sy: number, back: boolean) => {
    const points = [
      [0, neck],
      [w * (0.265 - 0.24 * t), neck],
      [x - w * (0.187 + 0.12 * t), y + h * 0.187 * (1 - t)],
      [x, y],
      [x + w * (0.187 + 0.07 * t), y - h * 0.187 * (1 - t)],
      [w, h * (0.265 + 0.285 * t)],
      [w, 0],
    ]
    return (
      "C" +
      (back ? points.reverse() : points)
        .slice(1)
        .map(([a, b]) => (a * sx).toFixed(2) + " " + (b * sy).toFixed(2))
        .join(" ")
    )
  }
  return (
    "M0 " +
    (-neck).toFixed(2) +
    side(1, -1, false) +
    side(1, 1, true) +
    side(-1, 1, false) +
    side(-1, -1, true) +
    "Z"
  )
}
const chromColors = ["purple", "blue"] as const
export function CellDivisionScene({ model: m, uid }: { model: MathModel; uid: string }) {
  const mei = m.type === "meiosis",
    p = divisionProgress(m),
    f = divisionFrame(m.type, p),
    phases = divisionPhases(m.type),
    box = divisionFrameBox,
    detail = m.bioStyle !== "realistic"
  const paint = (n: string) => "url(#" + uid + "-div-" + n + ")"
  const defs = (
    <defs>
      {[
        ["cyto", "#f2fff9", "#89e2d7", "#12818b"],
        ["nuc", "#e5d8ff", "#a063d5", "#5b397d"],
        ["purple", "#edd6ff", "#9f52d5", "#55278c"],
        ["blue", "#e1f4ff", "#419fce", "#1b527f"],
        ["mito", "#fff1bc", "#ff812e", "#925332"],
        ["gold", "#ffffdc", "#e3ba58", "#a6762e"],
      ].map(([n, a, b, c]) => (
        <radialGradient key={n} id={uid + "-div-" + n} cx="28%" cy="22%" r="90%">
          <stop stopColor={a} />
          <stop offset=".52" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </radialGradient>
      ))}
    </defs>
  )
  const organelles = (rx: number, ry: number, offset: number) => (
    <g opacity=".82">
      {Array.from({ length: detail ? 88 : 52 }, (_, i) => {
        const theta = i * 2.39996 + 0.035 * Math.sin(p * 8 + i),
          r = 0.66 + (0.27 * (i % 4)) / 3
        return (
          <circle
            key={i}
            cx={rx * r * Math.cos(theta)}
            cy={ry * r * Math.sin(theta)}
            r={0.9 + (i % 3) * 0.5}
            fill={i % 3 ? "#327d87" : "#f4ffff"}
            opacity=".43"
          />
        )
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const a = i * 1.256 + offset + 0.04 * Math.sin(p * 4 + i)
        return (
          <g
            key={i}
            transform={`translate(${rx * 0.78 * Math.cos(a)} ${ry * 0.72 * Math.sin(a)}) rotate(${(a * 180) / Math.PI}) scale(${Math.min(rx, ry) / 92})`}
          >
            <ellipse rx="12" ry="6" fill={paint("mito")} stroke="#9e6b4a" strokeWidth=".7" />
            <path d="M-8 0q3-7 5 0t5 0t5 0" fill="none" stroke="#fff3d5" strokeWidth="1.5" />
          </g>
        )
      })}
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={`translate(${rx * (i ? -0.5 : 0.48)} ${ry * (i ? 0.47 : -0.48)}) rotate(${i ? -30 : 30})`}
        >
          {Array.from({ length: 4 }, (_, j) => (
            <path
              key={j}
              d={`M${-13 + j * 2} ${j * 3}q14-7 25 0`}
              fill="none"
              stroke="#5e9da9"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}
    </g>
  )
  const cytoplasm = () => (
    <g>
      {Array.from({ length: detail ? 112 : 76 }, (_, i) => {
        const a = i * 2.39996 + 0.018 * Math.sin(p * 5 + i),
          r = 0.61 + (0.32 * ((i * 37) % 97)) / 97
        return (
          <circle
            key={i}
            cx={132 * r * Math.cos(a)}
            cy={95 * r * Math.sin(a)}
            r={0.55 + (i % 4) * 0.35}
            fill={i % 3 ? "#147882" : "#ffffff"}
            opacity=".32"
          />
        )
      })}
      {[-1, 1].flatMap((k) =>
        [-1, 1].map((j) => {
          const shift = smooth((p - 1) / 1.8)
          return (
            <g
              key={k + "," + j}
              transform={`translate(${k * (76 - 22 * shift)} ${j * (54 + 15 * shift + 2 * Math.sin(p * 4 + k * j))}) rotate(${-k * j * 31})`}
            >
              <path d="M-14 0C-14-10 12-10 14-1S6 4 0 5S-13 9-14 0" fill={paint("mito")} stroke="#ad5626" />
              <path
                d="M-11 1Q-8 -8 -6 0T-2 -1T2 -1T6 -1T11 0"
                stroke="#fff3c8"
                strokeWidth="1.6"
                fill="none"
              />
            </g>
          )
        }),
      )}
      {[-1, 1].map((k) => (
        <g
          key={k}
          transform={`translate(${k * 93} ${k * 26}) rotate(-57)`}
          opacity={0.89 * (1 - smooth((p - 1) / 0.65))}
        >
          {[0, 1, 2, 3, 4].map((j) => (
            <path
              key={j}
              d={`M-15 ${j * 4} q10 -8 19 -4 t12 -1`}
              stroke="#23809a"
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}
    </g>
  )
  // Each chromosome uncoils around its own moving centromere.
  const fiber = (x: number, y: number, i: number, amount: number, daughter: boolean) => {
    const color = i % 2 ? "#185990" : "#6d2497",
      size = daughter ? 0.56 : 0.88
    const strand = Array.from({ length: 61 }, (_, j) => {
      const a = (j * Math.PI) / 15,
        r = Math.sin(a / 4)
      const dx = r * (21 * Math.sin(a * 2) + 8 * Math.sin(a * 5 + i))
      const dy = r * (11 * Math.sin(a * 3 + i) + 7 * Math.cos(a * 1.5 + p * 2 + i))
      return (j ? "L" : "M") + dx.toFixed(1) + " " + dy.toFixed(1)
    }).join("")
    return (
      <g
        transform={`translate(${x} ${y}) scale(${size * (0.2 + 0.8 * amount)})`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={amount}
      >
        <path d={strand} stroke={color} strokeWidth="2.4" />
        <path d={strand} stroke="#f4e9ff" strokeWidth=".8" opacity=".7" transform="translate(0 -.55)" />
        {!daughter && (
          <path
            d={strand}
            stroke={color}
            strokeWidth="1.4"
            opacity={f.replication * 0.76}
            transform="translate(1 3)"
          />
        )}
      </g>
    )
  }
  const shell = (rx: number, ry: number, split: number, axis: number, key: string) => {
    const d = cleavageContour(rx, ry, split, axis)
    return (
      <g key={key}>
        <path d={d} transform="translate(0 2)" fill="#18464c" opacity=".16" />
        <path d={d} fill={paint("cyto")} stroke="#126a74" strokeWidth="2.3" />
        <path d={d} transform="scale(.975)" fill="none" stroke="#dafffa" strokeWidth="2.2" opacity=".9" />
        <path d={d} transform="scale(.95)" fill="none" stroke="#077579" strokeWidth="1.2" opacity=".38" />
        <path
          d={d}
          transform="scale(.92)"
          fill="none"
          stroke="#fff"
          strokeWidth="3.5"
          opacity=".3"
          strokeDasharray="15 6 2 5"
        />
      </g>
    )
  }
  const nucleus = (x: number, y: number, rx: number, ry: number, opacity: number, key: string) => (
    <g key={key} opacity={opacity}>
      <ellipse
        cx={x}
        cy={y}
        rx={rx}
        ry={ry}
        fill={paint("nuc")}
        fillOpacity=".78"
        stroke="#7951a0"
        strokeWidth="1.6"
      />
      <ellipse cx={x} cy={y} rx={rx - 3} ry={ry - 3} fill="none" stroke="#f6dfff" strokeWidth="1.4" />
      {!mei &&
        Array.from({ length: 28 }, (_, i) => {
          const a = (i * Math.PI) / 14
          return (
            <circle
              key={i}
              cx={x + (rx - 1.5) * Math.cos(a)}
              cy={y + (ry - 1.5) * Math.sin(a)}
              r=".96"
              fill="#653687"
              stroke="white"
              strokeWidth=".4"
            />
          )
        })}
      <ellipse
        opacity={mei ? 1 : 1 - f.condensation + unwind(f)}
        cx={x + rx * (mei ? 0.28 : 0.05)}
        cy={y - ry * (mei ? 0.24 : 0.12)}
        rx={rx * 0.18}
        ry={ry * 0.18}
        fill={paint("purple")}
      />
    </g>
  )
  const chromatid = (
    x: number,
    y: number,
    len: number,
    side: number,
    color: string,
    tip: string | undefined,
    angle: number,
    key: string,
    opacity = 1,
  ) => (
    <g key={key} data-chromatid="true" transform={`translate(${x} ${y}) rotate(${angle})`} opacity={opacity}>
      <path
        d={`M${side * len * 0.27} ${-len} Q${side * len * 0.15} ${-len * 0.43} 0 0 Q${side * len * 0.15} ${len * 0.43} ${side * len * 0.27} ${len}`}
        stroke="#493b69"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M${side * len * 0.27} ${-len} Q${side * len * 0.15} ${-len * 0.43} 0 0 Q${side * len * 0.15} ${len * 0.43} ${side * len * 0.27} ${len}`}
        stroke={paint(color)}
        strokeWidth="6.6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M${side * len * 0.27 - 0.7} ${-len + 2} Q${side * len * 0.15 - 0.7} ${-len * 0.43} -.7 0`}
        stroke="#fff"
        strokeWidth="1.2"
        opacity=".65"
        fill="none"
        strokeLinecap="round"
      />
      {tip && (
        <path
          d={`M${side * len * 0.2} ${len * 0.55}L${side * len * 0.27} ${len}`}
          stroke={paint(tip)}
          strokeWidth="6.6"
          strokeLinecap="round"
        />
      )}
      <circle r="3.1" fill={paint("gold")} stroke="#966c36" strokeWidth=".6" />
    </g>
  )
  // Each row is one chromosome; sisters share a centromere until their segregation.
  const cell = (cx: number, cy: number, rx: number, ry: number, second: boolean, group: number) => {
    const split = f.split,
      sep = f.separation,
      axis = second ? 56 : 80,
      rotate = second ? 90 : 0,
      turn = smooth((p - 1) / 0.18),
      scale = second ? lerp(0.72, 0.79, turn) : 1
    const n = second ? 2 : 4,
      dup = (mei && !second) || sep === 0,
      cond = second ? 1 : mei ? f.condensation : f.condensation * (1 - unwind(f)),
      sp = f.spindle
    const pos = Array.from({ length: n }, (_, i) => {
      const pair = Math.floor(i / 2),
        homolog = i % 2,
        initialX = second ? 0 : (i - (n - 1) / 2) * 23,
        initialY = second ? (i ? -11 : 11) : i % 2 ? 13 : -13,
        paired = mei && !second,
        alignedX = paired ? (homolog ? 12 : -12) : 0,
        alignedY = paired ? (pair ? 27 : -27) : (i - (n - 1) / 2) * (second ? -38 : 36)
      return {
        i,
        color: chromColors[second ? group : homolog],
        len: (second ? i : pair) ? 10 : 14,
        x: lerp(initialX, alignedX, f.alignment),
        y: lerp(initialY, alignedY, f.alignment),
      }
    })
    const targets = pos.flatMap<{
      x: number
      y: number
      k: number
      duplicated: boolean
      color: string
      len: number
      tip?: string
    }>((q) => {
      if (!mei)
        return (sep === 0 ? [0] : [-1, 1]).map((k) => ({
          ...q,
          ...mitoticPosition(f, q.i, k),
          k,
          duplicated: k === 0,
          tip: undefined,
        }))
      const i = q.i,
        homolog = i % 2,
        tip =
          mei && f.recombined > 0.8 && (second ? i === 0 : i < 2)
            ? chromColors[second ? 1 - group : 1 - homolog]
            : undefined
      if (mei && !second) {
        const k = homolog ? 1 : -1
        return [
          {
            x: lerp(q.x, k * axis + (i < 2 ? -11 : 11) * f.reform, sep),
            y: lerp(q.y, 0, f.reform),
            len: q.len,
            color: q.color,
            tip,
            duplicated: true,
            k,
          },
        ]
      }
      if (sep === 0) return [{ ...q, tip, duplicated: dup, k: 0 }]
      return [-1, 1].map((k) => ({
        x: lerp(q.x, k * axis + (i - (n - 1) / 2) * (second ? 15 : 14) * f.reform, sep),
        y: lerp(q.y, i % 2 ? -12 : 12, f.reform),
        len: q.len,
        color: q.color,
        tip: k === 1 ? tip : undefined,
        duplicated: false,
        k,
      }))
    })
    return (
      <g key={group} transform={`translate(${cx} ${cy}) rotate(${rotate})`} data-division-cell={group}>
        {split < 1 && (
          <g opacity={1 - smooth((split - 0.62) / 0.38)}>
            {shell(rx, ry, split, second ? 17 : 18, "mother")}
            <defs>
              <clipPath id={uid + "-division-clip-" + group}>
                <path d={cleavageContour(rx, ry, split, second ? 17 : 18)} />
              </clipPath>
            </defs>
            <g
              clipPath={"url(#" + uid + "-division-clip-" + group + ")"}
              opacity={mei ? 1 - split : 1 - smooth((split - 0.42) / 0.5)}
            >
              <g transform={second ? "rotate(-90)" : undefined}>
                {mei ? organelles(second ? ry : rx, second ? rx : ry, group) : cytoplasm()}
              </g>
            </g>
            {second ? (
              <g transform="rotate(-90)">{nucleus(0, 0, 42, 47, f.nuclear, "original")}</g>
            ) : (
              nucleus(0, 0, rx * 0.53, ry * 0.58, f.nuclear, "original")
            )}
          </g>
        )}
        {split > 0 &&
          [-1, 1].map((k, i) => (
            <g
              key={k}
              transform={`translate(${k * axis} 0)`}
              opacity={smooth((split - 0.62) / 0.38)}
              data-division-daughter={i}
            >
              {shell(second ? 45 : 70, second ? 60 : 84, 0, 0, "daughter")}
              {mei ? (
                organelles(second ? 45 : 70, second ? 60 : 84, i + group)
              ) : (
                <g transform="scale(.53 .88)">{cytoplasm()}</g>
              )}
              {nucleus(0, 0, second ? 29 : 42, second ? 37 : 47, 1, "daughter-nucleus")}
            </g>
          ))}
        {f.reform > 0 &&
          split < 1 &&
          [-1, 1].map((k) =>
            nucleus(
              k * axis,
              0,
              second ? 29 : mei ? 40 : 42,
              second ? 37 : 47,
              f.reform * (1 - smooth((split - 0.62) / 0.38)),
              "reform" + k,
            ),
          )}
        {!mei && cond < 1 && (
          <g data-division-chromatin="true">
            {targets.map((q, i) => (
              <g key={i}>{fiber(q.x, q.y, sep ? Math.floor(i / 2) : i, 1 - cond, sep > 0)}</g>
            ))}
          </g>
        )}
        {mei && cond < 1 && (
          <g opacity={1 - cond} data-division-chromatin="true">
            {Array.from({ length: 24 }, (_, i) => {
              const a = i * 2.39996,
                r = Math.sqrt((i + 0.5) / 24),
                x = rx * 0.43 * r * Math.cos(a),
                y = ry * 0.48 * r * Math.sin(a)
              return (
                <g key={i}>
                  <path
                    d={`M${x - 6} ${y}q7-11 15 0t-8 9`}
                    stroke={paint(i % 2 ? "blue" : "purple")}
                    strokeWidth="2.6"
                    fill="none"
                  />
                  <path
                    d={`M${x - 5} ${y + 3}q7-11 15 0t-8 9`}
                    stroke={paint(i % 2 ? "blue" : "purple")}
                    strokeWidth="1.5"
                    fill="none"
                    opacity={f.replication}
                  />
                </g>
              )
            })}
          </g>
        )}
        {sp > 0.01 && (
          <g opacity={sp} data-division-spindle="true">
            {[-1, 1].map((k) => (
              <g key={k}>
                <g transform={`translate(${k * (rx - 13)} 0)`}>
                  {Array.from({ length: 12 }, (_, j) => (
                    <path
                      key={j}
                      transform={`rotate(${j * 30})`}
                      d="M0 0L11 0"
                      stroke="#d8a74d"
                      strokeWidth=".8"
                    />
                  ))}
                  <ellipse rx="6" ry="4" fill={paint("gold")} />
                  <ellipse rx="3" ry="6" fill={paint("gold")} transform="rotate(35)" />
                </g>
                {targets
                  .filter((q) => q.k === 0 || q.k === k)
                  .map((q, i) => (
                    <path
                      key={i}
                      d={`M${k * (rx - 13)} 0 Q${lerp(k * (rx - 13), q.x, 0.55)} ${q.y * 0.8} ${q.x} ${q.y}`}
                      stroke="#b67917"
                      strokeWidth={mei ? 1.9 : 1.55}
                      fill="none"
                    />
                  ))}
              </g>
            ))}
          </g>
        )}
        {f.alignment > 0.9 && sep < 0.1 && (
          <path
            d={`M0 ${-ry * 0.72}V${ry * 0.72}`}
            stroke="#327888"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity={0.65 * smooth((f.alignment - 0.9) / 0.1) * (1 - smooth(sep / 0.1))}
          />
        )}
        {targets.map((q, i) => (
          <g key={i} data-division-chromosome="true">
            {chromatid(
              q.x,
              q.y,
              q.len * scale * (1 - 0.28 * (mei ? f.reform : sep)),
              q.duplicated ? -1 : mei ? q.k || 1 : q.k * (1 - 2 * smooth(sep / 0.28)),
              q.color,
              q.duplicated ? undefined : q.tip,
              second ? -90 * (1 - turn) : 0,
              "a",
              cond,
            )}
            {q.duplicated &&
              chromatid(
                q.x,
                q.y,
                q.len * scale * (1 - 0.28 * (mei ? f.reform : sep)),
                1,
                q.color,
                q.tip,
                second ? -90 * (1 - turn) : 0,
                "b",
                cond,
              )}
          </g>
        ))}
        {mei && !second && p >= 0.25 && p < 0.42 && (
          <g opacity={f.recombined}>
            <path
              d="M-13 -18Q0 -4 13 -18M13 -18Q0 -4 -13 -18"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
          </g>
        )}
      </g>
    )
  }
  const focus = divisionPoints(m).find((q) => q.id === m.divisionFocus)
  const info = focus?.description || f.phase.description,
    extra = focus?.detail || f.phase.detail
  return (
    <g
      data-biology-atlas={m.type}
      data-division-dynamics={m.type}
      data-division-progress={p.toFixed(3)}
      data-division-phase={f.phase.name}
      data-division-stage={f.stage}
    >
      {defs}
      <rect x="12" y="9" width="536" height="28" rx="8" fill="#e2f4ef" />
      {label(f.phase.name, 280, 28, 18, "#174c45", 530, 700)}
      <rect x="12" y="43" width="336" height="239" rx="9" fill="#f4fbfa" stroke="#bfded8" />
      <svg
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        viewBox={divisionCamera(m).join(" ")}
        preserveAspectRatio="xMidYMid meet"
        overflow="hidden"
      >
        {f.second ? (
          <>
            {cell(88, 119, 84, 70, true, 0)}
            {cell(248, 119, 84, 70, true, 1)}
          </>
        ) : (
          cell(168, 119, 132, 95, false, 0)
        )}
      </svg>
      <rect
        data-division-info={focus?.id || "phase"}
        x="358"
        y="43"
        width="190"
        height="239"
        rx="9"
        fill="#fff"
        stroke="#bfded8"
      />
      <rect x="364" y="49" width="178" height="31" rx="6" fill="#dbf4ec" />
      {label(
        focus ? focus.title : "¿Qué está ocurriendo?",
        focus ? 442 : 453,
        68,
        12,
        "#185d50",
        focus ? 147 : 170,
        700,
      )}
      {wrap(info, 28).map((s, i) => (
        <g key={i}>{label(s, 453, 97 + i * 13, 11, "#243b42", 176)}</g>
      ))}
      {!mei && (
        <g>
          {label("Etapa " + (f.stage + 1) + " de 7", 453, 141, 9, "#276860", 150, 600)}
          <rect x="376" y="148" width="154" height="3" rx="1.5" fill="#d8eee9" />
          <rect x="376" y="148" width={154 * f.t} height="3" rx="1.5" fill="#198574" />
        </g>
      )}
      <path d="M369 160H537" stroke="#dbe7e5" />
      {label("DATO CLAVE", 453, 174, 9, "#21756b", 170, 700)}
      {wrap(extra, 30).map((s, i) => (
        <g key={i}>{label(s, 453, 190 + i * 12, 11, "#243b42", 176)}</g>
      ))}
      <rect x="364" y="251" width="178" height="25" rx="6" fill="#edf6ff" />
      {label(f.phase.count, 453, 267, 10, "#245e82", 172, 700)}
      <g
        data-division-action={m.c === 1 ? "zoom-out" : "zoom-in"}
        role="button"
        tabIndex={0}
        aria-label={m.c === 1 ? "Volver a vista completa" : "Ampliar célula"}
        style={{ cursor: "pointer" }}
      >
        <rect x="17" y="48" width="75" height="17" rx="4" fill="#fff" stroke="#bddbd7" />
        {label(m.c === 1 ? "Vista completa" : "Ampliar", 54.5, 60, 9, "#17675d", 71, 700)}
      </g>
      {focus && (
        <g
          data-division-action="close"
          role="button"
          tabIndex={0}
          aria-label="Cerrar información"
          style={{ cursor: "pointer" }}
        >
          <rect x="522" y="50" width="20" height="18" rx="4" fill="#c7e9e0" />
          {label("×", 532, 63, 12, "#174c45", 18, 700)}
        </g>
      )}
      <path d="M90 311H470" stroke="#a1b9bd" strokeWidth="2" />
      <path d={`M90 311H${90 + (380 * p) / (mei ? 2 : 4)}`} stroke="#238b75" strokeWidth="3" />
      {phases.map((phase, i) => {
        const w = 536 / phases.length,
          x = 12 + i * w
        return (
          <g
            key={phase.name}
            data-division-jump={phase.sample}
            role="button"
            tabIndex={0}
            aria-label={"Ir a " + phase.name}
            aria-pressed={i === f.stage}
            style={{ cursor: "pointer" }}
          >
            <rect
              x={x + 1}
              y="286"
              width={w - 2}
              height="19"
              rx="5"
              fill={i === f.stage ? "#217a6c" : "#e3efed"}
            />
            {label(phase.short, x + w / 2, 299, mei ? 8 : 9, i === f.stage ? "#fff" : "#315b57", w - 5, 600)}
          </g>
        )
      })}
      <circle cx={90 + (380 * p) / (mei ? 2 : 4)} cy="311" r="5.5" fill="#16875b" stroke="#fff" />
      {label(
        mei
          ? "Modelo de dos pares homólogos · recombinación ilustrativa · sin escala temporal"
          : "Modelo de dos pares cromosómicos · 2n = 4 · sin escala temporal",
        280,
        338,
        10,
        "#475569",
        530,
      )}
    </g>
  )
}
