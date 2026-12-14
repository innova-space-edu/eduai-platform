export const bottles = [
  "Agua",
  "Vinagre",
  "Bicarbonato disuelto",
  "Extracto de col morada",
];
export const locations = [
  "Balanza",
  "Termómetro",
  "Residuos",
  "Lavado",
  "Estante",
];
export type Cup = { ml: number[]; dirty: boolean; stored: boolean };
export type Bench = {
  cups: Cup[];
  dose: number;
  selected: number;
  tare: number;
  reading: string;
  incident: boolean;
};
export const empty = (): Cup => ({
  ml: [0, 0, 0, 0],
  dirty: false,
  stored: false,
});
export const initialBench = (): Bench => ({
  cups: [empty(), empty()],
  dose: 25,
  selected: 0,
  tare: 0,
  reading: "Elige un frasco y arrástralo al vaso A o B.",
  incident: false,
});
export const volume = (c: Cup) => c.ml.reduce((s, x) => s + x, 0);
export function color(c: Cup) {
  const [, a, b, i] = c.ml;
  return i > 0 ? (a > b ? 0xe74277 : b > a ? 0x129894 : 0x915acf) : 0x49b4dd;
}
export type Action = {
  kind: "add" | "pour" | "station" | "drop" | "tare" | "take";
  cup: number;
  index?: number;
};
export function perform(old: Bench, { kind, cup, index = 0 }: Action) {
  const s = {
    ...old,
    cups: old.cups.map((c) => ({ ...c, ml: [...c.ml] })),
    selected: cup,
  };
  const a = s.cups[cup],
    b = s.cups[1 - cup],
    name = cup ? "B" : "A";
  let bubbles = false;
  const result = (reading: string) => ({ state: { ...s, reading }, bubbles });
  if (old.incident) return result(old.reading);
  if (kind === "take") {
    a.stored = false;
    return result("Vaso " + name + " en la mesa.");
  }
  if (a.stored) return result("Retira el vaso del estante.");
  if (kind === "drop") {
    s.incident = true;
    return result(
      "Caída de vidrio. Detén la práctica y avisa al docente. Reinicia para continuar.",
    );
  }
  if (kind === "station" || kind === "tare") {
    const mass = 80 + volume(a);
    if (kind === "tare") {
      s.tare = mass;
      return result("Tara ajustada a " + mass + " g.");
    }
    if (index === 0)
      return result(
        "Balanza · " +
          (mass - s.tare) +
          " g · Vaso " +
          name +
          " de 80 g. Densidad aproximada de 1 g/mL, sin corregir el gas liberado.",
      );
    if (index === 1)
      return result(
        volume(a)
          ? "Sonda · 22 °C · Modelo a temperatura constante."
          : "La sonda necesita líquido.",
      );
    if (index === 2) {
      a.ml = [0, 0, 0, 0];
      return result("Vaso " + name + " vacío. Llévalo al lavadero.");
    }
    if (volume(a))
      return result("Vacía el contenido en residuos antes de lavar.");
    if (index === 3) {
      a.dirty = false;
      return result("Vaso " + name + " limpio. Ya puedes guardarlo.");
    }
    if (a.dirty) return result("Lava el vaso antes de guardarlo.");
    a.stored = true;
    return result(
      b.stored
        ? "¡Muy bien! Ambos vasos están limpios y guardados."
        : "Vaso " + name + " guardado.",
    );
  }
  const dest = kind === "add" ? a : b;
  if (dest.stored)
    return result("Retira el recipiente de destino del estante.");
  const v = volume(a);
  if (kind === "pour" && !v) return result("El vaso de origen está vacío.");
  const dose = kind === "add" ? s.dose : Math.min(s.dose, v);
  if (volume(dest) + dose > 250.00001) {
    s.incident = true;
    return result(
      "Derrame simulado. Superaste los 250 mL. Avisa al docente y reinicia.",
    );
  }
  const before =
    Math.min(dest.ml[1], dest.ml[2]) +
    (kind === "pour" ? (Math.min(a.ml[1], a.ml[2]) * dose) / v : 0);
  if (kind === "add") dest.ml[index] += dose;
  else
    a.ml.forEach((x, i) => {
      const portion = x * (dose / v);
      a.ml[i] -= portion;
      dest.ml[i] += portion;
    });
  dest.dirty = true;
  const [, acid, base, indicator] = dest.ml;
  bubbles = Math.min(acid, base) > before + 1e-7;
  const observation = bubbles
    ? "El ácido acético y el bicarbonato reaccionan. Se forman acetato de sodio, agua y burbujas de CO₂."
    : index === 0 && kind === "add" && volume(dest) > dose
      ? "El agua diluye la muestra."
      : "Observa el nivel del líquido.";
  return result(
    (kind === "add"
      ? bottles[index] + " → " + name
      : name + " → " + (cup ? "A" : "B")) +
      " · " +
      dose.toFixed(1) +
      " mL. " +
      observation +
      (indicator
        ? " Indicador de col morada · " +
          (acid > base
            ? "rosado, medio ácido."
            : base > acid
              ? "verde azulado, medio básico."
              : "violeta, modelo de referencia.")
        : ""),
  );
}

/** Restore only a structurally valid, bounded virtual bench from same-tab navigation. */
export function readBench(value:unknown):Bench|null{
 if(!value||typeof value!=="object")return null
 const b=value as Partial<Bench>
 if(!Array.isArray(b.cups)||b.cups.length!==2||!b.cups.every(c=>c&&Array.isArray(c.ml)&&c.ml.length===4&&c.ml.every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=-1e-8&&v<=250.00001)&&volume(c)<=250.00001&&typeof c.dirty==="boolean"&&typeof c.stored==="boolean"))return null
 if(![5,10,25,50,100].includes(b.dose??0)||!(b.selected===0||b.selected===1)||typeof b.tare!=="number"||!Number.isFinite(b.tare)||b.tare<0||b.tare>331||typeof b.reading!=="string"||typeof b.incident!=="boolean")return null
 return {cups:b.cups.map(c=>({ml:c.ml.map(v=>Math.max(0,v)),dirty:c.dirty,stored:c.stored})),dose:b.dose!,selected:b.selected,tare:b.tare,reading:b.reading.slice(0,700),incident:b.incident}
}
