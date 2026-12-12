import * as React from "react";
import type { MathModel } from "./smart-math";
import { renders } from "./chem-assets";
import { crystals, materials, mixture } from "./chemistry";
import {
  moleculeModel,
  moleculeNames,
  projectMolecule,
} from "./science-quality";
import { rotate3, crystalSites, transferState } from "./spatial-science";
import { mixResult } from "./lab-measurements";
import { elements, shells, reaction } from "./science-models";
import {
  neutralization,
  massBalance,
  dilution,
  kinetics,
} from "./advanced-science";
const ink = "#14354a",
  teal = "#076f65",
  blue = "#265ea5",
  rose = "#b63251";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const num = (n: number) => Number(n.toFixed(3));
const t = (
  s: string,
  x: number,
  y: number,
  size = 13,
  color = ink,
  bold = false,
) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontSize={size}
    fontWeight={bold ? 700 : 500}
    fill={color}
  >
    {s}
  </text>
);
const button = (
  action: string,
  label: string,
  x: number,
  y: number,
  w = 90,
  active = false,
) => (
  <g
    data-chem-action={action}
    role="button"
    aria-label={label}
    tabIndex={0}
    style={{ cursor: "pointer" }}
  >
    <rect
      x={x - w / 2}
      y={y - 13}
      width={w}
      height={26}
      rx={8}
      fill={active ? teal : "#fff"}
      stroke="#9fcdc8"
    />
    {t(label, x, y + 4, 12, active ? "white" : teal, true)}
  </g>
);
const picture = (name: string, x: number, y: number, w: number, h = w) => (
  <image
    href={renders[name] || renders.Na}
    x={x - w / 2}
    y={y - h / 2}
    width={w}
    height={h}
  />
);
const dot = (x: number, y: number, r: number, color: string) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke="white" strokeWidth={1} />
);
const card = (x: number, y: number, w: number, h: number) => (
  <rect x={x} y={y} width={w} height={h} rx={14} fill="#fff" stroke="#d0e5e6" />
);
const info = (lines: string[], x = 415, y = 105) =>
  lines.map((s, i) => (
    <g key={i}>
      {t(
        s,
        x,
        y + i * 26,
        Math.min(i ? 13 : 16, (210 / Math.max(1, s.length)) * 1.72),
        i ? ink : teal,
        !i,
      )}
    </g>
  ));
