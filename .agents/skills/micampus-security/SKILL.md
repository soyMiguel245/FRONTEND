---
name: micampus-security
description: Usar para revisar datos y sesiones en MiCAMPUS.
---

Verifica cookies HttpOnly, caducidad y revocación. Busca escrituras de datos personales persistentes.

## Verificación
Ejecuta `git grep localStorage -- src`. Sin contraseñas almacenadas ni datos privados en localStorage.

## Procedimiento de regresión
1. Revisa cookies, origen de escrituras y propiedad de adjuntos. Usa datos ficticios en desarrollo.
2. Valida firma, tamaño, extensión y descarga. Inspecciona Web Storage y archivos sin seguimiento. Comprueba rechazo de API demo en producción.

## Aceptación
No hay secretos ni tokens en almacenamiento web ni acceso a documentos ajenos.
