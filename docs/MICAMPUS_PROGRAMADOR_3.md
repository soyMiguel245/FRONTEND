# MiCAMPUS · Programador 3

Módulos Unidad Académica, Dirección General y Administrador/TIC. Rama `feature/unidad-direccion-admin`. Issues #29, #30, #31/#34 y #32. Corte del 16 de diciembre de 2026.

Referencia funcional: HTML definitivo "MiCAMPUS - Sistema Integrado" (8 roles), script `mc-integrated-js`: menús `academic`, `director` y `admin`, funciones `plans`, `curricularPanel`, `teachers`, `schedules`, `monitor`, `admissionAdmin`, `reports`, `enrollment(false)`, `users`, `directoryPanel`, `permissions`, `settings`, `audit`, `backup`, `profile` y la bandeja `wfAdminPanel`. El HTML no se incorpora al repositorio.

## Rutas y estructura

| URL | Rol | Vistas (`?vista=`) |
| --- | --- | --- |
| `/unidad-academica` | academic | inicio, planes, docentes, horarios, seguimiento, admision, reportes, expedientes, perfil |
| `/direccion-general` | director | inicio, institucional, matricula, seguimiento, docentes, reportes, resoluciones, perfil |
| `/administrador` | admin | inicio, usuarios, permisos, configuracion, auditoria, respaldos, perfil |

Las vistas desconocidas vuelven a `inicio`. Cada `page.tsx` es ligero: resuelve la sesión en servidor con `requirePortal(rol)` dentro de `Suspense`, monta `GestionProvider` y delega en la feature. Igual que `/docente`.

| Ubicación | Contenido |
| --- | --- |
| `src/app/{unidad-academica,direccion-general,administrador}/page.tsx` | Rutas protegidas |
| `src/app/api/demo-gestion/route.ts` | Adaptador local (solo `development`). Sesión, rol, origen, tamaño, versión 409 y autorización por operación |
| `src/lib/gestion.ts` | Tipos, operaciones (`OperacionGestion`) y reglas puras: cruces de horario, URL HTTPS, CSV seguro |
| `src/lib/demo-gestion.ts` | Estado inicial, matriz operación→permiso, transiciones, visibilidad por rol, respaldo y resúmenes de solo lectura |
| `src/data/demo/gestion.ts` | Programas y catálogo curricular del HTML, cuentas semilla, rutas de trámite y expedientes ficticios |
| `src/components/layout/GestionProvider.tsx` | Contexto cliente: carga, guardado, error, reintento y salida ante 401 |
| `src/features/gestion/` | Componentes comunes de los tres roles: inicio, catálogo, seguimiento, reportes, bandeja de expedientes, perfil, diálogos y confirmaciones. `gestion.css` |
| `src/features/unidad-academica/` | Shell, currículo, gestión docente, programación de clases y admisión |
| `src/features/direccion-general/` | Shell y consulta institucional de solo lectura |
| `src/features/administrador/` | Shell, usuarios, roles y permisos, configuración, auditoría y respaldos |
| `scripts/test-gestion-institucional.cjs` | Prueba de Route Handlers y reglas (`npm run test:gestion`, incluida en `test:all`) |

CSS separado del TSX: se reutiliza `src/styles/integrado.css` y se añade `src/features/gestion/gestion.css` con selectores acotados a `#mcIntegrated` y prefijo `gs-`.

## Funcionalidades

**Unidad Académica.** Inicio con indicadores, accesos rápidos y comunicados académicos. Periodo académico vigente en consulta de solo lectura (2026-2, ciclos II, IV y VI, matrícula extemporánea no autorizada): el HTML no asigna a este rol la apertura de periodos y el calendario de matrícula pertenece a Secretaría. Catálogo curricular por programa y ciclo con exportación CSV; versiones curriculares (vigencia, documento obligatorio si está aprobada, sin duplicar denominación); datos curriculares por unidad (código único por programa, horas, créditos de 0,5 a 24). Gestión docente: padrón y disponibilidad, observaciones con respuesta, revisión documental, rectificaciones (al aprobarse actualizan el dato; la condición laboral solo admite Nombrado o Contratado) y carga horaria con retiro confirmado. Programación de clases: solo ciclos II, IV y VI en 2026-2, validación de cruce por docente, ambiente o grupo, borrador, retiro confirmado y publicación confirmada. Seguimiento académico, admisión (información pública e ingresantes), reportes CSV y PDF, bandeja de expedientes y perfil.

**Dirección General.** Inicio, gestión institucional de solo lectura (catálogo, versiones curriculares y programación publicada), seguimiento de matrícula, seguimiento académico, información docente, reportes institucionales, resoluciones y autorizaciones, y perfil. Para dar conformidad exige la referencia de la resolución. El HTML definitivo no define gráficos para este rol; no se inventaron indicadores ni fórmulas.

**Administrador/TIC.** Cuentas del sistema: alta administrativa, edición, activar o desactivar con confirmación, sin desactivar la propia cuenta, y restablecimiento confirmado. Cuentas académicas: un estudiante requiere ingresante registrado. Matriz de roles y permisos de solo lectura, configuración (las reglas de 13, 75 % y 24 créditos son de solo lectura), dirección SIGAEST solo HTTPS y sin credenciales, auditoría con exportación y copia JSON sin contraseñas, sesiones ni datos de perfil.

