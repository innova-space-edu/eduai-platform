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

## Estado del proyecto — 8 de diciembre de 2026

Stack verificado en `package.json`: Next.js 16.4.2, React 19.2.3 y Node.js 22.x. Los conteos históricos de abajo son una referencia del 28 de septiembre de 2026, no un inventario actualizado.

| Indicador | Estado |
|---|---:|
| Páginas de aplicación `page.tsx` | **116** |
| Rutas API `route.ts` | **177** |
| Endpoints bajo `/api/agents` | **57** |
| Agentes y espacios visibles en `/agentes` | **21** |
| Herramientas ejecutables del Superagente | **16** |
| Rutas del área Creator Hub | **34** |
| Archivos SQL incluidos en el repositorio | **61** |
| Runtime | **Next.js 16.4.2 · React 19.2.3 · Node 22 · TypeScript 5** |
| Base de datos y autenticación | **Supabase / PostgreSQL** |

> Los conteos históricos requieren una nueva auditoría automatizada; no deben interpretarse como totales actuales. Gestión Docente fue retirada de la navegación de EDUAI en el PR #389; la URL heredada vuelve al dashboard y el portal independiente no fue eliminado.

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

El inventario histórico del registro central incluye estas herramientas; consultar el registro para el catálogo vigente:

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

Inventario de referencia de entradas de `/agentes`; consultar el código para el catálogo vigente:

| # | Agente / espacio | Ruta | Función |
|---:|---|---|---|
| 1 | Planificador | `/educador` | Planificación docente y currículo MINEDUC |
| 2 | Investigador | `/investigador` | Investigación, búsqueda y síntesis |
| 3 | Redactor | `/redactor` | Documentos, informes y escritura |
| 4 | Matemático | `/matematico` | Resolución matemática y LaTeX |
| 5 | Pizarra interactiva | `/pizarra-interactiva` | Cuaderno digital, dibujo y gráficos |
| 6 | Cuaderno creativo | `/cuaderno-creativo` | Dibujo, pintura y plantillas |
| 7 | Traductor | `/traductor` | Traducción y voz |
| 8 | Chat Paper | `/paper` | Conversación con documentos PDF |
| 9 | Examen | `/examen` | Ejecución de evaluaciones |
| 10 | Exámenes Docente | `/examen/docente` | Creación y administración de evaluaciones |
| 11 | Open EDUAI Work | `/chat-global` | Espacio integral de trabajo |
| 12 | EDUAI Music | `/music` | Reproducción, listas y música de apoyo |
| 13 | Creator Hub | `/creator-hub` | Creación de productos educativos |
| 14 | Audio Lab | `/audio-lab` | Transcripción, audio y voz |
| 15 | Image Studio | `/image-studio` | Generación y reutilización de imágenes |
| 16 | Video Studio | `/video-studio` | Generación y seguimiento de videos |
| 17 | Galería | `/galeria` | Recursos visuales generados |
| 18 | Ranking | `/ranking` | XP, rachas y gamificación |
| 19 | Workspace | `/workspace` | Organización de proyectos |
| 20 | Biblioteca | `/biblioteca` | Catálogo y lectura digital |
| 21 | Repositorio | `/repositorio` | Organización y distribución de recursos |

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
- validación curricular durante el build.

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
- APIs diferenciadas para examen y examen docente.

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

Creator Hub mantiene proyectos, versiones y flujos de creación diferenciados por formato.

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

# Notebooks, RAG y documentos

EDUAI incluye espacios orientados al trabajo con información y fuentes:

### EDUAI Notebooks

`/notebooks`

- organización de fuentes;
- conversación contextual;
- recuperación de información;
- chat asociado a cada notebook;
- integración con documentos.

### Chat Paper

`/paper`

- carga y extracción de PDF;
- lectura asistida;
- preguntas sobre el documento;
- síntesis;
- procesamiento estructurado.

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
- carga directa cuando la infraestructura está disponible.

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
- exportación.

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

EDUAI incorpora MIRA para interacción asistida y voz, con endpoints específicos para voz y traducción.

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

Área destinada a edición y procesamiento multimedia, con soporte para proyectos, audio y monitorización de medios.

---

# EDUAI Music

`/music`

Incluye reproductor de música orientado a EDUAI con:

- búsqueda;
- listas;
- favoritos;
- reproducción persistente;
- navegación;
- integración con fuentes externas;
- uso como apoyo de concentración.

Claw puede recomendar sesiones de música según el tipo de actividad.

---

# QR Studio

`/qr-studio`

Permite generar recursos QR para compartir contenido, enlaces y materiales dentro del ecosistema.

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

El gateway soporta Google y proveedores compatibles con API estilo OpenAI según la configuración disponible.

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
- páginas de privacidad, términos, seguridad y gobernanza IA.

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

Las funciones internas de administración no forman parte de la documentación funcional pública del producto.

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
  galeria/
  image-studio/
  investigador/
  matematico/
  multimedia-studio/
  music/
  notebooks/
  paper/
  pizarra-interactiva/
  qr-studio/
  redactor/
  repositorio/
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
training/
```

---

# Desarrollo

Instalar dependencias:

```bash
npm install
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
