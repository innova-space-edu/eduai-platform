import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { animalCellImage, plantCellImage } from "./cell-render-assets"
import {
  cellPartsFor,
  cellImagePartAt,
  cellImageRow,
  cellImageRowStep,
  cellImageFrame,
  cellDetailView,
} from "./cell-image-atlas"
const label = (
  text: string,
  x: number,
  y: number,
  size = 11,
  color = "#334155",
  available = 180,
  weight = 400,
) => <SceneText {...{ text, x, y, size, color, available, weight }} />
export function CellImageScene({ model: m }: { model: MathModel }) {
  const plant = m.a === 1,
    parts = cellPartsFor(m),
    active = cellImagePartAt(m),
    detail = m.c === 1,
    href = plant ? plantCellImage : animalCellImage,
    frame = cellImageFrame,
    step = cellImageRowStep(m),
    name = plant ? "Célula vegetal" : "Célula animal"
  const img = (
    <image
      data-cell-raster="true"
      href={href}
      x="0"
      y="0"
      width="1000"
      height="1000"
      preserveAspectRatio="none"
      pointerEvents="none"
    />
  )
  return (
    <g
      data-biology-atlas="cell"
      data-cell-image={plant ? "plant" : "animal"}
      data-cell-selected={active.id}
      {...(detail ? { "data-cell-detail": m.b } : {})}
    >
      {label(
        detail ? "Ampliación · " + active.title : name + " · corte ilustrado",
        190,
        24,
        16,
        "#17342f",
        350,
        700,
      )}
      <g
        data-cell-zoom="true"
        role="button"
        aria-label={detail ? "Ver célula completa" : "Ampliar " + active.title}
        tabIndex={0}
        style={{ cursor: "pointer" }}
      >
        <rect x="374" y="7" width="177" height="25" rx="9" fill="#00685e" />
        {label(detail ? "↩  Célula completa" : "＋  Ampliar estructura", 462, 24, 12, "white", 168, 700)}
      </g>
      <rect x="14" y="36" width="348" height="290" rx="10" fill="#fff" stroke="#d4e3dd" />
      {detail ? (
        <g>
          <svg
            x="23"
            y="41"
            width="330"
            height="231"
            viewBox={cellDetailView(active)}
            preserveAspectRatio="xMidYMid meet"
            overflow="hidden"
          >
            {img}
          </svg>
          <rect x="20" y="276" width="336" height="45" rx="7" fill="#f7faf9" stroke="#d4e3dd" />
          {active.facts.map((s, i) => (
            <g key={s}>{label(s, 188, 287 + i * 13, 10, "#334155", 326, i === 0 ? 700 : 400)}</g>
          ))}
        </g>
      ) : (
        <g>
          <svg
            x={frame.x}
            y={frame.y}
            width={frame.size}
            height={frame.size}
            viewBox="0 0 1000 1000"
            overflow="hidden"
          >
            {img}
          </svg>
          {parts.map((p) => (
            <g
              key={p.id}
              data-cell-part={p.id}
              data-cell-region="true"
              role="button"
              tabIndex={0}
              aria-label={"Seleccionar " + p.title}
              aria-pressed={p.id === active.id}
              style={{ cursor: "pointer" }}
            >
              <title>{p.title}</title>
              <ellipse cx={p.x} cy={p.y} rx={p.hit[0]} ry={p.hit[1]} fill="transparent" />
              {p.extra?.map(([u, v], i) => (
                <ellipse
                  key={i}
                  cx={frame.x + (frame.size * u) / 1000}
                  cy={frame.y + (frame.size * v) / 1000}
                  rx={p.hit[0]}
                  ry={p.hit[1]}
                  fill="transparent"
                />
              ))}
            </g>
          ))}
          <circle
            cx={active.x}
            cy={active.y}
            r="8"
            fill="none"
            stroke="#fff"
            strokeWidth="2.2"
            pointerEvents="none"
          />
          <circle
            cx={active.x}
            cy={active.y}
            r="6.8"
            fill="none"
            stroke={active.color}
            strokeWidth="1.8"
            pointerEvents="none"
          />
        </g>
      )}
      <rect x="374" y="36" width="177" height="290" rx="9" fill="#fff" stroke="#cbdbe2" />
      {parts.map((p, i) => (
        <g
          key={p.id}
          data-cell-part={p.id}
          data-cell-row="true"
          role="button"
          tabIndex={0}
          aria-label={"Seleccionar " + p.title}
          aria-pressed={p.id === active.id}
          style={{ cursor: "pointer" }}
        >
          <rect
            x="379"
            y={cellImageRow(m, i) - 9}
            width="167"
            height={step - 2}
            rx="4"
            fill={p.id === active.id ? (plant ? "#e3f5d8" : "#eee6ff") : "#fff"}
            stroke={p.id === active.id ? (plant ? "#86b96a" : "#a475d8") : "#edf2f6"}
            strokeWidth=".7"
          />
          <circle cx="388" cy={cellImageRow(m, i)} r="4.1" fill={p.color} />
          {label(p.title, 466, cellImageRow(m, i) + 3, 11, "#24364c", 145, p.id === active.id ? 700 : 500)}
        </g>
      ))}
      {label("Toca una estructura o su nombre para explorarla · sin escala", 280, 339, 10, "#475569", 535)}
    </g>
  )
}
