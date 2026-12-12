export const phet =
  "https://phet.colorado.edu/es/simulations/filter?subjects=general&type=html";
type Step = [string, string, string];
type Mission = {
  name: string;
  goal: string;
  steps: Step[];
  result: string;
  application: string;
  quiz: [string, string, string];
  answer: number;
};
const gear: Step = [
  "Gafas",
  "Ponte las gafas de protección.",
  "Protege los ojos antes de manipular el material.",
];
const vinegar: Step = [
  "Vinagre",
  "Vierte el vinagre en el matraz.",
  "El vinagre contiene ácido acético en agua.",
];
const powder: Step = [
  "Bicarbonato",
  "Añade la porción de bicarbonato.",
  "El ácido reacciona con el bicarbonato. La espuma contiene burbujas de CO₂.",
];
export const missions: Mission[] = [
  {
    name: "El gas invisible",
    goal: "¿Qué evidencia indica que se formó una sustancia nueva?",
    steps: [
      gear,
      vinegar,
      powder,
      ["Lupa", "Examina las burbujas.", "El gas se desprende y pasa al aire."],
    ],
    result:
      "Ácido acético + bicarbonato de sodio → acetato de sodio + agua + CO₂.",
    application: "El CO₂ forma cavidades en las masas de repostería.",
    quiz: ["¿Qué gas se libera?", "Oxígeno", "Dióxido de carbono"],
    answer: 1,
  },
  {
    name: "La masa del gas",
    goal: "Compara el mismo sistema antes y después de liberar el gas.",
    steps: [
      gear,
      [
        "Balanza",
        "Pesa el conjunto preparado.",
        "La lectura incluye el matraz, el globo y los reactivos separados.",
      ],
      [
        "Mezclar",
        "Activa la mezcla dentro del montaje virtual.",
        "El vinagre y el bicarbonato reaccionan. El globo flexible recoge el CO₂.",
      ],
      [
        "Balanza",
        "Vuelve a pesar con el gas atrapado.",
        "El globo aumenta de volumen, pero la masa del conjunto se conserva.",
      ],
      [
        "Liberar",
        "Simula la salida del gas.",
        "Parte del CO₂ sale de la balanza al ambiente.",
      ],
    ],
    result:
      "150,0 g al inicio y con globo. Tras liberar el gas quedan 149,6 g en la balanza y 0,4 g en el aire. Valores simulados.",
    application:
      "En procesos industriales se contabilizan también los gases emitidos.",
    quiz: ["¿Dónde están los 0,4 g?", "En el gas liberado", "Se destruyeron"],
    answer: 0,
  },
  {
    name: "Un sólido inesperado",
    goal: "¿Pueden dos soluciones transparentes producir un sólido?",
    steps: [
      gear,
      [
        "CaCl₂",
        "Vierte la solución de cloruro de calcio.",
        "El agua contiene iones calcio y cloruro.",
      ],
      [
        "Na₂CO₃",
        "Agrega la solución de carbonato de sodio.",
        "Aparece una nube blanca de carbonato de calcio.",
      ],
      [
        "Reposar",
        "Deja sedimentar el precipitado.",
        "Las partículas sólidas se acumulan en el fondo.",
      ],
    ],
    result:
      "CaCl₂ + Na₂CO₃ → CaCO₃ ↓ + 2 NaCl. El carbonato de calcio precipita y el cloruro de sodio sigue disuelto.",
    application: "El sarro puede contener carbonato de calcio.",
    quiz: ["¿Qué se depositó?", "Cloruro de sodio", "Carbonato de calcio"],
    answer: 1,
  },
  {
    name: "Hierro y humedad",
    goal: "Compara dos clavos en contacto con aire seco y húmedo.",
    steps: [
      gear,
      [
        "Clavos",
        "Coloca un clavo en cada vaso.",
        "Ambos clavos empiezan sin corrosión visible.",
      ],
      [
        "Agua",
        "Humedece el clavo derecho.",
        "El izquierdo queda como control seco.",
      ],
      [
        "Tiempo",
        "Adelanta varios días virtuales.",
        "El clavo húmedo desarrolla una capa rojiza.",
      ],
    ],
    result:
      "El hierro reacciona con el oxígeno en presencia de agua y forma productos de corrosión, entre ellos óxidos hidratados.",
    application: "La pintura limita el contacto del hierro con la humedad.",
    quiz: ["¿Qué variable cambió?", "La humedad", "El metal"],
    answer: 0,
  },
  {
    name: "Colores del indicador",
    goal: "Compara el efecto de un ácido y una base sobre el mismo indicador.",
    steps: [
      gear,
      [
        "Extracto",
        "Reparte extracto de col morada en ambos vasos.",
        "Sus pigmentos cambian de estructura según la acidez.",
      ],
      [
        "Vinagre",
        "Añade vinagre al vaso izquierdo.",
        "El medio ácido produce un tono rosado.",
      ],
      [
        "Bicarbonato",
        "Añade solución de bicarbonato al derecho.",
        "El medio ligeramente básico produce un tono azulado.",
      ],
    ],
    result:
      "El indicador permite comparar acidez y basicidad. El tono depende también de la concentración y no da un pH exacto.",
    application:
      "Los indicadores ayudan a comparar la acidez de muestras de agua.",
    quiz: ["¿Qué muestra es ácida?", "La del bicarbonato", "La del vinagre"],
    answer: 1,
  },
  {
    name: "Alerta térmica · simulacro",
    goal: "¿Cómo reconocer una liberación de energía y evitar un accidente? Todo el material de esta misión es ficticio.",
    steps: [
      gear,
      [
        "Etiquetas",
        "Inspecciona las etiquetas de seguridad.",
        "El frasco X está excluido. No uses materiales sin autorización.",
      ],
      [
        "Sensor",
        "Coloca el sensor de temperatura.",
        "La lectura de referencia es de 20 °C.",
      ],
      [
        "Muestra A",
        "Traslada A al vaso de ensayo.",
        "La muestra A es azul. El sensor indica 20 °C.",
      ],
      [
        "Muestra B",
        "Usa B en el ensayo virtual.",
        "Se observa un cambio de color y un aumento de 8 °C.",
      ],
      [
        "Detener",
        "Detén la simulación y compara.",
        "La temperatura final es de 28 °C. La reacción simulada libera energía al entorno.",
      ],
    ],
    result:
      "A + B → C + energía. Modelo ficticio de reacción exotérmica. Las letras y las lecturas no representan una receta real.",
    application:
      "El control térmico ayuda a detectar desviaciones en procesos industriales.",
    quiz: [
      "Si hay una alarma, ¿qué corresponde hacer?",
      "Continuar para terminar",
      "Detener la práctica y alertar",
    ],
    answer: 1,
  },
];
export const incidents = {
  fire: [
    "Explosión e incendio simulados",
    "Se utilizó un frasco excluido. El fuego alcanza la manga de la tutora. Alerta al docente y activa el protocolo de emergencia. Si tu ropa se incendia, no corras. Detente, tírate al suelo y rueda.",
  ],
  eyes: [
    "Salpicadura sin protección",
    "No manipules las muestras sin gafas. Una salpicadura puede lesionar los ojos.",
  ],
  spill: [
    "Derrame en la mesa",
    "No viertas fuera del recipiente. El líquido puede alcanzar a otra persona o contaminar el material.",
  ],
  glass: [
    "Vidrio roto",
    "No desplaces el material al borde de la mesa. Los fragmentos pueden causar cortes. No los recojas con las manos.",
  ],
};
export type Attempt = {
  step: number;
  tries: number;
  alerted?: boolean;
  issue?: keyof typeof incidents;
  note?: string;
  done?: boolean;
  wrong?: boolean;
};
export const initial: Attempt = { step: 0, tries: 1 };
export function act(m: Mission, s: Attempt, key: string): Attempt {
  if (s.issue === "fire" && !s.alerted)
    return key === "alerta" ? { ...s, alerted: true } : s;
  if (key === "restart") return { step: 0, tries: s.tries + 1 };
  if (s.issue || s.done) return s;
  const step = m.steps[s.step];
  if (!step) {
    if (key !== "0" && key !== "1") return s;
    return {
      ...s,
      done: Number(key) === m.answer,
      wrong: Number(key) !== m.answer,
    };
  }
  if (key === "glass" || key === "spill") return { ...s, issue: key };
  if (s.step === 0 && key !== "Gafas") return { ...s, issue: "eyes" };
  if (m === missions[5] && key === "Frasco X") return { ...s, issue: "fire" };
  if (step[0] !== key) return { ...s, note: "Revisa el orden. " + step[1] };
  return { ...s, step: s.step + 1, note: undefined };
}

