# MiCAMPUS · Reauditoría del 15 de diciembre de 2026

La matriz de 41 indicadores se cotejó con la sección 17 de `C:\Users\previ\Downloads\Auditoria_MiCAMPUS.txt` y el árbol local basado en `f4170e7`. La referencia visual ejecutada fue `C:\Users\previ\Downloads\MiCAMPUS - Sistema Integrado (1).html`, incluidos `wfRefreshStudent` y sus paneles dinámicos. Ambas fuentes están fuera del repositorio. Se conserva el alcance original: «Completo» describe la conducta frontend indicada; «Demostrativo» depende de datos o servicios locales. No equivale a integración institucional.

Resultado de la matriz: **8 completos, 28 demostrativos, 3 parciales y 2 dependientes del backend (41 en total)**. Los 39 con implementación frontend comprobada no deben interpretarse como funcionalidades institucionales completas ni como 95 % de aceptación.

| ID | Funcionalidad | Original | Actual | Evidencia y límite |
|---|---|---|---|---|
| A01 | Formulario y campos | Completo | Completo | Chrome, validación vacía, escritura, alternancia de contraseña y envío con valores rellenados sin eventos. test-demo-auth valida respuestas JSON malformadas e incompletas y fallo de red. El gestor nativo queda sin verificar. |
| A02 | CAPTCHA | Incorrecto | Completo | Chrome y test-demo-http, aparece al tercer fallo y se exige en los siguientes. |
| A03 | Bloqueo temporal | Demostrativo | Demostrativo | Quinto fallo, 900 segundos, otra cuenta puede entrar. El servidor local conserva el contador. |
| A04 | Recuperación | Demostrativo | Demostrativo | Usuario y fecha ficticios en Chrome. Falta la identificación institucional. |
| A05 | Verificación OTP | Demostrativo | Demostrativo | Código local de seis dígitos, reenvíos y límites en test-demo-auth. Sin correo real probado. |
| A06 | Restablecimiento | Demostrativo | Demostrativo | Chrome llegó a confirmación. Prueba de un solo uso y revocación en test-demo-http. |
| A07 | Redirección entre dos roles | Completo | Completo | Guarda común de servidor y sesiones separadas de Estudiante y Docente. |
| A08 | Sesión y prerenderizado | Incorrecto | Completo | portal-session y navegación autenticada sin reproducir el error de Date.now. |
| A09 | Cierre de sesión móvil | Incorrecto | Completo | Control visible a 390 px y salida a login comprobada. |
| A10 | Ficha de admisión | Faltante | Demostrativo | Ficha pública local, condiciones por edad, exoneración y discapacidad, programas distintos, vista previa, corrección y PDF. Sin convocatoria conectada. |
| E01 | Inicio | Parcial | Demostrativo | Dashboard y textos de accesos cotejados con el HTML dinámico; datos ficticios. |
| E02 | Comunicados y avisos | Parcial | Demostrativo | Avisos por rol, fecha y lectura por cuenta en el escenario poblado. Falta distribución institucional. |
| E03 | Formación académica | Incorrecto | Completo | Menú único con plan, cursos y horarios. Se conservan las URL anteriores. |
| E04 | Selección de créditos | Completo | Completo | Chrome alcanzó 24 de 24. El adaptador controla duplicados, elegibilidad y límite. |
| E05 | Encuesta | Demostrativo | Demostrativo | Encuesta de inicio guardada en Chrome. Habilitó el paso siguiente. |
| E06 | Requisitos de matrícula | Incorrecto | Demostrativo | periodo.ts evalúa condición, impedimentos, fechas, extensión y encuesta. Falta autoridad institucional. |
| E07 | Beneficios y descuentos | Parcial | Demostrativo | Porcentaje y vigencia en periodo.ts. El adaptador recalcula el importe. Caja debe acreditar. |
| E08 | Prematrícula | Faltante | Demostrativo | Selección, cupón y ficha PDF descargada sin validez oficial. |
| E09 | Comprobantes | Parcial | Demostrativo | Dos operaciones con adjunto y recarga. Se probaron importe, firma inicial, tamaño, cantidad y descarga. Falta evaluación de Caja. |
| E10 | Historial de matrícula | Parcial | Parcial | Consulta, cupón, constancia y ficha histórica. Falta el recorrido institucional del periodo actual. |
| E11 | Plan y horarios | Parcial | Demostrativo | Planes 2010/2024, búsqueda sin filtros de ciclo extra, horarios y PDF cotejados con el HTML dinámico. Oferta y vacantes simuladas. |
| E12 | Récord y filtros históricos | Faltante | Demostrativo | Controles por periodo y curso. Récord de dos páginas descargado. |
| E13 | Catálogo de 21 trámites | Completo | Completo | Se presenta el catálogo independiente de 21 opciones cotejado con el panel dinámico de la referencia. En navegador se activaron individualmente los 21 botones: cada uno seleccionó su tipo y mostró requisitos. |
| E14 | Registro de solicitudes | Demostrativo | Demostrativo | Identificador, área, adjuntos e historial local. Sin numeración oficial ni transferencia entre cuentas. |
| E15 | Subsanación y plazos | Faltante | Demostrativo | Expediente observado, corrección con archivo, reenvío y recarga en Chrome. Plazo vencido rechazado en pruebas. |
| E16 | Justificar inasistencia | Incorrecto | Demostrativo | Vinculación por identificador de sesión y ausencia. Falta resolución de Unidad Académica. |
| E17 | Perfil y datos familiares | Demostrativo | Demostrativo | Perfil, contacto, hogar y sustento por cuenta. Sin archivo institucional. |
| E18 | Calificaciones institucionales | Dependiente del backend | Dependiente del backend | El historial no consume actas oficiales. |
| E19 | Documentos PDF completos | No verificado | Parcial | Diez tipos generados: archivos válidos con `%%EOF` y entre 1 y 3 páginas. Se revisó visualmente la boleta y la primera página del récord; `test-registros` cubre texto largo y paginación. Falta revisar cada variante y página, y evaluar accesibilidad. |
| D01 | Inicio | Parcial | Demostrativo | Indicadores de unidades, estudiantes, publicaciones y sesiones en ambas variantes de demo. |
| D02 | Carga académica | Demostrativo | Demostrativo | Unidad asignada, lista vacía o poblada, identificadores de carga y matrícula. Falta lista oficial. |
| D03 | Horarios publicados | Parcial | Demostrativo | Horario, observaciones y propuesta en Servicios. Sin programación oficial. |
| D04 | Disponibilidad | Demostrativo | Demostrativo | Registro y recarga en Chrome. Cruce rechazado en test-registros. |
| D05 | Asistencia | Demostrativo | Demostrativo | Presente y justificado, recarga, corrección e historial. Sin sincronización institucional. |
| D06 | Justificaciones | Faltante | Parcial | Existe Justificado y se incluye en los resúmenes. Falta enlazar la resolución institucional con la asistencia. |
| D07 | Registro de notas | Incorrecto | Demostrativo | UE I, UE II y final independiente; nota mínima 13 y asistencia mínima inclusiva de 75 %. El docente solo cierra para revisión. |
| D08 | Aprobación y publicación | Incorrecto | Dependiente del backend | Docente cierra en revisión. Publicar y editar lo cerrado se rechazan. Falta confirmación real de Secretaría. |
| D09 | Recursos académicos | Parcial | Demostrativo | Ficha PDF, material recuperado y SIGAEST condicionado a URL HTTPS autorizada. |
| D10 | Expedientes y solicitudes | Faltante | Demostrativo | Bandeja, respuesta y observación tras recarga. Derivación entre áreas pendiente. |
| D11 | Perfil profesional | Parcial | Demostrativo | Contacto, rectificación, actualización documental y revisión por cuenta. Sin aprobación institucional. |
| D12 | Persistencia docente | Incorrecto | Demostrativo | Se recuperaron asistencia, notas, estado, disponibilidad, material y expediente después de recargar. No sobrevive necesariamente al reinicio del proceso. |

