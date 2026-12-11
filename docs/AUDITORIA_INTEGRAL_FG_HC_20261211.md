# Auditoría integral FG/HC — 2026-12-11 (avance parcial)

Alcance: 1° básico a 4° medio, formación general y los 27 electivos HC. No se agregará TP ni formación diferenciada artística. Religión y lenguas originarias se mantienen pendientes según aplicabilidad y programa oficial.

Base: 9c52b70f4afe4f648a72257d61b42db680487b21. Inventario: 188 archivos (80 básica y 108 media), 1924 apariciones de OA de contenido, 431 de habilidad y 66 de actitud. Estas cifras no acreditan integridad. No se cambia ningún identificador ni texto de OA en esta fase.

Se agregan relaciones de programa para los cuatro electivos matemáticos en ambos cursos, documentadas en meta/official-program-units.json, y se distingue eje de unidad en el planificador. Los restantes programas, el cotejo literal actual, habilidades, actitudes, OAT e indicadores permanecen pendientes. Los programas son orientaciones de secuenciación; no se sustituyen las bases ni se presume que todos los colegios usen la misma distribución.

## Auditoría reproducible

`node scripts/audit-mineduc-fg-hc.mjs` genera un informe JSON por archivo, sin modificar datos. Opcionalmente `--snapshots=/ruta` permite cotejar contra extractos independientes revisados, organizados por la misma ruta relativa al catálogo. Cada snapshot contiene `sections` con claves contenido/habilidades/actitudes; cada sección debe tener status=reviewed_complete, url oficial, reviewedAt, items con codigo_oficial (o id) y descripcion; sección vacía requiere notApplicableReason. No generar snapshots desde los propios OA locales. Se compara texto con normalización Unicode NFC y espacios únicamente, conservando signos y palabras. No representa una descarga ni una revisión automática de la fuente: la evidencia debe revisarse independientemente. `--strict` falla deliberadamente mientras haya dimensiones de certificación pendientes. El informe no declara ningún curso completo.

Pruebas: npm run test:curriculum; npm run test:curriculum:media; npm run build. CI registra inventario. No fusionar antes de comprobar pruebas y cobertura.

## Objetivos complementarios recuperados

110 registros únicos: 34 OAT de 7° básico a 2° medio (Decreto 614), 56 actitudes de ocho asignaturas del mismo tramo (Decretos 614 y 369), 20 actitudes comunes de 3°–4° medio (Decreto 193). Transcripción de las copias normativas archivadas, con URL y línea de procedencia. No equivale a un cotejo actualizado ni a cobertura de 1°–6° básico. El API entrega estos objetivos por separado; la selección en interfaz y las relaciones completas por unidad quedan pendientes. No se duplican los OA de contenido.
