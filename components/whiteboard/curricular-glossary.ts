import curriculum from "../../data/mineduc/meta/asignaturas_por_curso.json"

export type DictionaryLevel = keyof typeof curriculum
export type CurriculumGlossaryConcept = {
  title: string
  description: string
  aliases?: string
  detail?: string
  subjects?: string[]
  levels?: DictionaryLevel[]
  models: string[]
}
export const dictionaryLevels = Object.keys(curriculum) as DictionaryLevel[]
export function dictionarySubjects(level?: DictionaryLevel): string[] {
  const levels = level ? [level] : dictionaryLevels
  return [...new Set(levels.flatMap(key => Object.values(curriculum[key]).flat()))]
    .sort((a, b) => a.localeCompare(b, "es"))
}
type ConceptGroup = { subjects: string[]; levels: DictionaryLevel[]; models?: string[]; text: string }
const P = ["Parvularia"] as DictionaryLevel[]
const BM = ["Básica", "Media"] as DictionaryLevel[]
const M = ["Media"] as DictionaryLevel[]

// Definiciones originales, de consulta pedagógica. La clasificación se apoya
// exclusivamente en el catálogo de asignaturas que ya utiliza el Planificador.
// No asigna OA ni afirma una correspondencia oficial con un curso concreto.
// Formato por fila: término | significado | alias (opcional) | ejemplo (opcional).
const groups: ConceptGroup[] = [
{ subjects: ["Identidad y Autonomía"], levels: P, text: `
Identidad|Conjunto de características, gustos, experiencias y vínculos que permiten reconocernos como personas.
Autonomía|Capacidad creciente de tomar decisiones y realizar actividades con apoyo acorde a la edad.
Emoción|Respuesta que experimentamos ante una situación, como alegría, miedo o tristeza.
Autocuidado|Acciones que ayudan a proteger nuestro cuerpo y bienestar.
Preferencia|Elección de algo que nos gusta más que otras opciones.
Rutina|Secuencia de actividades habituales que ayuda a anticipar qué ocurrirá.
Autorregulación|Capacidad de reconocer y manejar emociones y conductas con apoyo progresivo.
` },
{ subjects: ["Convivencia y Ciudadanía"], levels: P, text: `
Convivencia|Manera de vivir y relacionarnos con otras personas en un espacio compartido.
Turno|Momento que corresponde a una persona para participar o usar algo.
Acuerdo|Decisión compartida por las personas después de conversar.
Respeto|Trato que reconoce la dignidad y las diferencias de los demás.
Empatía|Intento de comprender lo que otra persona siente o vive.
Colaboración|Trabajo conjunto para alcanzar una meta común.
Resolución pacífica|Búsqueda de soluciones a un conflicto sin hacer daño.
` },
{ subjects: ["Corporalidad y Movimiento"], levels: P, text: `
Motricidad gruesa|Movimientos que involucran grandes grupos musculares, como caminar o saltar.
Motricidad fina|Movimientos pequeños y precisos, especialmente de manos y dedos.
Esquema corporal|Reconocimiento del propio cuerpo y de sus partes.
Lateralidad|Preferencia y diferenciación de un lado del cuerpo respecto del otro.
Equilibrio corporal|Capacidad de mantener o recuperar una posición estable.
Desplazamiento corporal|Movimiento del cuerpo de un lugar a otro.
Coordinación motora|Organización de movimientos para realizar una acción de manera eficaz.
` },
{ subjects: ["Lenguaje Verbal"], levels: P, text: `
Comunicación oral|Intercambio de mensajes mediante la voz y la escucha.
Vocabulario|Conjunto de palabras que una persona conoce o utiliza.
Conversación|Intercambio de ideas, preguntas o mensajes entre personas.
Rima|Repetición de sonidos al final de dos o más palabras.
Sílaba|Unidad de pronunciación que se emite en un solo golpe de voz.|silaba
Conciencia fonológica|Capacidad de reconocer y manipular los sonidos del lenguaje oral.
Secuencia narrativa|Orden en que ocurren los hechos de una historia.
` },
{ subjects: ["Lenguajes Artísticos"], levels: P, text: `
Exploración sensorial|Descubrimiento mediante la vista, oído, olfato, gusto y tacto.
Color primario|Color que se utiliza como base en un sistema de mezcla; depende del medio.
Trazo|Marca producida al mover un instrumento sobre una superficie.
Textura visual|Apariencia de una superficie que evoca sensaciones como áspero o liso.
Expresión artística|Comunicación de ideas, emociones o experiencias mediante formas artísticas.
Juego simbólico|Juego en el que un objeto, gesto o personaje representa algo distinto de sí mismo.
Pulso musical|Sucesión regular de tiempos que sirve de referencia para organizar la música.
` },
{ subjects: ["Exploración del Entorno Natural"], levels: P, text: `
Ser vivo|Organismo que realiza procesos propios de la vida, como crecer y utilizar energía.
Semilla|Estructura de muchas plantas que contiene un embrión y puede originar otra planta.
Germinación|Inicio del desarrollo de una semilla cuando las condiciones son apropiadas.
Hábitat|Lugar y condiciones donde vive un organismo.
Clima|Patrón de las condiciones atmosféricas de una región durante periodos prolongados.
Agua|Sustancia indispensable para la vida, formada por hidrógeno y oxígeno.
Observación|Atención cuidadosa a características y cambios de algo que se quiere conocer.
` },
{ subjects: ["Comprensión del Entorno Sociocultural"], levels: P, text: `
Familia|Grupo de personas unidas por vínculos de cuidado, parentesco o afecto, con distintas formas de organización.
Comunidad|Conjunto de personas vinculadas por un lugar, intereses o relaciones compartidas.
Tradición|Práctica, relato o costumbre que se transmite entre generaciones.
Oficio|Actividad que requiere saberes y habilidades para producir bienes o prestar servicios.
Patrimonio|Bienes, conocimientos y expresiones que una comunidad reconoce y valora.
Medio de transporte|Recurso utilizado para trasladar personas o cosas entre lugares.
Servicio comunitario|Actividad que atiende necesidades de una comunidad.
` },
{ subjects: ["Pensamiento Matemático"], levels: P, text: `
Clasificación|Agrupación de objetos según una o más características.
Seriación|Ordenación de elementos siguiendo un criterio, como tamaño o longitud.
Patrón|Regularidad que permite anticipar cómo continúa una secuencia.
Correspondencia uno a uno|Asignación de un solo elemento de un conjunto a cada elemento de otro.
Conteo|Acción de enumerar elementos de manera ordenada para determinar cuántos hay.
Cantidad|Número o medida que expresa cuánto hay de algo.
Ubicación espacial|Posición de un objeto en relación con otro o con un punto de referencia.
` },
{ subjects: ["Lenguaje y Comunicación","Lengua y Literatura","Lectura y escritura especializadas","Taller de literatura"], levels: BM, text: `
Sustantivo|Palabra que nombra o designa entidades, lugares, ideas o fenómenos.|nombre
Adjetivo|Palabra que modifica un sustantivo indicando características o propiedades.
Verbo|Palabra que expresa una acción, estado o proceso y permite marcar tiempo, modo y otros rasgos.
Adverbio|Palabra que modifica un verbo, un adjetivo, otro adverbio o una oración.
Pronombre|Palabra que puede referirse a personas o entidades sin nombrarlas directamente.
Sujeto|Constituyente de la oración que, cuando está presente, concuerda con el verbo en persona y número.
Predicado|Parte de la oración que expresa lo que se dice del sujeto; su núcleo suele ser un verbo.
Sinónimo|Palabra cuyo significado es semejante al de otra en determinados contextos.
Antónimo|Palabra con un significado opuesto o contrastante al de otra en cierto contexto.
Prefijo|Elemento que se antepone a una base para formar o modificar una palabra.
Sufijo|Elemento que se añade al final de una base para formar o modificar una palabra.
Texto narrativo|Texto que relata acontecimientos organizados en una secuencia.
Texto expositivo|Texto que informa o explica un tema de manera organizada.
Texto argumentativo|Texto que presenta una posición y razones para sostenerla.
Idea principal|Información central en torno a la que se organizan otras ideas de un texto.
Conector|Palabra o expresión que indica relaciones entre partes del discurso.
Resumen|Texto breve que conserva las ideas esenciales de otro texto.
Paráfrasis|Reformulación de un mensaje con palabras propias sin alterar su sentido esencial.
Opinión|Juicio o punto de vista de una persona sobre un asunto.
Hecho|Suceso o afirmación que puede contrastarse mediante evidencia.
Hipérbole|Recurso expresivo que exagera deliberadamente una realidad.
Personificación|Recurso que atribuye acciones o cualidades humanas a seres u objetos no humanos.
Símil|Comparación explícita entre dos elementos usando un nexo, como o parecido a.
Género lírico|Conjunto de obras que elaboran una voz expresiva, frecuentemente mediante versos.
Género dramático|Conjunto de obras construidas con acciones y diálogos destinados a representación o lectura.
Verso|Unidad rítmica o gráfica de una composición poética.
Estrofa|Grupo de versos que constituye una unidad dentro de un poema.
Campo semántico|Grupo de palabras relacionadas por una parte de su significado.
` },
{ subjects: ["Lectura y escritura especializadas","Taller de literatura","Lengua y Literatura"], levels: M, text: `
Intertextualidad|Relación que un texto establece con otros textos, al evocarlos, citarlos o transformarlos.
Focalización narrativa|Perspectiva que determina qué información sobre los acontecimientos recibe el lector.
Registro lingüístico|Selección de recursos del lenguaje según el contexto, propósito y destinatario.
Modalización|Recursos del discurso que expresan grado de certeza, valoración o posición del enunciador.
Cita bibliográfica|Referencia que identifica la procedencia de conocimientos o palabras utilizados en un texto.
Revisión por pares|Evaluación crítica de un trabajo por personas con conocimientos pertinentes.
Falacia|Razonamiento engañoso o defectuoso que puede aparentar validez.
Contraargumento|Razón presentada para cuestionar una tesis o argumento.
` },
{ subjects: ["Matemática","Geometría 3D","Límites, derivadas e integrales","Probabilidades y estadística descriptiva e inferencial"], levels: BM, text: `
Número natural|Número empleado para contar elementos; según la convención se incluye o no el cero.
Número entero|Número sin parte fraccionaria; incluye positivos, negativos y cero.
Número racional|Número que puede expresarse como cociente de dos enteros con denominador diferente de cero.
Número irracional|Número real que no puede expresarse como una fracción de dos enteros.
Número decimal|Representación de un número mediante unidades y potencias de diez, con separador decimal.
Numerador|Número situado sobre la línea de una fracción que indica cuántas partes se consideran.
Denominador|Número distinto de cero que indica en cuántas partes iguales se divide la unidad en una fracción.
Adición|Operación matemática que reúne cantidades para obtener una suma.|suma
Sustracción|Operación que determina una diferencia entre cantidades.|resta
Multiplicación|Operación que, con cantidades naturales, representa sumas repetidas de un mismo número.
División|Operación inversa de la multiplicación que, cuando es posible, reparte o agrupa cantidades.
Múltiplo|Número obtenido al multiplicar otro por un entero.
Divisor|Número no nulo que divide exactamente otro número entero.
Número primo|Entero mayor que uno con exactamente dos divisores positivos: uno y él mismo.
Potencia matemática|Expresión que representa una base elevada a un exponente, como 2⁴.
Raíz cuadrada|Raíz principal no negativa de un número real no negativo; al cuadrarla se obtiene ese número.
Porcentaje|Forma de expresar una cantidad como fracción de cien.
Proporción|Igualdad entre dos razones.
Proporcionalidad directa|Relación en que el cociente entre dos cantidades vinculadas permanece constante.
Proporcionalidad inversa|Relación en que el producto entre dos cantidades no nulas permanece constante.
Incógnita|Valor desconocido que se busca determinar en una relación matemática.
Expresión algebraica|Combinación de números, variables y operaciones que representa una cantidad.
Dominio|Conjunto de entradas para las cuales se define una función.
Plano cartesiano|Sistema de representación mediante dos ejes numéricos perpendiculares.
Área|Medida de una región en unidades cuadradas.
Perímetro|Longitud del contorno de una figura plana.
Diámetro|Segmento que pasa por el centro de una circunferencia y une dos de sus puntos.
Triángulo|Polígono de tres lados.
Cuadrilátero|Polígono de cuatro lados.
Congruencia geométrica|Relación entre figuras que coinciden mediante transformaciones que conservan distancias.
Semejanza geométrica|Relación entre figuras con misma forma y dimensiones proporcionales.
Teorema de Pitágoras|En un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos.
Moda estadística|Valor o categoría de mayor frecuencia; puede no ser única.
Frecuencia relativa|Cociente entre el número de observaciones de una categoría y el total de observaciones.
Diagrama de barras|Representación mediante barras separadas cuya longitud expresa cantidades o frecuencias.
` },
{ subjects: ["Geometría 3D","Matemática"], levels: M, models:["section","oblique"], text: `
Prisma|Poliedro con dos bases poligonales congruentes y paralelas y caras laterales que son paralelogramos.
Pirámide|Poliedro con una base poligonal y caras laterales triangulares que comparten un vértice.
Cilindro|Sólido con bases circulares paralelas de igual radio y superficie lateral curva.
Esfera|Superficie cuyos puntos están a una misma distancia de un centro.
Plano|Superficie geométrica bidimensional ilimitada.
Recta secante|Recta que corta una figura en puntos distintos; en cálculo se usa para medir el cambio entre dos puntos.
Producto escalar|Operación entre vectores cuyo resultado es un escalar y depende de sus magnitudes y ángulo.
Producto vectorial|Operación en tres dimensiones que produce un vector perpendicular a los dos vectores originales.
` },
{ subjects: ["Límites, derivadas e integrales","Matemática"], levels: M, models:["tangent","secant","integral","function"], text: `
Límite matemático|Valor al que tiende una función o sucesión al aproximarse su variable a un punto o al infinito.
Continuidad|Propiedad de una función cuyo límite en un punto coincide con su valor allí.
Tasa de cambio|Medida de cuánto varía una cantidad respecto de otra.
Recta tangente|Recta que tiene la pendiente instantánea de una curva en un punto cuando esta está definida.
Primitiva|Función cuya derivada coincide con una función dada.|antiderivada
Integral indefinida|Familia de primitivas de una función, expresada con una constante de integración.
Máximo local|Valor de una función que no es menor que los valores cercanos de su dominio.
Mínimo local|Valor de una función que no es mayor que los valores cercanos de su dominio.
` },
{ subjects: ["Probabilidades y estadística descriptiva e inferencial","Matemática"], levels: M, models:["probability","dataset","histogram"], text: `
Población estadística|Conjunto completo de unidades sobre las cuales interesa investigar.
Muestra estadística|Subconjunto de la población utilizado para obtener información.
Muestreo aleatorio|Método de selección que usa mecanismos de azar con probabilidades definidas.
Sesgo de selección|Distorsión producida cuando la selección de datos no representa adecuadamente lo que se quiere estudiar.
Variable aleatoria|Función que asigna un valor numérico a cada posible resultado de un experimento aleatorio.
Distribución normal|Distribución continua simétrica determinada por su media y su varianza.
Distribución binomial|Distribución del número de éxitos en un número fijo de ensayos independientes con la misma probabilidad de éxito.
Intervalo de confianza|Intervalo calculado mediante un procedimiento con cobertura especificada al repetir el muestreo.
Probabilidad condicional|Probabilidad de un suceso dado que se sabe que ha ocurrido otro con probabilidad positiva.
Independencia estadística|Relación en la que conocer un suceso no cambia la probabilidad del otro.
Varianza|Promedio de las desviaciones cuadráticas respecto de la media para una población; existen estimadores muestrales.
` },
{ subjects: ["Ciencias Naturales","Biología","Biología celular y molecular","Biología de los ecosistemas","Ciencias para la Ciudadanía","Ciencias de la salud"], levels: BM, text: `
Célula|Unidad estructural y funcional básica de los seres vivos.
Membrana plasmática|Barrera selectiva que delimita la célula y regula intercambios con su entorno.
Citoplasma|Contenido celular situado entre la membrana plasmática y el núcleo, cuando existe.
Ribosoma|Complejo que participa en la síntesis de proteínas.
Mitocondria|Organelo eucariota donde ocurren procesos de respiración celular y producción de ATP.
Cloroplasto|Organelo de plantas y algas donde tiene lugar la fotosíntesis.
Pared celular|Cubierta externa que proporciona soporte y protección en plantas, hongos y muchas otras células.
Vacuola|Compartimento membranoso que puede almacenar sustancias y ayudar a regular el agua celular.
Tejido|Conjunto organizado de células y componentes extracelulares que desempeñan funciones relacionadas.
Órgano|Estructura formada por distintos tejidos que realiza funciones específicas.
Organismo unicelular|Ser vivo constituido por una única célula.
Organismo multicelular|Ser vivo formado por múltiples células.
Respiración celular|Conjunto de procesos que permiten obtener energía utilizable a partir de nutrientes.
Cadena alimentaria|Secuencia que representa la transferencia de materia y energía cuando unos organismos consumen a otros.|cadena trófica
Productor|Organismo que sintetiza materia orgánica a partir de sustancias inorgánicas usando una fuente de energía.
Consumidor|Organismo que obtiene materia y energía a partir de otros organismos o sus productos.
Descomponedor|Organismo que transforma restos orgánicos y contribuye al reciclaje de nutrientes.
Población biológica|Conjunto de organismos de la misma especie que habitan un área durante un periodo determinado.
Comunidad ecológica|Conjunto de poblaciones de distintas especies que interactúan en un lugar.
Nicho ecológico|Conjunto de condiciones, recursos e interacciones que caracterizan la forma de vida de una especie.
Adaptación biológica|Rasgo heredable cuya presencia puede favorecer supervivencia o reproducción en un ambiente determinado.
Contaminación|Introducción o acumulación de agentes que pueden alterar negativamente el ambiente.
Ciclo del agua|Circulación del agua entre atmósfera, superficie, subsuelo y seres vivos.
Evaporación|Paso de moléculas de un líquido a la fase gaseosa desde su superficie.
Condensación|Cambio de estado de gas a líquido.
Precipitación atmosférica|Agua que cae desde la atmósfera en forma líquida o sólida.
Ciclo del carbono|Intercambio de carbono entre seres vivos, atmósfera, océanos y materiales geológicos.
` },
{ subjects: ["Biología","Biología celular y molecular","Ciencias de la salud"], levels: M, models:["cell","dna","mitosis","meiosis","punnett"], text: `
Gen|Secuencia de ADN que contribuye a la producción de un ARN funcional o una proteína.
Mutación|Cambio en la secuencia del material genético.
Replicación del ADN|Proceso mediante el cual se producen copias del ADN antes de la división celular.
Transcripción genética|Síntesis de ARN usando una secuencia de ADN como molde.
Traducción genética|Síntesis de proteínas en ribosomas a partir de la información de un ARN mensajero.
Codón|Triplete de nucleótidos del ARN que especifica un aminoácido o señal de terminación.
Proteína|Biomolécula formada por una o más cadenas de aminoácidos.
Lípido|Grupo diverso de moléculas biológicas poco solubles en agua, con funciones energéticas, estructurales y de señalización.
Carbohidrato|Familia de compuestos que incluye azúcares, almidones y polisacáridos con funciones energéticas o estructurales.
Apoptosis|Proceso regulado de muerte celular con funciones en desarrollo y mantenimiento de tejidos.
Dominancia genética|Relación en la que, para un carácter concreto, un alelo determina el fenotipo del heterocigoto.
Homocigoto|Individuo o célula diploide con dos alelos iguales en un locus determinado.
Heterocigoto|Individuo o célula diploide con dos alelos diferentes en un locus determinado.
Difusión|Movimiento neto de partículas desde regiones de mayor concentración hacia regiones de menor concentración.
Transporte activo|Transporte de sustancias a través de una membrana que requiere energía y puede ir contra un gradiente.
` },
{ subjects: ["Biología de los ecosistemas","Ciencias para la Ciudadanía","Ciencias Naturales","Geografía, territorio y desafíos socioambientales"], levels: M, text: `
Sucesión ecológica|Cambio de la composición y estructura de una comunidad biológica a través del tiempo.
Capacidad de carga|Tamaño poblacional que un ambiente puede sostener a largo plazo bajo determinadas condiciones.
Mutualismo|Interacción entre especies en la que ambas obtienen beneficio.
Comensalismo|Interacción donde una especie obtiene beneficio y la otra no presenta un efecto apreciable.
Parasitismo|Interacción en que un organismo obtiene recursos de otro y le ocasiona un perjuicio.
Efecto invernadero|Retención parcial de radiación infrarroja por gases atmosféricos que influye en la temperatura terrestre.
Cambio climático|Variación duradera de los patrones climáticos; el calentamiento actual se debe principalmente a emisiones humanas.
Gestión de residuos|Conjunto de medidas para reducir, reutilizar, tratar y disponer materiales desechados.
Restauración ecológica|Proceso de apoyo a la recuperación de un ecosistema degradado.
` },
{ subjects: ["Ciencias de la salud","Ciencias para la Ciudadanía","Ciencias Naturales","Biología"], levels: M, text: `
Sistema inmunitario|Red de células, tejidos y moléculas que detecta amenazas y participa en la defensa del organismo.
Antígeno|Sustancia o estructura reconocida por componentes específicos del sistema inmunitario.
Anticuerpo|Proteína capaz de reconocer y unirse selectivamente a un antígeno.
Vacunación|Administración de una vacuna para inducir protección inmunitaria contra enfermedades determinadas.
Patógeno|Agente capaz de causar enfermedad en un hospedador susceptible.
Enfermedad infecciosa|Alteración de la salud causada por agentes infecciosos.
Epidemiología|Disciplina que estudia la distribución y determinantes de eventos de salud en poblaciones.
Prevención|Medidas destinadas a reducir la probabilidad o consecuencias de eventos perjudiciales para la salud.
Nutrición|Procesos por los cuales el organismo obtiene, transforma y utiliza nutrientes.
Salud pública|Conjunto de acciones colectivas para proteger y mejorar la salud de una población.
` },
{ subjects:["Física","Ciencias Naturales","Ciencias para la Ciudadanía"], levels: BM, text: `
Movimiento|Cambio de posición de un cuerpo respecto de un sistema de referencia a lo largo del tiempo.
Rapidez|Magnitud escalar que expresa distancia recorrida por unidad de tiempo.
Desplazamiento|Vector que une la posición inicial con la posición final de un cuerpo.
Inercia|Propiedad por la que un cuerpo conserva su estado de reposo o movimiento rectilíneo uniforme si la fuerza neta es cero.
Energía cinética|Energía asociada al movimiento de un cuerpo.
Energía potencial|Energía asociada a la configuración de un sistema y sus interacciones.
Energía mecánica|Suma de las energías cinética y potencial pertinentes de un sistema.
Peso físico|Fuerza gravitatoria que actúa sobre un cuerpo.
Presión|Fuerza normal ejercida por unidad de superficie.
Onda|Perturbación que se propaga transportando energía.
Amplitud|Máxima desviación respecto de una posición de equilibrio o valor medio en una oscilación.
Sonido|Onda mecánica que se propaga por un medio material y puede producir una sensación auditiva.
Reflexión|Cambio de dirección de una onda al encontrarse con una superficie, retornando al medio de origen.
Temperatura|Magnitud que caracteriza el estado térmico de un sistema.
Conducción térmica|Transferencia de energía térmica mediante interacciones entre regiones en contacto.
Convección|Transferencia de energía térmica asociada al movimiento de un fluido.
Radiación térmica|Transferencia de energía mediante ondas electromagnéticas emitidas por materia.
Circuito eléctrico|Conjunto conectado de elementos por el que puede circular corriente eléctrica si existe un camino cerrado.
Carga eléctrica|Propiedad física responsable de interacciones eléctricas.
` },
{ subjects:["Física"], levels:M, models:["motion","forces","gravity","pendulum","wave"], text: `
Ley de Hooke|Para un resorte ideal dentro de su régimen elástico, la fuerza restauradora es proporcional y opuesta a la deformación.
Segunda ley de Newton|En un sistema de referencia inercial, la fuerza neta equivale a la tasa de cambio del momento lineal.
Impulso|Integral de una fuerza respecto del tiempo, igual al cambio de momento lineal.
Principio de conservación de la energía|La energía total de un sistema aislado permanece constante aunque cambie de forma.
Resonancia|Aumento de la respuesta oscilatoria cuando una excitación se aproxima a una frecuencia natural.
Efecto Doppler|Cambio en la frecuencia observada de una onda debido al movimiento relativo de fuente y observador.
Difracción|Propagación de ondas alrededor de bordes o a través de aberturas, notable cuando sus tamaños son comparables a la longitud de onda.
Ley de Ohm|Para un conductor óhmico a condiciones constantes, voltaje, corriente y resistencia se relacionan mediante V = IR.
` },
{ subjects:["Química","Ciencias Naturales","Ciencias para la Ciudadanía"], levels: BM, text: `
Materia|Aquello que posee masa y ocupa espacio en el estudio macroscópico.
Elemento químico|Conjunto de átomos con el mismo número de protones en el núcleo.
Compuesto químico|Sustancia formada por elementos combinados en proporciones definidas.
Mezcla homogénea|Mezcla de composición uniforme a la escala considerada.
Mezcla heterogénea|Mezcla cuya composición no es uniforme a la escala considerada.
Disolución|Mezcla homogénea de dos o más sustancias.|solución química
Disolvente|Componente de una disolución que actúa como medio donde se disuelve el soluto.|solvente
Cambio físico|Transformación que no modifica la identidad química de las sustancias.
Cambio químico|Transformación en la que se forman sustancias con composición o estructura química diferente.
Reacción química|Proceso de transformación de reactivos en productos mediante reorganización de átomos y enlaces.
Reactivo|Sustancia que participa como material inicial de una reacción.
Producto químico|Sustancia que se forma como resultado de una reacción.
Fusión|Cambio de estado de sólido a líquido.
Solidificación|Cambio de estado de líquido a sólido.
Sublimación|Cambio directo de estado de sólido a gas.
Destilación|Separación basada en diferencias de volatilidad de los componentes.
Decantación|Separación mediante la sedimentación o separación de fases por diferencias de densidad.
Ácido|Sustancia que, según la teoría de Brønsted-Lowry, puede donar protones.
Base química|Sustancia que, según la teoría de Brønsted-Lowry, puede aceptar protones.
` },
{ subjects:["Química"], levels:M, models:["atom","bonding","reaction","kinetics","ph"], text: `
Número atómico|Número de protones del núcleo de un átomo.
Número másico|Suma de protones y neutrones en el núcleo de un isótopo.
Isótopo|Átomo de un elemento con número de neutrones distinto al de otros átomos del mismo elemento.
Enlace iónico|Atracción electrostática entre iones de carga opuesta.
Enlace metálico|Interacción que mantiene unidos átomos metálicos mediante electrones deslocalizados.
Geometría molecular|Disposición espacial de los átomos que constituyen una molécula.
Polaridad molecular|Distribución desigual de carga eléctrica que origina un momento dipolar neto.
Oxidación|Pérdida de electrones o aumento del número de oxidación.
Reducción química|Ganancia de electrones o disminución del número de oxidación.
Energía de activación|Barrera energética que influye en la rapidez de una reacción.
Enlace de hidrógeno|Interacción atractiva que involucra un hidrógeno enlazado a un átomo electronegativo y otra región con electrones disponibles.
Solubilidad|Cantidad máxima de soluto que puede disolverse en condiciones determinadas de temperatura y presión.
Ley de conservación de la masa|En una transformación química macroscópica ordinaria, la masa de un sistema cerrado permanece constante.
Grupo funcional|Conjunto de átomos que confiere comportamientos químicos característicos a una molécula orgánica.
Isomería|Existencia de compuestos con igual fórmula molecular pero diferente estructura o disposición espacial.
` },
{ subjects:["Historia, Geografía y Cs. Sociales","Comprensión histórica del presente","Chile y la Región Latinoamericana","Mundo Global"], levels:BM, text: `
Cronología|Organización de hechos según su orden temporal.
Periodo histórico|Tramo del tiempo identificado mediante criterios que permiten estudiar procesos y cambios.
Cambio histórico|Transformación de aspectos sociales, políticos, económicos o culturales a través del tiempo.
Continuidad histórica|Permanencia de prácticas, instituciones o características a través de periodos de cambio.
Civilización|Forma de organización social compleja con instituciones, conocimientos y prácticas culturales desarrollados.
Migración|Desplazamiento de personas que cambian su lugar habitual de residencia.
Colonización|Establecimiento y control de poblaciones, territorios o recursos por grupos provenientes de otro lugar.
Independencia política|Proceso o condición mediante la cual una comunidad se libera de una autoridad externa y ejerce soberanía propia.
Revolución|Transformación profunda de estructuras políticas, sociales, económicas o culturales.
Industrialización|Proceso de expansión de la producción industrial, asociado a cambios tecnológicos, sociales y económicos.
Estado|Organización política que ejerce autoridad sobre una población en un territorio determinado.
Nación|Comunidad que comparte vínculos de pertenencia, historia, identidad o aspiraciones colectivas.
Territorio|Espacio apropiado, organizado o administrado por actores sociales y políticos.
Identidad cultural|Sentidos de pertenencia vinculados con prácticas, experiencias y expresiones culturales compartidas.
Globalización|Intensificación de las conexiones e intercambios entre sociedades a escala mundial.
Multiculturalidad|Presencia de distintas culturas en un mismo espacio o sociedad.
Memoria histórica|Prácticas de construcción y transmisión de recuerdos colectivos acerca del pasado.
` },
{ subjects:["Geografía, territorio y desafíos socioambientales","Historia, Geografía y Cs. Sociales","Mundo Global"], levels:BM, text: `
Mapa|Representación seleccionada de características de un espacio mediante símbolos y convenciones.
Relieve|Conjunto de formas y elevaciones de la superficie terrestre.
Cordillera|Conjunto de montañas enlazadas que forman un sistema de relieve.
Cuenca hidrográfica|Área cuyos escurrimientos superficiales drenan hacia una salida común.
Recurso natural|Componente de la naturaleza aprovechado por las sociedades para satisfacer necesidades.
Urbanización|Proceso de crecimiento de áreas urbanas y de la proporción de población que vive en ellas.
Densidad poblacional|Cantidad de habitantes por unidad de superficie.
Riesgo socioambiental|Posibilidad de daños derivados de la interacción entre amenazas, exposición y vulnerabilidad.
Vulnerabilidad|Condiciones que hacen a una persona, grupo o sistema más susceptible a sufrir daños.
Desarrollo sostenible|Desarrollo que busca satisfacer necesidades presentes sin comprometer las posibilidades de generaciones futuras.
` },
{ subjects:["Educación Ciudadana","Participación y argumentación en democracia","Historia, Geografía y Cs. Sociales","Chile y la Región Latinoamericana","Filosofía política"], levels:BM, text: `
Derechos humanos|Derechos inherentes a todas las personas por su dignidad, sin discriminación.
Constitución|Norma fundamental que organiza el Estado y establece principios y derechos.
Estado de derecho|Principio según el cual autoridades y personas están sometidas a normas públicas y controles establecidos.
Separación de poderes|Distribución de funciones estatales entre órganos con mecanismos de equilibrio y control.
Sufragio|Ejercicio del derecho a participar mediante voto en procesos electorales.
Participación ciudadana|Intervención de personas y organizaciones en decisiones y asuntos públicos.
Deliberación|Intercambio razonado de perspectivas antes de adoptar una decisión colectiva.
Pluralismo|Reconocimiento y valoración de la coexistencia de diversas ideas e identidades.
Representación política|Mecanismo por el que personas elegidas o designadas actúan en nombre de una comunidad.
Política pública|Conjunto de decisiones y acciones institucionales destinadas a abordar asuntos de interés colectivo.
` },
{ subjects:["Economía y sociedad","Historia, Geografía y Cs. Sociales","Mundo Global"], levels:M, text: `
Escasez económica|Situación en la que los recursos disponibles son limitados frente a las necesidades y deseos.
Costo de oportunidad|Valor de la mejor alternativa a la que se renuncia al tomar una decisión.
Oferta|Cantidades de un bien o servicio que los vendedores están dispuestos a ofrecer a distintos precios.
Demanda|Cantidades de un bien o servicio que los compradores están dispuestos y pueden adquirir a distintos precios.
Inflación|Aumento sostenido del nivel general de precios en una economía.
Producto interno bruto|Valor de los bienes y servicios finales producidos dentro de un territorio durante un periodo.|PIB
Impuesto|Tributo exigido por autoridad pública conforme a las normas aplicables.
Externalidad|Efecto de una actividad sobre terceros que no se refleja plenamente en su precio.
Presupuesto|Plan que organiza ingresos y gastos previstos durante un periodo.
` },
{ subjects:["Filosofía","Filosofía política","Seminario de filosofía","Estética"], levels:M, text: `
Ética|Rama de la filosofía que reflexiona sobre las acciones humanas y sus fundamentos normativos.
Epistemología|Estudio filosófico del conocimiento, su alcance y justificación.
Ontología|Rama filosófica que estudia el ser y las categorías de lo que existe.
Lógica|Disciplina que estudia principios y formas del razonamiento válido.
Premisa|Proposición que se ofrece como apoyo para una conclusión.
Validez lógica|Propiedad de un argumento deductivo en que no pueden ser verdaderas las premisas y falsa la conclusión.
Dilema moral|Situación en que obligaciones o valores parecen entrar en conflicto al elegir una acción.
Libertad política|Posibilidad de participar o actuar en asuntos públicos sin dominación o restricciones arbitrarias.
Justicia|Concepto normativo referido al trato debido, derechos y distribución de beneficios y cargas.
Estética filosófica|Reflexión filosófica sobre la experiencia sensible, el arte, el gusto y la belleza.
Juicio estético|Valoración de una obra o experiencia desde criterios relacionados con percepción, sensibilidad o arte.
` },
{ subjects:["Tecnología","Pensamiento computacional y programación"], levels:BM, text: `
Diseño tecnológico|Proceso de concebir y representar una solución para una necesidad o problema.
Requisito|Condición que una solución debe cumplir para satisfacer una necesidad.
Material|Sustancia que puede utilizarse para construir, fabricar o transformar objetos.
Herramienta|Objeto o recurso que facilita realizar una tarea.
Proceso productivo|Conjunto ordenado de actividades destinadas a generar un bien o servicio.
Evaluación tecnológica|Análisis del desempeño, ventajas, limitaciones e impactos de una solución.
Entrada de datos|Información recibida por un sistema para ser procesada.
Salida de datos|Información o resultado producido por un sistema.
Pseudocódigo|Descripción de un algoritmo mediante instrucciones legibles sin depender de un lenguaje de programación concreto.
Diagrama de flujo|Representación gráfica de pasos, decisiones y relaciones de un proceso.
Variable informática|Nombre asociado a un valor que puede utilizarse y modificarse en un programa.
Condicional|Estructura de control que permite ejecutar instrucciones según se cumpla una condición.
Bucle|Estructura que repite instrucciones mientras se cumple una condición o según una cantidad de iteraciones.
Función informática|Bloque reutilizable de instrucciones que puede recibir argumentos y devolver resultados.
Depuración|Proceso de localizar, comprender y corregir errores de un programa.
Abstracción computacional|Representación de detalles esenciales de un problema, omitiendo otros que no son necesarios para una tarea.
Datos personales|Información que se relaciona con una persona identificada o identificable.
Ciberseguridad|Prácticas destinadas a proteger sistemas, redes y datos frente a incidentes y accesos indebidos.
Accesibilidad digital|Diseño de contenidos y herramientas para que puedan ser utilizados por personas con diversas necesidades.
Huella digital|Rastro de información que resulta de la actividad de una persona en entornos digitales.
` },
{ subjects:["Inglés"], levels:BM, text: `
Noun|Sustantivo en inglés, palabra que designa una persona, lugar, cosa o idea.|sustantivo inglés
Adjective|Adjetivo en inglés; describe o caracteriza un sustantivo.|adjetivo inglés
Verb|Verbo en inglés; expresa acción, estado o proceso.|verbo inglés
Personal pronoun|Pronombre personal en inglés, como I, you, he, she, it, we y they.|pronombre personal
Present simple|Tiempo verbal para hábitos, hechos generales y estados actuales; en tercera persona singular afirmativa suele añadirse -s o -es.|presente simple
Present continuous|Estructura be + verbo en -ing usada, entre otros casos, para acciones en progreso.|presente continuo
Past simple|Tiempo verbal que suele expresar acciones o situaciones terminadas en el pasado.|pasado simple
Future with will|Construcción will + verbo base utilizada, entre otros usos, para predicciones y decisiones.|futuro con will
Question word|Palabra interrogativa, como what, where, when, who o why.|palabra interrogativa
Preposition|Preposición; palabra usada para expresar relaciones de tiempo, lugar, dirección u otras.|preposición inglesa
Countable noun|Sustantivo que puede contarse en unidades y normalmente tiene forma plural.|sustantivo contable
Uncountable noun|Sustantivo que normalmente no se cuenta en unidades sin un cuantificador o unidad de medida.|sustantivo incontable
Comparative|Forma o construcción que compara dos características, como taller o more interesting.|comparativo
Superlative|Forma o construcción que indica un extremo dentro de un grupo, como tallest o most interesting.|superlativo
Modal verb|Verbo auxiliar que expresa significados como posibilidad, capacidad u obligación: can, might, must.|verbo modal
Reading comprehension|Comprensión de textos escritos mediante identificación e interpretación de sentidos.|comprensión lectora en inglés
Listening comprehension|Comprensión de mensajes orales escuchados.|comprensión auditiva
` },
{ subjects:["Inglés"], levels:M, text: `
Present perfect|Construcción have o has + participio pasado que relaciona situaciones pasadas con el presente.|presente perfecto
Past continuous|Construcción was o were + verbo en -ing para acciones que estaban en progreso en un momento pasado.|pasado continuo
Passive voice|Construcción que suele destacar la persona o elemento afectado por una acción, con be y participio pasado.|voz pasiva
Conditional sentence|Oración que expresa una condición y una posible consecuencia.|oración condicional
Relative clause|Cláusula que aporta información sobre un antecedente, frecuentemente con who, which o that.|cláusula relativa
Reported speech|Forma de informar palabras o ideas de otra persona sin necesariamente repetirlas de manera literal.|estilo indirecto
Connective|Palabra o expresión que conecta ideas, como however, therefore o because.|conector en inglés
` },
{ subjects:["Artes Visuales","Artes visuales, audiovisuales y multimediales","Diseño y arquitectura","Estética"], levels:BM, text: `
Línea visual|Trazo o elemento gráfico que marca una dirección, límite o recorrido.
Forma visual|Configuración perceptible delimitada por líneas, superficies, colores u otros elementos.
Volumen escultórico|Percepción o construcción de una forma que ocupa espacio tridimensional.
Contraste visual|Diferencia apreciable entre elementos, por ejemplo de luminosidad, color o tamaño.
Paleta cromática|Conjunto seleccionado de colores que se utiliza en una obra o diseño.
Claroscuro|Uso del contraste entre luces y sombras para representar volumen, profundidad o dramatismo.
Punto de fuga|Punto de una representación en perspectiva al que parecen converger líneas paralelas del espacio.
Collage|Técnica de creación mediante combinación y adhesión de materiales o fragmentos distintos.
Grabado|Técnica de producción de imágenes mediante transferencia desde una matriz.
Escultura|Creación artística que organiza materiales o formas en tres dimensiones.
Fotografía|Producción de imágenes mediante registro de luz.
Encuadre|Selección de los límites del campo visual representado en una imagen.
Storyboard|Secuencia de cuadros que anticipa planos, acciones o cambios visuales de una pieza audiovisual.
Montaje audiovisual|Organización y combinación de imágenes, planos y sonidos para construir una secuencia.
Plano arquitectónico|Representación gráfica a escala de un espacio o construcción con convenciones técnicas.
Maqueta|Representación física o digital de un proyecto, frecuentemente a escala reducida.
Ergonomía|Disciplina que adapta productos, tareas y entornos a las capacidades y necesidades humanas.
` },
{ subjects:["Diseño y arquitectura","Artes visuales, audiovisuales y multimediales"], levels:M, text: `
Planta arquitectónica|Representación horizontal de un edificio o espacio mediante un corte convencional.
Alzado|Representación de una cara vertical de una construcción.
Sección arquitectónica|Representación de una construcción cortada por un plano para observar su interior.
Composición tipográfica|Organización de texto considerando jerarquía, tamaño, separación y legibilidad.
Jerarquía visual|Distribución de elementos que guía la atención mediante diferencias perceptivas.
Resolución de imagen|Cantidad de muestras o píxeles que componen una imagen digital, según la dimensión considerada.
` },
{ subjects:["Música","Creación y composición musical","Interpretación musical"], levels:BM, text: `
Melodía|Sucesión organizada de alturas y duraciones percibida como una unidad musical.
Armonía|Organización y relación de sonidos simultáneos en el contexto musical.
Compás|Agrupación métrica de pulsos que organiza una parte de la música.
Tempo|Velocidad del pulso musical.
Intensidad sonora|Potencia sonora que atraviesa una unidad de área, relacionada con la percepción de volumen.
Dinámica musical|Variaciones de intensidad interpretativa durante una obra.
Altura musical|Cualidad por la que un sonido se percibe más grave o más agudo.
Duración musical|Tiempo durante el cual se mantiene un sonido o silencio.
Pentagrama|Conjunto de cinco líneas y cuatro espacios donde se escriben símbolos musicales.
Acorde|Conjunto de alturas que se interpretan o entienden en relación armónica.
Escala musical|Sucesión ordenada de alturas según un sistema musical.
Intervalo musical|Distancia entre dos alturas.
Improvisación|Creación e interpretación musical realizada en el momento.
Forma musical|Organización de secciones y relaciones dentro de una pieza.
Partitura|Representación escrita de información destinada a guiar la interpretación de música.
` },
{ subjects:["Danza","Expresión corporal","Interpretación y creación en danza"], levels:M, text: `
Coreografía|Organización intencionada de movimientos en el tiempo y el espacio.
Espacio escénico|Área en la que se desarrolla una acción performativa o representación.
Kinesfera|Espacio personal alcanzable con los movimientos del cuerpo sin trasladar su base de apoyo.
Nivel corporal|Altura relativa de una acción corporal respecto del suelo.
Peso del movimiento|Cualidad expresiva relacionada con la sensación de fuerza, levedad o gravedad del gesto.
Frase de movimiento|Secuencia de movimientos que forma una unidad expresiva.
Improvisación corporal|Construcción de acciones corporales en el momento a partir de estímulos o decisiones.
` },
{ subjects:["Teatro","Interpretación y creación en teatro","Expresión corporal"], levels:M, text: `
Personaje|Figura que realiza acciones o participa en la situación de una obra.
Conflicto dramático|Tensión entre objetivos, fuerzas o circunstancias que impulsa la acción teatral.
Acotación|Indicación escrita sobre acciones, gestos, espacio o condiciones de representación.
Diálogo dramático|Intercambio verbal entre personajes dentro de una obra.
Monólogo|Discurso sostenido de un personaje, sin intercambio verbal inmediato con otros.
Puesta en escena|Organización de actuación, espacio, objetos, iluminación, sonido y otros recursos para representar una obra.
Escenografía|Conjunto de elementos que configura el ambiente visual y espacial de una representación.
Improvisación teatral|Construcción de una acción dramática sin un texto previo completamente determinado.
` },
{ subjects:["Educación Física y Salud","Educación Física y Salud 1","Educación Física y Salud 2","Ciencias del ejercicio físico y deportivo","Promoción de estilos de vida activos y saludables"], levels:BM, text: `
Actividad física|Movimiento corporal producido por músculos esqueléticos que aumenta el gasto energético.
Ejercicio físico|Actividad física planificada y repetida destinada a mejorar o mantener la condición física.
Fuerza muscular|Capacidad neuromuscular para ejercer tensión y producir o resistir fuerza.
Flexibilidad|Capacidad de realizar movimientos con amplitud articular adecuada.
Resistencia muscular|Capacidad de sostener o repetir contracciones musculares durante una tarea.
Agilidad|Capacidad de cambiar posición o dirección del cuerpo con control y rapidez.
Velocidad de reacción|Rapidez con que comienza una respuesta motora ante un estímulo.
Hidratación|Mantenimiento del equilibrio de agua corporal mediante aportes y pérdidas.
Recuperación física|Procesos que permiten restablecer capacidades y condiciones corporales tras una actividad.
Juego limpio|Conducta deportiva basada en respeto, honestidad y cumplimiento de acuerdos y reglas.
Sedentarismo|Conducta en vigilia de bajo gasto energético, habitualmente sentada, reclinada o acostada.
` },
{ subjects:["Ciencias del ejercicio físico y deportivo","Promoción de estilos de vida activos y saludables","Educación Física y Salud 1","Educación Física y Salud 2"], levels:M, text: `
Capacidad cardiorrespiratoria|Aptitud de los sistemas circulatorio y respiratorio para aportar oxígeno durante actividad sostenida.
Consumo máximo de oxígeno|Mayor tasa de utilización de oxígeno que el organismo puede alcanzar durante ejercicio intenso.|VO2 máx
Sobrecarga progresiva|Aumento planificado y gradual del estímulo de entrenamiento según la adaptación y recuperación.
Principio de especificidad|Las adaptaciones al entrenamiento dependen en parte del tipo de actividad practicada.
Dosis de ejercicio|Combinación de frecuencia, intensidad, duración y tipo de ejercicio.
Percepción del esfuerzo|Valoración subjetiva de la intensidad de una actividad por quien la realiza.
` },
{ subjects:["Orientación","Educación Ciudadana"], levels:BM, text: `
Autoestima|Valoración que una persona desarrolla sobre sí misma.
Autoconocimiento|Reconocimiento reflexivo de capacidades, emociones, intereses y necesidades propias.
Asertividad|Comunicación clara y respetuosa de opiniones, necesidades o límites.
Escucha activa|Atención a lo que comunica otra persona, procurando comprender antes de responder.
Consentimiento|Acuerdo libre, informado y específico que puede retirarse; el silencio no equivale a consentimiento.
Límite personal|Condición que una persona establece para proteger su bienestar y guiar sus relaciones.
Conflicto interpersonal|Situación de desacuerdo o tensión entre personas.
Red de apoyo|Personas y servicios a los que se puede recurrir ante una necesidad.
Proyecto de vida|Proceso de reflexión y planificación de metas personales y alternativas futuras.
Toma de decisiones|Proceso de valorar alternativas y consecuencias para adoptar una elección.
Inclusión|Acciones que reducen barreras y favorecen la participación de personas con distintas características.
` },
]

