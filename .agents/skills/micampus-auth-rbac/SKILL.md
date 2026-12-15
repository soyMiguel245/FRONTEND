---
name: micampus-auth-rbac
description: Usar para proteger accesos por rol en MiCAMPUS.
---

Resuelve la sesión en servidor. Prueba una cookie ausente, otra expirada y el rol opuesto.

## Verificación
Ejecuta `npm run test:auth`. Ningún rol accede a datos ajenos.

## Procedimiento de regresión
1. Contrasta permisos con la matriz. Autoriza cada operación en servidor.
2. Usa sesiones aisladas, URL cruzada, expiración, revocación, CAPTCHA al tercer fallo, bloqueo al quinto por 15 minutos y OTP de un uso.

## Aceptación
Un 401 de sesión abandona la vista privada. Ningún rol pendiente tiene acceso.
