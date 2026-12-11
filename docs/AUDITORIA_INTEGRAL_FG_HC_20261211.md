# Auditoría integral FG/HC — 2026-12-11 (avance parcial)

Alcance: 1° básico a 4° medio, formación general y los 27 electivos HC. No se agregará TP ni formación diferenciada artística. Religión y lenguas originarias se mantienen pendientes según aplicabilidad y programa oficial.

Base: 9c52b70f4afe4f648a72257d61b42db680487b21. Inventario: 188 archivos (80 básica y 108 media), 1924 apariciones de OA de contenido, 431 de habilidad y 66 de actitud. Estas cifras no acreditan integridad. No se cambia ningún identificador ni texto de OA en esta fase.

Se agregan relaciones de programa para los cuatro electivos matemáticos en ambos cursos, documentadas en meta/official-program-units.json, y se distingue eje de unidad en el planificador. Los restantes programas, el cotejo literal actual, habilidades, actitudes, OAT e indicadores permanecen pendientes. Los programas son orientaciones de secuenciación; no se sustituyen las bases ni se presume que todos los colegios usen la misma distribución.

## Auditoría reproducible

`node scripts/audit-mineduc-fg-hc.mjs` genera un informe JSON por archivo, sin modificar datos. Opcionalmente `--snapshots=/ruta` permite cotejar contra extractos independientes revisados, organizados por la misma ruta relativa al catálogo. Cada snapshot contiene `sections` con claves contenido/habilidades/actitudes; cada sección debe tener status=reviewed_complete, url oficial, reviewedAt, items con codigo_oficial (o id) y descripcion; sección vacía requiere notApplicableReason. No generar snapshots desde los propios OA locales. Se compara texto con normalización Unicode NFC y espacios únicamente, conservando signos y palabras. No representa una descarga ni una revisión automática de la fuente: la evidencia debe revisarse independientemente. `--strict` falla deliberadamente mientras haya dimensiones de certificación pendientes. El informe no declara ningún curso completo.

Pruebas: npm run test:curriculum; npm run test:curriculum:media; npm run build. CI registra inventario. No fusionar antes de comprobar pruebas y cobertura.

## Objetivos complementarios recuperados

110 registros únicos: 34 OAT de 7° básico a 2° medio (Decreto 614), 56 actitudes de ocho asignaturas del mismo tramo (Decretos 614 y 369), 20 actitudes comunes de 3°–4° medio (Decreto 193). Transcripción de las copias normativas archivadas, con URL y línea de procedencia. No equivale a un cotejo actualizado ni a cobertura de 1°–6° básico. El API entrega estos objetivos por separado; la selección en interfaz y las relaciones completas por unidad quedan pendientes. No se duplican los OA de contenido.

## 11 de diciembre: cotejo de las bases adjuntas y evaluación

Se cotejaron los 27 electivos HC en 54 combinaciones. Los OA revisados conservan ID y código, con página y SHA-256 del PDF. Las diferencias textuales se guardan en meta/cotejo-pdf-20261211-*.json. No se ha completado el cotejo de formación general, básica y parvularia. El motor de evaluación entrega indicadores preexistentes sin atribuirles procedencia no acreditada, adaptaciones de las actividades de evaluación de Límites y propuestas automáticas ligadas al texto del OA cuando no hay indicadores. La clasificación por Bloom revisada es pedagógica y requiere revisión docente; no impone una categoría cognitiva a todos los objetivos socioafectivos y motrices. El catálogo enriquecido se genera con npm run curriculum:assessment:generate y se adjunta como artefacto de CI, sin modificar textos originales ni datos Supabase. No se presenta como revisión manual completa de los indicadores.

### Segundo bloque de cotejo

Se completó el cotejo de OA de contenido de las 82 combinaciones de 3°–4° medio (514 apariciones, 330 de electivos HC) y de los 206 objetivos únicos de parvularia (412 apariciones). Se conservaron las referencias impresas y notas de pie extraídas cuando están disponibles. Primera ejecución curricular CI: 194 archivos, 2336 OA/OAT, 4576 propuestas de indicador y 20 adaptaciones de programa; 186 registros sin clasificación cognitiva inicial; compilación exitosa, run 48829330542. La clasificación contextual se amplía a partir de los casos no clasificados; pendiente la nueva ejecución y validación docente. No significa que los 2336 enunciados hayan sido cotejados con PDF.

### Tercer bloque: básica y 1°–2° medio

