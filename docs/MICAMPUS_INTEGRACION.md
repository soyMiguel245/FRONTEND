# MiCAMPUS · Integración de frontend

Corte del 15 de diciembre de 2026. Referencia funcional y visual: `C:\Users\previ\Downloads\MiCAMPUS - Sistema Integrado (1).html`, ejecutada con sus scripts y paneles dinámicos. La matriz original de 41 indicadores está en `C:\Users\previ\Downloads\Auditoria_MiCAMPUS.txt`, sección 17. Estas fuentes no se incorporan al repositorio. La aplicación usa Next.js App Router con Cache Components. El único entorno de datos funcional es la demostración de desarrollo; no hay integración NestJS acreditada.

## Estructura y responsabilidades

| Ubicación | Responsabilidad |
| --- | --- |
| src/app/(auth) | Inicio, recuperación, verificación, restablecimiento y confirmación |
| src/app/(sistema) | Rutas de Estudiante y ProtectedStudentPortal |
| src/app/docente | Entrada de Docente, carga y vista en la URL |
| src/lib/portal-session.ts | requirePortal espera la petición con connection, resuelve la cookie, valida vigencia y exige rol antes de servir el portal |
| src/config | roles.ts define destino y permisos. student-navigation.ts mantiene rutas, anclas y menú |
| src/components/layout | PortalShell conserva los paneles de estudiante. IntegratedShell acepta menú y rol. Integrated aporta Card, Table e Icon. AcademicProvider carga y actualiza el registro del usuario |
| src/components | Procesos comparte Avisos, Aula, Archivo, Expediente y Documentacion. auth contiene ChangePassword y AuthFrame |
| src/features | Pantallas y formularios organizados por proceso. Docente separa navegación, registros y servicios |
| src/lib | use-portal comparte sesión, búsqueda, Escape y salida. auth-client gestiona recuperación. academico define operaciones. documentos compone PDF. contratos delimita adaptadores futuros |
| src/data/demo y src/lib/demo-* | Datos sintéticos y reglas de la simulación |
| src/app/api/demo-* | Adaptadores internos de Next.js disponibles solo en desarrollo |
| src/styles y CSS de cada feature | Variables, layout, estilos comunes y específicos. portal.css establece el orden de importación |

Se conserva el grupo (sistema) para evitar que su layout y sus selectores se apliquen a otro rol. La protección común ya es independiente de ese grupo. Si se reorganiza en grupos hermanos, mover primero el layout de estudiante a un subgrupo y comprobar que todas las URL públicas permanecen estables. No anidar otro portal bajo ProtectedStudentPortal.

Usar PascalCase en componentes y tipos, camelCase en operaciones y propiedades, sufijo Id para referencias, claves de menú estables y rutas en minúscula con guiones. No usar la etiqueta traducida como clave de navegación. Estudiante conserva /dashboard, /situacion-academica, /matricula, /plan-estudios, /cursos-horarios, /notas-historial, /tramites y /perfil. En Formación usar /plan-estudios#itinerario, /plan-estudios#unidades y /cursos-horarios#horarios. Sigue disponible /cursos-horarios#unidades. Docente conserva /docente y admite, por ejemplo, /docente?vista=notas&carga=CA-26B-DA. La vista y carga se cotejan con listas permitidas.

## Matriz de acceso y reparto

| Rol | Programador | Entrada y facultades actuales | Autoridad o dependencia pendiente |
| --- | --- | --- | --- |
| student | 1 | /dashboard · solicitar matrícula, enviar pago, crear y subsanar expedientes, leer notas y editar perfil | Secretaría confirma matrícula, Caja revisa pagos y Bienestar revisa sustentos |
| teacher | 1 | /docente · disponibilidad, asistencia, borrador y cierre de notas, materiales, respuesta a casos derivados y perfil propio | Unidad Académica asigna carga y plazos. Secretaría confirma registros |
| secretary | 2 | Sin ruta ni permisos | Expedientes, matrículas, padrones, actas y fichas oficiales |
| cash | 2 | Sin ruta ni permisos | Conciliación de cupón, comprobante, observación y pago |
| well | 2 | Sin ruta ni permisos | Encuestas, evaluación socioeconómica y vigencia de beneficios |
| academic | 3 | /unidad-academica · planes y datos curriculares, carga docente, programación con cruces, revisión docente, admisión, comunicados, expedientes de su etapa y reportes (demo) | NestJS para persistencia, publicación a Docente/Estudiante y convocatoria pública. Ver MICAMPUS_PROGRAMADOR_3.md |
| director | 3 | /direccion-general · consultas institucionales de solo lectura, resoluciones con referencia obligatoria y reportes (demo) | NestJS para resoluciones oficiales e indicadores consolidados |
| admin | 3 | /administrador · directorio de cuentas, activación y restablecimiento sobre el adaptador demo, matriz de permisos de solo lectura, SIGAEST HTTPS, auditoría y respaldo sin secretos | NestJS para identidad, permisos administrables, auditoría inmutable y respaldo integral |

