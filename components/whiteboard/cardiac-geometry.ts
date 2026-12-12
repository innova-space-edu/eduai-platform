import type { MathModel } from "./smart-math"
import { rotate3, type Vec3 } from "./spatial-science"
import { cardiacCycle } from "./cardiorespiratory"

// Coordinates use the same anterior axes and proportions as the rendered sections.
export function cardiacGeometry(m: MathModel) {
  const f = cardiacCycle(m.d, 75, 70).contraction,
    split = m.a === 1
  const project = (v: Vec3) => {
    const [x, y, z] = rotate3(v, m.b, m.c)
    return { x: 200 + 0.77 * x, y: 166 - 0.77 * y, z }
  }
  const spread = split ? 38 : 0
  const centers: Record<string, Vec3> = {
    ad: [-61 - spread, 33 + spread * 0.65, 1],
    ai: [58 + spread, 37 + spread * 0.65, -23],
    vd: [-35 - spread, -44 - spread * 0.65 + 9 * f, 29],
    vi: [49 + spread, -47 - spread * 0.65 + 9 * f, -7],
    cava: [-71, 103, -29],
    aorta: [19, 124, 10],
    artery: [22, 83, 55],
    veins: [111, 55, 4],
  }
  return { centers, project, f, split }
}
