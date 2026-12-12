import { CalvinScene } from "./CalvinScene"
import React from "react"
import { plantImage } from "./plant-asset"
import { leafImage } from "./leaf-asset"
import { chloroplastImage } from "./metabolism-assets"
import { SceneText } from "./model-visuals"
import type { MathModel } from "./smart-math"

const green = "#006657",
  blue = "#006598",
  purple = "#6d3794",
  gold = "#a15a00",
  ink = "#183e41"
const text = (text: string, x: number, y: number, size = 11, color = ink, available = 140, weight = 600) => (
  <SceneText {...{ text, x, y, size, color, available, weight }} />
)
function tag(s: string, x: number, y: number, w: number, color: string) {
  return (
    <g>
      <rect x={x - w / 2} y={y - 10} width={w} height="20" rx="9" stroke={color} fill="white" />
      {text(s, x, y + 4, 11, color, w - 5, 700)}
    </g>
  )
}

type Point = [number, number]
type Particle = "water" | "carbon" | "oxygen" | "light" | "energy" | "sugar"
// Distance along each segment, so the molecules do not jump when the path bends.
export function pathPoint(points: Point[], t: number) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let distance = lengths.reduce((s, l) => s + l, 0) * Math.min(1, Math.max(0, t))
  for (let i = 0; i < lengths.length; i++) {
    const [x, y] = points[i],
      l = lengths[i]
    if (l && distance <= l)
      return [x + ((points[i + 1][0] - x) * distance) / l, y + ((points[i + 1][1] - y) * distance) / l]
    distance -= l
  }
  return points[points.length - 1]
}

const explanations = [
  ["Del suelo a la hoja", "Las raíces absorben agua. El xilema la lleva por el tallo hasta las hojas."],
  ["Luz y agua", "La clorofila capta luz. En los tilacoides se separa el agua y se libera O₂."],
  ["Energía química", "Las reacciones luminosas producen ATP y NADPH para el ciclo de Calvin."],
  ["Carbono del aire", "El CO₂ entra por los estomas. El ciclo de Calvin fija su carbono en el estroma."],
  ["Formación de azúcares", "Con ATP y NADPH, el ciclo produce G3P. La planta lo usa para formar azúcares."],
]