El programador 1 también mantiene autenticación y componentes comunes. Antes de activar otro rol, acordar DTO, responsable, autorización y pruebas de denegación con el equipo. La visibilidad del menú es orientativa. NestJS deberá validar usuario, permiso, propiedad, carga, periodo, versión y transición en cada operación y descarga. Ninguno de los dos roles activos puede publicar notas, aprobar un pago o emitir una matrícula oficial.

## Datos y contratos

Los tipos de src/lib/contratos.ts proponen operaciones sin fijar URLs externas. Identidades vincula usuario y rol con estudiante, docente, programa, periodo, unidad, matrícula, carga, sesión, asistencia, evaluación, calificación, expediente, documento, comprobante y cupón. Inscripcion une matrícula con carga y alumno. AsistenciaInstitucional vincula sesión y marca. Justificacion exige asistencia, motivo, fecha, sustentos, estado y resolución. CalificacionInstitucional conserva UE I, UE II y Final por separado. Pago usa céntimos PEN en el contrato futuro. La demo muestra soles. Acordar la conversión en el adaptador. Fechas civiles AAAA-MM-DD en Lima, instantes de seguridad con vencimiento explícito.

* Matrícula pasa de requisitos y selección a prematrícula y cupón. La encuesta obligatoria, créditos, vacantes, prerrequisitos y ventana temporal se comprueban en el servidor local. Periodo ficticio 2026-II del 1 de julio al 31 de diciembre. La extensión hasta el 15 de enero de 2027 exige autorización y está desactivada. Probar con fechas inyectadas en las reglas, sin alterar el reloj del equipo.
* Beneficio requiere periodo, vigencia y porcentaje. Caja debe recalcular el importe, identificar duplicados y devolver una observación o verificación. Cada reenvío conserva el comprobante anterior. La ficha histórica usa datos de muestra.
* Solicitud pasa a En evaluación. Una observación permite subsanar en plazo y reenviar. Derivacion identifica origen, destino, versión y motivo. La bandeja docente usa casos sembrados independientes. Enviar una solicitud en Estudiante no la entrega automáticamente a otra cuenta.
* Asistencia admite Presente, Tardanza, Ausente y Justificado. Conforme al HTML definitivo, excluye ausencias y justificaciones del numerador y el mínimo de 75 % es inclusivo. La misma regla se comparte en horarios, historial y cálculo de notas; la nota mínima aprobatoria es 13. La autoridad institucional debe confirmar los datos oficiales antes de publicarlos.
* Nota admite borrador, cierre a En revisión, observación y publicación institucional. El cliente no calcula la nota final docente como promedio. La publicación visible de ejemplo es de solo lectura.
* IntegracionInstitucional.convocatoriaPublica es el punto de coordinación con Unidad Académica para la ficha de admisión. No existe convocatoria conectada. NEXT_PUBLIC_SIGAEST_URL solo debe contener una URL HTTPS autorizada por TIC, nunca claves ni tokens.

## Operación y seguridad

Usar npm ci y npm run dev con datos inventados. Configuración local opcional mediante DEMO_USER, DEMO_PASSWORD, DEMO_BIRTHDATE y DEMO_EMAIL y los equivalentes DEMO_TEACHER_*. Usar identificadores distintos. No versionar .env.local. El OTP mostrado en desarrollo no envía correo. Las cuentas y ambos adaptadores quedan deshabilitados en producción. La sesión dura una hora y la prueba de restablecimiento viaja en cookie HttpOnly restringida al adaptador. Al recargar la recuperación se pierde el borrador en memoria y debe reiniciarse.

