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
const legacy: Mission[] = [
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
      "Ácido acético + bicarbonato de sodio → acetato de sodio + agua + CO₂. CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑.",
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
// Stable indices keep earlier notebook entries associated with their original experiment.
export const FIRE_DRILL_ID = 7;
export const order = [6, 0, 1, 2, 3, 4, 5, FIRE_DRILL_ID];
const protection: Step[] = [
  [
    "Delantal",
    "Viste a Clara con el delantal.",
    "El delantal protege la ropa frente a salpicaduras. Se usa cerrado.",
  ],
  [
    "Gafas",
    "Coloca las gafas en los ojos de Clara.",
    "Las gafas cubren los ojos. Unos anteojos comunes no ofrecen la misma protección.",
  ],
  [
    "Guantes",
    "Pon los guantes en las manos de Clara.",
    "La protección adecuada depende de la ficha de seguridad. Evita tocarte la cara.",
  ],
];
const cleanup: Step[] = [
  [
    "Residuos",
    "Lleva el recipiente al punto de residuos.",
    "El docente indica el contenedor compatible. No mezcles residuos ni los viertas al desagüe.",
  ],
  [
    "Lavar",
    "Lleva el material vacío al lavadero.",
    "Se lavó el material autorizado después de separar los residuos.",
  ],
  [
    "Guardar",
    "Devuelve el material limpio al estante.",
    "Dejar libre y seca la mesa evita derrames y confusiones.",
  ],
  [
    "Retirar",
    "Retira la protección de Clara.",
    "Primero retira los guantes sin tocar el exterior. Retira delantal y gafas cuando el área sea segura.",
  ],
  [
    "Manos",
    "Lava las manos con agua y jabón.",
    "El lavado de manos es necesario incluso cuando se usan guantes.",
  ],
];
const thermal: Mission = {
  name: "Calor de disolución",
  goal: "¿Qué pasa con la temperatura al disolver cloruro de calcio en agua?",
  steps: [
    gear,
    ["Agua", "Vierte agua en el vaso.", "El agua actúa como disolvente."],
    [
      "Sensor",
      "Coloca el termómetro en el agua.",
      "La temperatura inicial simulada es 20 °C.",
    ],
    [
      "CaCl₂",
      "Selecciona cloruro de calcio sólido.",
      "El sólido libera iones calcio y cloruro. Su hidratación libera más energía de la que requiere separar la red.",
    ],
    [
      "Tiempo",
      "Observa la lectura estabilizada.",
      "El sensor pasa de 20 °C a 28 °C. El cambio ilustrativo depende de la cantidad de soluto y del agua.",
    ],
  ],
  result:
    "CaCl₂(s) → Ca²⁺(ac) + 2 Cl⁻(ac). Esta disolución es exotérmica. El aumento simulado es de 8 °C.",
  application: "Algunos paquetes térmicos aprovechan el calor de disolución.",
  quiz: [
    "¿Qué indica el aumento de temperatura?",
    "La disolución liberó calor",
    "Se generó oxígeno",
  ],
  answer: 0,
};
const induction: Mission = {
  name: "Seguridad y limpieza",
  goal: "Equipa a Clara, revisa las etiquetas y practica cómo dejar el puesto listo.",
  steps: [
    gear,
    [
      "Etiquetas",
      "Lee la advertencia de seguridad.",
      "No mezcles hipoclorito de sodio con vinagre ni con otros limpiadores. Pueden liberarse gases peligrosos. Estos productos no forman parte del ensayo.",
    ],
    [
      "Agua",
      "Ensaya el trasvase solo con agua.",
      "Comprueba que el recipiente esté estable, alejado del borde y sin grietas.",
    ],
  ],
  result:
    "Se practicaron protección, lectura de etiquetas, manipulación y limpieza en orden.",
  application:
    "Antes de trabajar, ubica las salidas y el equipo de emergencia con tu docente.",
  quiz: [
    "¿Qué haces ante un frasco sin etiqueta?",
    "Lo pruebo",
    "Lo dejo cerrado y aviso al docente",
  ],
  answer: 1,
};
const fireDrill:Mission={
  name:"Alerta de incendio · simulacro",
  goal:"Reconocer un incendio simulado y practicar la respuesta segura ante una emergencia.",
  steps:[...protection,["Simulacro","Inicia el escenario virtual de emergencia.","Observa la alarma y las llamas simuladas. Detén la actividad y avisa al docente."]],
  result:"Se detuvo el ensayo, se dio la alerta y se siguió el protocolo de emergencia. No se manipularon reactivos ni fuentes reales de fuego.",
  application:"Identifica las salidas y las normas de emergencia de tu laboratorio con el docente. No regreses al área hasta recibir autorización.",
  quiz:["Ante un incendio en el laboratorio, ¿qué corresponde hacer?","Continuar la práctica","Detener la actividad, alertar y seguir el protocolo de emergencia"],
  answer:1,
};
export const missions: Mission[] = [
  ...legacy.slice(0, 5),
  thermal,
  induction,
].map((m) => ({
  ...m,
  steps: [...protection, ...m.steps.slice(1), ...cleanup],
}));
missions.push(fireDrill);
export const extras = [
  ["Sal", "Azúcar"],
  ["Sal", "Agua"],
  ["Azúcar", "Sal"],
  ["Sal", "Azúcar"],
  ["Sal", "Agua"],
  ["Sal", "Azúcar"],
  ["Sal", "Azúcar"],
  [],
];
export const closing = (id: number) =>
  id===FIRE_DRILL_ID?missions[id].steps.length:missions[id].steps.length - cleanup.length;
export function seconds(id: number, step: number) {
  const n = step - 2;
  if (step === closing(id) + 2 || step === closing(id) + 5) return 2;
  if (id === 0 && n === 3) return 5;
  if (id === 1 && (n === 3 || n === 5)) return n === 3 ? 6 : 3;
  if (id === 2 && (n === 3 || n === 4)) return 4;
  if (id === 3 && n === 4) return 6;
  if (id === 4 && (n === 3 || n === 4)) return 3;
  if (id === 5 && n === 4) return 6;
  return 0;
}

export const incidents = {
  contamination: [
    "Muestra contaminada",
    "El material seleccionado no figura en el procedimiento. El ensayo queda invalidado. No presupongas que se produjo una reacción. Avisa al docente antes de retirar la muestra.",
  ],
  fire: [
    "Explosión e incendio simulados",
    "Se utilizó un frasco excluido. El fuego alcanza la manga de la tutora. Alerta al docente y activa el protocolo de emergencia. Si tu ropa se incendia, no corras. Detente, tírate al suelo y rueda.",
  ],
  eyes: [
    "Salpicadura sin protección",
    "Una salpicadura puede alcanzar la piel o los ojos. Antes de manipular muestras, verifica el delantal, las gafas y los guantes adecuados.",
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
export function incidentDetails(id:number,issue:keyof typeof incidents){return id===FIRE_DRILL_ID&&issue==="fire"?["Incendio simulado","Se activó un escenario ficticio de emergencia. Hay llamas simuladas en la mesa y la manga de Clara. Suspende la actividad, avisa al docente y sigue el protocolo de emergencia del laboratorio. Si tu ropa se incendia, no corras: detente, tírate al suelo y rueda."]:incidents[issue]}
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
    return key === "alerta" ? (m===fireDrill?{...s,issue:undefined,alerted:true}:{ ...s, alerted: true }) : s;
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
  const id = missions.indexOf(m);
  if (id >= 0) {
    if (s.step < 3 && !["Delantal", "Guantes", "Gafas"].includes(key))
      return { ...s, issue: "eyes" };
    if (extras[id].includes(key)) return { ...s, issue: "contamination" };
  }
  if (id < 0 && s.step === 0 && key !== "Gafas") return { ...s, issue: "eyes" };
  if (m === legacy[5] && key === "Frasco X") return { ...s, issue: "fire" };
  if (step[0] !== key) return { ...s, note: "Revisa el orden. " + step[1] };
  if(m===fireDrill&&key==="Simulacro")return {...s,step:s.step+1,issue:"fire",note:undefined};
  return { ...s, step: s.step + 1, note: undefined };
}

export type LabEvent = {
  v?: 2;
  id: number;
  key: string;
  at: number;
  text?: string;
  simulation?: string;
  run?: string;
  prior?: Attempt;
};
const validRun=(run:unknown):run is string=>typeof run==="string"&&/^[a-zA-Z0-9-]{1,80}$/.test(run);
function readPrior(raw:unknown,id:number):Attempt|undefined{
 if(!raw||typeof raw!=="object")return;const p=raw as Partial<Attempt>;
 if(!Number.isInteger(p.step)||p.step!<0||p.step!>missions[id].steps.length||!Number.isInteger(p.tries)||p.tries!<1||p.tries!>100000)return;
 return {step:p.step!,tries:p.tries!,...(p.issue&&Object.prototype.hasOwnProperty.call(incidents,p.issue)?{issue:p.issue}:{}),...(typeof p.note==="string"?{note:p.note.slice(0,400)}:{}),...(p.alerted===true?{alerted:true}:{}),...(p.done===true?{done:true}:{}),...(p.wrong===true?{wrong:true}:{})};
}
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
        ((e.v === 2 && typeof e.simulation === "string" && /^[a-z][a-z0-9-]{0,60}$/.test(e.simulation) && validRun(e.run) && ["sim-start","sim-change","sim-end"].includes(e.key) && typeof e.text === "string" && e.text.trim()) || [
          ...(e.id === 5 ? ["Frasco X", "alerta"] : e.id===FIRE_DRILL_ID?["alerta"]:[]),
          ...(typeof e.text === "string" && e.text.trim() ? ["nota","mesa","apunte","incidente"] : []),
          "0",
          "1",
          "restart",
          "spill",
          "glass",
          ...extras[e.id],
          ...(legacy[e.id]?.steps ?? []).map((a) => a[0]),
          ...missions[e.id].steps.map((a) => a[0]),
        ].includes(e.key)),
    )
    .map(({ id, key, at, text, v, simulation, run, prior }) => ({
      ...(v === 2 ? { v: 2 as const } : {}),
      id,
      key,
      at,
      ...(["nota","mesa","apunte","incidente"].includes(key) ? { text: text.trim().slice(0, 700) } : {}),
      ...(["sim-start","sim-change","sim-end"].includes(key) ? {simulation,run,text:text.trim().slice(0,700)} : v===2&&validRun(run)?{run,...(readPrior(prior,id)?{prior:readPrior(prior,id)}:{})}:{}),
    }));
}
export function journal(events: LabEvent[]) {
  const records = missions.map(() => initial);
  const old = legacy.map(() => initial);
  const rows = events.map(({ id, key, at, text, v, simulation, run, prior }) => {
    if (simulation && run) return {id,at,attempt:0,detail:text||"",manual:false,title:simulation,archive:false,alert:false,simulation,run};
    if(["mesa","apunte","incidente"].includes(key))return {id,at,attempt:0,detail:text||"",manual:key==="apunte",title:"Mesa libre",archive:false,alert:key==="incidente"}
    const archive = v !== 2 && id < legacy.length;
    const table = archive ? old : records;
    const before = v===2&&run?readPrior(prior,id)??table[id]:table[id],
      m = archive ? legacy[id] : missions[id],
      s = key === "nota" ? before : act(m, before, key);
    table[id] = s;
    const step = m.steps[before.step];
    const detail =
      key === "alerta" && s.alerted
        ? "Se dio la alerta y se suspendió el ensayo. La tutora siguió el protocolo de emergencia."+(id===FIRE_DRILL_ID?" "+m.result:"")
        : key === "nota"
          ? "Mi registro · " + text
          : key === "restart"
            ? "Reinicio de la práctica"
            : s.issue
              ? incidentDetails(id,s.issue).join(". ")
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
                        (s.step === (archive ? m.steps.length : closing(id))
                          ? " " + m.result
                          : "")
                      : "";
    return {
      id,
      at,
      attempt: s.tries,
      detail,
      manual: key === "nota",
      title: m.name,
      archive,
      alert: key !== "nota" && !!s.issue,
    };
  });
  return { records, rows: rows.reverse() };
}

export function journalMission(id:number, archive:boolean){return archive?legacy[id]:missions[id]}
