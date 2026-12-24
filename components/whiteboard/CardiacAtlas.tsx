import React from "react"
import type { MathModel } from "./smart-math"
import { cardiacCycle } from "./cardiorespiratory"
import { cardiacReveal, heartLandmarks } from "./biology-hotspots"
import { myocardialFrames, chamberFrames } from "./myocardial-frames"
import { SceneText } from "./model-visuals"

const ink = "#17374a",
  teal = "#087368",
  red = "#b82b43",
  blue = "#235aa2"
const label = (
  text: string,
  x: number,
  y: number,
  size = 11,
  color = ink,
  available = 195,
  weight = 500,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
const button = (
  key: string,
  name: string,
  x: number,
  y: number,
  w: number,
  on: boolean,
) => (
  <g
    key={key}
    data-cardiac-action={key}
    role="button"
    aria-label={name}
    aria-pressed={on}
    tabIndex={0}
    pointerEvents="all"
    style={{ cursor: "pointer" }}
  >
    <rect
      x={x - w / 2}
      y={y - 11}
      width={w}
      height={22}
      rx="6"
      fill={on ? teal : "white"}
      stroke={on ? teal : "#b7d6d2"}
    />
    {label(name, x, y + 3.6, 10.3, on ? "white" : ink, w - 6, 650)}
  </g>
)

function lines(text: string) {
  const result: string[] = []
  for (const word of text.split(" ")) {
    if (!result.length || result[result.length - 1].length + word.length > 33)
      result.push(word)
    else result[result.length - 1] += " " + word
  }
  return result
}
const explanation = {
  normal: ["La sangre llega a las aurículas", "y pasa a los ventrículos."],
  plaque: ["La placa estrecha la coronaria.", "Llega menos sangre al músculo."],
  weak: [
    "Los ventrículos se contraen menos.",
    "Expulsan menos sangre por latido.",
  ],
  arrest: ["No hay bombeo efectivo.", "Se interrumpe la circulación."],
}
export function CardiacAtlas({ m, uid }: { m: MathModel; uid: string }) {
  const mode = m.heartCase ?? "normal",
    stopped = mode === "arrest",
    weak = mode === "weak",
    plaque = mode === "plaque"
  const h = cardiacCycle(stopped ? 0 : m.c, m.a, m.b)
  if (stopped) {
    h.avOpen = false
    h.output = 0
  }
  if (weak) {
    h.contraction *= 0.4
    h.output *= 0.4
  }
  const cut = cardiacReveal(m),
    focus = heartLandmarks(m).find((p) => p.id === m.heartFocus)
  const paint = (name: string) => "url(#" + uid + "-cr-" + name + ")"
  const detail = m.bioStyle !== "realistic"
  const p = h.p,
    beat = h.contraction * 8,
    frame = Math.floor(beat)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  const flow = (
    points: number[][],
    color: string,
    active: boolean,
    progress: number,
    key: string,
  ) => {
    const len = points.length - 1,
      d = points.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" "),
      last = points[len],
      prev = points[len - 1],
      ang = Math.atan2(last[1] - prev[1], last[0] - prev[0])
    return (
      <g key={key} opacity={active && !stopped ? 1 : 0}>
        <path
          d={d}
          stroke={color}
          strokeWidth="1.6"
          strokeDasharray="5 3"
          fill="none"
          strokeLinejoin="round"
        />
        <path
          d={`M${last[0]} ${last[1]} l${-9 * Math.cos(ang - 0.45)} ${-9 * Math.sin(ang - 0.45)} M${last[0]} ${last[1]} l${-9 * Math.cos(ang + 0.45)} ${-9 * Math.sin(ang + 0.45)}`}
          stroke={color}
          strokeWidth="2"
          fill="none"
        />
        {active &&
          !stopped &&
          (weak || key === "coronary" ? [0, 0.5] : [0, 0.34, 0.67]).map(
            (o, i) => {
              const v = ((progress + o) % 1) * len,
                j = Math.min(len - 1, Math.floor(v)),
                t = v - j
              return (
                <circle
                  key={i}
                  cx={mix(points[j][0], points[j + 1][0], t)}
                  cy={mix(points[j][1], points[j + 1][1], t)}
                  data-blood={key}
                  r={weak ? 2.7 : 3.4}
                  fill={color}
                  stroke="#573847"
                  strokeWidth="1"
                />
              )
            },
          )}
      </g>
    )
  }
  const valve = (x: number, y: number, open: boolean, key: string) => (
    <g key={key} data-valve={key} data-open={String(open)}>
      <path
        d={
          open
            ? `M${x - 13} ${y - 6} q3 11 5 19 M${x + 13} ${y - 6} q-3 11 -5 19`
            : `M${x - 14} ${y - 5} Q${x - 5} ${y + 7} ${x} ${y + 2} Q${x + 5} ${y + 7} ${x + 14} ${y - 5}`
        }
        stroke="#fff6d7"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
  const renderFrames = (frames: string[]) => (
    <>
      <image href={frames[frame]} x="45" y="27" width="310" height="310" />
      {beat > frame && (
        <image
          href={frames[frame + 1]}
          opacity={beat - frame}
          x="45"
          y="27"
          width="310"
          height="310"
        />
      )}
    </>
  )
  const interior = (
    <g>
      {cut > 0 && renderFrames(chamberFrames)}
      <g
        data-heart-beat={h.contraction.toFixed(3)}
        transform="translate(200 182)"
      >
        {detail && (
          <g data-heart-internal="chordae">
            <g
              stroke="#f7d5b8"
              fill="none"
              strokeWidth="1.1"
              strokeLinecap="round"
            >
              {[-1, 1].map((k) => (
                <g key={k}>
                  {[0, 1, 2, 3].map((i) => (
                    <path
                      key={i}
                      d={
                        k < 0
                          ? `M${-70 + i * 7} 12 Q-55 30 -43 53`
                          : `M${40 + i * 7} 0 Q54 28 57 53`
                      }
                    />
                  ))}
                </g>
              ))}
            </g>
            <path
              d="M-52 63 Q-55 43 -43 44 Q-33 46 -28 69 M44 67 Q45 42 56 43 Q66 49 65 66"
              fill="#d48b78"
              stroke="#f3bf9e"
              strokeWidth="1.7"
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} opacity=".4">
                <path
                  d={`M${-67 + i * 6} ${36 + i * 5} q12 6 18 15`}
                  stroke="#91b4d7"
                  strokeWidth="2.2"
                  fill="none"
                />
                <path
                  d={`M${76 - i * 4} ${24 + i * 9} q-11 12 -17 14`}
                  stroke="#ed8d86"
                  strokeWidth="2.3"
                  fill="none"
                />
              </g>
            ))}
          </g>
        )}
        {valve(-58, 5, h.avOpen, "tricuspide")}
        {valve(53, -8, h.avOpen, "mitral")}
        {valve(-22, -24, h.semilunarOpen, "pulmonar")}
        {valve(22, -45, h.semilunarOpen, "aortica")}
        {flow(
          [
            [-72, -96],
            [-72, -60],
            [-65, -37],
          ],
          "#cdf6ff",
          true,
          p,
          "cava",
        )}
        {flow(
          [
            [106, -71],
            [80, -57],
            [60, -36],
          ],
          "#ffe3a3",
          true,
          p,
          "veins",
        )}
        {flow(
          [
            [-65, -31],
            [-58, 5],
            [-47, 34],
          ],
          "#b6efff",
          h.avOpen,
          p < 0.45 ? (p + 0.15) / 0.6 : (p - 0.85) / 0.6,
          "fill-r",
        )}
        {flow(
          [
            [62, -35],
            [53, -8],
            [53, 31],
          ],
          "#ffecbe",
          h.avOpen,
          p < 0.45 ? (p + 0.15) / 0.6 : (p - 0.85) / 0.6,
          "fill-l",
        )}
        {flow(
          [
            [-40, 43],
            [-22, 12],
            [-22, -24],
            [-28, -84],
            [-87, -90],
          ],
          "#c3f4ff",
          h.semilunarOpen,
          (p - 0.52) / 0.26,
          "out-r",
        )}
        {flow(
          [
            [53, 43],
            [28, 1],
            [22, -45],
            [6, -92],
            [18, -123],
            [42, -111],
          ],
          "#ffe19c",
          h.semilunarOpen,
          (p - 0.52) / 0.26,
          "out-l",
        )}
      </g>
    </g>
  )
  const picture = uid + "-cardiac",
    opening = cut * 144
  const circuit = (
    <g>
      {label("Pulmones", 445, 158, 11, ink, 100, 700)}
      {label("Órganos y tejidos", 445, 232, 11, ink, 116, 700)}
      {flow(
        [
          [403, 189],
          [367, 189],
          [367, 154],
          [411, 154],
        ],
        blue,
        true,
        p,
        "lungs",
      )}
      {flow(
        [
          [480, 154],
          [524, 154],
          [524, 189],
          [486, 189],
        ],
        red,
        true,
        p,
        "return",
      )}
      {flow(
        [
          [485, 200],
          [524, 200],
          [524, 228],
          [497, 228],
        ],
        red,
        true,
        p,
        "body",
      )}
      {flow(
        [
          [393, 228],
          [367, 228],
          [367, 200],
          [403, 200],
        ],
        blue,
        true,
        p,
        "back",
      )}
      {[blue, red].map((c, i) => (
        <g key={c}>
          <rect
            x={402 + i * 45}
            y="178"
            width="41"
            height="30"
            rx="10"
            fill={c}
          />
          {label(i ? "Izq." : "Der.", 422 + i * 45, 197, 10, "white", 39, 700)}
        </g>
      ))}
    </g>
  )
  // Educational lead II waveform, phase-locked to the mechanical cycle.
  // Arrest here represents asystole only; other arrest rhythms are not modeled.
  const wave = (t: number) => {
    const g = (center: number, width: number, amplitude: number) =>
      amplitude * Math.exp(-0.5 * ((t - center) / width) ** 2)
    return stopped ? 0 : g(.32,.025,.13) + g(.445,.008,-.12) +
      g(.46,.009,1) + g(.48,.009,-.24) + g(.765,.045,.28)
  }
  const ecgX = 354, ecgY = 151, ecgW = 182, ecgH = 58
  const ecgPath = Array.from({length: 241}, (_, i) => {
    const t = i / 240
    return (i ? "L" : "M") + (ecgX + t * ecgW).toFixed(2) + " " +
      (ecgY + 43 - wave(t) * 36).toFixed(2)
  }).join(" ")
  const ecg = (
    <g data-cardiac-ecg="lead-ii" pointerEvents="none">
      {label(stopped ? "ECG · Asistolia (ejemplo)" : "ECG · Derivación II simulada",445,145,9.5,teal,195,700)}
      <rect x={ecgX} y={ecgY} width={ecgW} height={ecgH} rx="4" fill="#fff7f7" stroke="#e4b9b9"/>
      {Array.from({length: 24},(_,i)=><path key={"v"+i} d={`M${ecgX+i*7.8} ${ecgY} v${ecgH}`} stroke="#eacaca" strokeWidth=".45"/>)}
      {Array.from({length: 8},(_,i)=><path key={"h"+i} d={`M${ecgX} ${ecgY+i*8} h${ecgW}`} stroke="#eacaca" strokeWidth=".45"/>)}
      <path d={ecgPath} stroke={teal} strokeWidth="1.7" fill="none" strokeLinejoin="round"/>
      {!stopped && <>
        <path d={`M${ecgX+p*ecgW} ${ecgY} v${ecgH}`} stroke="#64748b" strokeDasharray="2 2"/>
        <circle cx={ecgX+p*ecgW} cy={ecgY+43-wave(p)*36} r="3" fill={teal} stroke="white"/>
        {label("P",ecgX+.32*ecgW,ecgY+29,8,ink,14,700)}
        {label("QRS",ecgX+.46*ecgW,ecgY+8,8,ink,28,700)}
        {label("T",ecgX+.765*ecgW,ecgY+23,8,ink,14,700)}
      </>}
      {label(stopped ? "Sin actividad eléctrica detectable" : "1 ciclo · "+h.seconds.toFixed(2)+" s · amplitud ilustrativa",445,220,8.5,ink,195)}
    </g>
  )
  const messages =
    mode === "normal"
      ? h.semilunarOpen
        ? [
            "El lado derecho envía sangre",
            "a los pulmones. El izquierdo, al cuerpo.",
          ]
        : !h.avOpen
          ? [
              "Las cuatro válvulas se cierran.",
              "Cambia la presión ventricular.",
            ]
          : explanation.normal
      : explanation[mode]
  return (
    <g data-cardiac-mode={mode} data-reveal={cut}>
      <defs>
        <clipPath id={picture + "-skin"}>
          <rect x="45" y="27" width={155 - opening} height="285" />
          <rect x={200 + opening} y="27" width={155 - opening} height="285" />
        </clipPath>
        <clipPath id={picture + "-section"}>
          <rect x={200 - opening} y="27" width={opening * 2} height="285" />
        </clipPath>
        <g id={picture}>
          <g clipPath={`url(#${picture}-section)`}>{interior}</g>
          {cut < 1 && (
            <g clipPath={`url(#${picture}-skin)`}>
              {renderFrames(myocardialFrames)}
              {plaque && (
                <circle
                  cx="202"
                  cy="197"
                  r="8"
                  stroke="#ffcc59"
                  strokeWidth="3"
                  fill="none"
                />
              )}
            </g>
          )}
        </g>
      </defs>
      {label("Corazón", 53, 21, 16, ink, 98, 750)}
      {["Auto", "Exterior", "Corte vertical"].map((name, i) =>
        button(
          ["auto", "outer", "inner"][i],
          name,
          [139, 206, 294][i],
          16,
          [54, 72, 99][i],
          !focus && (m.heartView ?? "auto") === ["auto", "outer", "inner"][i],
        ),
      )}
      <ellipse
        cx="205"
        cy="306"
        rx={82 - 12 * h.contraction}
        ry="5"
        fill="#245054"
        opacity=".09"
      />
      <use href={"#" + picture} />
      {cut === 0 && label("Vista anterior", 69, 284, 10, teal, 115, 650)}
      {cut === 1 && (
        <>
          {label("Menos O₂", 53, 272, 10, blue, 78, 700)}
          {label("Más O₂", 303, 272, 10, red, 82, 700)}
        </>
      )}
      <rect
        x="340"
        y="72"
        width="211"
        height="237"
        rx="11"
        fill="white"
        stroke="#c4dcd7"
      />
      {focus ? (
        <g data-heart-zoom={focus.id}>
          {label(focus.title, 445, 90, 13, teal, 202, 700)}
          <svg
            x="346"
            y="98"
            width="199"
            height="117"
            viewBox={`${focus.x - 59} ${focus.y - 35} 118 70`}
            overflow="hidden"
          >
            <use href={"#" + picture} />
            <circle
              cx={focus.x}
              cy={focus.y}
              r="7"
              fill="none"
              stroke="white"
              strokeWidth=".85"
              strokeDasharray="2 1"
            />
          </svg>
          {lines(focus.description).map((line, i) => (
            <g key={i}>{label(line, 445, 231 + 13 * i, 10.6)}</g>
          ))}
          {button("close", "Volver a la simulación", 445, 291, 173, true)}
        </g>
      ) : (
        <>
          {label(
            stopped ? "Paro cardíaco" : h.stage,
            445,
            91,
            12,
            teal,
            201,
            700,
          )}
          {messages.map((line, i) => (
            <g key={i}>{label(line, 445, 109 + i * 13, 10.4)}</g>
          ))}
          {ecg}
          <g transform="translate(311.5 180) scale(.3)">
          {plaque ? (
            <g>
              {label(
                "Corte de una arteria coronaria",
                445,
                147,
                10,
                ink,
                194,
                650,
              )}
              <rect
                x="358"
                y="159"
                width="175"
                height="58"
                rx="15"
                fill={paint("muscle")}
              />
              <rect
                x="360"
                y="167"
                width="171"
                height="42"
                rx="9"
                fill="#781629"
              />
              <path
                d="M378 167 Q403 166 423 183 Q445 195 465 182 Q485 168 511 167Z M380 209 Q415 209 434 199 Q448 194 467 205 L501 209Z"
                fill="#efba47"
                stroke="#ffe6a7"
              />
              {flow(
                [
                  [364, 191],
                  [395, 191],
                  [444, 192],
                  [491, 191],
                  [525, 191],
                ],
                "#ffb1aa",
                true,
                p,
                "coronary",
              )}
              {label("Placa de lípidos", 445, 232, 10, "#985709", 163, 650)}
            </g>
          ) : (
            circuit
          )}
          </g>
          {label(
            stopped
              ? "Sin circulación efectiva"
              : weak
                ? "Bombeo débil · " + Number(h.output.toFixed(2)) + " L/min"
                : m.a + " lat/min · " + Number(h.output.toFixed(2)) + " L/min",
            445,
            256,
            11,
            ink,
            199,
            700,
          )}
          {label(
            "Mitral y tricúspide · " + (h.avOpen ? "abiertas" : "cerradas"),
            445,
            276,
            10,
          )}
          {label(
            "Aórtica y pulmonar · " +
              (h.semilunarOpen ? "abiertas" : "cerradas"),
            445,
            291,
            10,
          )}
        </>
      )}
      {["Normal", "Placa coronaria", "Bombeo débil", "Paro cardíaco"].map(
        (name, i) =>
          button(
            ["normal", "plaque", "weak", "arrest"][i],
            name,
            76 + i * 136,
            326,
            131,
            mode === ["normal", "plaque", "weak", "arrest"][i],
          ),
      )}
      {label(
        "Modelo didáctico · latido ralentizado · toca un punto para ampliar",
        280,
        347,
        9,
        "#475569",
        525,
      )}
    </g>
  )
}
