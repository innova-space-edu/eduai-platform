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
