# EDUAI Hybrid D33.2 P6 en Model Lab (preproducción)

Esta edición sustituye únicamente la sección visible Nano/Lite por un chat Hybrid.
No borra Nano/Lite, históricos, servicios ni pesos. El hash #nano-lite sigue funcionando.
No modifica el router público ni promueve un modelo. El resultado V75 fue 96,41%
en P6 (auditoría de una IA, 195 preguntas y tres adaptadores), con 86,67% en
30 preguntas nuevas. No es una certificación del chat multi-turno.

## Fase 1: CPU y chat privado

- Se reutiliza el servicio privado existente `eduai-model-lab-inference`,
  su usuario no root, túnel, token y las variables privadas de Vercel
  `EDUAI_MODEL_LAB_INFERENCE_URL/TOKEN` y Cloudflare Access, si aplican.
- Se añaden rutas privadas `/hybrid/status`, `/hybrid/jobs`; no se abre un puerto.
- Se extrajeron los contratos exactos P6 del PY D33.2 con SHA
  `ec7eb7a170d04e5dfa755b2e9e099a33647f81df59be26e371afecc35469e0f3`.
  D329/D330/D331 se importan como fuente directa; no hay ejecución de texto de usuario.
  No se incluyen preguntas de evaluación, respuestas de referencia ni entrenamientos
  en el módulo de inferencia.
- La extracción se comprobó contra los resultados V75: 351/351 respuestas CPU con
  texto y ruta idénticos y 234/234 abstenciones LLM. La selección automática de área
  solo usa una salida CPU si las rutas coinciden; el área manual mantiene el
  comportamiento evaluado por área. Con historial, las rutas CPU se abstienen.
- Aplicar el SQL aditivo `docs/EDUAI_HYBRID_ADMIN_HISTORY.sql` a **Supabase de EDUAI**
  tras aprobación. Tabla de acceso exclusivo del servidor: RLS habilitado, sin
  grants a anon/authenticated; sesión comprobada con getUser + admin_emails;
  cada lectura/escritura incluye user_id de la sesión (nunca enviado por el cliente).
  Conserva preguntas, estados, texto real y metadatos. No se usa como dataset.
- Antes de activar el servicio, respaldar la imagen Docker actual y configuración;
  revisar el diff, construir la candidata con los mismos montajes de solo lectura,
  red portal_default, límite 12 GB y token ya existente. No ejecutar install-dell.sh
  de nuevo (es el bootstrap antiguo de adaptadores). Comprobar contrato con
  token privado sin imprimirlo. Verificar GET /hybrid/status y POST /hybrid/jobs
  con una pregunta determinista; verificar que una consulta libre devuelve
  LLM_NOT_CERTIFIED si no hay artefacto. Mantener rollback a imagen anterior.

## Fase 2: LLM real, sin sustitución

Dell tiene 16 GB RAM total (límite anterior del contenedor 12 GB), base FP16
del experimento 19.306.310.880 bytes en cuatro shards; no debe cargarse FP16
en CPU. El resultado V75 usó Qwen3.5 9B cuantizado en GPU. La revisión/tensor hashes
de la base tercerizada Kaggle no fueron independientemente validados en V75.
Antes de instalar, recuperar y verificar exactamente sus cuatro shards
y adaptador K1 archivado (ruta `preserved/control/middle/control`):

- adapter_config.json SHA256: `445f4745aae6ed46625e870a1d603e877ae2544865eb88480d473d7affcdc035`.
- adapter_model.safetensors SHA256: `e1f92474a7070bd839918e94fba5ef073a234cfe1892a081b84ffdf2ea552c0f`.

K1/K3/K4 empataron en P6. Candidato K1 provisional: crear artefacto GGUF
fusionando la base exacta y LoRA en una máquina con memoria suficiente; cuantizar
(por ejemplo Q4) solo después de verificar arquitectura y módulos PEFT
Qwen3.5, comparar con V75 (repetición, independientes y chat multi-turno),
medir memoria pico, latencia CPU, temperatura y estabilidad. No adoptar modelo
público parecido ni pesos de otra revisión. El binario/runtime llama.cpp y el
paquete llama_cpp de la imagen candidata deben fijarse y probarse frente al modelo,
no se añade una dependencia no certificada al contenedor anterior.

La ruta LLM funciona únicamente si el operador instala una compilación de
llama_cpp compatible, un artefacto local en `/srv/eduai-model-lab/models/eduai-hybrid-d332-p6/`
y fija `EDUAI_HYBRID_APPROVED_MANIFEST_SHA256` al SHA exacto de su manifest.json
**después** de la evaluación revisada. Contrato:
- model=eduai-hybrid-d332-p6, benchmark=D33.2, policy=P6, checkpoint=K1
- source_model=arthurchariyasathian/qwen3-5-9b/PyTorch/fp16/1
- source_base_shards: arreglo de cuatro objetos {bytes,sha256}, tamaños
  5276436216, 5335161512, 5368717440, 3325995712 en orden
- source_adapter_config_sha256, source_adapter_sha256: hashes anteriores
- gguf_sha256, gguf_bytes: modelo local model.gguf (máximo 8 GiB)
- llama_cpp_python_version: versión instalada y probada, debe coincidir con el runtime
- tokenizer_files: mapa nombre -> sha256 de archivos locales de tokenizer/
  (incluye tokenizer.json y tokenizer_config.json; no se admiten archivos sin hash)
- evaluation_sha256: SHA256 del informe de diagnóstico revisado
- runtime_evaluation_reviewed: true, únicamente tras revisión explícita

La configuración y manifiesto quedan en manos del operador, el navegador no puede
elegir la URL, credenciales o modelo. La generación LLM verifica hash del GGUF
y tokenizador antes de cargarlos; usa plantilla P6, tokenizer local y llama.cpp
CPU sin otro proveedor. El contexto se acota a tres turnos previos, no se
considera validado por la evaluación de una sola pregunta. La propia respuesta
indica versión, ruta, latencia, tokens y checkpoint K1 solo si realmente usó LLM.
Si el artefacto no está instalado/certificado no hay respuesta generativa, ni
fallback, ni simulación.

## Estado de entrega

Implementación de código/contrato de laboratorio, pruebas locales de extracción y
CI. El Dell no respondió durante la preparación; no se ha desplegado allí,
no se han modificado datos ni aplicado la migración en producción. Si el Preview
no tiene el SQL ni la actualización del servicio, muestra estado offline y
deshabilita envío; esto es deliberado. No fusionar hasta revisar pruebas y
autorizar el despliegue.
