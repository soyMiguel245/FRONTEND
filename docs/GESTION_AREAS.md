# MiCAMPUS · Demostración de gestión

Base 91d5ef3. Solo en desarrollo con npm run dev. Clave ficticia Contr@26 para Secretaría (11111111), Caja (22222222) y Bienestar (33333333). Reiniciar el proceso puede borrar los registros. Usar únicamente datos ficticios.

## Recorrido

1. En Caja, abrir Registro de operaciones, registrar un ingreso de 20 con referencia DEMO-01 y comprobar el saldo. Repetir la referencia debe mostrar un error. Exportar movimientos.
2. Desde Estudiante, registrar una encuesta y generar un cupón con comprobante ficticio dentro del calendario. En sesiones separadas pulsar Actualizar. Bienestar revisa la encuesta. Caja observa o acredita el comprobante. Secretaría revisa requisitos y confirma la matrícula.
3. Secretaría puede observar o publicar actas cerradas por el docente. Para trabajar con ejemplos de docente usar NEXT_PUBLIC_DEMO_CON_REGISTROS=1 según la guía de integración. Usar el botón Actualizar tras modificaciones de otra sesión.

## Integración y límites

Las rutas usan requirePortal, IntegratedShell y la sesión existente. Se ampliaron roles, login, iconos y los contratos de datos demo. La API académica anterior rechaza los tres roles. GET y POST de /api/demo-gestion usan sesión, origen de escritura, versión y proyección por rol. La demo comparte un estudiante y un docente en memoria. Cada escritura requiere la versión leída. El adaptador futuro de NestJS debe autorizar por usuario, periodo y expediente, validar documentos y guardar transacciones y auditoría de forma persistente.

Avance parcial. Se comparten vistas para operaciones y movimientos, así como trámites y expedientes. REGISTRA solo lista datos internos. Faltan edición de calendarios, documentos oficiales, seguimiento multietapa, autorizaciones de beneficios, sincronización visual de estados con los portales originales y comparación visual completa con el HTML. No hay pagos reales ni publicación institucional.

Ejecutar node scripts/test-gestion-areas.cjs y npm run verify. Probar la caducidad, descargas y navegación móvil manualmente antes de entregar.