export type LabEvent = { id: number; key: string; at: number; text?: string };
export function readEvents(raw: unknown): LabEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (e) =>
        e &&
        Number.isInteger(e.id) &&
        e.id >= 0 &&
        e.id < missions.length &&
        typeof e.key === "string" &&
        e.key.length <= 30 &&
        Number.isSafeInteger(e.at) &&
        e.at > 0 &&
        e.at < 8640000000000000 &&
        [
          ...(e.id === 5 ? ["Frasco X", "alerta"] : []),
          ...(typeof e.text === "string" && e.text.trim() ? ["nota"] : []),
          "0",
          "1",
          "restart",
          "spill",
          "glass",
          ...missions[e.id].steps.map((a) => a[0]),
        ].includes(e.key),
    )
    .map(({ id, key, at, text }) => ({
      id,
      key,
      at,
      ...(key === "nota" ? { text: text.trim().slice(0, 700) } : {}),
    }));
}
export function journal(events: LabEvent[]) {
  const records = missions.map(() => initial);
  const rows = events.map(({ id, key, at, text }) => {
    const before = records[id],
      m = missions[id],
      s = key === "nota" ? before : act(m, before, key);
    records[id] = s;
    const step = m.steps[before.step];
    const detail =
      key === "alerta" && s.alerted
        ? "Se dio la alerta y se suspendió el ensayo. La tutora siguió el protocolo de emergencia."
        : key === "nota"
          ? "Mi registro · " + text
          : key === "restart"
            ? "Reinicio de la práctica"
            : s.issue
              ? incidents[s.issue].join(". ")
              : s.done
                ? "Conclusión correcta · " +
                  m.quiz[m.answer + 1] +
                  ". " +
                  m.application
                : s.wrong
                  ? "Respuesta a revisar · " + m.quiz[Number(key) + 1]
                  : s.note
                    ? "Fuera de orden · " + key + ". " + s.note
                    : step
                      ? key +
                        " · " +
                        step[2] +
                        (s.step === m.steps.length ? " " + m.result : "")
                      : "";
    return {
      id,
      at,
      attempt: s.tries,
      detail,
      alert: key !== "nota" && !!s.issue,
    };
  });
  return { records, rows: rows.reverse() };
}
