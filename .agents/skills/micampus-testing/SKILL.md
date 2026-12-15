---
name: micampus-testing
description: Usar para verificar una entrega en MiCAMPUS.
---

Registra línea base, ejecuta pruebas y comprueba navegación móvil y escritorio con ambos roles.

## Verificación
Ejecuta `npm run verify`. Documenta fallos y cobertura real por separado.

## Procedimiento de regresión
1. Registra línea base y reproduce cada defecto. Distingue pruebas estáticas, reglas y navegador.
2. Ejecuta verify y los recorridos de micampus-ui-ux y micampus-workflows. Revisa consola y PDF con texto largo, paginación y última fila.

## Aceptación
No reduzcas cobertura para aprobar. Informa pruebas omitidas y evita inferir éxito funcional del build.
