<div align="center">

# EDUAI Platform

### Ecosistema educativo inteligente para docentes, creación de materiales, evaluación, investigación y multimedia

[![Next.js](https://img.shields.io/badge/Next.js-16.4.2-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=node.js)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Dominio EDUAI:** https://eduai.innova-space-edu.cl  
**Producción actual (Vercel, transición):** https://eduaiplatformclon.vercel.app  
**Organización:** Innova Space Education SpA

</div>

---

## Estado del proyecto — 9 de diciembre de 2026

Inventario funcional de `main`, posterior al [PR #392](https://github.com/innova-space-edu/eduai-platform/pull/392). El código disponible no equivale a certificación de todos los servicios en producción: las capacidades dependen de permisos, proveedores, configuración, cuotas y hardware.

| Indicador comprobado | Valor | Fuente |
|---|---:|---|
| Entradas de Agentes | **23** | [Catálogo](app/agentes/page.tsx) |
| Destinos de navegación registrados en Claw | **28** | [Mapa](lib/superagent/eduai-map.ts) |
| Definiciones de herramientas de Claw | **16** | [Registro](lib/superagent/tool-registry.ts) |
| Formatos y accesos de Creator Hub | Ver catálogo | [Catálogo](components/creator-hub/catalog.ts) |
| Runtime | Next.js 16.4.2 · React 19.2.3 · Node 22 · TypeScript 5 | [package.json](package.json) |
| Datos y autenticación | Supabase / PostgreSQL | [Migraciones](supabase/migrations/) |

Los conteos de 116 páginas, 177 APIs, 57 endpoints de agentes, 34 rutas Creator Hub y 61 SQL corresponden al 28 de septiembre de 2026; son históricos, no un inventario actual. Falta recertificar el árbol completo y los tamaños reales. Gestión Docente fue retirada de la navegación en el PR #389; la ruta heredada redirige al dashboard y su portal independiente no fue eliminado.

**Contenido:** [Agentes](#agentes-y-espacios-visibles) · [Evaluaciones](#evaluaciones) · [Formularios](#formularios-studio) · [Pizarra](#pizarra-interactiva-y-cuaderno-creativo) · [IA local](#eduai-local-model-lab-y-entrenamiento) · [Desarrollo](#desarrollo) · [Infraestructura Dell + Cloudflare](#hoja-de-ruta--infraestructura-propia-dell--cloudflare-8-de-diciembre-de-2026).

---

## ¿Qué es EDUAI?

**EDUAI Platform** es un ecosistema educativo desarrollado para centralizar en una sola plataforma tareas que normalmente requieren múltiples aplicaciones:

- planificación docente;
- creación de actividades y evaluaciones;
- alineación curricular MINEDUC;
- adaptación PIE/NEE;
- investigación y trabajo con documentos;
- generación de materiales educativos;
- imágenes, audio, voz, video y música;
- cuadernos y pizarras digitales;
- repositorio, biblioteca y espacios de trabajo;
- colaboración;
- agentes especializados;
- automatización y orquestación mediante **Claw**.

El objetivo es que el usuario pueda pasar de una idea a un producto educativo utilizable sin abandonar EDUAI.

---

# Claw — Copiloto EDUAI

La experiencia principal de **ChatClaw** está orientada a trabajo educativo general: puede acompañar a docentes, equipos de apoyo, gestión, estudiantes autorizados y otros usuarios de instituciones educativas sin asumir una institución específica.

El componente principal se encuentra en:

```text
components/dashboard/ClawStudyConsole.tsx
app/api/agents/claw-chat/route.ts
lib/superagent/superagent-core.ts
lib/superagent/tool-registry.ts
lib/superagent/eduai-map.ts
```

### Comportamiento docente

Claw puede:

- conversar de manera natural;
- planificar clases;
- crear actividades;
- generar evaluaciones;
- construir rúbricas;
- adaptar contenidos para PIE/NEE;
- crear o derivar recursos visuales;
- resumir y revisar textos;
- navegar hacia módulos de EDUAI;
- utilizar herramientas registradas en el Superagente;
- conservar el contexto de **curso** y **asignatura** durante la conversación;
- pedir solo el dato esencial cuando falta información;
- diferenciar entre una sugerencia, un borrador y una acción realmente ejecutada.

### Sincronización automática de herramientas

ChatClaw no depende únicamente de botones definidos manualmente.

La consola consulta `/api/agents/claw-chat` y recibe las herramientas habilitadas directamente desde:

```text
lib/superagent/tool-registry.ts
```

También sincroniza los módulos disponibles desde:

```text
lib/superagent/eduai-map.ts
```

Esto permite que una herramienta nueva registrada y habilitada pueda aparecer en ChatClaw sin duplicar su definición en la interfaz.

La selección explícita de una herramienta se valida nuevamente en el backend antes de ejecutarla.

> La futura experiencia para estudiantes debe mantenerse separada del modo docente para poder definir permisos, tono, herramientas y flujos distintos.

---

# Herramientas actuales de Claw

El registro central contiene estas 16 definiciones; la ejecución depende de permisos y habilitaciones:

```text
generate_exam_questions
adapt_for_pie
plan_curriculum
explain_concept
generate_rubric
summarize_text
translate_text
proofread_text
generate_image_prompt
generate_image
narrate_text
generate_podcast
generate_edu_video
recommend_focus_music
generate_code
fix_code_error
```

Las herramientas pueden utilizar APIs internas de EDUAI y el Gateway de IA manteniendo autenticación, contexto y trazabilidad.

---

# Agentes y espacios visibles

Inventario de las 23 entradas del catálogo de `/agentes`, verificado en el código. Los accesos adicionales no se cuentan nuevamente como agentes:

| # | Agente / espacio | Ruta | Función |
|---:|---|---|---|
| 1 | Planificador | `/educador` | Planificación y currículo MINEDUC |
| 2 | Investigador | `/investigador` | Investigación y síntesis |
| 3 | Redactor | `/redactor` | Documentos e informes |
| 4 | Matemático | `/matematico` | Resolución y LaTeX |
| 5 | Pizarra interactiva | `/pizarra-interactiva` | Cuaderno, geometría, simulaciones y multitáctil |
| 6 | Cuaderno creativo | `/cuaderno-creativo` | Dibujo, pintura y plantillas |
| 7 | Traductor | `/traductor` | Traducción y voz MIRA |
| 8 | Chat Paper | `/paper` | Conversación con documentos PDF |
| 9 | Examen | `/examen` | Simulacros y retroalimentación |
| 10 | Exámenes Docente | `/examen/docente` | Creación y administración de evaluaciones |
| 11 | Formularios Studio | `/formularios` | Encuestas, entrevistas, registros y análisis |
| 12 | Open EDUAI Work | `/chat-global` | Trabajo con fuentes y agentes |
| 13 | EduAI Music | `/music` | Música y listas |
| 14 | Creator Hub | `/creator-hub` | Creación de materiales |
| 15 | Editor Multimedia | `/multimedia-studio` | Edición de audio y video |
| 16 | Audio Lab | `/audio-lab` | Transcripción, narración y voz |
| 17 | Image Studio | `/image-studio` | Generación de imágenes |
| 18 | Video Studio | `/video-studio` | Generación y seguimiento de videos |
| 19 | Galería | `/galeria` | Recursos visuales |
| 20 | Ranking | `/ranking` | XP y gamificación |
| 21 | Workspace | `/workspace` | Organización de proyectos |
| 22 | Biblioteca | `/biblioteca` | Catálogo y lectura |
| 23 | Nube EDUAI | `/repositorio` | Organización y distribución de recursos |

**Otros espacios:** dashboard y Claw (`/dashboard`, `/superagent`), sesiones y Study Hub (`/sessions`, `/study`), notebooks (`/notebooks`), PDF grandes (`/paper-large`), MIRA (`/mira`), QR Studio (`/qr-studio`), colaboración (`/collab`), chat (`/chat`), AI Social (`/ai-social`), perfil (`/profile`) y administración privada (`/admin`, `/admin/model-lab`).

---

# Planificación docente y currículo MINEDUC

El módulo `/educador` concentra el trabajo de planificación.

Incluye, entre otras funciones:

- selección de nivel, curso y asignatura;
- uso de objetivos y datos curriculares;
- planificación por clase y por periodos;
- planificación curricular;
- generación de actividades;
- indicadores y evaluación;
- recursos;
- soporte PIE/NEE;
- vista previa editable;
- exportación documental;
- validación curricular durante el build;
- calendario lectivo chileno, fechas de clases, recesos y planificación mensual, semestral y anual;
- biblioteca de planificaciones y exportación editable.

Código: [calendario](lib/chile-school-calendar.ts) y [pruebas](scripts/test-chile-school-calendar.ts).

### Educación Parvularia

El flujo de Parvularia contempla una estructura específica:

- planificación de mañana, periodo intermedio y tarde;
- OA independiente por planificación;
- OAT diferenciados;
- ámbitos y núcleos;
- actividades para múltiples niveles;
- registro de planificaciones generadas;
- separación visual de actividades y días;
- corpus de referencia para mejorar la generación.

### Vista previa

La ruta `/educador/vista-previa` permite trabajar el resultado como documento visual antes de exportarlo.

---

# Evaluaciones

EDUAI incluye un sistema completo de evaluación docente y ejecución de exámenes.

Principales capacidades:

- creación de evaluaciones;
- preguntas de alternativas;
- verdadero/falso;
- desarrollo;
- rúbricas;
- importación de documentos;
- corrección y retroalimentación;
- tiempo de examen;
- revisión docente;
- resultados;
- re-evaluación de respuestas matemáticas;
- configuración de acceso;
- APIs diferenciadas para examen y examen docente;
- entrada verificada, códigos y enlaces, recuperación de intentos, autoguardado y entrega idempotente;
- cuaderno manuscrito con reconocimiento LaTeX al guardar o entregar; conservación del dibujo aunque falle el reconocimiento;
- tabla periódica, preguntas de diversas asignaturas y revisión de respuestas construidas.

Rutas principales:

```text
/examen
/examen/crear
/examen/docente
/examen/resultados
```

Entre las APIs relacionadas se encuentran:

```text
/api/agents/exam-generate
/api/agents/exam-import
/api/agents/exam-feedback
/api/agents/exam-math-rescore
/api/agents/exam-time
/api/agents/examen
/api/agents/examen-docente
```

---

# Formularios Studio

[`/formularios`](app/formularios/page.tsx) permite crear encuestas, entrevistas, registros, listas de cotejo, tickets de salida y evaluaciones con asistencia IA. Incluye edición de preguntas, borradores, publicación y cierre, enlaces públicos `/f/[slug]`, avisos de consentimiento, historial de preguntas, tablas y estadísticas de respuestas, gráficos y exportación CSV/JSON/LaTeX, tablas compatibles con Excel y tickets en PDF.

Fuentes: [editor](app/formularios/page.tsx), [vista pública](app/f/[slug]/page.tsx), [modelo](lib/forms/model.ts). Las estadísticas reflejan el conjunto de respuestas mostrado, sujeto a límites y permisos.

---

# Creator Hub

`/creator-hub` centraliza la generación de materiales educativos.

El área cubre formatos y flujos como:

- presentaciones;
- infografías;
- guías y worksheets;
- rúbricas;
- quizzes;
- mapas mentales;
- líneas de tiempo;
- posters;
- historias;
- comics;
- flashcards;
- informes;
- planificaciones;
- recursos de laboratorio;
- podcast;
- canciones;
- notebooks;
- proyectos;
- plantillas;
- materiales reutilizables;
- compartir resultados.

Creator Hub mantiene proyectos, versiones y flujos de creación diferenciados por formato. El [catálogo](components/creator-hub/catalog.ts) incluye también tablas editables, Cornell, glosarios, solucionarios, tickets de salida, listas de cotejo, fichas de laboratorio y análisis de videos públicos de YouTube. Los accesos especializados incluyen materiales, mangas e historietas, plantillas, laboratorios multimedia, QR, Audio Lab Pro, perfiles de voz, galería, notebooks e investigación. Exportación por formato: PDF, PNG, JPG, PPTX, Excel, CSV o MP3 según editor.

---

# Open EDUAI Work

`/chat-global` es un espacio de trabajo amplio conectado con el ecosistema EDUAI.

Permite combinar:

- conversación;
- investigación;
- creación;
- documentos;
- archivos;
- agentes;
- herramientas;
- fuentes;
- resultados reutilizables.

Está pensado para tareas que requieren más contexto o combinan varias capacidades.

---

# Study Hub y aprendizaje autónomo

Las sesiones de estudio (`/study`, `/sessions`) organizan teoría, ejemplos, ejercicios, resúmenes y acompañamiento socrático. El historial y las metas semanales, quizzes y flashcards editables, perfil y ranking apoyan el seguimiento del aprendizaje.

---

# Notebooks, RAG y documentos

EDUAI incluye espacios orientados al trabajo con información y fuentes:

### EDUAI Notebooks

`/notebooks`

- organización de fuentes;
- conversación contextual;
- recuperación de información;
- chat asociado a cada notebook;
- integración con documentos;
- fuentes URL, PDF, DOCX, TXT, texto y resultados de búsqueda; análisis de YouTube en ingestión cuando está disponible;
- fragmentación, estados de procesamiento, citas por fuente, resúmenes, conceptos, glosarios y contexto reutilizable;
- generación de infografías, mapas mentales, presentaciones, quizzes, flashcards, líneas temporales, podcast, Cornell, glosarios, cuentos y planificaciones desde fuentes.

Ver [tipos](lib/notebook/types.ts) e [ingestión](app/api/notebooks/[id]/ingest/route.ts). No se afirma un máximo de fuentes sin verificar el límite efectivo.

### Chat Paper

`/paper`

- carga y extracción de PDF;
- lectura asistida;
- preguntas sobre el documento;
- síntesis;
- procesamiento estructurado y OCR según pipeline habilitado;
- carga reanudable de PDF grandes (`/paper-large`), límite de interfaz de 250 MiB sujeto al backend y almacenamiento.

### Investigación

`/investigador`

- búsqueda;
- análisis;
- síntesis;
- preparación de material académico.

---

# Biblioteca, Repositorio y Workspace

### Biblioteca — `/biblioteca`

Espacio para catálogo, colecciones y lectura de recursos digitales.

### Repositorio — `/repositorio`

Incluye flujos de:

- carpetas;
- organización por curso y asignatura;
- navegación;
- recursos;
- compartir;
- acceso público controlado;
- carga directa cuando la infraestructura está disponible;
- Nube EDUAI como nombre visible del repositorio, enlaces por token, recursos públicos, moderación y recursos de YouTube.

### Workspace — `/workspace`

Agrupa proyectos, archivos y resultados generados por otros módulos.

---

# Pizarra Interactiva y Cuaderno Creativo

## Pizarra Interactiva

`/pizarra-interactiva`

Funciona como un cuaderno digital multipágina con:

- escritura y dibujo libre;
- figuras;
- gráficos;
- elementos 2D y 3D;
- herramientas matemáticas y simulaciones científicas;
- atlas biológico, modelos celulares y reproducción animada de mitosis y meiosis con fases diferenciadas (PR #387);
- texto;
- imágenes;
- cámara;
- recursos generados por IA;
- organización de páginas;
- importación, exportación, biblioteca de cuadernos, guardado local y sincronización autenticada;
- panel único compacto, controles desplegables, modo clase protegido y modo laboratorio, guía inicial y propiedades mediante doble toque;
- geometría 2D y 3D con rotación, redes/despliegues, vértices editables, métricas y dimensiones;
- gráficos de funciones, estadística, coordenadas, series de datos, ejes y parámetros editables;
- lápiz, resaltador, borrador, dibujo inteligente, bocetos, fórmulas y ejercicios bajo demanda;
- simulaciones de física (movimiento, fuerzas, ondas, óptica, circuitos), química (átomos, moléculas, estequiometría, reactivo limitante y modelos de laboratorio) y biología (células, genética, órganos, sistemas anatómicos, mitosis y meiosis); mediciones, datos y animaciones según modelo.

### Multi-Touch — PR #392

- Motor de contactos independientes, máximo configurable de 2, 5, 10, 20 o 40 y adaptación a la capacidad declarada del dispositivo.
- Escritura y resaltado en paralelo, movimiento de objetos independientes y manipulación simultánea de vértices o controles matemáticos compatibles.
- Pellizco y rotación de objetos con dos dedos; navegación del lienzo en modo específico.
- Modos varios estudiantes, individual y navegación. Engranaje discreto en la esquina superior derecha, sin texto ni contador permanente; configuración oculta por defecto.
- Historial agrupado, cancelación y limpieza de capturas, con conservación del esquema de cuadernos.

**Verificación:** integridad y navegador del PR #392 aprobaron, incluida la prueba de 40 punteros sintéticos, movimientos independientes, vértices, cancelación e historial. No certifica 40 contactos físicos. Pendientes: sensibilidad a presión, rechazo de palma, gestos globales de 3–5 dedos y escritura/transformación simultáneas en la misma sesión. El laboratorio químico libre de mezcla arbitraria tampoco se declara terminado.

Código: [motor](components/whiteboard/WhiteboardMathStudio.tsx), [modelos científicos](components/whiteboard/science-models.ts), [pruebas](scripts/test-whiteboard-browser.mjs).

## Cuaderno Creativo

`/cuaderno-creativo`

Orientado a dibujo, pintura, actividades visuales y plantillas.

---

# Audio, voz y MIRA

## Audio Lab

`/audio-lab`

El backend posee rutas para:

- generación;
- pipeline de procesamiento;
- exportación;
- transcripción;
- procesamiento de URL;
- subida mediante URL;
- perfiles de voz;
- estado;
- seguridad;
- términos de uso.

El chat principal también puede dictar mensajes por micrófono y enviar el audio al pipeline de transcripción.

## MIRA

EDUAI incorpora MIRA (`/mira`) para interacción asistida, voz en vivo y traducción. Audio Lab incluye perfiles de voz y narración mediante Edge TTS y Gemini TTS según configuración. La replicación requiere autorización; incluye gateway de audio y alternativas experimentales Chatterbox mediante notebooks privados Kaggle/Colab. No se garantiza GPU permanente ni perfil listo por abrir un notebook.

Documentación: [replicación](docs/EDUAI_ADMIN_VOICE_REPLICATION_NO_HF.md), [gateway Google](services/google-audio-gateway/README.md), [Chatterbox](services/eduai-voice-chatterbox/README.md), [Kaggle](docs/EDUAI_KAGGLE_VOZ_MANUAL.md).

---

# Image Studio

`/image-studio`

Funciones principales:

- generación de imágenes;
- proveedores intercambiables;
- previsualización;
- reutilización;
- galería;
- uso desde otras herramientas de EDUAI;
- integración con Claw.

La generación se expone también a través de:

```text
/api/agents/imagenes
/api/agents/imagenes/preview
```

---

# Video Studio y Multimedia

## Video Studio

`/video-studio`

Dispone de:

- generación desde texto;
- generación desde imagen cuando el proveedor lo permite;
- trabajos asíncronos;
- consulta de estado;
- historial personal;
- procesamiento;
- integración con Claw.

## Multimedia Studio

`/multimedia-studio`

Área de edición y procesamiento multimedia, biblioteca de proyectos y carpetas, forma de onda, edición y monitorización de audio, procesamiento y exportación mediante Web Audio y MediaBunny. Las capacidades dependen del equipo, proveedor y plan.

---

# EDUAI Music

`/music`

Incluye reproductor de música orientado a EDUAI con:

- búsqueda;
- listas;
- favoritos;
- reproducción persistente;
- navegación;
- integración con YouTube, iTunes, Jamendo y Audius según configuración;
- mezclas, colas, favoritos y aprendizaje de preferencias según las funciones habilitadas;
- apoyo de concentración. La reproducción completa depende de las condiciones y permisos de cada fuente.

Claw puede recomendar sesiones de música según el tipo de actividad.

---

# QR Studio

`/qr-studio`

Permite generar QR para enlaces, textos, cuadernos, formularios y materiales; organizar colecciones y compartir recursos mediante enlaces cortos y QR descargables.

---

# Colaboración y comunicación

EDUAI incluye:

- `/collab` para trabajo colaborativo;
- `/chat` para mensajería;
- presencia;
- amigos/contactos;
- notificaciones;
- subida de archivos;
- `/ai-social` para interacción entre agentes y extracción de ideas.

---

# Arquitectura de IA

La capa de IA está centralizada en:

```text
lib/ai/
lib/superagent/
```

## AI Gateway

`lib/ai/gateway.ts` se encarga de:

- seleccionar capacidad;
- resolver proveedores y modelos;
- aplicar política de acceso;
- manejar timeouts;
- reutilizar generaciones cuando corresponde;
- registrar proveedor, modelo y latencia;
- aplicar fallback entre proveedores compatibles;
- gestionar contexto privado por usuario.

El gateway admite Google Gemini, Groq, OpenRouter, Cerebras, SambaNova y Together según adaptadores y configuración. El catálogo no implica una credencial, modelo, cuota o plan gratuito activo. Texto/JSON, streaming, imagen, audio y video tienen requisitos distintos. Consultar [catálogo](docs/AI_MODEL_REFRESH_2026-11.md) y [routing modular](docs/EDUAI_SAMBANOVA_MODULAR_ROUTING.md).

## Superagente

`lib/superagent/` contiene:

- núcleo conversacional;
- registro de tools;
- router;
- guardrails;
- ejecución de acciones;
- borradores;
- mapa de páginas;
- flujos sociales;
- skills.

---

# EDUAI Local, Model Lab y entrenamiento

La capa local de contingencia y el laboratorio privado `/admin/model-lab` incluyen:

| Componente | Alcance |
|---|---|
| Runtime local | wllama, GGUF, CPU/WASM y WebGPU cuando el equipo y motor lo permiten; selección por memoria. |
| Catálogo | Modelos base pequeños y variantes mayores, descargas y caché controladas; no equivale a pesos propios entrenados. |
| Knowledge Pack / RAG | Corpus de código y documentación, fragmentado, cacheable, recuperación de evidencia e identificación de versión. |
| Model Factory | Perfiles objetivo Nano 350M, Lite 1.2B y Performance 2.6B; LoRA/QLoRA, GGUF, evaluación y promoción controlada. |
| Efficiency Adapter | Prototipo aislado de admisión por hardware, RAM/VRAM y caché; Bonsai/PTQ1_0 no es ejecutable por el wllama actual; SSD no sustituye RAM. |
| Entrenamiento | Contribuciones autorizadas, filtros de privacidad, comparación A/B, revisión, datasets y notebooks GPU privados; no recopilar por defecto datos escolares o conversaciones privadas. |
| Brain AI | Núcleo, memoria, planificación, reflexión, trazas y aprendizaje continuo experimental con Shadow Mode y gates de producción. |

Los candidatos deben superar benchmarks, seguridad y aceptación antes de sustituir un modelo estable. MaleCNS es un proyecto científico independiente: EDUAI separa conocimiento público de fuentes experimentales, sin afirmar que sus pesos sean el motor productivo.

Referencias: [Model Factory](training/eduai-local/README.md), [Efficiency Adapter](docs/EDUAI_EFFICIENCY_ADAPTER.md), [Kaggle](docs/eduai-training-kaggle.md), [catálogo local](lib/ai/local/eduai-local-models.ts), [Brain AI](lib/brain-ai/), [MaleCNS](lib/eduai/malecns-source-boundary.ts).

---

# Supabase

Supabase proporciona:

- autenticación;
- perfiles;
- persistencia;
- almacenamiento de datos;
- permisos;
- sesiones;
- información de evaluaciones;
- proyectos;
- contenidos generados;
- analítica y registros operativos.

El repositorio conserva migraciones, esquemas y scripts SQL; consultar el árbol para el inventario vigente.

---

# Seguridad y privacidad

El proyecto aplica controles en distintas capas:

- autenticación con Supabase;
- validación de usuario en endpoints sensibles;
- políticas de acceso para capacidades IA;
- separación de funciones administrativas;
- contexto privado por usuario en el gateway;
- guardrails del Superagente;
- validaciones de archivos;
- controles de seguridad para audio y perfiles de voz;
- páginas de privacidad, términos, seguridad y gobernanza IA;
- consentimiento persistente por versión, autorización familiar e institucional verificada para menores cuando corresponda, acceso y revocación;
- permisos diferenciados para contribuciones de entrenamiento, IA y replicación de voz;
- límites de solicitudes, rutas protegidas y RLS; las políticas se verifican en servidor.

Rutas informativas:

```text
/privacidad
/terminos
/seguridad
/gobernanza-ia
/soporte
```

---

# Administración

`/admin` contiene herramientas restringidas para administración de la plataforma, usuarios, seguridad, métricas y operación.

Incluye administración de usuarios, estudiantes, reportes, registros, actas familiares y de privacidad, códigos de examen, métricas, AI Core, Model Lab y Brain AI. Las operaciones requieren autorización; no se exponen secretos ni datos personales.

---

# Stack técnico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16.4.2 |
| UI | React 19.2.3 |
| Lenguaje | TypeScript 5 |
| Runtime | Node.js 22 |
| Estilos | Tailwind CSS 4 |
| Base de datos | Supabase / PostgreSQL |
| Auth | Supabase Auth |
| Estado cliente | Zustand / React state |
| Data fetching | TanStack Query |
| Matemática | KaTeX / react-katex |
| Diagramas | Mermaid |
| PDF | pdf-parse / jsPDF |
| Documentos | Mammoth |
| Hojas de cálculo | SheetJS |
| Animación | Framer Motion |
| Audio | Edge TTS / Web Audio / MediaBunny |
| IA | Google GenAI + proveedores compatibles mediante Gateway |

---

# Estructura principal

```text
app/
  admin/
  agentes/
  api/
  audio-lab/
  biblioteca/
  chat/
  chat-global/
  collab/
  creator-hub/
  cuaderno-creativo/
  dashboard/
  educador/
  examen/
  formularios/
  galeria/
  image-studio/
  investigador/
  matematico/
  mira/
  multimedia-studio/
  music/
  notebooks/
  paper/
  paper-large/
  pizarra-interactiva/
  qr-studio/
  redactor/
  repositorio/
  sessions/
  study/
  superagent/
  traductor/
  video-studio/
  workspace/

components/
lib/
  ai/
  agents/
  superagent/
scripts/
supabase/
services/
notebooks/
training/
docs/
```

---

# Desarrollo

Usar Node.js 22.x e instalar desde el lockfile. Configurar variables autorizadas en el entorno, nunca credenciales en Git.

```bash
npm ci
```

Entorno de desarrollo:

```bash
npm run dev
```

Build de producción:

```bash
npm run build
```

Validación curricular:

```bash
npm run test:curriculum
```

Pruebas principales disponibles:

```bash
npm run test:planner
npm run test:exam
npm run test:exam-omni
npm run test:exam-import
npm run test:agents
npm run test:creator
npm run test:whiteboard
npm run test:repository
npm run test:paper
npm run test:mira
npm run test:ai-core
npm run test:training
npm run test:planning-export
npm run test:school-calendar
npm run test:planning-library
node scripts/test-whiteboard-browser.mjs
```

---

# Hoja de ruta — infraestructura propia Dell + Cloudflare (8 de diciembre de 2026)

**Objetivo:** alojar aplicaciones, datos y archivos de Innova Space Education en infraestructura propia, con Cloudflare como capa de DNS, HTTPS, CDN y túnel. Es un plan aprobado como objetivo de trabajo, no una declaración de migración realizada. Vercel y Supabase administrado permanecen durante la transición; no se plantea Netlify ni AWS como destino.

## Arquitectura objetivo

- Docker Compose por aplicación, redes y credenciales aisladas; proxy inverso local detrás de Cloudflare Tunnel. No exponer PostgreSQL, Docker, consolas ni MCP a Internet.
- EDUAI: conservar Next.js, Node.js, Auth, RLS, PostgREST, Realtime y contratos de API; evaluar Supabase autoalojado antes de migrar datos. No reescribir la aplicación.
- CreaLab (Sello Tecnológico): reutilizar el gateway de archivos Dell, comprobar objetos, hashes, referencias, permisos y carga reanudable; trasladar frontend y backend después.
- Innova School: mantener su instalación Django/PostgreSQL independiente y mecanismos de publicación y reversión existentes. Prioridad operativa y protección de datos escolares.
- Portal innova-space-edu.cl: migrar el sitio institucional primero, preservando DNS, correo y enlaces; comprobar el repositorio y runtime reales antes de publicar.
- SUU: conservar frontend 3D y servicios privados de voz/LLM/STT; limitar concurrencia, usar render en cliente y mantener proveedores externos opcionales. No prometer inferencia pesada en CPU.
- GitHub conserva código y control de versiones; las API externas de IA, OAuth y correo pueden seguir siendo dependencias externas. No es un requisito trasladar servicios de terceros.

## INNOVA PRIVATE CLOUD V2 — alcance de todo el ecosistema

El objetivo incluye la intranet y los servicios existentes, no solamente cinco plataformas. Inventario preliminar de GitHub y Vercel del 8 de diciembre de 2026; no equivale a un catálogo de servicios activos. El conector Dell no estaba disponible para revalidar el estado del anfitrión. Clasificar cada repositorio como aplicación activa, servicio compartido, biblioteca, experimento o histórico antes de desplegar. No replicar servicios, ni publicar aplicaciones internas o institucionales sin autorización.

| Familia | Proyectos y componentes | Destino y tratamiento |
|---|---|---|
| Educación | EDUAI, CreaLab (sello-tecnologico), Innova School | Aplicaciones independientes; preservar datos, identidad, RLS, integraciones y operación escolar |
| Institucional | innova-space-edu.cl | Sitio institucional y enlaces; conservar correo y DNS |
| Intranet | Innova Portal, Innova Empresa, Innova CEO | Preservar portal, documentos, proyectos, permisos y servicios existentes; administración privada |
| Operación | Dell Control, Innova Ops, terminal, MCP, runner aislado, antivirus, tareas y monitorización | Reutilizar controles y tickets existentes; sin exposición pública de interfaces privilegiadas |
| Investigación | INNOVA SYNAPSE, ScientificBrain, FLASH | Preservar editor LaTeX, compilador aislado, proyectos, datos y resultados; simulaciones intensivas por trabajos acotados o cómputo autorizado externo |
| IA y modelos | EDUAI Model Lab, EDUAI Hybrid, MaleCNS, AI Archive, Kaggle Bridge | Conservar notebooks, checkpoints, manifiestos, datasets y mejores modelos; evitar duplicados y mantener entrenamiento GPU externo opcional |
| Conversación y voz | SUU, MIRA, agentes, STT/TTS/LLM | Compartir motores cuando contratos y permisos sean compatibles; render 3D en cliente, colas y límites |
| Diseño y recursos | Visual Studio, Visual Engine, Visual Assets, Visual Scientific Renderer, Visual Design Skills, ScientificBrain Physics Skills | Mantener motores y bibliotecas como servicios o paquetes reutilizables; no multiplicar despliegues |
| Procesamiento | Docling Parser, OCR, BLIP, Python Plot, Python Global, backend EDUAI | Workers privados con cuotas de RAM, tiempo, almacenamiento y concurrencia |
| Herramientas escolares | Provi Evaluaciones, Corrector IA, inventarios, control de acceso, planificación, emergencias, portal escolar | Auditar dependencia, autorización institucional y vigencia; no migrar ni publicar datos de terceros sin permiso |
| Otros desarrollos | EduGestureAR, juegos, aplicaciones experimentales, proyectos privados | Preservar repositorios y respaldos; alojar sólo los activos y autorizados, con aislamiento y retención propia |
| Infraestructura portable | INNOVA NEXORA SERVER | Proyecto separado en GitHub; no instalar, fusionar ni integrar con Dell actual sin autorización específica |

### Catálogo de repositorios asociados

Repositorios identificados en la consulta de GitHub (nombres como inventario, no como garantía de despliegue):

- Plataformas y backend: eduai-platform, sello-tecnologico, suu-3d, eduai-backend, EduAI, innova-docentes-hub.
- Investigación e infraestructura: INNOVA-SYNAPSE, ScientificBrain, scientificbrain-malecns, scientificbrain-physics-skills, INNOVA-NEXORA-SERVER.
- Recursos visuales: visual-studio, visual-assets, visual-engine, visual-scientific-renderer, visual-design-skills.
- Motores IA: mira-python-global, mira-python-ocr, mira-python-blip, mira-python-plot, mira-tts, mira-AI, AI_Mira, miraAI, mira-agent, OpenAIMira, Dj_AI, ceo_AI_mira, eduai-docling-parser.
- Soluciones escolares y otras: provi-evaluaciones, corrector-ia, Inventario-Colegio-Providencia, inventario, plani-AI, AI-Page-Colegio, control-acceso-panel, emergencias, exam-mira, juego.
- Repositorios asociados de otras titularidades: revisar por separado, incluyendo sitio institucional y proyectos experimentales. No cambiar titularidad ni trasladar datos sin verificar permisos.

El inventario operativo interno debe incluir además los servicios no representados por un repositorio independiente: portal intranet, base de datos, proxy, túnel, MCP, runner, escaneo antivirus, gateway de archivos, repositorios de objetos, almacenamiento de modelos, temporizadores y respaldos. Gestión Docente queda fuera de la navegación EDUAI; no se interpreta como autorización de borrado de su portal independiente.

### Organización de la nube privada

Separar capas: (1) entrada pública Cloudflare; (2) redes de aplicaciones; (3) datos y archivos por titular y aplicación; (4) servicios científicos e IA privados; (5) administración y recuperación privadas. Mantener School y otros servicios críticos funcionando por LAN cuando Internet falle, con DNS local y HTTPS apropiado. No fusionar bases, roles o usuarios por conveniencia. Mantener imágenes versionadas, manifiestos SHA-256, límites de recursos, despliegues incrementales y rollback con reconciliación de datos. El catálogo operativo debe registrar propietario, repositorio y versión, dominio, runtime, dependencias, volumen, recursos, respaldo, restauración, criticidad y decisión de conservación/migración/archivo. No publicar inventarios sensibles, rutas privadas, secretos ni datos de usuarios.

## Etapas y puertas de aceptación

| Etapa | Alcance | Aceptación |
|---|---|---|
| 0 | Inventario de servicios, dominios, bases, usuarios, volúmenes, objetos y uso real; revisión de hardware, energía y enlace de subida | Métricas verificadas, backups cifrados y restauración de prueba |
| 1 | Proxy, túnel, redes, observabilidad y almacenamiento Linux certificado; proteger intranet, School, Synapse y servicios existentes | Pruebas de aislamiento, TLS, límites y rollback |
| 2 | Sitio institucional y frontend SUU, por separado | Smoke tests, sesiones, voz, HTTP y recuperación |
| 3 | CreaLab: completar almacenamiento y frontend candidato; migrar backend en ventana separada | Integridad de objetos, usuarios, RLS, Realtime y evidencias |
| 4 | EDUAI: imagen candidata reproducible; restaurar copia aislada de Auth y base; adaptar almacenamiento, tareas y streaming | Build y pruebas curriculares, exámenes, pizarra, documentos, IA, sesiones y carga |
| 5 | Migrar proyectos científicos, motores IA, visuales y herramientas autorizadas según criticidad; corte de cada aplicación, una por vez | Pausa de escrituras, sincronización final, cambio de ruta, pruebas y reconciliación de escrituras para rollback |
| 6 | Estabilización y retirada gradual de servicios administrados | 14–30 días de observación, restauración demostrada, aprobación explícita antes de borrar recursos |

## Capacidad y recuperación

Dimensionamiento V2 preliminar, no consumo medido, para todo el ecosistema:

| Reserva de capacidad | GB |
|---|---:|
| Sistema, Docker, imágenes y compilaciones | 300 |
| Bases y WAL | 200 |
| EDUAI y multimedia | 600 |
| CreaLab y evidencias | 700 |
| School | 250 |
| Intranet, Empresa y CEO | 300 |
| Synapse y documentos científicos | 200 |
| SUU, MIRA y voz | 300 |
| ScientificBrain y resultados de simulaciones | 1000 |
| AI Archive, modelos, datasets y entrenamientos | 1500 |
| Visual y recursos compartidos | 300 |
| Otros proyectos autorizados | 250 |
| Total lógico presupuestado | 5900 |

Los 500 GB de sistema y bases se reservan en SSD; los 5400 GB restantes son archivos y datos. Objetivo de infraestructura: SSD de 1 TB (preferible 2 TB si crecen bases/builds), volumen de datos de 8 TB certificados, disco de respaldo de 8 TB como punto de partida y 1 TB existente para copias críticas adicionales: 18 TB físicos nominales, no 18 TB útiles. Los 8 TB de datos permiten mantener al menos 25% libre con el presupuesto inicial; la retención de respaldos puede exigir 12–16 TB o más según la tasa de cambios. Mantener una copia adicional cifrada fuera del servidor; un disco conectado permanentemente no sustituye esa copia. El plan de 4 TB de datos + 4 TB de respaldo es una etapa inicial, no el objetivo final de V2. No usar discos de capacidad dudosa. Preferir ext4/XFS, verificar SMART y capacidad real y ensayar restauración. RAM: 32 GB como primer escalón y 64 GB como objetivo de coexistencia ampliada; no garantiza inferencia ni simulaciones pesadas. Revisar CPU, RAM máxima, interfaces, energía, UPS y enlace de subida antes de comprar. Separar cargas interactivas de compilación y cálculo; no comprometer School ni intranet.

Propuesta operativa: copias diarias y WAL/PITR para bases críticas si la configuración lo permite, retención diaria/semanal/mensual, restauración periódica, manifiestos SHA-256 de archivos y registros de release. Objetivos iniciales a certificar: RPO de 1 h y RTO de 4 h para bases críticas, RPO de 24 h para archivos generales. Ningún borrado de origen hasta validar equivalencia y recuperación. Mantener secretos fuera de Git, cifrado, controles de acceso por aplicación y caché privada deshabilitada. Cloudflare Free limita la carga por solicitud a 100 MB: usar fragmentos autenticados y reanudables cuando corresponda.

Referencias: [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting), [Supabase self-hosted](https://supabase.com/docs/guides/self-hosting/docker), [restauración de Supabase](https://supabase.com/docs/guides/self-hosting/restore-from-platform), [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/), [límites de carga](https://developers.cloudflare.com/network/maximum-upload-size/).

---

# Integración, pruebas y estado operativo

Los workflows [CI](.github/workflows/ci.yml) y [AI Core](.github/workflows/ai-core-validation.yml) verifican currículo, exámenes, pizarra, formularios, seguridad, voz, repositorio, TypeScript, auditoría de dependencias y compilaciones. Una prueba aislada no sustituye la verificación real de producción y hardware.

Vercel y Supabase permanecen durante la transición; Dell + Cloudflare es la infraestructura objetivo, no una migración terminada. Los tamaños reales, costos, cuotas y servicios activos requieren medición directa. Mantener cambios agrupados, respaldos y rollback cuando correspondan y verificar cada release.

---

# Principios de mantenimiento

Para evitar que la plataforma se fragmente:

1. Las tools de Claw deben registrarse en `lib/superagent/tool-registry.ts`.
2. Los módulos navegables por Claw deben registrarse en `lib/superagent/eduai-map.ts`.
3. Las nuevas capacidades IA deben pasar por el Gateway cuando corresponda.
4. Las APIs deben validar autenticación y permisos.
5. Los módulos docentes deben reutilizar contexto de curso y asignatura cuando ya esté disponible.
6. Los cambios importantes deben acompañarse de pruebas o validaciones.
7. El README debe actualizarse cuando cambien módulos, rutas centrales o capacidades visibles.

---

# Licencia

El archivo `LICENSE` del repositorio declara **MIT License**:

> Copyright (c) 2026 Innova Space Education SPA

Los componentes y servicios de terceros mantienen sus propias licencias y términos de uso.

---

<div align="center">

**EDUAI Platform · Innova Space Education SpA · 2026**

</div>