## Alcance de las pruebas

Los scripts `test-demo-http` y `test-registros` ejercitan operaciones de demostración con datos ficticios. En el navegador se utilizaron el escenario inicial y una instancia aislada con registros. Se recorrieron las 16 vistas estudiantiles y 8 docentes a 390, 820 y 1440 × 900 (72 combinaciones vista/ancho). El documento React no presentó desbordamiento horizontal en estas medidas. La referencia ejecutada sí mostró desbordamiento horizontal leve en algunas vistas estrechas; no se reprodujo ese defecto. Se contrastaron menú, paneles, formularios, tablas y estados disponibles, pero no se certifica identidad de píxeles.

Esta pasada corrigió diferencias verificadas en la portada, la tarjeta dinámica de condición académica, los encabezados `h2` de Notificaciones, Aula y Comunicados, las opciones del plan (2010/2024), los filtros de ciclo ausentes en la referencia y el código de matrícula 2025-1. En la comprobación final del Dashboard, la jerarquía de encabezados coincidió y no hubo overflow horizontal a 390, 820 ni 1440 px. La regla de asistencia se alineó al HTML: 75 % cumple y 74 % no. Se compararon individualmente las ocho pantallas docentes en ambos portales, en el escenario inicial sin estudiantes; las pruebas `test-registros` y `test-demo-http` cubren escrituras y transiciones con datos ficticios.

