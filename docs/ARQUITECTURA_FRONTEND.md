# Arquitectura frontend MiCAMPUS

- Next.js App Router: `src/app/(sistema)/layout.tsx` protege y presenta las ocho rutas.
- `src/features/` contiene componentes por funcionalidad.
- `src/components/layout/` contiene la estructura reutilizable del portal.
- `src/data/demo/` contiene datos de demostración; NO son datos institucionales.
- `src/styles/portal.css` importa los fragmentos CSS preservando el orden original de la cascada UI/UX.
- Los estilos compartidos se encuentran en `src/styles/layout` y `src/styles/shared`; los exclusivos de un módulo se ubican en su carpeta de `src/features`.
- Los archivos de prueba en `scripts/` están denominados por su responsabilidad funcional.

Ejecutar: `npm run test:all`, `npm run lint`, `npm run build`.

Advertencia: la CSS heredada se ha segmentado y aislado por responsabilidad, pero no se han convertido todos sus selectores a CSS Modules; esa migración requiere validación visual.
