import type { MathModel } from "./smart-math"
export const strandModes = ["ADN doble", "ADN simple", "ARN simple"]
export const baseNames = ["Adenina", "Timina", "Guanina", "Citosina", "Uracilo"]
export const baseColors = ["#31936a", "#d18a3a", "#4e83b3", "#9a60b0", "#d05568"]
export const baseIds = (rna: boolean) => [0, rna ? 4 : 1, 2, 3]
export function dnaPoint(i: number, strand: number, count: number, degrees: number, open: number) {
  const t = (((i - (count - 1) / 2) * 2 * Math.PI) / 10.5) * (1 - 0.78 * open) + (degrees * Math.PI) / 180
  const sign = strand === 0 ? 1 : -1
  return {
    x: 185 + sign * (91 * Math.cos(t) * (1 - 0.81 * open) + 105 * open),
    y: 96 + (194 * i) / (count - 1),
    z: sign * Math.sin(t) * (1 - 0.8 * open),
  }
}
export function strandPoint(m: MathModel, i: number, k: number) {
  const p = dnaPoint(i, k, m.a, m.b, !m.d ? m.c : 0)
  // Keep the free bases readable in a spread-out single strand.
  if (m.d) {
    const t = (2 * Math.PI * i) / (m.a - 1) + (m.b * Math.PI) / 180
    return { ...p, x: 113 + 42 * Math.cos(t), z: Math.sin(t) }
  }
  return { ...p, x: p.x - 12 }
}
export function nucleicPoints(m: MathModel) {
  const rna = m.d === 2,
    double = !m.d
  const point = (id: string, title: string, description: string, detail: string, x: number, y: number) => ({
    id,
    title,
    description,
    detail,
    x,
    y,
  })
  const anchor = strandPoint(m, (m.a - 1) * 0.24, 0)
  const second = strandPoint(m, (m.a - 1) * 0.76, 1)
  const points = [
    point(
      "backbone",
      "Esqueleto azúcar-fosfato",
      "Azúcares y fosfatos alternados forman la columna de cada hebra.",
      "Los enlaces fosfodiéster unen nucleótidos sucesivos.",
      anchor.x,
      anchor.y,
    ),
    ...(double
      ? [
          point(
            "helix",
            "Hebra complementaria",
            "Las dos hebras del ADN tienen sentidos opuestos.",
            "Una se lee de 5′ a 3′ y la otra va de 3′ a 5′.",
            second.x,
            second.y,
          ),
        ]
      : []),
    point(
      "phosphate",
      "Grupo fosfato",
      "Conecta los azúcares de nucleótidos vecinos.",
      "Aporta carga negativa a la cadena.",
      355,
      121,
    ),
    point(
      "sugar",
      rna ? "Ribosa" : "Desoxirribosa",
      "Azúcar de cinco carbonos al que se une la base nitrogenada.",
      rna
        ? "Tiene un grupo OH en el carbono 2′."
        : "Tiene un H en el carbono 2′ en lugar del OH de la ribosa.",
      427,
      121,
    ),
    point(
      "bases",
      "Base nitrogenada",
      "Parte del nucleótido que varía a lo largo de la cadena.",
      "El orden de las bases representa información genética.",
      505,
      121,
    ),
    point(
      "unit",
      "Nucleótido",
      "Unidad formada por una base, un azúcar y uno o más fosfatos.",
      "Los nucleótidos se unen para formar una hebra.",
      367,
      85,
    ),
    ...baseIds(rna).map((id, j) =>
      point(
        "base-" + id,
        baseNames[id],
        baseNames[id] +
          " es una " +
          (id === 0 || id === 2 ? "purina con dos anillos." : "pirimidina con un anillo."),
        [
          "Se empareja con " + (rna ? "uracilo en ARN." : "timina en ADN."),
          "Se empareja con adenina en ADN.",
          "Se empareja con citosina.",
          "Se empareja con guanina.",
          "En el ARN ocupa el lugar de la timina.",
        ][id],
        347 + (j % 2) * 104,
        196 + Math.floor(j / 2) * 29,
      ),
    ),
    ...(double
      ? [
          point(
            "bonds",
            "Puentes de hidrógeno",
            "Unen bases complementarias de hebras opuestas.",
            "A y T forman dos puentes. G y C forman tres.",
            345,
            264,
          ),
        ]
      : []),
    point(
      "direction",
      "Sentido 5′ y 3′",
      "Los números indican carbonos del azúcar que permiten distinguir los extremos de una hebra.",
      "Por convención, las secuencias se escriben de 5′ a 3′.",
      345,
      301,
    ),
  ]
  return m.acidCompare ? points.filter((p) => p.id === "backbone" || p.id === "helix") : points
}
