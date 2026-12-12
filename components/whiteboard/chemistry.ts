import type { MathModel } from "./smart-math";
import { transferAction } from "./spatial-science";
import { addMixDose } from "./lab-measurements";
import { moleculeNames } from "./science-quality";
export const crystals = [
  "Cúbica simple",
  "NaCl",
  "CsCl",
  "Hierro α · BCC",
  "Cobre · FCC",
  "Diamante",
];
export const materials = [
  "Agua",
  "Sal",
  "Arena",
  "Aceite",
  "Vinagre",
  "Bicarbonato",
  "Col morada",
  "Azúcar",
];
export const presets = [
  [4, 5],
  [0, 2],
  [0, 3],
  [6, 4],
  [0, 1],
  [0, 7],
];
export function orbitChem(
  m: MathModel,
  dx: number,
  dy: number,
  w: number,
  h: number,
) {
  const scale = Math.min(w / 560, h / 350);
  const angle = (v: number) =>
    ((((Math.round(v) + 180) % 360) + 360) % 360) - 180;
  return { ...m, b: angle(m.b + dx / scale), c: angle(m.c + dy / scale) };
}
export function mixture(steps: number[]) {
  const count = (i: number) => steps.filter((n) => n === i).length;
  const wet = !!(count(0) + count(4) + count(6)),
    sand = steps.lastIndexOf(2) > steps.lastIndexOf(9),
    oil = count(3),
    stir =
      steps.lastIndexOf(8) >
      Math.max(
        steps.lastIndexOf(1),
        steps.lastIndexOf(7),
        steps.lastIndexOf(2),
        steps.lastIndexOf(3),
      );
  const gas = Math.min(count(4), count(5)),
    acid = count(4) - count(5);
  const color = count(6)
    ? acid > 0
      ? "#df487a"
      : acid < 0
        ? "#3095aa"
        : "#9354bd"
    : "#64baee";
  const kinds = new Set(steps.filter((i) => i < 8 && i !== 0));
  const supported =
    kinds.size <= 1 ||
    [...kinds].every((i) => i >= 4 && i <= 6) ||
    [...kinds].every((i) => [1, 2, 7].includes(i));
  const lines = !supported
    ? [
        "Mezcla exploratoria",
        "Sin reacción modelada",
        "Prueba una receta inferior",
      ]
    : gas
      ? [
          "Efervescencia · CO₂ ↑",
          "Ácido acético + bicarbonato",
          "Acetato de sodio + agua + CO₂",
          "Uso · masas esponjosas",
        ]
      : count(6)
        ? [
            "Indicador vegetal",
            acid > 0
              ? "Medio ácido · rosado"
              : acid < 0
                ? "Medio básico · azul"
                : "Extracto violeta",
            "Uso · comparar alimentos",
          ]
        : oil && wet
          ? [
              "Agua y aceite",
              stir ? "Emulsión temporal" : "Dos fases inmiscibles",
              "Uso · vinagretas",
            ]
          : sand && wet
            ? ["Sedimentación", "La arena se deposita", "Prueba el filtro"]
            : steps.includes(9)
              ? [
                  "Filtración",
                  steps.includes(2)
                    ? "La arena queda en el filtro"
                    : "Sin residuo insoluble",
                  "El soluto pasa con el agua",
                ]
              : wet && (count(1) || count(7))
                ? [
                    "Disolución",
                    stir ? "El soluto se dispersa" : "Agita para mezclar",
                    count(1)
                      ? "NaCl → Na⁺ + Cl⁻ en agua"
                      : "El azúcar conserva sus moléculas",
                  ]
                : [
                    "Explora la mesa",
                    "Elige un frasco arriba",
                    "Alinea la herramienta y añade",
                  ];
  return { wet, sand, oil, stir, gas, color, lines, supported };
}
export function chemAction(m: MathModel, key: string) {
  const { type, a, b, c, d } = m,
    steps = m.bench || [],
    n = Number(key.slice(1));
  if (key === "prev" || key === "next") {
    const size = type === "molecule" ? moleculeNames.length : crystals.length;
    return { ...m, a: (a + size + (key === "next" ? 1 : -1)) % size };
  }
  if (key === "reset") return { ...m, b: 25, c: 15 };
  if (key === "fill") return { ...m, d: 1 - d };
  if (key === "clear")
    return type === "lab-bench"
      ? { ...m, bench: [], d: 1 }
      : { ...m, a: type === "lab-transfer" ? 100 : 0, b: 0 };
  if (type === "lab-bench") {
    if (key[0] === "r")
      return { ...m, bench: presets[n], a: presets[n][1], c: 145, d: 1 };
    if (key === "undo") return { ...m, bench: steps.slice(0, -1) };
    if (key === "pour" || key === "stir" || key === "filter") {
      const q = mixture(steps);
      if (
        steps.length >= 12 ||
        Math.abs(c - 145) > 48 ||
        (key === "filter" &&
          (!q.wet ||
            !q.supported ||
            (!q.sand && !steps.includes(1) && !steps.includes(7)))) ||
        (key === "stir" && !q.wet)
      )
        return m;
      return {
        ...m,
        bench: [...steps, key === "pour" ? a : key === "stir" ? 8 : 9],
        d: 1,
      };
    }
  }
  if (type === "lab-transfer" && (key === "aspirate" || key === "dispense"))
    return { ...m, ...transferAction(a, b, c, d, key) };
  if (type === "lab-mix" && key === "dose")
    return { ...m, ...addMixDose(a, b, c, d) };
  if (key === "drop") return { ...m, d: d + 0.5 };
  if (key === "water") return { ...m, c: c + 10 };
  if (key === "lose" || key === "gain" || key === "neutral")
    return {
      ...m,
      c: key === "neutral" ? 0 : c + (key === "lose" ? 1 : -1),
      d: 1,
    };
  if (["a", "b", "c", "d"].includes(key[0]) && Number.isFinite(n))
    return { ...m, [key[0]]: n };
  return m;
}
