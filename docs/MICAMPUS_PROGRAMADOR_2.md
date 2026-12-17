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

Antes de dar por finalizado el alcance, completar calendarios editables, historial individual, derivaciones multietapa y autorización de beneficios. Coordinar con el responsable del portal estudiantil la visualización de confirmaciones. Verificar los flujos completos entre sesiones, vencimientos, todos los documentos descargados y cada formulario en móvil. Los reportes reflejan el escenario de demostración de una cuenta estudiantil.