const line = (
  x: number,
  y: number,
  X: number,
  Y: number,
  width = 2,
  color = "#536980",
) => (
  <line
    x1={x}
    y1={y}
    x2={X}
    y2={Y}
    strokeWidth={width}
    stroke={color}
    strokeLinecap="round"
  />
);
type Point = { x: number; y: number };
function bond(a: Point, b: Point, n: number, w: number) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    L = Math.hypot(dx, dy) || 1;
  return range(n).map((i) => {
    const f = ((i - (n - 1) / 2) * (w + 3)) / L,
      x = dy * f,
      y = -dx * f;
    return (
      <g key={i}>
        {line(
          a.x + x,
          a.y + y,
          b.x + x,
          b.y + y,
          w,
          n === 1 ? "#566d82" : n === 2 ? teal : "#8543ad",
        )}
        {w > 3 &&
          line(a.x + x, a.y + y - 1, b.x + x, b.y + y - 1, 1.3, "#ffffff80")}
      </g>
    );
  });
}
const uses = [
  "Disolvente en los seres vivos",
  "Gas de las bebidas carbonatadas",
  "Componente del gas natural",
  "Producción de fertilizantes",
  "Respiración aeróbica",
  "Atmósfera protectora en envases",
  "Disolvente en perfumes",
  "Anillo aromático · una forma de resonancia",
  "Pilas de combustible",
  "Tratamiento industrial del agua",
  "En agua forma ácido clorhídrico",
  "Maduración de frutas",
  "Soldadura industrial",
  "Fabricación de resinas",
  "Blanqueo de papel",
  "Materia prima industrial",
  "Producción de eteno",
  "Ácido presente en el vinagre",
  "Disolvente en quitaesmaltes",
  "Aminoácido · aquí en forma neutra",
];
function structure({ a, b, c, d, type }: MathModel) {
  const mol = type === "molecule",
    model = moleculeModel(a),
    sites = crystalSites(a, d);
  const planar: Record<number, number[][]> = {
    3: [
      [0, 0],
      [1, -0.6],
      [-1, -0.6],
      [0, 1],
    ],
    6: [
      [-1, 0],
      [0, 0],
      [1, 0],
      [-1, 1],
      [-2, 0],
      [-1, -1],
      [0, 1],
      [0, -1],
      [2, 0.55],
    ],
    15: [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1.8, 0.75],
    ],
    16: [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [2, 0],
      [1, 1],
      [1, -1],
    ],
    17: [
      [-1, 0],
      [0, 0],
      [-2, 0],
      [-1, 1],
      [-1, -1],
      [0, 1],
      [1, 0],
      [1.8, -0.7],
    ],
    18: [
      [-1, 0],
      [0, 0],
      [-2, 0],
      [-1, 1],
      [-1, -1],
      [0, 1],
      [1, 0],
      [2, 0],
      [1, 1],
      [1, -1],
    ],
    19: [
      [-1, 0],
      [0, 0],
      [-2, 0],
      [-2.65, 0.8],
      [-2.65, -0.8],
      [-1, 1],
      [-1, -1],
      [0, 1],
      [1, 0],
      [1.8, -0.7],
    ],
  };
  const xy = planar[a] || model.atoms.map((p) => [p.x, p.y]),
    xs = xy.map((p) => p[0]),
    ys = xy.map((p) => p[1]),
    span = (v: number[]) => Math.max(...v) - Math.min(...v),
    mid = (v: number[]) => Math.min(...v) + span(v) / 2,
    k = Math.min(140, 205 / span(xs), 145 / span(ys));
  const flat = xy.map(([x, y]) => ({
    x: 137 + (x - mid(xs)) * k,
    y: 160 - (y - mid(ys)) * k,
  }));
  const points = mol
    ? projectMolecule(model, b, c, !!d).map((p) => ({
        ...p,
        x: p.x + 188,
        y: p.y - 16,
        r: p.r * (model.atoms.length > 7 ? 0.61 : d ? 0.82 : 1),
      }))
    : sites.map((q) => {
        const [x, y, z] = rotate3(q.p, b, c);
        return {
          x: 410 + x * 65,
          y: 166 - y * 65,
          z,
          e: q.element,
          r: (a === 1 || a === 5 ? 10 : 15) * (1 + z * 0.09),
        };
      });
  const edges = mol
    ? model.bonds
    : sites.flatMap(({ p }, i) =>
        sites
          .slice(0, i)
          .flatMap(({ p: q }, j) =>
            Math.abs(
              Math.hypot(...p.map((v, l) => v - q[l])) -
                0.82 *
                  (1 + d * 0.25) *
                  [
                    2,
                    1,
                    Math.sqrt(3),
                    Math.sqrt(3),
                    Math.sqrt(2),
                    Math.sqrt(3) / 2,
                  ][a],
            ) < 0.001
              ? [[i, j, 1]]
              : [],
          ),
      );
  const layers = points.map(({ x, y, z, e, r }, i) => ({
    z,
    node: (
      <g key={"p" + i}>
        {picture(e, x, y, 2 * r)}
        {r > 9 &&
          t(e, x, y + 4, Math.min(13, r), e === "H" ? ink : "white", true)}
      </g>
    ),
  }));
  if (!mol || !d)
    edges.forEach(([i, j, n], index) => {
      const p = points[i],
        q = points[j];
      layers.push({
        z: Math.min(p.z, q.z) - 0.001,
        node: <g key={"b" + index}>{bond(p, q, n, mol ? 5 : 1.6)}</g>,
      });
    });
  const coord = [6, 6, 8, 8, 12, 4][a];
  return (
    <>
      {button("prev", "‹", 29, 23, 34)}
      {button("next", "›", 531, 23, 34)}
      {t(
        mol
          ? moleculeNames[a] + "   ·   " + model.geometry
          : crystals[a] + "   ·   Celda unitaria",
        280,
        28,
        15,
        ink,
        true,
      )}
      {card(10, 48, 254, 230)}
      {card(273, 48, 277, 230)}
      {mol ? (
        <>
          {t("Estructura 2D", 137, 69, 13, teal, true)}
          {model.bonds.map(([i, j, n]) => (
            <g key={i + "-" + j}>{bond(flat[i], flat[j], n, 2.8)}</g>
          ))}
          {flat.map(({ x, y }, i) => (
            <g key={i}>
              {dot(x, y, 10, "white")}
              {t(model.atoms[i].e, x, y + 5, 15, ink, true)}
            </g>
          ))}
          {["Simple", "Doble", "Triple"].map((s, i) => (
            <g key={s}>
              {bond(
                { x: 24 + 81 * i, y: 257 },
                { x: 43 + 81 * i, y: 257 },
                i + 1,
                2,
              )}
              {t(s, 67 + i * 81, 261, 11)}
            </g>
          ))}
        </>
      ) : (
        <>
          {info(
            [
              "Vecinos por sitio · " + coord,
              [
                "Vértices equivalentes",
                "Iones Na⁺ y Cl⁻ alternados",
                "Cs⁺ central y Cl⁻ en vértices",
                "Un átomo en el centro",
                "Centros de las seis caras",
                "Red tetraédrica de carbono",
              ][a],
              [
                "Polonio α",
                "Sal de mesa",
                "Cristal iónico",
                "Hierro en aceros",
                "Cableado eléctrico",
                "Herramientas de corte",
              ][a],
              "Líneas entre vecinos próximos",
              "La red continúa fuera de la celda",
            ],
            137,
            95,
          )}
          {button(
            "d" + (d ? 0 : 1),
            d ? "Compactar" : "Separar",
            137,
            240,
            140,
          )}
        </>
      )}
      <g data-chem-drag="chem-orbit" style={{ cursor: "grab" }}>
        <rect x={274} y={48} width={275} height={231} fill="transparent" />
        {layers.sort((p, q) => p.z - q.z).map((l) => l.node)}
      </g>
      {button("reset", "Centrar", mol ? 62 : 137, 298, 96)}
      {mol && button("fill", d ? "Ver enlaces" : "Volumen", 187, 298, 136, !!d)}
      {line(345, 294, 475, 294, 2, "#beded7")}
      {t("360°", 309, 299, 13, teal, true)}
      {t("Arrastra el modelo en cualquier dirección", 410, 319, 11, teal)}
      {t(
        mol
          ? uses[a]
          : "Coordinación en el cristal completo · distancias ilustrativas",
        280,
        341,
        12,
        ink,
        true,
      )}
    </>
  );
}
function electrons({ type, a, b, c, d }: MathModel) {
  if (type === "bonding") {
    const ionic = !a,
      metal = a === 2,
      left = ionic ? 140 : 130 + b * 80,
      right = ionic ? 420 : 430 - b * 80;
    return (
      <>
        {t(
          [
            "Transferencia de un electrón",
            "Un par compartido",
            "Electrones deslocalizados",
          ][a],
          280,
          23,
          16,
          ink,
          true,
        )}
        {["Iónico", "Covalente", "Metálico"].map((s, i) => (
          <g key={i}>{button("a" + i, s, 59 + i * 100, 52, 94, i === a)}</g>
        ))}
        {metal ? (
          range(10).map((i) => {
            const x = 88 + (i % 5) * 96,
              y = 137 + Math.floor(i / 5) * 88;
            return (
              <g key={i}>
                {picture("Cu", x, y, 62)}
                {t("Cu", x, y + 5, 15, "white", true)}
                {dot(48 + ((x + 360 * b) % 464), y + 39, 6, blue)}
              </g>
            );
          })
        ) : (
          <>
            {picture(ionic ? "Na" : "H", left, 179, 144)}
            {picture(ionic ? "Cl" : "H", right, 179, 144)}
            {t(
              ionic ? (b === 1 ? "Na⁺" : "Na") : "H",
              left,
              187,
              24,
              ink,
              true,
            )}
            {t(
              ionic ? (b === 1 ? "Cl⁻" : "Cl") : "H",
              right,
              187,
              24,
              ink,
              true,
            )}
            {ionic
              ? range(7).map((i) => (
                  <g key={i}>
                    {dot(
                      right + 77 * Math.cos(Math.PI + i * 0.79 + 0.79),
                      179 + 77 * Math.sin(Math.PI + i * 0.79 + 0.79),
                      5,
                      blue,
                    )}
                  </g>
                ))
              : dot(right - 70, 189, 6, blue)}
            {dot(
              ionic ? 217 + 126 * b : left + 70,
              ionic ? 179 - 35 * Math.sin(Math.PI * b) : 169,
              6,
              rose,
            )}
          </>
        )}
        {t(
          [
            b === 1
              ? "Na⁺ y Cl⁻ se atraen por sus cargas opuestas"
              : "Na pierde un electrón y Cl lo recibe",
            b === 1
              ? "H—H · enlace simple"
              : "Cada H aporta un electrón al par",
            "Los electrones móviles permiten conducir corriente",
          ][a],
          280,
          293,
          15,
          ink,
          true,
        )}
        {t(
          [
            "Sal de mesa · el sólido forma una red de iones",
            "Hidrógeno molecular · combustible en pilas",
            "Cobre · cables eléctricos",
          ][a],
          280,
          321,
          13,
          teal,
        )}
      </>
    );
  }
  const total = a - c,
    max = Math.max(a, total);
  const positions = (n: number) =>
    shells(n, 0).flatMap((count, j) =>
      range(count).map((i) => {
        const r = 47 + 29 * j,
          angle = (i * 2 * Math.PI) / count + 0.35 * d;
        return [143 + r * Math.cos(angle), 177 + r * Math.sin(angle)];
      }),
    );
  const start = positions(a),
    end = positions(total);
  return (
    <>
      {t(
        "Formación de iones · " +
          elements[a] +
          "   Z = " +
          a +
          "   A = " +
          (a + b),
        280,
        24,
        16,
        ink,
        true,
      )}
      {button("lose", "Perder e⁻", 57, 52, 94, c > 0)}
      {button("neutral", "Neutro", 154, 52, 87, !c)}
      {button("gain", "Ganar e⁻", 250, 52, 94, c < 0)}
      {range(3).map((i) => (
        <circle
          key={i}
          cx={143}
          cy={177}
          r={47 + i * 29}
          fill="none"
          stroke="#97bfcb"
        />
      ))}
      {picture("O", 143, 177, 66)}
      {t(elements[a], 143, 184, 19, "white", true)}
      {range(max).map((i) => {
        const [x, y] = start[i] || [292, 145 + (i % 2) * 54],
          [X, Y] = end[i] || [292, 145 + (i % 2) * 54];
        return (
          <g key={i}>
            {dot(
              x + (X - x) * d,
              y + (Y - y) * d,
              7,
              i >= Math.min(a, total) ? rose : blue,
            )}
          </g>
        );
      })}
      {card(314, 80, 230, 193)}
      {info(
        [
          !c
            ? "Átomo neutro"
            : d < 1
              ? "Transferencia"
              : c > 0
                ? "Catión"
                : "Anión",
          a + " protones · " + b + " neutrones",
          a + " → " + total + " electrones",
          "Carga final   " + (c > 0 ? "+" : "") + c,
          "Capas finales   " + shells(a, c).join(" · "),
          !c
            ? "Elige perder o ganar"
            : c > 0
              ? "La extracción requiere energía"
              : "El electrón llega del entorno",
        ],
        429,
        105,
      )}
      {range(5).map((i) => (
        <g key={i}>
          {button(
            "d" + i / 4,
            i === 0 ? "Inicio" : i === 4 ? "Final" : 25 * i + " %",
            108 + i * 86,
            303,
            81,
            d === i / 4,
          )}
        </g>
      ))}
      {t(
        "Modelo de Bohr · iones ilustrativos, sin estimar estabilidad",
        280,
        338,
        11,
      )}
    </>
  );
}
function vessel(
  x: number,
  y: number,
  h: number,
  level: number,
  color: string,
  kind = 0,
) {
  const r = h * (kind === 2 ? 0.12 : 0.3),
    v = Math.min(0.999, Math.max(0, level)),
    bottom = y + h * 0.406,
    top = bottom - h * (kind === 1 ? 0.48 : 0.79) * v,
    R = kind === 1 ? r * (1 - 0.65 * v) : r;
  return (
    <g>
      <ellipse cx={x} cy={bottom + 5} rx={r * 1.17} ry={6} fill="#1a53651a" />
      {v > 0 && (
        <>
          <path
            d={`M${x - r} ${bottom} Q${x} ${bottom + 9} ${x + r} ${bottom} L${x + R} ${top} H${x - R}Z`}
            fill={color}
            opacity={0.74}
          />
          <ellipse cx={x} cy={top} rx={R} ry={4} fill={color} />
        </>
      )}
      {kind === 2 ? (
        <rect
          x={x - r}
          y={y - h * 0.42}
          width={2 * r}
          height={h * 0.85}
          rx={r}
          stroke="#5c8ca0"
          fill="#ffffff24"
          strokeWidth={2}
        />
      ) : (
        picture(kind ? "flask" : "glass", x, y, h * 0.82, h)
      )}
      {!kind &&
        range(5).map((i) => (
          <g key={i}>
            {line(
              x + r - 11,
              bottom - 12 - i * h * 0.14,
              x + r - 2,
              bottom - 12 - i * h * 0.14,
              1,
            )}
          </g>
        ))}
    </g>
  );
}
function tool(x: number, y: number, key: string, solid = false) {
  return (
    <g data-chem-drag={key} style={{ cursor: "ew-resize" }}>
      <rect x={x - 25} y={y - 55} width={50} height={110} fill="transparent" />
      {solid ? (
        <>
          {line(x, y - 38, x, y + 32, 7, "#8394a3")}
          <ellipse
            cx={x}
            cy={y + 32}
            rx={11}
            ry={16}
            fill="#bacbd6"
            stroke="#667788"
          />
        </>
      ) : (
        picture("dropper", x, y, 82, 100)
      )}
    </g>
  );
}
function bench(m: MathModel) {
  const { a, b, c, d, type } = m;
  if (type === "lab-bench") {
    const steps = m.bench || [],
      last = steps.at(-1),
      q = mixture(steps),
      aligned = Math.abs(c - 145) <= 48,
      count = steps.filter((i) => i < 8).length;
    return (
      <>
        {t("Laboratorio abierto", 100, 21, 16, ink, true)}
        {t(
          steps.length === 12
            ? "Mesa llena · deshaz o vacía"
            : aligned
              ? "Instrumento sobre el recipiente"
              : "Arrastra el instrumento hacia el recipiente",
          366,
          20,
          12,
          teal,
        )}
        {materials.map((s, i) => (
          <g
            key={s}
            data-chem-action={"a" + i}
            role="button"
            tabIndex={0}
            aria-label={s}
            style={{ cursor: "pointer" }}
            transform={`translate(${39 + i * 69},51)`}
          >
            <rect
              x={-33}
              y={-23}
              width={65}
              height={61}
              fill={i === a ? "#beebe0" : "white"}
              rx={8}
              stroke={i === a ? teal : "#d8e9ee"}
            />
            <rect
              x={-9}
              y={-4}
              width={18}
              height={17}
              fill={
                [
                  "#79d6ff",
                  "#e9eef1",
                  "#cb9665",
                  "#ffd349",
                  "#f7c38a",
                  "#dee5f0",
                  "#af5cb9",
                  "#fae8dd",
                ][i]
              }
            />
            {picture("bottle", 0, -2, 35, 43)}
            {t(s, 0, 30, 10, ink, true)}
          </g>
        ))}
        {card(272, 98, 277, 162)}
        {info(q.lines, 410, 119)}
        {t(
          steps
            .filter((i) => i < 8)
            .slice(-3)
            .map((i) => materials[i])
            .join(" + ") || "Recipiente vacío",
          410,
          218,
          11,
          teal,
        )}
        {["Vaso", "Matraz", "Tubo"].map((s, i) => (
          <g key={i}>{button("b" + i, s, 325 + 85 * i, 240, 78, i === b)}</g>
        ))}
        {vessel(
          145,
          198,
          145,
          count ? (q.wet ? 0.74 : 0.16) : 0,
          q.wet ? q.color : q.oil ? "#edb643" : "#d0b592",
          b,
        )}
        {q.supported && q.oil > 0 && q.wet && (
          <rect
            x={145 - (b === 2 ? 16 : 24)}
            y={b === 1 ? 204 : 171}
            width={b === 2 ? 32 : 48}
            height={10}
            rx={5}
            fill="#eab62c"
          />
        )}
        {range(18).map((i) => {
          const u = (d * 3 + i * 0.39) % 1,
            x = 145 + Math.sin(i * 4) * (b === 2 ? 12 : 23);
          return (
            <g key={i}>
              {q.supported &&
                q.gas > 0 &&
                dot(x, 249 - u * (b === 1 ? 32 : 66), 2 + (i % 3), "#ffffff95")}
              {q.sand &&
                dot(
                  x,
                  248 - (i % 6) - (q.stir ? Math.sin(Math.PI * d) * i * 2 : 0),
                  2.4,
                  "#ab7442",
                )}
              {q.oil > 0 &&
                q.stir &&
                q.wet &&
                d < 1 &&
                dot(x, 239 - u * 34, 2, "#edb643")}
            </g>
          );
        })}
        {last === 9 ? (
          <g
            data-chem-drag="science-bench"
            style={{ cursor: "ew-resize" }}
            transform={`translate(${c},111)`}
          >
            <path
              d="M-36 0H36L5 37V59H-5V37Z"
              fill="#dceef9"
              stroke="#598598"
            />
            {range(9).map((i) => (
              <g key={i}>
                {steps.includes(2) &&
                  dot((i - 4) * 4, 11 + (i % 3) * 3, 3, "#b78046")}
              </g>
            ))}
            {d < 1 && dot(0, 60 + d * 49, 4, "#55acdd")}
          </g>
        ) : last === 8 ? (
          <g data-chem-drag="science-bench" style={{ cursor: "ew-resize" }}>
            {line(c - 20, 101, c + 12 * Math.sin(d * 18), 234, 8, "#819eac")}
          </g>
        ) : (
          tool(c, 131, "science-bench", [1, 2, 5, 7].includes(a))
        )}
        {last !== undefined &&
          last < 8 &&
          d < 0.46 &&
          dot(
            c,
            164 + 104 * d,
            4,
            [
              "#53b0eb",
              "#eee",
              "#b78259",
              "#eab62c",
              "#ffe5cb",
              "#eee",
              "#ad57ac",
              "#fdecd7",
            ][last],
          )}
        {q.wet &&
          (steps.includes(1) || steps.includes(7)) &&
          (!q.stir || d < 0.86) &&
          range(13).map((i) => (
            <g key={i}>
              {dot(
                145 + Math.sin(i + d * 5) * 13,
                247 - (i % 4) * 3 - (q.stir ? d * i * 4 : 0),
                q.stir ? 3 * (1 - d) : 2,
                "#e3f4ff",
              )}
            </g>
          ))}
        {["Añadir", "Agitar", "Filtrar", "Deshacer", "Vaciar"].map((s, i) => (
          <g key={i}>
            {button(
              ["pour", "stir", "filter", "undo", "clear"][i],
              s,
              62 + i * 109,
              279,
              102,
              i === 0 && aligned,
            )}
          </g>
        ))}
        {["CO₂", "Arena", "Aceite", "Indicador", "Sal", "Azúcar"].map(
          (s, i) => (
            <g key={i}>{button("r" + i, s, 51 + i * 92, 311, 86)}</g>
          ),
        )}
        {t(
          "Recetas rápidas · porciones ilustrativas · reproduce para observar el cambio",
          280,
          340,
          11,
        )}
      </>
    );
  }
  const mix = type === "lab-mix",
    v = mixResult(a, b),
    p = transferState(a, b),
    ok = mix
      ? Math.min(Math.abs(c - 85), Math.abs(c - 475)) <= 25
      : Math.min(Math.abs(c - 120), Math.abs(c - d)) <= 25;
  const cups = mix ? [85, 280, 475] : [120, d];
  return (
    <>
      {t(
        mix ? "Preparar una dilución" : "Transferir con pipeta",
        280,
        21,
        16,
        ink,
        true,
      )}
      {t(
        mix
          ? v.concentration === null
            ? "Patrón de 1 mol/L"
            : num(v.concentration) + " mol/L en la mezcla"
          : "Pipeta   " + p.pipette + " / 10 mL     ·     Total   100 mL",
        280,
        40,
        12,
        teal,
      )}
      {cups.map((x, i) => {
        const vol = mix ? [v.stockLeft, v.volume, v.waterLeft][i] : [a, b][i];
        return (
          <g
            key={i}
            data-chem-drag={!mix && i ? "science-receiver" : undefined}
            style={{ cursor: !mix && i ? "ew-resize" : "default" }}
          >
            {vessel(
              x,
              190,
              144,
              vol / (mix && i === 1 ? 200 : 100),
              mix && i === 2
                ? "#aceaff"
                : mix && i === 1
                  ? "hsl(211 80% " + (88 - 44 * (v.concentration || 0)) + "%)"
                  : "#447bdd",
            )}
            {t(
              (mix
                ? ["Patrón", "Mezcla", "Agua"][i]
                : i
                  ? "Receptor"
                  : "Fuente") +
                " · " +
                vol +
                " mL",
              x,
              272,
              12,
              ink,
              true,
            )}
          </g>
        );
      })}
      {tool(c, 91, mix ? "science-doser" : "science-pipette")}
      {button(
        mix ? "dose" : "aspirate",
        mix ? "Añadir " + d + " mL" : "Aspirar 5 mL",
        108,
        301,
        150,
        ok,
      )}
      {button(
        mix ? "d" + (d === 20 ? 5 : d + 5) : "dispense",
        mix ? "Cambiar dosis" : "Dispensar 5 mL",
        279,
        301,
        155,
      )}
      {button("clear", "Vaciar y reiniciar", 450, 301, 152)}
      {t(
        ok
          ? mix
            ? "Mueve el dosificador entre patrón y agua · la dosis pasa al centro"
            : "Arrastra la pipeta y el receptor · aspira en la fuente y dispensa en el receptor"
          : "Alinea la pipeta sobre un vaso de origen o destino",
        280,
        336,
        12,
        teal,
      )}
    </>
  );
}
function experiment({ type, a, b, c, d }: MathModel) {
  const ph = type === "ph",
    tit = type === "neutralization",
    dil = type === "dilution",
    kin = type === "kinetics",
    mass = type === "mass-balance";
  const acid = neutralization(a, b, c, d),
    p = ph ? a : acid.ph,
    solution = dilution(a, b, c),
    left = kinetics(a, b, c);
  const color =
    p < 3
      ? "#dd4359"
      : p < 6
        ? "#ffab30"
        : p < 7
          ? "#b9cc29"
          : p === 7
            ? "#37b886"
            : p < 10
              ? "#209bca"
              : "#7449bf";
  const r = reaction(a, b, c),
    s = massBalance(a, b, c),
    amounts = mass ? [s.carbon, s.oxygen, s.co2] : [r.h, r.o, r.water];
  const names = mass ? ["C", "O₂", "CO₂"] : ["H₂", "O₂", "H₂O"];
  const title = ph
    ? "Indicador universal"
    : tit
      ? "HCl + NaOH → NaCl + H₂O"
      : dil
        ? "Dilución · C₁V₁ = C₂V₂"
        : kin
          ? "Cinética · A → B"
          : mass
            ? "C + O₂ → CO₂"
            : "2 H₂ + O₂ → 2 H₂O";
  const lines =
    ph || tit
      ? [
          "pH   " + num(p),
          p < 7 ? "Medio ácido" : p > 7 ? "Medio básico" : "Neutro a 25 °C",
          ...(tit
            ? [
                "NaOH · " + num(d) + " mL",
                "Equivalencia · " + num(acid.equivalence) + " mL",
                "H₃O⁺ + OH⁻ → 2 H₂O",
              ]
            : [
                "[H₃O⁺]   " + Math.pow(10, -p).toExponential(1) + " mol/L",
                "Cada unidad de pH cambia",
                "la concentración diez veces",
              ]),
        ]
      : dil
        ? [
            "Mezcla · " + num(solution.volume) + " mL",
            b + " mL de patrón a " + a + " M",
            "+ " + num(c) + " mL de agua",
            Number(solution.moles.toFixed(5)) + " mol conservados",
            "C final · " + num(solution.concentration) + " mol/L",
          ]
        : kin
          ? [
              "Tiempo · " + num(c) + " s",
              "A · " + num(left) + " M     B · " + num(a - left) + " M",
              "Semivida · " + num(Math.LN2 / b) + " s",
            ]
          : [
              "Avance · " + num(c * 100) + " %",
              ...amounts.map((v, i) => names[i] + "   " + num(v) + " mol"),
              mass
                ? s.initial + " g → " + num(s.final) + " g"
                : r.limiting.length < 5
                  ? "Limitante · " + r.limiting
                  : r.limiting,
            ];
  const buttons: (string | number)[][] = ph
    ? [
        ["a2", "Limón ≈ 2"],
        ["a7", "Agua pura"],
        ["a9", "Jabón ≈ 9"],
      ]
    : tit
      ? [
          ["d0", "Reiniciar"],
          ["drop", "+ 0,5 mL"],
          [
            "d" + acid.equivalence,
            acid.equivalence > 100 ? "Máx. 100 mL" : "Equivalencia",
          ],
        ]
      : dil
        ? [
            ["c0", "Patrón"],
            ["water", "+ 10 mL"],
            ["c" + b, "Duplicar V"],
          ]
        : kin
          ? [
              ["b0.05", "k = 0,05"],
              ["b0.2", "k = 0,2"],
              ["b0.8", "k = 0,8"],
            ]
          : [
              ["c0", "Reactantes"],
              ["c0.5", "En proceso"],
              ["c1", "Resultado"],
            ];
  return (
    <>
      {t(title, 280, 24, 16, ink, true)}
      {t(
        ph
          ? "Color del indicador"
          : tit
            ? "Base sobre ácido"
            : dil
              ? "Agua sobre solución"
              : kin
                ? "Azul · A      Ámbar · B"
                : "Sistema cerrado · modelo de partículas",
        147,
        54,
        12,
        teal,
        true,
      )}
      {card(292, 78, 255, 184)}
      {info(lines, 420, 109)}
      {ph || tit || dil || kin ? (
        <>
          {(tit || dil) && (
            <>
              {picture("dropper", 142, 97, 58, 69)}
              {dot(142, 130 + (((tit ? d : c) * 0.21) % 1) * 43, 4, "#3d93ce")}
            </>
          )}
          {vessel(
            142,
            tit || dil ? 196 : 164,
            tit || dil ? 151 : 230,
            ph || kin ? 0.79 : dil ? solution.volume / 300 : (b + d) / 150,
            ph || tit
              ? color
              : dil
                ? "hsl(210 80% " + (90 - (53 * b) / solution.volume) + "%)"
                : "#d2e8f6",
            tit ? 1 : 0,
          )}
          {kin && (
            <>
              {range(36).map((i) => (
                <g key={i}>
                  {dot(
                    94 + (i % 6) * 19 + 3 * Math.cos(i + c * 3),
                    95 + Math.floor(i / 6) * 27 + 4 * Math.sin(i + c * 3),
                    6,
                    (((i * 13) % 36) + 0.5) / 36 < left / a ? blue : "#ed8b12",
                  )}
                </g>
              ))}
              {line(322, 239, 520, 239)}
              {line(322, 239, 322, 177)}
              <polyline
                fill="none"
                stroke={blue}
                strokeWidth={2}
                points={range(101)
                  .map(
                    (i) =>
                      322 +
                      i * 1.94 +
                      "," +
                      (239 - 58 * Math.exp((-b * i) / 5)),
                  )
                  .join(" ")}
              />
              {dot(322 + 9.7 * c, 239 - (58 * left) / a, 5, teal)}
              {t("[A] frente al tiempo · 0–20 s", 416, 255, 10)}
            </>
          )}
          {dil &&
            range(12).map((i) => (
              <g key={i}>
                {dot(
                  111 + (i % 4) * 21,
                  256 - (((i % 3) + 0.5) * 29 * solution.volume) / 300,
                  3,
                  blue,
                )}
              </g>
            ))}
          {ph &&
            range(15).map((i) => (
              <g key={i}>
                {line(
                  315 + i * 15,
                  241,
                  315 + i * 15,
                  i === Math.round(p) ? 219 : 230,
                  11,
                  i < 3
                    ? "#dd4359"
                    : i < 6
                      ? "#ffab30"
                      : i < 7
                        ? "#b9cc29"
                        : i === 7
                          ? "#37b886"
                          : i < 10
                            ? "#209bca"
                            : "#7449bf",
                )}
              </g>
            ))}
        </>
      ) : (
        <>
          {card(16, 78, 260, 184)}
          {amounts.map((v, i) => (
            <g key={i}>
              {t(names[i], 60 + 85 * i, 101, 14, teal, true)}
              {range(Math.ceil(v)).map((j) => {
                const x = 42 + i * 85 + (j % 2) * 36 + 4 * Math.sin(j + c * 6),
                  y = 122 + Math.floor(j / 2) * 29 + 3 * Math.cos(c * 8 + j);
                return (
                  <g key={j} opacity={Math.min(1, v - j)}>
                    {i === 2 ? (
                      mass ? (
                        <>
                          {picture("O", x - 10, y, 12)}
                          {picture("C", x, y, 12)}
                          {picture("O", x + 10, y, 12)}
                        </>
                      ) : (
                        <>
                          {picture("O", x, y, 17)}
                          {picture("H", x - 8, y + 7, 10)}
                          {picture("H", x + 8, y + 7, 10)}
                        </>
                      )
                    ) : i === 0 && mass ? (
                      picture("C", x, y, 19)
                    ) : (
                      <>
                        {picture(i ? "O" : "H", x - 6, y, 15)}
                        {picture(i ? "O" : "H", x + 6, y, 15)}
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
          {t("1 símbolo ≈ 1 mol · opacidad fraccionaria", 146, 256, 10)}
        </>
      )}
      {!(ph || tit || kin || dil) && (
        <>
          {button("a" + (a - 1), "−", 319, 242, 37)}
          {t(names[0], 362, 246, 12)}
          {button("a" + (a + 1), "+", 393, 242, 36)}
          {button("b" + (b - 1), "−", 443, 242, 36)}
          {t("O₂", 477, 246, 12)}
          {button("b" + (b + 1), "+", 516, 242, 36)}
        </>
      )}
      {buttons.map(([key, label], i) => (
        <g key={i}>
          {button(String(key), String(label), 108 + i * 172, 293, 153)}
        </g>
      ))}
      {t(
        ph
          ? "Control del agua · tonos orientativos a 25 °C"
          : tit
            ? "Análisis de acidez · indicador ilustrativo a 25 °C"
            : dil
              ? "Preparación de patrones · el agua cambia el volumen y la concentración"
              : kin
                ? "Pérdida de color · modelo de primer orden con k en s⁻¹"
                : mass
                  ? "Emisiones de carbono · el gas también aporta masa"
                  : "Pila de combustible · la reacción global genera agua y libera energía",
        280,
        332,
        12,
        teal,
      )}
    </>
  );
}
export function ChemistryScene({ m }: { m: MathModel }) {
  return (
    <g data-chemistry={m.type} style={{ userSelect: "none" }}>
      {m.type === "molecule" || m.type === "crystal-space"
        ? structure(m)
        : m.type === "atom" || m.type === "bonding"
          ? electrons(m)
          : m.type.startsWith("lab-")
            ? bench(m)
            : experiment(m)}
    </g>
  );
}
