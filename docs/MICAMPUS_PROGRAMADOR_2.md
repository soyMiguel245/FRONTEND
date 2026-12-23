# MiCAMPUS · Programador 2

Base 91d5ef3, rama `feature/secretaria-caja-bienestar`. Avance de frontend para revisión. Datos ficticios en memoria de desarrollo. El reinicio puede perder los cambios. Para las cuentas y el recorrido de matrícula consultar GESTION_AREAS.md.

## Pantallas y reglas

| Entrada | Vistas y acciones |
| --- | --- |
| /secretaria | Padrón, alta presencial con DNI único y referencia, consulta de expediente, catálogo por programa y ciclo, matrícula condicionada a requisitos y pago, actas en revisión, publicación u observación, trámites y expedientes, resumen CSV y PDF y seguimiento de confirmaciones. REGISTRA no recibe envíos. |
| /caja | Ingresos y egresos físicos, consulta, revisión de comprobantes y expedientes, saldo y CSV. Rechaza referencias repetidas, importes no positivos y fechas futuras. Al acreditar se recalcula el descuento y se registra el ingreso. No se mueve dinero. |
| /bienestar | Consulta de respuestas y requisitos, revisión de encuesta y sustento del hogar, solicitudes de apoyo y reporte agregado de cumplimiento. Los datos del hogar se reservan a este rol. |

Cada área reutiliza requirePortal, IntegratedShell, Card, Table, Icon, ChangePassword y los estilos integrados. Bandeja coordina navegación, búsqueda y decisiones. Paneles incluye perfil, catálogo, registro presencial y reportes. El catálogo de cinco programas proviene del HTML presentado. El perfil de cada área se conserva por separado para la única cuenta demo del rol.

## Integración

Se amplió el registro de roles, el login de desarrollo, la validación del cliente, usePortal y los iconos. La API académica previa excluye a estos roles. DatosPortal incorpora confirmación, verificación y revisión. La ruta interna /api/demo-gestion proyecta solo filas autorizadas de Estudiante y Docente y controla descargas. POST valida origen, sesión, versión y acción. Usar Actualizar antes de tomar una decisión tras un cambio externo. Los rechazos conservan los datos anteriores.

Para NestJS se necesitan ServicioAcceso, ServicioAcademico e IntegracionInstitucional con autorización por cuenta, programa, estudiante, expediente y periodo, auditoría, versiones concurrentes, persistencia de adjuntos, acreditación transaccional y referencias oficiales. La demostración usa una cuenta por área. No se definieron rutas externas.

## Validación y pendientes

Ejecutar `node scripts/test-gestion-areas.cjs` y `npm run verify`. La prueba específica cubre acceso cruzado, revocación, DNI repetido, autorización de alta, importes, matrícula, encuesta, cierre de acta, duplicados y versión obsoleta.

### Recorrido para la revisión del equipo

1. En Secretaría, abrir Gestión de matrícula y desplegar Calendario de matrícula. Revisar que el último día regular sea anterior al primero extemporáneo. En Registros académicos elegir una unidad y guardar la fecha de cierre. En Gestión de estudiantes registrar un antecedente de un periodo anterior para la cuenta demo. Repetirlo debe mostrar un error.
2. En Estudiante solicitar Constancia de notas. En Secretaría aceptar el expediente. En Caja registrar la referencia física y el importe de verificación. Al volver a Secretaría, la siguiente aceptación termina el trámite. Para observar, indicar el motivo y un plazo vigente. Las rutas que requieren Dirección o Unidad Académica quedan a cargo de sus responsables.
3. Antes de emitir el cupón, solicitar Apoyo económico con un adjunto ficticio del periodo actual. En Bienestar abrir Apoyo económico y consultas, aceptar e indicar el porcentaje, vigencia y sustento de la decisión. El descuento por FUT se recalcula al emitir el cupón y al acreditar. La autorización de ejemplo preexistente sigue disponible en ausencia de una nueva decisión.
4. Recargar Estudiante entre decisiones de otras sesiones. Consultar el pago después de su acreditación y la ficha tras confirmar Secretaría. Por defecto el periodo regular de ejemplo acaba el 31 de diciembre de 2026. Usar sesiones separadas para cada cuenta.

### Alcance de la integración

Los cambios de lectura en ProcesoMatricula, MatriculaSeguimiento y Registros de Docente reflejan decisiones de las áreas del Programador 2. Revisarlos con el Programador 1. Las fechas, antecedentes y el beneficio se conservan en MatriculaDemo. DatosPortal guarda los cierres de notas. Caso conserva la etapa para las rutas con áreas repetidas. Las escrituras se validan en el servidor.

La prueba de áreas incluye una matrícula con S/ 120 de base y autorización del 25 %, cupón de S/ 90, acreditación y confirmación. El ensayo de reglas usa datos ficticios y fecha controlada. Queda pendiente verificar manualmente en conjunto todos los adjuntos y PDF, el recorrido entre navegadores de los distintos roles y la fidelidad visual de cada formulario móvil. No se realizaron envíos a REGISTRA ni operaciones reales.
