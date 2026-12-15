---
name: micampus-ui-ux
description: Usar para replicar la interfaz aprobada en MiCAMPUS.
---

Compara menú, tablas y formularios del HTML a 390, 820 y 1440 px. Separa CSS y TSX.

## Verificación
Ejecuta `npm run check:css`. Sin desbordamiento horizontal de página ni pérdida de acciones.

## Procedimiento de regresión
1. Abre el HTML aprobado en un contexto aislado y revisa sus funciones finales wfRefreshStudent y closeRender.
2. Compara capturas, estilos y límites de tarjetas, menús, formularios y modales en 390, 820 y 1440 por 900. Usa teclado y verifica scroll.

## Aceptación
Sin recortes ni títulos repetidos. Salir accesible incluso en móvil. Documenta diferencias y vistas no comparadas.
