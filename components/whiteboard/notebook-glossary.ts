export type Concept = { title: string; description: string; detail?: string; aliases?: string; models: string[] }
const entries: [string, string, string, string?, string?][] = [
  ["dna","ARN","Ácido ribonucleico. Contiene ribosa y suele presentarse como una sola hebra.","El ARN puede plegarse y formar regiones apareadas.","ácido ribonucleico"],
  ["dna","Nucleótido","Unidad compuesta por una base nitrogenada, un azúcar y uno o más fosfatos."],
  ["dna","Antiparalelas","Hebras orientadas en sentidos opuestos, una de 5′ a 3′ y la otra de 3′ a 5′."],
  ["dna","Uracilo","Base nitrogenada del ARN que puede formar un par con adenina."],
  ["dna","Timina","Base nitrogenada del ADN que forma un par con adenina."],
  ["dna","Ribosa","Azúcar de cinco carbonos presente en el ARN."],
  ["dna","Desoxirribosa","Azúcar de cinco carbonos presente en el ADN."],
  [
    "mitosis meiosis",
    "Huso mitótico",
    "Red de fibras que ordena los cromosomas y ayuda a separarlos durante la división celular.",
    "En la mitosis, sigue las fibras doradas desde los dos polos hasta los cromosomas.",
    "huso de división huso meiótico acromático",
  ],
  [
    "mitosis meiosis",
    "Microtúbulo",
    "Tubo diminuto de proteínas que forma parte del esqueleto de la célula.",
    "Los microtúbulos del huso pueden alargarse o acortarse.",
  ],
  [
    "mitosis meiosis",
    "Cinetocoro",
    "Conjunto de proteínas donde se unen las fibras del huso a cada cromátida.",
    "Se forma en la zona del centrómero.",
  ],
  [
    "mitosis meiosis",
    "Centrosoma",
    "Región que organiza microtúbulos en las células animales.",
    "Durante la mitosis, los dos centrosomas se sitúan en polos opuestos.",
  ],
  [
    "mitosis meiosis",
    "Centrómero",
    "Región del cromosoma donde se forma el cinetocoro y se mantienen unidas las cromátidas hermanas hasta su separación.",
  ],
  [
    "mitosis meiosis dna",
    "Cromatina",
    "ADN asociado a proteínas dentro del núcleo.",
    "Se compacta al comenzar la mitosis y permite distinguir los cromosomas.",
  ],
  ["mitosis meiosis dna", "Cromosoma", "Estructura de ADN y proteínas que contiene información genética."],
  [
    "mitosis meiosis",
    "Cromátida",
    "Cada una de las dos copias de un cromosoma duplicado.",
    "En anafase de la mitosis, cada cromátida hermana pasa a ser un cromosoma independiente.",
  ],
  ["mitosis", "Mitosis", "División del núcleo que distribuye copias de los cromosomas en dos núcleos."],
  [
    "meiosis",
    "Meiosis",
    "Dos divisiones celulares después de una sola replicación del ADN que reducen a la mitad el número de juegos cromosómicos.",
  ],
  ["mitosis meiosis", "Citocinesis", "División del citoplasma que separa las células hijas."],
  [
    "mitosis meiosis",
    "Interfase",
    "Periodo entre divisiones en el que la célula crece y, durante la fase S, duplica el ADN.",
  ],
  ["mitosis meiosis", "Profase", "Etapa en la que se compactan los cromosomas y comienza a organizarse el huso."],
  ["mitosis", "Prometafase", "La envoltura nuclear se desarma y las fibras del huso se unen a los cinetocoros."],
  ["mitosis meiosis", "Metafase", "Etapa en la que los cromosomas se ordenan en el plano medio de la célula."],
  [
    "mitosis meiosis",
    "Anafase",
    "Etapa de separación hacia polos opuestos. En mitosis se separan cromátidas hermanas y en meiosis I, cromosomas homólogos.",
  ],
  [
    "mitosis meiosis",
    "Telofase",
    "Etapa en que se vuelven a formar núcleos alrededor de los grupos de cromosomas.",
  ],
  [
    "meiosis",
    "Homólogos",
    "Cromosomas de un par que llevan los mismos genes, aunque pueden tener variantes distintas.",
  ],
  [
    "dna cell cell-space",
    "ADN",
    "Molécula que almacena la información genética de las células.",
    "Sus bases se emparejan A con T y G con C.",
    "ácido desoxirribonucleico",
  ],
  [
    "cell cell-space",
    "Organelo",
    "Estructura especializada que realiza una función dentro de la célula.",
    "La mitocondria participa en la producción de ATP.",
    "orgánulo",
  ],
  ["cell cell-space", "Núcleo", "Compartimento que contiene la mayor parte del ADN de una célula eucariota."],
  [
    "osmosis",
    "Ósmosis",
    "Movimiento neto de agua a través de una membrana selectiva.",
    "A igual presión, el agua tiende a ir hacia el lado con más solutos que no pueden cruzar.",
  ],
  [
    "osmosis dilution lab-mix",
    "Soluto",
    "Sustancia disuelta en un disolvente.",
    "En agua salada, la sal es el soluto.",
  ],
  [
    "photosynthesis",
    "Fotosíntesis",
    "Proceso mediante el cual la planta usa energía de la luz para formar compuestos orgánicos a partir de CO₂.",
  ],
  [
    "photosynthesis",
    "Ciclo de Calvin",
    "Reacciones del cloroplasto que incorporan carbono del CO₂ usando ATP y NADPH para formar G3P.",
  ],
  [
    "photosynthesis",
    "Tilacoide",
    "Saco membranoso del cloroplasto donde se capta la luz y se libera oxígeno a partir del agua.",
  ],
  [
    "photosynthesis",
    "Estroma",
    "Medio interior del cloroplasto que rodea los tilacoides y donde ocurre el ciclo de Calvin.",
  ],
  ["photosynthesis", "RuBisCO", "Enzima que incorpora CO₂ a la RuBP en el ciclo de Calvin."],
  ["photosynthesis", "RuBP", "Molécula de cinco carbonos que recibe CO₂ y se regenera en el ciclo de Calvin."],
  [
    "photosynthesis",
    "3-PGA",
    "Compuesto de tres carbonos que se forma tras fijar CO₂ en el ciclo de Calvin.",
    undefined,
    "3-fosfoglicerato",
  ],
  ["photosynthesis", "G3P", "Molécula de tres carbonos que sirve para formar azúcares y regenerar RuBP."],
  ["photosynthesis", "NADPH", "Molécula que aporta electrones para la reducción en el ciclo de Calvin."],
  [
    "photosynthesis respiration",
    "ATP",
    "Molécula que transfiere energía para los procesos celulares.",
    undefined,
    "adenosín trifosfato",
  ],
  [
    "photosynthesis respiration lung",
    "Dióxido de carbono",
    "Gas que las plantas incorporan durante la fotosíntesis y que se libera en la respiración aeróbica de la glucosa.",
    undefined,
    "CO₂",
  ],
  [
    "respiration",
    "Glucólisis",
    "Serie de reacciones que transforma glucosa en piruvato en el citosol y produce ATP y NADH.",
  ],
  [
    "respiration",
    "Ciclo de Krebs",
    "Reacciones que oxidan grupos acetilo, liberan CO₂ y generan transportadores de electrones como NADH.",
  ],
  ["punnett", "Alelo", "Una de las variantes de un gen."],
  [
    "punnett",
    "Genotipo",
    "Combinación de variantes genéticas de un individuo.",
    "En un cruce, Aa representa dos alelos diferentes.",
  ],
  ["punnett", "Fenotipo", "Rasgo observable que depende del genotipo y del ambiente."],
  ["heart heart-space", "Sístole", "Fase de contracción de una cavidad del corazón para impulsar sangre."],
  ["lung", "Alvéolo", "Pequeño saco pulmonar donde se intercambian oxígeno y dióxido de carbono con la sangre."],
  ["neuron", "Sinapsis", "Zona de comunicación de una neurona con otra célula."],
  ["digestion", "Peristaltismo", "Contracciones coordinadas que impulsan el contenido del tubo digestivo."],
  ["skeleton", "Articulación", "Unión entre huesos que proporciona estabilidad y puede permitir movimiento."],
  ["motion projectile", "Velocidad", "Cambio de posición por unidad de tiempo, con dirección y sentido."],
  ["motion forces projectile gravity", "Aceleración", "Cambio de la velocidad por unidad de tiempo."],
  [
    "forces spring friction gravity",
    "Fuerza",
    "Interacción capaz de modificar el movimiento o deformar un cuerpo.",
    "La fuerza neta es la suma vectorial de las fuerzas.",
  ],
  [
    "friction",
    "Fricción",
    "Fuerza que se opone al deslizamiento relativo o a su inicio entre superficies.",
    undefined,
    "rozamiento",
  ],
  [
    "projectile quadratic",
    "Parábola",
    "Curva que describe una función cuadrática.",
    "Un lanzamiento oblicuo sin resistencia del aire y con gravedad constante sigue una parábola.",
  ],
  [
    "spring",
    "Constante elástica",
    "Medida de la rigidez de un resorte. Cuanto mayor es, más fuerza requiere la misma deformación.",
  ],
  ["pendulum wave standing trig", "Periodo", "Tiempo necesario para completar una oscilación."],
  [
    "wave interference standing trig",
    "Frecuencia",
    "Número de ciclos por unidad de tiempo.",
    "Un hercio equivale a un ciclo por segundo.",
    "Hz",
  ],
  ["interference standing", "Interferencia", "Combinación de ondas que pueden reforzarse o contrarrestarse."],
  [
    "refraction lens",
    "Refracción",
    "Cambio de velocidad de una onda al pasar a otro medio, que puede cambiar su dirección.",
  ],
  ["lens", "Foco", "Punto donde convergen rayos inicialmente paralelos al eje o del que parecen proceder."],
  [
    "circuit parallel magnetism",
    "Corriente eléctrica",
    "Cantidad de carga que atraviesa una sección por unidad de tiempo.",
    "Se mide en amperios.",
    "intensidad",
  ],
  ["circuit parallel", "Resistencia", "Oposición al paso de corriente eléctrica. Se mide en ohmios."],
  [
    "circuit parallel",
    "Voltaje",
    "Diferencia de energía potencial eléctrica por unidad de carga entre dos puntos.",
    undefined,
    "tensión eléctrica",
  ],
  ["electric-field", "Campo eléctrico", "Fuerza eléctrica por unidad de carga positiva de prueba."],
  ["gravity", "Gravedad", "Atracción entre cuerpos con masa."],
  ["magnetism", "Campo magnético", "Campo que puede ejercer fuerzas sobre cargas en movimiento e imanes."],
  ["atom molecule bonding", "Átomo", "Unidad de un elemento químico formada por un núcleo y electrones."],
  [
    "atom bonding crystal-space",
    "Ion",
    "Átomo o grupo de átomos con carga eléctrica neta.",
    undefined,
    "iones catión anión",
  ],
  ["molecule bonding", "Enlace covalente", "Unión entre átomos que comparten pares de electrones."],
  ["crystal-space", "Red cristalina", "Disposición ordenada y periódica de partículas en un cristal."],
  [
    "reaction mass-balance",
    "Reactivo limitante",
    "Reactivo que se agota primero y determina la cantidad máxima de producto.",
  ],
  [
    "mass-balance lab-density forces",
    "Masa",
    "Magnitud que mide la inercia de un cuerpo y se expresa en kilogramos.",
  ],
  ["ph neutralization", "pH", "Medida de la acidez de una disolución.", "Un pH menor indica mayor acidez."],
  ["neutralization", "Neutralización", "Reacción entre un ácido y una base."],
  ["dilution lab-mix kinetics", "Concentración", "Cantidad de soluto en una cantidad determinada de disolución."],
  ["dilution lab-mix", "Dilución", "Disminución de la concentración al añadir disolvente."],
  ["kinetics", "Cinética química", "Estudio de la rapidez de las reacciones y de los factores que la modifican."],
  ["lab-bench", "Filtración", "Separación de un sólido insoluble de un líquido mediante un material poroso."],
  ["lab-bench", "Emulsión", "Dispersión de pequeñas gotas de un líquido en otro con el que no se mezcla de manera homogénea."],
  ["atom bonding", "Ionización", "Formación de iones. Al perder electrones, un átomo queda con carga positiva."],
  ["molecule bonding", "Orden de enlace", "En un enlace covalente simple se comparte un par de electrones, en uno doble dos y en uno triple tres."],
  ["lab-bench lab-transfer", "Pipeta", "Instrumento para medir y transferir volúmenes de líquido."],
  ["lab-density lab-transfer", "Volumen", "Espacio que ocupa un cuerpo."],
  ["lab-density", "Densidad", "Masa por unidad de volumen.", "Se calcula dividiendo la masa por el volumen."],
  ["lab-heat", "Calor", "Energía transferida por una diferencia de temperatura."],
  ["lab-heat", "Calorimetría", "Medición del calor intercambiado en un proceso."],
  [
    "arithmetic fraction fraction-op",
    "Fracción",
    "Cociente entre un numerador y un denominador distinto de cero.",
  ],
  [
    "linear quadratic function trig",
    "Función",
    "Relación que asigna a cada entrada de su dominio una única salida.",
  ],
  [
    "linear tangent secant",
    "Pendiente",
    "Cambio vertical dividido por el cambio horizontal entre dos puntos con distintas abscisas.",
  ],
  ["vectors", "Vector", "Cantidad con magnitud, dirección y sentido."],
  ["equation system", "Ecuación", "Igualdad con incógnitas cuyos valores se buscan."],
  ["tangent secant", "Derivada", "Límite de la pendiente de las secantes al acercarse a un punto, cuando existe."],
  [
    "integral",
    "Integral definida",
    "Acumulación de una función en un intervalo. Puede representar el área con signo.",
  ],
  [
    "transform",
    "Homotecia",
    "Transformación que multiplica por una razón fija los vectores desde un centro hasta cada punto.",
  ],
  ["histogram dataset", "Histograma", "Gráfico de barras contiguas que agrupa datos numéricos en intervalos."],
  ["dataset", "Media aritmética", "Suma de los datos dividida por su cantidad.", undefined, "promedio"],
  ["probability", "Probabilidad", "Medida entre 0 y 1 de la posibilidad de un suceso."],
  ["section oblique", "Sección plana", "Figura obtenida al cortar un sólido con un plano."],
  ["ruler compass", "Radio", "Distancia desde el centro de una circunferencia hasta cualquiera de sus puntos."],
  ["protractor triangle", "Ángulo", "Abertura entre dos semirrectas con un origen común."],
  ["pythagoras triangle", "Hipotenusa", "Lado opuesto al ángulo recto en un triángulo rectángulo."],
]
export const glossary: Concept[] = entries.map(([models, title, description, detail, aliases]) => ({
  models: models.split(" "),
  title,
  description,
  detail,
  aliases,
}))
const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
export function findConcepts(
  kind: string,
  query: string,
  points: Pick<Concept, "title" | "description" | "detail">[] = [],
) {
  const terms = [...glossary]
  for (const point of points)
    if (!terms.some((t) => normalize(t.title) === normalize(point.title))) terms.push({ ...point, models: [kind] })
  const q = normalize(query)
  const score = (t: Concept) => {
    const title = normalize(t.title),
      names = title + " " + normalize(t.aliases || "")
    const plural = title.endsWith("r") ? title + "es" : title + "s"
    const rank = !q ? 0 : title === q || plural === q ? 0 : title.startsWith(q) ? 1 : names.includes(q) ? 2 : 4
    return rank * 2 + Number(!t.models.includes(kind))
  }
  return terms
    .map((t) => ({ t, rank: score(t) }))
    .filter((x) => x.rank < 8)
    .sort((a, b) => a.rank - b.rank || (a.rank === 0 ? 0 : a.t.title.localeCompare(b.t.title, "es")))
    .map((x) => x.t)
}
