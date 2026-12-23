# MiCAMPUS · Integración de los ocho portales

22 de diciembre de 2026. Integración local validada para demostración. La aceptación visual y funcional exhaustiva sigue abierta.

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

## Evidencia de validación

* npm.cmd run verify finalizó con código 0 después de corregir TS1117. Pasaron CSS, arquitectura, portal, gestión académica, matrícula, perfil, autenticación, registros, HTTP demo, ambas suites de gestión, TypeScript, ESLint y build Next.js.
* Las pruebas cubren CAPTCHA, bloqueo de 900 segundos, OTP, revocación, fallo de red, versiones, aislamiento, exclusión en producción, comprobantes, adjuntos y PDF con paginación y texto largo. También ejercitan descuento del 25 %, acreditación y confirmación, actas, cargas, horarios, expedientes y respaldo. Son pruebas locales con datos y fechas controlados.
* No hubo coincidencias de localStorage en src ni archivos de entorno versionados. La búsqueda acotada de claves privadas y tokens GitHub no sustituye un escaneo completo del historial.
* Chrome local mediante Playwright temporal, con consola y sesiones separadas. Se recorrieron las ocho URL estudiantiles y se activaron opciones laterales de los otros siete roles. A 390, 820 y 1440 por 900 no se detectó exceso de ancho del documento en las muestras. La activación programática de menús no acredita accesibilidad táctil. Una interrupción de red en Administrador obligó a repetir el recorrido con éxito.
* Se probó el ingreso por formulario, redirección y salida a /login de cada cuenta. La posición y ancho del campo de contraseña coincidieron antes y después de escribir y borrar en los tres tamaños. Se guardó un correo ficticio en Caja y se leyó tras recargar. El recorrido final de acceso y salida no registró errores de consola.

## Diseño y pendientes de aceptación

Se abrió en Chrome el archivo de Descargas MiCAMPUS - Sistema Integrado (1).html citado en MICAMPUS_INTEGRACION.md. No se recibió otro HTML junto al encargo. Se revisaron el acceso, la definición de menus del script integrado y referencias a wfRefreshStudent y closeRender. Los menús conservan las secciones principales del catálogo base y añaden opciones de expedientes y seguimiento. Falta cotejar cada estado dinámico con el HTML ejecutado, incluyendo tablas, acordeones, tarjetas, tipografía, iconos, errores, modales y espaciados. No se certifica equivalencia visual completa.

Para supervisión quedan pendientes capturas comparativas por rol y ancho, pruebas táctiles y de teclado, Atrás, foco y errores del login, recuperación completa en navegador, todos los filtros, formularios, descargas y adjuntos, caducidad real y trazas de las transiciones entre roles. Conservar evidencias sin cookies ni datos personales. Repetir npm.cmd run verify y git log --graph --oneline --decorate -30 para reproducir el control técnico.

Los adaptadores mantienen datos en memoria del proceso. Caja, Secretaría y Bienestar comparten registros académicos con Estudiante y Docente. El seguimiento institucional lee resúmenes de esas cuentas, pero sus expedientes semilla tienen historial independiente. No se comprobó continuidad de un mismo expediente desde Secretaría hasta Dirección y retorno, ni sincronización completa de carga, calendario y catálogos. No se equipararon registros por nombre. NestJS deberá aportar identificadores canónicos, autorización, persistencia transaccional, trazabilidad, custodia de archivos, recuperación y publicación oficiales. No se realizaron envíos a REGISTRA.