102 combinaciones adicionales cotejadas con los PDF adjuntos, incluida resolución de discrepancias detectadas y recuperación de 224 registros de habilidad. Se conservan ID y códigos. Se incorporan los 32 OAT de 1° a 6° básico, compartidos, con referencia de página y SHA-256, y se exponen mediante getPlannerSupplementalObjectives. Cobertura esperada del catálogo de OA/OAT: 190/194 archivos y 2280/2336 apariciones; el control automatizado `node scripts/audit-mineduc-pdf-references.mjs` verifica las referencias y publica el recuento real. No certifica por sí mismo la identidad literal ni una revisión humana completa. Los 4 archivos de Inglés de 1°–4° son propuestas independientes, fuera de las bases adjuntas; resolver diferencias entre ediciones antes de cambiar su numeración o texto. Las habilidades y actitudes existentes todavía requieren reconciliación, así como OAT de otros ciclos, programas por unidad y ámbitos no incluidos. No fusionar como certificación integral.

CI previo al tercer bloque: commit 7d1c00d, cuatro workflows aprobados; 2336 objetivos, 4663 indicadores propuestos, 20 adaptaciones y un caso sin clasificación cognitiva. Las cifras nuevas requieren una nueva ejecución.

## Bloque Inglés y actitudes de primer ciclo (11-12-2026)
- Incorporadas las 14 propuestas adjuntas de NT1 a 4M (56 unidades; fuentes, páginas y SHA-256). Los documentos se conservan con las tablas extraídas, no los PDF completos.
- Corregidas las progresiones 1B–4B: 58 OA, con los OA15 de 3B y 4B. IDs preexistentes conservados. Cotejada la continuación del OA12 de 4B.
- 696 muestras ministeriales de evaluación, exactamente una por OA de cada unidad de cada propuesta. Las restantes muestras de las tablas no se certifican; existen candidatos de extracción pendientes de revisión. No confundir con todos los indicadores de cada programa.
- 264 relaciones activas en 24 unidades de las propuestas de 1B–4B, 3M–4M. Las otras 8 propuestas se devuelven en un campo independiente de API y no se mezclan con la numeración de las bases obligatorias o BCEP. Falta habilitar un selector pedagógico para esas versiones, transcribir los OA de propuesta completos y revisar todas las restantes relaciones.
- 59 actitudes compartidas de nueve asignaturas básicas transcritas con página de fuente; las de Inglés normativo solo en 5B–6B. Se conservan las actitudes antiguas, marcadas si no coinciden literalmente.
- No se declara certificación integral. Restan programas de las otras asignaturas, cobertura exhaustiva de indicadores y cotejos de habilidades y actitudes, objetivos de Lengua y Cultura de los Pueblos Originarios Ancestrales y Religión según aplicabilidad. Sin cambios de producción ni migraciones.

## Programas web: primer lote
Cotejo visual de los cuatro bloques de Matemática 1° básico, 1° y 2° medio. Se agregan 12 unidades (55 relaciones OA-unidad, 47 OA únicos), tiempos y página PDF. No se infieren habilidades por unidad. Los nombres se preservan como Unidad 1–4, sin títulos inventados. El catálogo previo mantiene 8 combinaciones de electivos y 6 cursos compatibles de Inglés. La URL del índice antiguo no respondió en el navegador; se accedió a fichas oficiales de Aprendo en Línea. CI anterior al lote: cuatro workflows aprobados en 99d334f.

### Recuperación masiva de fuentes de programas
Se incorpora inventario de fichas oficiales comprobadas (11 de Matemática), descubrimiento por títulos y cursos en el portal alternativo, extracción de páginas de visión anual e indicadores, huella SHA-256 y estados de error. La ejecución de GitHub Actions es de solo lectura y genera un artefacto de revisión: no modifica el catálogo, no marca candidatos como verificados ni ejecuta material de terceros. No se importan correspondencias de propuestas incompatibles con las bases ni programas TP/EPJA. Los títulos, páginas y coincidencias de curso se deben cotejar antes de activar las unidades. No declarar cobertura completa por la mera descarga.

### Segundo lote de programas web
Matemática 3°, 4°, 5°, 7° y 8° básico: 20 unidades y 119 relaciones OA–unidad, con 116 OA distintos. Se preserva el texto normativo de OA9 de 7° básico, dado que el programa histórico presenta una diferencia. Horas y distribución anual cotejadas; habilidades por unidad e indicadores restantes pendientes. Los cursos 2° y 6° básico requieren completar la revisión de sus páginas.

### Tercer lote
Matemática 2° y 6° básico completadas en distribución de OA y horas. 6° básico se contrastó con el texto de las cuatro páginas (capturas de dos páginas no disponibles). Matemática 1° a 8° básico y 1°–2° medio: diez combinaciones nuevas, 40 unidades, 209 OA distintos por curso y 227 relaciones OA–unidad. Habilidades e indicadores de los nuevos programas aún no certificados.