Los registros se conservan en memoria del proceso de Next por rol y usuario, incluso al recargar o volver a entrar. Un reinicio, otro proceso o una nueva instancia pueden perderlos. La versión evita sobrescribir otra pestaña, con respuesta 409 y recarga manual. Adjuntos de demostración en memoria, máximo tres por envío, 5 MB cada uno y 50 MB por cuenta. Se comprueban extensión, MIME y firma inicial. Nunca subir documentos reales. NestJS deberá aportar almacenamiento duradero, análisis de archivos, políticas de retención, control de acceso por documento, trazabilidad inmutable, transacciones, idempotencia y notificaciones entre módulos.

Para sustituir la demo implementar ServicioAcceso, ServicioAcademico e IntegracionInstitucional con el transporte acordado. Reemplazar las lecturas de fixtures y los adaptadores de AcademicProvider y auth-client. `auth-client.ts` solo llama al adaptador local `/api/demo-auth`; ese path no es una URL institucional ni se debe extrapolar a NestJS. El inicio de sesión, cierre, recuperación, verificación, cambio/restablecimiento de contraseña y entrega de OTP institucionales quedan pendientes de acordar con el equipo de backend; no se inventan rutas. El cliente valida la estructura y los campos obligatorios de respuestas exitosas, muestra error explícito ante fallo de red o respuesta inválida y permite reintentar. Diferenciar 401, 403, 409, 413 y errores de validación. No reenviar al cliente secretos, OTP, datos de otra cuenta ni mensajes internos. Probar revocación distribuida, expiración, recuperación por correo y denegación cruzada antes del despliegue.

## Calidad

Consultar AGENTS.md y la documentación de Next instalada. En .agents/skills, micampus-architecture y micampus-nextjs-react rigen rutas y renderizado, micampus-typescript y micampus-api los contratos, micampus-auth-rbac y micampus-security los límites de acceso, micampus-workflows las transiciones, micampus-ui-ux la comparación visual, micampus-testing la evidencia y micampus-git la preservación del trabajo local.

Mantener CSS fuera de TSX, variables compartidas, selectores acotados, foco visible, etiquetas accesibles y tablas con desplazamiento local. Probar a 390, 820 y 1440 por 900. Comparar el HTML ejecutado con el mismo rol, vista, periodo y estado. Verificar teclado, formularios, avisos, diálogos, carga, errores y descarga. No aceptar una captura como prueba de autorización.

Ejecutar npm run verify. Incluye check:css, test:architecture, test:portal, test:academico, test:matricula, test:auth, test:registros, typecheck, lint y build. Los cuatro primeros conjuntos de interfaz y arquitectura son principalmente estáticos. Para el navegador iniciar npm run dev y ejecutar scripts/qa-portal.js como fragmento de DevTools en cada portal local autenticado y cada ancho. Comprueba destinos únicos, contenido, desbordamiento y errores del recorrido. Revisar además la consola y repetir manualmente los envíos, recargas, historial y PDF descritos en MICAMPUS_REAUDITORIA.md. Antes de integrar revisar git status --short y git diff --check. No incluir credenciales, adjuntos ni registros personales en evidencias.

## Validación local del 15 de diciembre de 2026

La comparación se hizo con el HTML anterior ejecutado en Chrome, incluyendo `wfRefreshStudent`, `wfRefreshCore` y `closeRender`. Se recorrieron las 16 vistas estudiantiles y las 8 docentes en 390, 820 y 1440 × 900. Ninguna de las 72 combinaciones mostró desplazamiento horizontal del documento React; las tablas anchas mantienen desplazamiento local. La referencia sí tuvo desbordamiento horizontal leve en algunas vistas estrechas. El catálogo dinámico separado se añadió a React sin quitar el selector/formulario: en navegador, los 21 botones seleccionaron la opción y revelaron sus requisitos; la vista tampoco desbordó en los tres tamaños.

