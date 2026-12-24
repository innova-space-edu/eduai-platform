# Claw: integración y estado de ejecución
Cambios incrementales sobre el núcleo y el registro existentes. No cambian proveedores, roles, tablas, despliegues de producción ni servidores.
 
| Área | Estado del candidato |
| --- | --- |
| Image Studio | Solicitud natural → API real; resultado HTTPS habitual, o artefacto raster temporal si usa un adjunto (sin galería, almacenamiento público ni caché). |
| ChatPaper / PDF | Comparte el extractor local pdf-inspector usado por ChatPaper; mantiene fallback existente. Conversión exacta de página del PDF original desde Claw, con pdf-parse, sin generación por IA; no persiste ni indexa otro documento. El RAG completo de ChatPaper sigue requiriendo un documento del usuario en su Storage privado. |
| Investigador, Redactor, Matemático, Traductor | Adaptadores a las API de los agentes existentes, sin crear otro motor. La búsqueda externa no recibe archivos activos por defecto. |
| Examen docente | Usa exam-generate y su verificación curricular, devuelve preguntas y pauta en vista previa, no guarda ni publica una evaluación. |
| Formularios Studio | Usa su generador real, devuelve vista previa; el usuario revisa antes de publicar. |
| QR Studio | Enlace HTTPS explícito; crea recurso autenticado por defecto, devuelve acceso y descarga. Sin enlace, pide uno. |
| Planificador, rúbricas, adaptación, explicación, resumen, código | Herramientas actuales de texto; se conserva el puente OA local donde aplica. Borrador de planificación no equivale a planificación institucional guardada. Integración con formulario/plantillas/guardado completos requiere los campos y validaciones específicas. |
| Audio Lab | Narración y podcast usan endpoints existentes y artefactos tipados en lugar de HTML. |
| Video Studio | Trabajo solicitado solo cuando API confirma jobId; distingue en cola de completado y de fallo. |
| EduAI Music | Recomendación y enlace, no se afirma reproducción real. |
| Pizarra, cuaderno, Creator Hub, editor multimedia, galería, workspace, biblioteca, nube, colaborar, reportes, admin | Navegación disponible donde corresponde; integraciones de edición/almacenamiento/administración no se marcan como ejecutadas. Requieren contratos específicos, permisos y pruebas de cada flujo. |

Pruebas locales: TypeScript; regresión de intención y Markdown; prueba de núcleo con fetch simulado verificando ruta, parámetros y sesión reenviada, resultado/error/control de privacidad; render real de PDF sintético de dos páginas. No se invoca ningún proveedor de pago, no se genera contenido real de usuarios y no se certifican aún las API autenticadas en producción.