export function PhotosynthesisScene({
  model: m,
  uid,
  rate,
  limiting,
}: {
  model: MathModel
  uid: string
  rate: number
  limiting: string
}) {
  if (m.calvinDetail) return <CalvinScene model={m} uid={uid} rate={rate} />
  const p = m.d,
    stage = Math.min(4, Math.floor(p * 5)),
    sun = m.a / 100,
    water = m.c / 100,
    light = Math.min(sun, water),
    activity = rate / 100
  const status = !sun
    ? "Sin luz · no hay fase luminosa"
    : !water
      ? "Sin agua · no se libera O₂"
      : !m.b
        ? "Sin CO₂ · no se fija carbono"
        : rate === 100
          ? "Actividad máxima del modelo"
          : "Limita " + limiting + " · actividad " + rate + " %"
  const guidance = !sun
    ? ["Falta luz", "Sin luz no se producen ATP y NADPH por la vía fotosintética. Sube la luz para reanudarla."]
    : !water
      ? ["Falta agua", "Sin agua no hay liberación de O₂ en los tilacoides. Aumenta el agua disponible."]
      : !m.b
        ? ["Falta CO₂", "Sin CO₂ cesa la fijación. La fase luminosa puede continuar solo por un tiempo."]
        : explanations[stage]
  const paint = (i: number) => "url(#" + uid + "-atom-" + i + ")"
  function particle(kind: Particle) {
    const atom = (x: number, y: number, r: number, i: number) => (
      <circle cx={x} cy={y} r={r} fill={paint(i)} stroke={i === 1 ? "#3482ab" : "white"} strokeWidth=".7" />
    )
    switch (kind) {
      case "water":
        return (
          <g>
            {atom(0, 1, 4.6, 0)}
            {atom(-4.5, -2.7, 2.8, 1)}
            {atom(4.5, -2.7, 2.8, 1)}
          </g>
        )
      case "carbon":
        return (
          <g>
            {atom(-7, 0, 4.3, 0)}
            {atom(0, 0, 4.6, 2)}
            {atom(7, 0, 4.3, 0)}
          </g>
        )
      case "oxygen":
        return (
          <g>
            {atom(-3.8, 0, 4.7, 0)}
            {atom(3.8, 0, 4.7, 0)}
          </g>
        )
      case "light":
        return (
          <g>
            <circle r="7" fill="#ffdf3c" opacity=".4" />
            {atom(0, 0, 3.8, 3)}
          </g>
        )
      case "sugar":
        return <path d="M-6 0L-3 -5H3L6 0L3 5H-3Z" fill="#00866b" stroke="white" strokeWidth="1.6" />
      case "energy":
        return <path d="M0 -6L5 0 0 6 -5 0Z" fill="#ffc329" stroke="#854800" />
    }
  }
  function route(kind: Particle, points: Point[], color: string, speed: number, count = 2, offset = 0) {
    const [X, Y] = points[points.length - 1],
      [x, y] = points[points.length - 2]
    const angle = (Math.atan2(Y - y, X - x) * 180) / Math.PI
    const d = "M" + points.map((v) => v.join(" ")).join("L")
    const focus =
      rate > 0 &&
      (["water", "oxygen", "energy", "carbon", "sugar"][stage] === kind || (stage === 1 && kind === "light"))
    return (
      <g data-flow={kind} data-focus={focus} data-running={speed > 0}>
        <g fill="none" strokeLinejoin="round" opacity={speed > 0 ? 0.87 : 0.15}>
          {focus && (
            <path
              d={d}
              stroke={color}
              opacity={0.24 + 0.1 * Math.sin(p * 20 * Math.PI)}
              strokeWidth="11"
              strokeLinecap="round"
            />
          )}
          <path d={d} stroke="white" strokeWidth="4.5" />
          <path d={d} stroke={color} strokeDasharray={kind === "light" ? "" : "3 2"} strokeWidth="2" />
          <path
            d="M-8 -4L1 0 -8 4Z"
            transform={`translate(${X} ${Y}) rotate(${angle})`}
            fill={color}
            stroke="white"
            strokeWidth=".6"
          />
        </g>
        {speed > 0 &&
          Array.from({ length: count }, (_, i) => {
            const t = (p * (2.2 + speed * 3.8) + (0.42 + i) / count + offset) % 1
            const [u, v] = pathPoint(points, t)
            return (
              <g
                key={i}
                data-particle={kind}
                transform={`translate(${u} ${v}) rotate(${kind === "carbon" ? -12 : kind === "water" ? 18 * Math.sin(t * 12) : 0})`}
                opacity={Math.min(1, t * 10, (1 - t) * 10)}
              >
                {particle(kind)}
              </g>
            )
          })}
      </g>
    )
  }
  return (
    <g
      data-biology-atlas="photosynthesis"
      data-metabolism-process="photosynthesis"
      data-active={rate > 0}
      data-photo-stage={stage}
    >
      <defs>
        {[
          ["#ff7666", "#ae1323"],
          ["#ffffff", "#bee9ff"],
          ["#657481", "#152334"],
          ["#fff04a", "#ff9300"],
        ].map(([mid, end], i) => (
          <radialGradient id={uid + "-atom-" + i} key={i} cx="30%" cy="24%" r="84%">
            <stop stopColor="white" />
            <stop offset=".34" stopColor={mid} />
            <stop offset="1" stopColor={end} />
          </radialGradient>
        ))}
      </defs>
      {text("Fotosíntesis · de la planta a las moléculas", 280, 25, 18, ink, 530, 700)}
      {text(status, 170, 53, 13, rate ? green : "#ad4416", 312)}
      <rect x="10" y="68" width="226" height="218" rx="13" fill="white" stroke="#c5ddd6" />
      <rect x="244" y="68" width="306" height="218" rx="13" fill="white" stroke="#c5ddd6" />
      <image data-plant="true" href={plantImage} x="32" y="103" width="182" height="182" />
      <g transform="translate(33 90)" opacity={0.15 + 0.85 * sun}>
        <circle r="13" fill={paint(3)} />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M0 -16V-19"
            transform={`rotate(${i * 30})`}
            stroke="#ffb317"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ))}
      </g>
      {text("Luz " + m.a + " %", 83, 87, 10, gold, 60)}
      {[-7, 7].map((i) => (
        <g key={i}>
          {route(
            "light",
            [
              [47 + i, 101],
              [71 + i, 125],
            ],
            "#f29c00",
            sun,
            1,
            i / 18 + 1,
          )}
        </g>
      ))}
      {route(
        "water",
        [
          [75, 255],
          [98, 243],
          [122, 222],
          [122, 142],
          [111, 133],
          [94, 130],
        ],
        blue,
        water,
        4,
      )}
      {route(
        "carbon",
        [
          [32, 172],
          [62, 145],
        ],
        purple,
        activity,
        1,
      )}
      {route(
        "oxygen",
        [
          [95, 119],
          [122, 91],
        ],
        green,
        light,
        1,
      )}
      {tag("O₂", 136, 83, 39, green)}
      {tag("CO₂ " + m.b + " %", 50, 188, 70, purple)}
      {tag("H₂O " + m.c + " %", 56, 266, 76, blue)}
      <circle cx="168" cy="126" r="13" fill="white" fillOpacity=".12" stroke="white" strokeWidth="2.8" />
      <path d="M179 118L234 89H256" stroke="#166850" strokeWidth="1.6" strokeDasharray="4 3" fill="none" />
      <image data-leaf="true" href={leafImage} x="256" y="72" width="56" height="28" />
      {text("Hoja  →  cloroplasto", 422, 95, 14, green, 202, 700)}
      <image href={chloroplastImage} x="272" y="127" width="250" height="125" />
      {route(
        "light",
        [
          [307, 121],
          [332, 161],
        ],
        "#ed9a00",
        sun,
        1,
      )}
      {route(
        "water",
        [
          [272, 231],
          [318, 199],
        ],
        blue,
        light,
        2,
      )}
      {route(
        "oxygen",
        [
          [355, 156],
          [374, 121],
        ],
        green,
        light,
        1,
      )}
      {route(
        "carbon",
        [
          [490, 122],
          [468, 166],
        ],
        purple,
        activity,
        2,
      )}
      {route(
        "energy",
        [
          [353, 187],
          [424, 187],
        ],
        gold,
        activity,
        2,
      )}
      {route(
        "sugar",
        [
          [462, 211],
          [484, 253],
        ],
        green,
        activity,
        2,
      )}
      {tag("Luz", 296, 114, 39, gold)}
      {tag("O₂", 377, 114, 37, green)}
      {tag("CO₂", 493, 114, 45, purple)}
      {tag("H₂O", 272, 241, 44, blue)}
      {tag("ATP + NADPH", 386, 171, 88, gold)}
      {tag("Tilacoides", 340, 217, 74, green)}
      <g transform={`translate(455 189) rotate(${activity ? p * 720 : 0})`} opacity={activity ? 1 : 0.25}>
        {[0, 120, 240].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -24A24 24 0 0 1 24 4" stroke={green} strokeWidth="2.8" fill="none" />
            <path d="M19 2L24 10 28 2Z" fill={green} />
          </g>
        ))}
      </g>
      {text("Ciclo de", 455, 187, 10, ink, 45)}
      {text("Calvin", 455, 198, 11, ink, 43, 700)}
      {tag("Azúcares", 489, 265, 79, green)}
      <circle
        data-calvin-action="open"
        cx="455"
        cy="189"
        r="25"
        fill="transparent"
        style={{ cursor: "zoom-in" }}
      />
      <g
        data-calvin-action="open"
        role="button"
        tabIndex={0}
        aria-label="Ampliar ciclo de Calvin"
        style={{ cursor: "pointer" }}
      >
        <rect x="261" y="254" width="176" height="24" rx="10" fill={green} />
        {text("＋ Ampliar ciclo de Calvin", 349, 270, 11, "white", 168, 700)}
      </g>
      <rect x="11" y="292" width="538" height="49" rx="10" fill="#e4f5ef" stroke="#c4e2d8" />
      {text((rate ? stage + 1 + " / 5   ·   " : "") + guidance[0], 280, 310, 13, green, 514, 700)}
      {text(guidance[1], 280, 329, 11, ink, 515, 500)}
    </g>
  )
}
