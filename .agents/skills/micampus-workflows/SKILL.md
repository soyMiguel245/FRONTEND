---
name: micampus-workflows
description: Usar para validar procesos académicos en MiCAMPUS.
---

Revisa requisitos de matrícula y listas oficiales. Prueba una unidad vacía y otra con notas publicadas.

## Verificación
Ejecuta `npm run test:matricula`. Los registros publicados quedan bloqueados.

## Procedimiento de regresión
1. Traza matrícula, carga, sesión y expediente por ID. Verifica estados contra el JavaScript final del HTML.
2. Prueba límite de créditos, vacantes, pago desigual, subsanación vencida y falta concreta. Guarda UE I, UE II y final independiente. Recarga y comprueba cierre.

## Aceptación
Solo Caja acredita y Secretaría publica. Las acciones quedan trazadas y la vigencia se revalida al confirmar.
