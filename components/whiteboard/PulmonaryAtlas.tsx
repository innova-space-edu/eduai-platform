import React from "react"
import { brFrames, luFrames, sacsFrames } from "./pulmonary-frames"
import { lungPoints, lungMacro } from "./biology-hotspots"
import { respiratoryCycle } from "./cardiorespiratory"
import type { MathModel } from "./smart-math"
const teal = "#046959",
  ink = "#193c50",
  oxygen = "#008eb0",
  carbon = "#952976"
const steps = Array.from({ length: 6 }, (_, i) => i)
function molecules(path: number[][], time: number, color: string) {
  return steps.slice(0, 4).map((i) => {
    const s = ((time + i / 4) % 1) * (path.length - 1),
      j = Math.floor(s),
      u = s - j
    const [x, y] = path[j],
      [a, b] = path[j + 1]
    return (
      <circle
        key={i}
        cx={x + (a - x) * u}
        cy={y + (b - y) * u}
        r="2.6"
        fill={color}
        stroke="white"
        strokeWidth="1"
      />
    )
  })
}
export function PulmonaryAtlas({ m, uid }: { m: MathModel; uid: string }) {
  const r = respiratoryCycle(m.c, m.b, m.a),
    v = r.volume,
    p = r.p,
    inhaling = p < 0.5
  const macro = lungMacro(m),
    focus = lungPoints(m).find((q) => q.id === m.lungFocus)
  const reveal = focus
    ? 1
    : m.lungView === "outer"
      ? 0
      : m.lungView === "tree"
        ? 1
        : (m.lungReveal ?? (p > 0 ? 1 : 0))
  const pos = v * 8,
    frame = Math.floor(pos)
  const render = (frames: string[]) => (
    <>
      <image href={frames[frame]} width="320" height="320" x="6" y="7" />
      {frame < 8 && pos > frame && (
        <image
          href={frames[frame + 1]}
          x="6"
          y="7"
          width="320"
          height="320"
          opacity={pos - frame}
        />
      )}
    </>
  )
  const arch = 258 + 27 * v
  const gas = uid + "-blood",
    airColor = inhaling ? oxygen : carbon
  const buttons = ["Auto", "Exterior", "Bronquios", "Alvéolos"]
  const active = macro ? "sacs" : focus ? "tree" : (m.lungView ?? "auto")
  const text = (
    s: string,
    x: number,
    y: number,
    size = 11,
    fill = ink,
    weight = 500,
  ) => (
    <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight}>
      {s}
    </text>
  )
  return (
    <g textAnchor="middle" data-lung-mode={active} data-volume={v}>
      <defs>
        <linearGradient id={gas}>
          <stop stopColor="#214f9b" />
          <stop offset=".5" stopColor="#86446b" />
          <stop offset="1" stopColor="#c73338" />
        </linearGradient>
      </defs>
      {text(
        "Pulmones · ventilación e intercambio gaseoso",
        280,
        23,
        16,
        ink,
        700,
      )}
      {buttons.map((name, i) => {
        const key = ["auto", "outer", "tree", "sacs"][i],
          x = 47 + 79 * i
        return (
          <g
            key={key}
            role="button"
            tabIndex={0}
            pointerEvents="all"
            style={{ cursor: "pointer" }}
            aria-label={name}
            aria-pressed={key === active}
            data-anatomy-action={key}
          >
            <rect
              x={x - 38}
              y="33"
              width="76"
              height="22"
              rx="6"
              fill={key === active ? teal : "white"}
              stroke="#bdd8d3"
            />
            {text(name, x, 48, 10.6, key === active ? "white" : ink, 650)}
          </g>
        )
      })}
      {!macro ? (
        <g>
          <svg
            x="6"
            y="57"
            width="320"
            height="234"
            viewBox="6 57 320 234"
            overflow="hidden"
          >
            {reveal < 1 && render(luFrames)}
            {reveal > 0 && <g opacity={reveal}>{render(brFrames)}</g>}
            <g data-air-direction={inhaling ? "in" : "out"}>
              {molecules(
                [
                  [166, 59],
                  [166, 109],
                ],
                v * 2,
                airColor,
              )}
              {[-1, 1].map((d) => (
                <g key={d} opacity={reveal}>
                  {[-0.12, 0.64].map((a) => {
                    let x = 166 + 46 * d,
                      y = 147
                    const path = [
                      [166, 109],
                      [166 + 22 * d, 127],
                      [x, y],
                    ]
                    for (const delta of [0, -0.67, 0.67]) {
                      const l = 35 * 0.72 ** (path.length - 3)
                      if (delta) a = a * 0.74 + delta
                      x += d * l * Math.sin(a)
                      y += l * Math.cos(a) * (1 + 0.16 * v)
                      path.push([x, y])
                    }
                    return <g key={a}>{molecules(path, v * 2, airColor)}</g>
                  })}
                </g>
              ))}
            </g>
          </svg>
          <path
            d={`M20 ${291 + v * 6} Q166 ${arch * 2 - 291 - v * 6} 312 ${291 + v * 6}`}
            stroke="#89354b"
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M20 ${289 + v * 6} Q166 ${arch * 2 - 293 - v * 6} 312 ${289 + v * 6}`}
            stroke="#e69881"
            strokeWidth="3"
            fill="none"
          />
          {text(
            inhaling
              ? "Inspiración · el diafragma desciende"
              : "Espiración · el diafragma asciende",
            166,
            312,
            11,
            teal,
            700,
          )}
        </g>
      ) : (
        <g>
          <image href={sacsFrames[0]} x="31" y="60" width="252" height="252" />
          <ellipse
            cx="157"
            cy="193"
            rx={36 + v * 10}
            ry={35 + v * 10}
            fill="#fff2df"
            fillOpacity=".8"
            stroke="#ffd5bc"
            strokeWidth="3"
          />
          {molecules(
            [
              [102, 63],
              [116, 105],
              [144, 146],
              [157, 189],
            ],
            v,
            airColor,
          )}
          <g data-alveolar-exchange="true">
            {molecules(
              [
                [137, 201],
                [119, 224],
                [103, 238],
                [86, 221],
              ],
              p * 2,
              oxygen,
            )}
            {molecules(
              [
                [218, 218],
                [206, 235],
                [189, 224],
                [178, 201],
              ],
              p * 2,
              carbon,
            )}
            {text("O₂", 127, 200, 11, oxygen, 700)}
            {text("CO₂", 179, 200, 11, carbon, 700)}
            {text("Bronquiolo", 58, 92, 10, ink, 700)}
            <path d="M91 90 L113 90" stroke={ink} />
          </g>
          <path
            d="M175 181 L261 136 H320 M208 233 L267 260 H320"
            stroke={ink}
            fill="none"
          />
          {text("Alvéolo", 287, 130, 11, ink, 700)}
          {text("Capilar", 290, 255, 11, ink, 700)}
          {text(
            "Saco alveolar · detalle de un alvéolo",
            166,
            312,
            11,
            teal,
            700,
          )}
        </g>
      )}
      <rect
        x="334"
        y="72"
        width="217"
        height="240"
        rx="10"
        fill="white"
        stroke="#bdd8d3"
      />
      {text("Alvéolo y capilar", 442, 92, 13, teal, 700)}
      <path
        d={`M420 104 V116 C${360 - 8 * v} 128 ${374 - 9 * v} 193 442 194 C${514 + 8 * v} 193 ${525 + 9 * v} 126 461 116 V104`}
        fill={`url(#${uid}-cr-alveolus)`}
        stroke="#ba635d"
        strokeWidth="3"
      />
      {text("Aire", 443, 134, 10, "white", 700)}
      <path
        d="M358 204 Q442 252 526 204"
        stroke={`url(#${gas})`}
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      {steps.map((i) => {
        const t = (p * 2 + i / 6) % 1
        return (
          <ellipse
            key={i}
            cx={358 + 168 * t}
            cy={204 + 96 * t * (1 - t)}
            rx="7"
            ry="4"
            fill={t < 0.5 ? "#819ee7" : "#ff7870"}
            stroke="#ffccbc"
            strokeWidth="1"
          />
        )
      })}
      {[-1, 1].map((d) => (
        <g key={d} data-gas={d < 0 ? "oxygen-to-blood" : "carbon-to-air"}>
          <path
            d={
              d < 0
                ? "M414 156 V214 m-5 -6 l5 6 5 -6"
                : "M470 214 V156 m-5 6 l5 -6 5 6"
            }
            stroke={d < 0 ? oxygen : carbon}
            fill="none"
            strokeWidth="2.2"
          />
          {steps.slice(0, 3).map((i) => (
            <circle
              key={i}
              cx={d < 0 ? 414 : 470}
              cy={185 - d * (((p * 3 + i / 3) % 1) - 0.5) * 52}
              r="3.6"
              fill={d < 0 ? oxygen : carbon}
              stroke="white"
            />
          ))}
        </g>
      ))}
      {text("O₂", 411, 150, 12, "#00435e", 700)}
      {text("CO₂", 474, 150, 12, "#601041", 700)}
      {text("O₂ → sangre", 388, 259, 11, oxygen, 700)}
      {text("CO₂ → alvéolo", 492, 259, 11, carbon, 700)}
      {text(
        "Ventilación · " + Number(r.minute.toFixed(2)) + " L/min",
        442,
        281,
        11,
        ink,
        650,
      )}
      {text(
        "Cambio de volumen · " + Math.round(r.displaced) + " mL",
        442,
        299,
        10.5,
      )}
      {text(
        focus
          ? focus.title + " · " + focus.description
          : inhaling
            ? "Entra aire rico en O₂. El intercambio con la sangre continúa en ambas fases."
            : "Sale aire con más CO₂ y parte del O₂ que entró con la inspiración.",
        280,
        336,
        10.4,
        ink,
        600,
      )}
    </g>
  )
}
