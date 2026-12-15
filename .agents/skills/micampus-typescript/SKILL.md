---
name: micampus-typescript
description: Usar para tipar contratos y estados en MiCAMPUS.
---

Modela transiciones con uniones y valida entradas desconocidas sin any.

## Verificación
Ejecuta `npx tsc --noEmit`. Cero diagnósticos en modo estricto.

## Procedimiento de regresión
1. Modela estados discriminados e IDs estables en contratos. Valida datos externos desde unknown.
2. Prueba números no finitos, campos vacíos, roles y periodos desconocidos. Revisa conversiones as.

## Aceptación
No silencies errores ni uses any. Cada respuesta consumida está tipada.