export const curricularConcepts: CurriculumGlossaryConcept[] = groups.flatMap(group =>
  group.text.trim().split("\n").map(row => {
    const [title, description, aliases, detail] = row.split("|").map(value => value.trim())
    return {
      title, description, aliases: aliases || undefined, detail: detail || undefined,
      subjects: group.subjects, levels: group.levels, models: group.models ?? ["general"],
    }
  })
)

const legacyGroups: { subjects: string[]; levels: DictionaryLevel[]; models?: string[]; titles?: string[] }[] = [
  { subjects: ["Matemática","Geometría 3D","Límites, derivadas e integrales","Probabilidades y estadística descriptiva e inferencial"], levels: BM,
    models: ["arithmetic","fraction","fraction-op","linear","quadratic","trig","vectors","equation","tangent","integral","secant","transform","histogram","probability","section","system","dataset","function","oblique","ruler","compass","protractor","triangle","pythagoras"],
    titles: ["Desviación estándar","Mediana","Cuartil","Correlación"] },
  { subjects: ["Física","Ciencias Naturales","Ciencias para la Ciudadanía"], levels: BM,
    models: ["motion","projectile","forces","gravity","spring","friction","pendulum","wave","interference","standing","refraction","lens","circuit","parallel","electric-field","magnetism"],
    titles: ["Momento lineal","Trabajo mecánico","Potencia","Longitud de onda"] },
  { subjects: ["Química","Ciencias Naturales","Ciencias para la Ciudadanía"], levels: M,
    models: ["atom","molecule","bonding","crystal-space","reaction","mass-balance","lab-mix","ph","neutralization","kinetics","lab-bench","lab-transfer","lab-density","lab-heat","dilution"],
    titles: ["Estequiometría","Mol","Catalizador","Electronegatividad","Equilibrio químico","Molaridad","Entalpía"] },
  { subjects: ["Biología","Biología celular y molecular","Ciencias Naturales","Ciencias de la salud","Ciencias para la Ciudadanía"], levels: M,
    models: ["dna","cell","cell-space","mitosis","meiosis","osmosis","photosynthesis","respiration","punnett","heart","heart-space","lung","neuron","digestion","skeleton"],
    titles: ["Homeostasis","Selección natural","Enzima"] },
  { subjects: ["Biología de los ecosistemas","Geografía, territorio y desafíos socioambientales","Ciencias Naturales","Biología","Ciencias para la Ciudadanía"], levels: BM,
    titles: ["Ecosistema","Biodiversidad"] },
  { subjects: ["Lenguaje y Comunicación","Lengua y Literatura","Lectura y escritura especializadas","Taller de literatura","Participación y argumentación en democracia"], levels: BM,
    titles: ["Argumentación","Inferencia","Tesis","Metáfora","Narrador","Coherencia","Cohesión"] },
  { subjects: ["Historia, Geografía y Cs. Sociales","Educación Ciudadana","Comprensión histórica del presente","Chile y la Región Latinoamericana","Mundo Global","Geografía, territorio y desafíos socioambientales"], levels: BM,
    titles: ["Fuente primaria","Fuente secundaria","Democracia","Ciudadanía","Cartografía","Escala cartográfica","Latitud","Longitud geográfica"] },
  { subjects: ["Tecnología","Pensamiento computacional y programación"], levels: BM,
    titles: ["Algoritmo","Prototipo","Iteración","Circuito lógico"] },
  { subjects: ["Música","Creación y composición musical","Interpretación musical","Lenguajes Artísticos"], levels: [...P,...BM],
    titles: ["Ritmo","Timbre"] },
  { subjects: ["Artes Visuales","Artes visuales, audiovisuales y multimediales","Diseño y arquitectura","Lenguajes Artísticos"], levels: [...P,...BM],
    titles: ["Perspectiva","Composición visual"] },
  { subjects: ["Educación Física y Salud","Educación Física y Salud 1","Educación Física y Salud 2","Ciencias del ejercicio físico y deportivo","Promoción de estilos de vida activos y saludables","Ciencias de la salud"], levels: BM,
    titles: ["Resistencia aeróbica","Frecuencia cardíaca","Calentamiento"] },
  { subjects: ["Ciencias Naturales","Biología","Química","Física","Ciencias para la Ciudadanía","Matemática","Probabilidades y estadística descriptiva e inferencial","Seminario de filosofía"], levels: BM,
    titles: ["Hipótesis","Variable independiente","Variable dependiente","Variable controlada","Evidencia","Incertidumbre","Reproducibilidad"] },
  { subjects: ["Orientación","Identidad y Autonomía","Lenguaje y Comunicación","Lengua y Literatura"], levels: [...P,...BM],
    titles: ["Metacognición"] },
]
export function legacyConceptMetadata(title: string, models: string[]) {
  const matches = legacyGroups.filter(group => group.titles?.includes(title) || group.models?.some(model => models.includes(model)))
  return {
    subjects: [...new Set(matches.flatMap(group => group.subjects))],
    levels: [...new Set(matches.flatMap(group => group.levels))],
  }
}