**Expedientes.** Se siguen las rutas del HTML (por ejemplo, Convalidación: Secretaría → Unidad Académica → Dirección → Secretaría). Solo atiende el área de la etapa actual. Las decisiones posibles son conformidad y derivación, observación con plazo vigente o rechazo. Cada decisión queda registrada.

## Autenticación y RBAC (cambios compartidos)

No se creó otro sistema de autenticación. Se extendió el existente con cambios mínimos, que deben coordinarse con el Programador 1:

* `src/config/roles.ts`: `home` y permisos de academic, director y admin. Se añade `rolActivo()`.
* `src/lib/demo-auth.ts`: tres cuentas demo (`55555555`, `77777777` y `44444444`, configurables con `DEMO_ACADEMIC_*`, `DEMO_DIRECTOR_*` y `DEMO_ADMIN_*`). `setAccountActive` y `resetAccount` revocan sesiones. Una cuenta desactivada no inicia sesión y su sesión deja de ser válida. El restablecimiento nunca devuelve la contraseña.
* `src/lib/auth-client.ts`, `LoginForm.tsx` y `use-portal.ts` aceptan los nuevos roles con portal.
* `src/components/layout/Integrated.tsx`: iconos `users`, `chart`, `shield` y `settings`.
* `package.json`: script `test:gestion`, añadido a `test:all`.

Contraseñas demo por defecto: `Unidad2026!`, `Direccion26!` y `Admin2026!`. Son solo para desarrollo, se pueden cambiar por variables de entorno y no deben usarse fuera de la demostración.

Cada operación se autoriza en el servidor con la matriz `operación → permiso` antes de interpretar su contenido. Ver un menú no concede permisos. Visibilidad: Unidad Académica y Dirección reciben solo las cuentas docentes y los expedientes de su ruta, y no reciben la auditoría. TIC no recibe expedientes académicos. Los perfiles de otros usuarios no se envían a nadie.

## Separación demo / real

* El registro institucional vive en la memoria del proceso de Next (`globalThis.campusGestion`), por escenario. Se pierde al reiniciar.
* La comunicación entre módulos es demostrativa y de solo lectura. Los resúmenes de seguimiento (sesiones, actas, cupones) se construyen desde `globalThis.campusCuentas` del adaptador `demo-academico`, sin modificarlo.
* No llegan a otros portales los horarios publicados, los comunicados, la información de admisión (la ficha pública del login sigue sin conexión) ni las cuentas nuevas del directorio. Las cuentas nuevas no pueden iniciar sesión.
* Nada se guarda en `localStorage` ni `sessionStorage`. Las descargas CSV, JSON y PDF se generan en el navegador y quedan registradas en la auditoría.

## Dependencias pendientes de NestJS

Sin URLs supuestas. Hay que acordar el DTO, el responsable y las pruebas de denegación de estas operaciones:

1. Directorio de usuarios: alta, edición, estado, restablecimiento por correo, vínculo con ingresantes de Secretaría y revocación distribuida.
2. Roles y permisos administrables con validación por usuario, permiso, periodo y transición.
3. Planes y versiones curriculares, datos de unidades didácticas y catálogo institucional.
4. Carga docente y programación con transacciones, versión y notificación a Docente y Estudiante.
5. Observaciones, rectificaciones y expediente documental docente con almacenamiento de archivos.
6. Convocatoria de admisión (`IntegracionInstitucional.convocatoriaPublica`) para la ficha pública.
7. Expedientes con derivación (`Derivacion`), resoluciones, plazos, adjuntos y notificaciones.
8. Indicadores consolidados de matrícula, asistencia y notas publicadas.
9. Auditoría inmutable, respaldo integral y políticas de retención.
10. Configuración institucional y dirección de SIGAEST administradas por TIC.

## Pruebas realizadas

| Prueba | Resultado |
| --- | --- |
| `npm.cmd run verify`: check:css, test:all con test:gestion, typecheck, lint y build | Aprobado |
| `test-gestion-institucional`: 401 sin sesión, 403 de Estudiante, 403 por origen cruzado, permisos cruzados entre los tres roles, visibilidad, validaciones, cruces, publicación, expedientes, cuentas, desactivación que bloquea el login, restablecimiento, 409, 413, 404 en producción y estructura sin almacenamiento web | Aprobado |
| Navegador (Chrome, `NEXT_PUBLIC_DEMO_CON_REGISTROS=1`): las 24 vistas en 390, 820 y 1440 × 900 | Sin desplazamiento horizontal del documento |
| URL cruzadas entre los cinco portales | Redirige al inicio propio |
| Rutas sin sesión | Redirigen a `/login` |
| Unidad Académica: alta y publicación de horario, error de cruce, atención de expediente | Correcto |
| Dirección General: atención sin referencia de resolución (error) y con referencia (derivado) | Correcto |
| Administrador/TIC: desactivar cuenta propia bloqueado; desactivar 77777777 impide el login con contraseña correcta; reactivarla restablece el acceso; SIGAEST rechaza `http://` | Correcto |

Pendiente: comparación visual lado a lado con el HTML ejecutado (solo se cotejaron estructura, menús, encabezados, tablas y acciones), lectores de pantalla y pruebas contra NestJS. En desarrollo, la consola muestra `Could not validate instant` al redirigir otro rol desde `/dashboard`. Ocurre igual con la cuenta Docente y proviene del layout de Estudiante.