La acción «Marcar avisos como leídos» queda deshabilitada en React cuando no hay avisos que modificar; el HTML de referencia la deja activa también en el estado vacío. Se conserva la protección contra una acción sin efecto. El cliente de autenticación ahora valida forma y campos requeridos de respuestas exitosas; los tests cubren payload malformado/incompleto, desafío y fallo de red.

En el cierre final se autenticaron ambos roles en navegador; se recorrieron las ocho URL de Estudiante y las ocho vistas de Docente, se comprobó el rechazo cruzado y se cerraron ambas sesiones. El Dashboard de cada rol no presentó overflow a 390, 820 ni 1440 px; tampoco hubo overflow en las 16 vistas recorridas a 1440 px. `npm.cmd run verify` pasó tras las modificaciones de código y `git diff --check` pasó tras actualizar estos informes. Las advertencias de conversión de fin de línea LF/CRLF no son errores del diff.

En login, escribir, cambiar el foco, mostrar/ocultar contraseña y recibir un error de acceso no cambió la posición del formulario en esos tres anchos. Una petición abortada mostró un aviso de conexión recuperable; al reintentar con credenciales inválidas, el formulario mostró el rechazo esperado. Los eventos `net::ERR_FAILED` y HTTP 401 de esa prueba son respuestas esperadas de QA, no errores de compilación. Se comprobó también que el cierre de sesión móvil permanece accesible y que el acceso cruzado de rol no concede la ruta privada.

La referencia dinámica muestra el catálogo como panel propio. React ahora conserva el selector/formulario y añade el panel de 21 trámites con requisitos, área inicial y acción «Solicitar» que enfoca el formulario. En navegador los 21 botones seleccionaron el trámite esperado y mostraron sus requisitos; la vista no tuvo overflow a 390, 820 ni 1440 px. Se preserva la URL y no se duplica el registro; la respuesta se guarda únicamente en demostración. Las diferencias de datos, algunos estados vacíos y el recorrido modal de la referencia siguen sin equivalencia pixel-perfect.

La retirada previa de `src/components/estudiante/p1/PortalServerP1.tsx` fue comprobada: el wrapper local no estaba versionado y no tenía consumidores. No se encontró evidencia de funcionalidades o cambios útiles del equipo eliminados con él.

Quedan pendientes las combinaciones de error y transición de todos los modales, los procedimientos institucionales completos, el gestor de contraseñas de una cuenta real, correo/OTP real, dispositivos físicos, lectores de pantalla y la inspección visual de cada variante/página PDF. Se conserva el resto de los cambios locales existentes.
