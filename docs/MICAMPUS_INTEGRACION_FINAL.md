# MiCAMPUS · Integración de los ocho portales

22 de diciembre de 2026. Integración local validada para demostración. La publicación institucional sigue pendiente.

## Historial y alcance

Se partió de main limpia en 91d5ef3, coincidente con origin/main tras fetch. No había entregas posteriores ni rama de integración. Se creó feature/integracion-final-micampus sin modificar main.

* MIGUEL ANGEL ALMENAGURDA TAIPE, 91d5ef3. Autenticación, base común, Estudiante y Docente.
* JOH4N_HT, 6730900 y d091419. Secretaría, Caja, Bienestar, calendarios, beneficios y derivaciones. Avance directo desde la base.
* Yourch Will García Taipe, f5ce5d6, f895fba, 7d75d19, cf45f34, 6bc39ab y 4b87951. Gestión institucional, tres portales, pruebas e informes.

El merge 6313dc2 conserva ambos extremos como padres. Se mantienen los informes anteriores. No hubo publicación ni cambios en NestJS.

## Siete conflictos y arquitectura

LoginForm.tsx usa rolActivo. roles.ts conserva las seis rutas nuevas y sus permisos. auth-client.ts reconoce las ocho respuestas y use-portal.ts usa ActiveRole. demo-auth.ts reúne las seis cuentas de gestión en un registro con control de colisiones. Las rutas resuelven la sesión en servidor y las vistas en features reutilizan el shell y CSS separado.

src/lib/gestion.ts expone las reglas institucionales y reexporta gestion-areas.ts. En src/app/api/demo-gestion/route.ts el parámetro rol selecciona el contrato de áreas con FormData y versión compuesta. Sin ese parámetro se usa JSON institucional con versión numérica. Cada rama comprueba la sesión y el rol. Las escrituras exigen origen coincidente y revalidan la sesión al leer el cuerpo. Se conservan la descarga limitada a archivos visibles y el respaldo exclusivo de TIC.

La fusión automática de Integrated.tsx duplicó users y chart. Se mantuvo una definición de cada icono y wallet. El layout usa el escudo existente para evitar el 404 de favicon. package.json ejecuta ambas suites y test-gestion-institucional.cjs prueba además GET y POST cruzados.

## Matriz de demostración

Todos los portales abrieron y permitieron cerrar sesión en Chrome. Identificadores ficticios por defecto en desarrollo, sujetos a configuración local. Las claves se omiten. La matriz resume las facultades principales de src/config/roles.ts y los adaptadores.

| Portal | Usuario | Ruta | Alcance comprobado por reglas o interfaz |
|---|---|---|---|
| Estudiante | 12345678 | /dashboard | Solicitudes, comprobantes, subsanación, notas y perfil propios |
| Docente | 87654321 | /docente | Asistencia, borrador y cierre de notas, recursos y casos derivados |
| Secretaría | 11111111 | /secretaria | Confirmación de matrícula, publicación de actas y expedientes |
| Caja | 22222222 | /caja | Movimientos y acreditación de pagos |
| Bienestar | 33333333 | /bienestar | Encuestas, sustentos y beneficios |
| Unidad Académica | 55555555 | /unidad-academica | Currículo, carga, horarios y supervisión |
| Dirección | 77777777 | /direccion-general | Seguimiento, reportes y decisiones con resolución |
| Administrador | 44444444 | /administrador | Cuentas, configuración, auditoría y respaldo |

## Evidencia de la integración inicial

* npm.cmd run verify finalizó con código 0 después de corregir TS1117. Pasaron CSS, arquitectura, portal, gestión académica, matrícula, perfil, autenticación, registros, HTTP demo, ambas suites de gestión, TypeScript, ESLint y build Next.js.
* Las pruebas cubren CAPTCHA, bloqueo de 900 segundos, OTP, revocación, fallo de red, versiones, aislamiento, exclusión en producción, comprobantes, adjuntos y PDF con paginación y texto largo. También ejercitan descuento del 25 %, acreditación y confirmación, actas, cargas, horarios, expedientes y respaldo. Son pruebas locales con datos y fechas controlados.
* No hubo coincidencias de localStorage en src ni archivos de entorno versionados. La búsqueda acotada de claves privadas y tokens GitHub no sustituye un escaneo completo del historial.
* Chrome local mediante Playwright temporal, con consola y sesiones separadas. Se recorrieron las ocho URL estudiantiles y se activaron opciones laterales de los otros siete roles. A 390, 820 y 1440 por 900 no se detectó exceso de ancho del documento en las muestras. La activación programática de menús no acredita accesibilidad táctil. Una interrupción de red en Administrador obligó a repetir el recorrido con éxito.
* Se probó el ingreso por formulario, redirección y salida a /login de cada cuenta. La posición y ancho del campo de contraseña coincidieron antes y después de escribir y borrar en los tres tamaños. Se guardó un correo ficticio en Caja y se leyó tras recargar. El recorrido final de acceso y salida no registró errores de consola.

## Segunda entrega · 6996e14

Se continuó desde 7139a8b. Se preservaron las URL, los proveedores, la estructura de App Router, los estilos separados y los dos contratos de gestión. No se incorporaron dependencias ni cambios en el backend.

