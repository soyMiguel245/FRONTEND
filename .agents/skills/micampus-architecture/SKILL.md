---
name: micampus-architecture
description: Usar para organizar rutas y funcionalidades en MiCAMPUS.
---

Mantén las páginas ligeras en app y la lógica en features. Revisa las importaciones de cada ruta.

## Verificación
Ejecuta `npm run test:architecture`. Se conservan las ocho rutas de Estudiante.

## Procedimiento de regresión
1. Traza URL, guard, shell, feature y adaptador. Evita ciclos e importaciones de fixtures en componentes comunes.
2. Prueba enlaces antiguos, recarga y Atrás en cada rol.

## Aceptación
Las ocho URL estudiantiles siguen accesibles y las vistas docentes tienen identificador estable.
