# MiCAMPUS — Portal del Estudiante

Frontend académico desarrollado con Next.js 16, React 19 y TypeScript. Esta versión integra **ocho módulos** en una arquitectura organizada por funcionalidades. Se preserva el diseño visual de referencia UI/UX y el historial de contribuciones de los tres programadores.

## Alcance implementado

| Ruta | Funcionalidad |
| --- | --- |
| `/dashboard` | Inicio del estudiante |
| `/situacion-academica` | Consulta académica |
| `/tramites` | Trámites estudiantiles / FUT (demostración) |
| `/cursos-horarios` | Cursos y horarios |
| `/plan-estudios` | Plan de estudios |
| `/notas-historial` | Notas e historial académico |
| `/matricula` | Matrícula y seguimiento (demostración) |
| `/perfil` | Perfil estudiantil |

También incluye login, recuperación y restablecimiento de contraseña **en modo de demostración local**.

## Arquitectura

- `src/app/(sistema)`: rutas del área de estudiante y layout compartido.
- `src/components/layout`: encabezado, menú y protección de sesión de demostración.
- `src/features`: código de los ocho módulos, separado por responsabilidad.
- `src/styles`: estilos generales, navegación y reglas UI/UX compartidas.
- `src/data/demo`: datos simulados.
- `src/config`: configuración de navegación.
- `scripts`: pruebas de arquitectura, componentes, autenticación y CSS.

**Nota CSS:** los estilos históricos del prototipo están distribuidos en archivos de layout, compartidos y funcionalidades. `src/styles/portal.css` conserva el orden de importación para no alterar la cascada. No todos los estilos están encapsulados como CSS Modules; `portal-loading.module.css` y los estilos de autenticación sí usan este enfoque.

## Ejecutar en Windows / PowerShell

Requisitos: Node.js compatible con Next.js 16 y npm. No subir `.env.local` ni `node_modules`.

```powershell
npm.cmd install
npm.cmd run dev
```

Abrir `http://localhost:3000/login`. Las variables locales se configuran tomando como referencia `.env.local.example`.

## Verificación de entrega

```powershell
npm.cmd run verify
npm.cmd audit
```

`verify` encadena la comprobación de importaciones CSS, pruebas locales, TypeScript, ESLint y compilación de producción. Las pruebas automáticas no reemplazan una revisión manual de las ocho pantallas contra el diseño UI/UX.

## Limitaciones conocidas

- La autenticación, recuperación y estado de sesión se implementan para **desarrollo local**. El endpoint `/api/demo-auth` está deshabilitado fuera de `NODE_ENV=development`.
- No hay backend NestJS, base de datos institucional ni pasarela real de pagos integrados. Los datos de negocio son demostrativos.
- La navegación y el frontend funcionan para revisión académica; **no debe desplegarse como un sistema institucional de producción sin implementar backend, persistencia, pruebas de seguridad y auditoría**.
- `npm install` notificó vulnerabilidades moderadas; revisar `npm audit` y actualizar dependencias con pruebas antes de un despliegue. Evitar `npm audit fix --force` sin analizar impacto.

## Trazabilidad de aportes

Las carpetas temporales de programadores `p1`, `p2` y `p3` se eliminaron del código final. La autoría se conserva mediante Git, commits y los Pull Requests históricos de cada integrante. La reorganización se integró en el commit `cc3ffdb`.

Para arquitectura y entrega, consultar `docs/ARQUITECTURA_FRONTEND.md` y `docs/CIERRE_TECNICO.md`.