| Portal | Comunicación demostrativa y correcciones | Vistas recorridas |
|---|---|---:|
| Estudiante | Consultas y subsanaciones, asistencia propia, notas publicadas, horario según matrícula y comunicados | 8 |
| Docente | Lista según matrícula confirmada, carga, horarios publicados, expediente documental, observaciones y derivación de revisión | 8 |
| Secretaría | Catálogo compartido, versiones aprobadas, ingresantes, calendario, matrícula oficial, cierre de actas y resultados individuales | 10 |
| Caja | Acreditación del comprobante asociado al cupón y estado reflejado en seguimiento | 7 |
| Bienestar | Encuestas, revisión de sustento y beneficio aplicado al cálculo del cupón | 7 |
| Unidad | Recepción por etapa, respuesta docente, planes, horarios, calendario de Secretaría y convocatoria pública | 9 |
| Dirección | Referencia de resolución, retorno de expediente, estado de pago y conteo de matrículas confirmadas | 8 |
| TIC | Acceso a ingresantes registrados, permisos, auditoría y exportación | 7 |

### Datos, permisos y contratos

El caso se conserva en la cuenta de origen. demo-enlace.ts genera las vistas autorizadas por etapa y devuelve la decisión al mismo ID. La subsanación invalida la versión institucional previa. Los adjuntos dejan de estar disponibles para el área que ya derivó el trámite. Los expedientes ficticios de otras personas siguen aislados. Las cuentas y competencias se detallan en la matriz superior.

demo-carga.ts enlaza la oferta 2024, ciclo IV, con las asignaciones de la cuenta docente de demostración. Se conserva el ID de carga al actualizar las horas de la misma unidad. La lista incluye al estudiante al confirmar la matrícula. La respuesta estudiantil excluye notas en borrador y datos de compañeros. Se unificaron dos catálogos después de verificar igualdad estructural. El adaptador de admisión solo devuelve fechas, instrucciones y apertura por GET público en desarrollo.

### Evidencia de regresión

* npm.cmd run verify terminó con código 0. Pasaron arquitectura, CSS, portal, gestión académica, matrícula, perfil, autenticación, registros, HTTP, ambas suites de gestión, TypeScript, ESLint y producción con 26 páginas generadas.
* scripts/test-gestion-areas.cjs comprueba beneficio, pago acreditado, confirmación, lista de clase, asistencia y visibilidad de la nota individual antes y después de publicar.
* scripts/test-gestion-institucional.cjs recorre convalidación desde Secretaría, observación de Unidad, subsanación, rechazo de versión antigua, decisión de Dirección y retorno a Secretaría. Comprueba descarga por etapa, fecha imposible, respuesta a observación docente, revisión de calificación, expediente documental, destinatarios y datos públicos.
* Chrome local se controló con Playwright temporal y consola activa, con ventanas de 390, 820 y 1440 por 900. Se probaron las ocho entradas y salidas, las redirecciones sin sesión de los ocho portales y el retorno a dashboard del estudiante que intenta abrir los siete portales ajenos. En recuperación se verificaron ambos campos obligatorios. CAPTCHA, bloqueo, OTP, caducidad y revocación tienen cobertura automatizada del adaptador.
* Hubo un bloqueo de clics a partir de 820 px causado por la capa del menú móvil. Se corrigió la prioridad de los estilos y se repitieron las interacciones. Pasaron el buscador de menú, filtros de registros y 15 descargas con contenido, una por ancho para horario docente y expediente en PDF, reportes de Unidad y Dirección y auditoría TIC en CSV.
* En tres contextos de Chrome se ejecutó una revisión de calificación mediante fetch de los adaptadores locales. Docente recibió la solicitud, Unidad la recibió tras la derivación y Estudiante recuperó el estado Aceptado después de recargar.
* En los recorridos finales no se observaron errores de consola, hidratación ni desbordamiento horizontal de la página. Las comprobaciones de tamaño no descartan recortes internos.

### Comparación con el diseño

Se ejecutó MiCAMPUS - Sistema Integrado (1).html de Descargas sin modificarlo. En el acceso móvil se corrigieron 7 px de separación y 8 px de posición del botón. Los campos y el botón coinciden en posición y tamaño a 390 y 820 px. A 1440 px la diferencia horizontal es inferior a 0,02 px. El campo de contraseña mantuvo sus dimensiones al editar, mostrar, ocultar, borrar y enviar vacío.

Coincidieron los siete encabezados visibles del tablero estudiantil. A 820 px el HTML excedió la ventana en 80 px y React en 0 px. Se cotejaron los títulos de tarjetas de 56 vistas de los otros siete roles y se corrigieron las ausencias detectadas. Se repitieron las ocho vistas de Dirección tras el último ajuste. En los siete inicios se cotejaron color, fondo, tipografía y relleno de barra lateral, tarjeta, navegación activa y título en escritorio.

### Alcance de publicación

Apto para revisión en desarrollo con datos ficticios. La ejecución de producción deshabilita deliberadamente las API demo. NestJS debe aportar sesiones y autorización institucional, identidades y relaciones de matrícula reales, persistencia transaccional, almacenamiento de archivos, auditoría duradera, recuperación y notificaciones reales. Las exportaciones locales carecen de validez oficial. No hay envío a REGISTRA.

El recorrido de menús combina activación programática y clics reales. No se certifica igualdad píxel a píxel ni la ejecución manual de todas las combinaciones de formularios, modales, permisos y descargas en cada ancho. La cobertura de procesos complejos incluye pruebas directas de los adaptadores. Los registros demo viven en memoria, se actualizan al recargar y se pierden al reiniciar el proceso. Los identificadores de ejemplo solo enlazan las cuentas configuradas, sin simular una población institucional completa.