En esta continuación se cotejaron las ocho vistas docentes entre referencia y React con el mismo rol y escenario inicial: Inicio, Carga académica, Horarios y disponibilidad, Gestión de asistencia, Gestión de notas, Recursos académicos, Expedientes y solicitudes y Perfil del docente. Se corrigieron los textos y encabezados `h2` del dashboard, la tarjeta dinámica de condición académica, el selector curricular (solo planes 2010 y 2024), los filtros de ciclo añadidos en React, el identificador de matrícula 2025-1 y el email de ejemplo que aparecía en el perfil docente. Se alineó asistencia al mínimo inclusivo del 75 %. Estos recorridos comparan estructura, encabezados, tablas y controles; no certifican paridad pixel-perfect.

En login se comprobó que escribir, cambiar de foco, alternar la contraseña y recibir un error no desplaza el formulario en los tres anchos. Se interceptó y abortó una solicitud a `/api/demo-auth`: apareció el mensaje de conexión; al quitar la interceptación, el reintento respondió con error esperado para credenciales inválidas. Chrome registró `net::ERR_FAILED` y HTTP 401 asociados a esa prueba. También se verificaron salida móvil, acceso cruzado de Estudiante a Docente, acceso sin sesión y el diálogo de matriculados en los tres tamaños.

En el cierre se repitió la autenticación real del adaptador local para Estudiante y Docente, se visitaron sus ocho vistas/rutas, se confirmó la redirección al inicio propio al solicitar la ruta del rol opuesto y se cerraron las sesiones. El Dashboard de ambos roles no tuvo overflow en 390, 820 ni 1440 px. En los ocho destinos de cada rol a 1440 px tampoco hubo overflow. La validación no equivale a aceptación de servicios institucionales.

Se verificaron diez tipos de PDF de demostración: todos terminan en `%%EOF` y tienen entre 1 y 3 páginas. La boleta y la primera página del récord se inspeccionaron en el visor integrado; `test-registros` cubre texto largo y paginación sintética. No se inspeccionaron visual ni accesiblemente todas las páginas y variantes. El catálogo de 21 trámites y los flujos locales están implementados; el análisis completo por indicador y sus límites está en [MICAMPUS_REAUDITORIA.md](MICAMPUS_REAUDITORIA.md).

## Escenarios de demostración

Por defecto se usa el estado inicial del HTML del diseñador. Docente tiene una unidad asignada, sin alumnos ni actas precargadas. Para probar la unidad con matrícula, las notas publicadas de solo lectura, los casos observados y las ausencias, iniciar otra instancia de desarrollo con NEXT_PUBLIC_DEMO_CON_REGISTROS=1. En PowerShell se puede definir con `$env:NEXT_PUBLIC_DEMO_CON_REGISTROS="1"` antes de arrancar Next. Al cambiar de escenario reiniciar el servidor. Los datos en memoria se separan por rol, usuario y escenario. No usar información real. El selector de escenario no concede permisos ni habilita las API en producción.

El acceso público de admisión es una vista de demostración en el login. Los datos de la ficha permanecen en el formulario y la vista previa hasta salir. El PDF se genera en el navegador. La publicación de fechas y disponibilidad de convocatoria corresponde a Unidad Académica. La ficha no registra una inscripción.

Las operaciones de perfil de estudiante usan student.profile.edit y las de contacto docente usan teacher.contact.edit. Los permisos se comprueban antes de interpretar el contenido de cada operación. El navegador conserva la sesión en una cookie HttpOnly. Los datos académicos no se guardan en Web Storage.

El script test-demo-http usa los manejadores NextRequest en un proceso separado con usuarios ficticios. Verifica aislamiento, adjuntos, conflictos de versión, cambio de sesión, bloqueo, OTP y la desactivación en producción. La matriz de cierre registra 8 indicadores completos, 28 demostrativos, 3 parciales y 2 dependientes del backend; los resultados y límites por indicador se encuentran en [MICAMPUS_REAUDITORIA.md](MICAMPUS_REAUDITORIA.md). Se comprobó que `src/components/estudiante/p1/PortalServerP1.tsx` no estaba versionado ni tenía consumidores; no hay evidencia de que su retirada eliminara funcionalidad.