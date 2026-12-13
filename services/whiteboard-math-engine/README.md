# EduAI Whiteboard Math Engine

Servicio aislado para resolver, simplificar, graficar y verificar procedimientos matemáticos mediante FastAPI y SymPy.

## Ejecución local

```bash
cd services/whiteboard-math-engine
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export WHITEBOARD_MATH_ENGINE_TOKEN="$(python -c 'import secrets;print(secrets.token_urlsafe(32))')"
uvicorn main:app --host 127.0.0.1 --port 8080
```

## Variables

- `WHITEBOARD_MATH_ENGINE_TOKEN`: token obligatorio exigido mediante `Authorization: Bearer ...`. Sin token, los endpoints de cálculo responden 503. No debe exponerse en variables públicas.

En la aplicación Next.js:

- `WHITEBOARD_MATH_ENGINE_URL`: URL pública del servicio, sin `/solve` al final.
- `WHITEBOARD_MATH_ENGINE_TOKEN`: el mismo token configurado en el servicio.

## Despliegue

El Dockerfile reutiliza el mismo código Python publicado en `public/eduai-math-engine.py`; construir desde la raíz del repositorio: `docker build -f services/whiteboard-math-engine/Dockerfile -t eduai-math-engine:local .`. Mantener el servicio privado, con límites CPU/memoria, tiempo de petición y token. `GET /health` indica salud; `POST /solve` conserva el contrato de pizarra y `POST /calculate` acepta `{"message":"2x+5=17"}`. El contenedor no necesita credenciales de proveedores de IA.

La aplicación web mantiene un motor determinista para aritmética y ecuaciones polinómicas básicas, además de un respaldo pedagógico con IA. Por eso la pizarra sigue funcionando aunque el servicio Python esté temporalmente desconectado; cuando `WHITEBOARD_MATH_ENGINE_URL` está configurado, SymPy tiene prioridad.


## Python local primero (sin desplegar un servicio adicional)

El agente Matemático, Claw, MIRA escrita y las consultas autónomas de teoría/ejemplos usan Pyodide 0.27.7 y SymPy bajo demanda en un Worker de navegador. Solo se ejecuta código fijo revisado; las entradas se interpretan por un AST limitado. Las peticiones con archivos, herramientas seleccionadas, modo Sócrates o evaluación conservan su ruta existente. Las explicaciones de IA no son una verificación matemática. La primera carga de Pyodide requiere CDN; si falla, el agente conserva el respaldo exacto o la asistencia IA identificada. El servicio de servidor es opcional y no debe activarse sin pruebas y token.

## Ampliación matemática (V2)

Comandos de ejemplo: `determinante: 1,2;3,4`, `producto matricial: 1,2;3,4 | 2,0;0,2`, `producto escalar: 1,2 | 3,4`, `inecuación: 2x+1<5`, `integral definida 0 a 2: x^2`, `binomial: 10,1/2,3`, `normal acumulada: 0,1,0`, `regresión lineal: 1,2;2,4;3,6`, `histograma: 1,2,3,4,5`, `verifica pasos: 3x+5=20;3x=15;x=5`.

Los mismos cálculos están disponibles en el motor SymPy de navegador y el servicio existente. Los gráficos usan el render SVG de EDUAI, sin nuevos paquetes de Python ni de JavaScript. Los límites de expresiones, tamaños de matrices y grado polinómico siguen acotados. Los comandos de verificación comparan conjuntos solución, no certifican argumentos omitidos. El generador docente usa plantillas verificables para seis familias y permite elegir explícitamente el OA (la pertinencia curricular es responsabilidad del docente). Educador puede exportar guía y pauta de texto o incorporar el contexto al planificador. No se requiere IA para producir estas preguntas. El contador es local al navegador y no mide costos globales.

Se retira la ruta antigua de recalificación automática por coincidencia del último número (HTTP 410); la nota oficial y la revisión docente se preservan. No modifica calificaciones ya guardadas.

La activación del servicio de respaldo Dell requiere validar el contenedor, autenticar la ruta y comprobar la capacidad del host; no se instala automáticamente con este PR. No se cambia Vercel ni Supabase desde el código del servicio.
