---
name: micampus-git
description: Usar para colaborar sin sobrescribir cambios en MiCAMPUS.
---

Revisa git status --short antes y después. Conserva modificaciones ajenas y evita push a main.

## Verificación
Ejecuta `git diff --check`. Sin conflictos ni archivos personales añadidos.

## Procedimiento de regresión
1. Registra rama, HEAD y cambios previos, incluyendo borrados y recursos sin seguimiento.
2. Compara estado final y diff. Revisa que no se incluyan secretos, capturas o archivos de prueba temporales.

## Aceptación
Conserva trabajo ajeno e identifica los componentes compartidos. No publiques sin autorización.
