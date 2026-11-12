# MiCAMPUS – Sistema de Matrículas (frontend)

## Alcance actual

Proyecto derivado del `frontend.zip` proporcionado. Se mantienen Next.js **16.4.5**, React **19.3.0**, TypeScript, Tailwind CSS (instalado e importado) y los dos recursos institucionales originales en `public/images`.

Esta entrega implementa **únicamente el prototipo de autenticación y recuperación**. Los siete módulos institucionales, el backend NestJS y la base de datos MariaDB de la arquitectura aún no están implementados aquí.

> **Modo DEMO exclusivamente para desarrollo:** la ruta `/api/demo-auth` está deshabilitada cuando `NODE_ENV` no es `development`. Los datos se guardan en memoria del servidor y desaparecen al reiniciar. Es incompatible con producción, con múltiples servidores y con 108 usuarios concurrentes. Una verificación aritmética no reemplaza controles reales antiautomatización. Los datos de fecha de nacimiento no son suficientes por sí solos para comprobar identidad. El envío real al correo tampoco existe sin configuración de proveedor. No introducir datos reales ni secretos institucionales en el prototipo.

## Requisitos / Windows

Node.js 20.9 o superior y npm, VS Code.

```powershell
cd "C:\Users\previ\Documents\PROYECTO_IESTP\frontend"
npm.cmd install
npm.cmd run dev
```

Abrir `http://localhost:3000/login`.

Para comprobar tipos, sintaxis y reglas:

```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd run test:auth
npm.cmd run build
```

**No copiar el `node_modules` de otra computadora**. El ZIP de distribución incluye solo código y recursos. Instalar dependencias mediante `npm.cmd install`.

## Cuenta solo de demostración

- Usuario: `12345678`
- Clave inicial: `Demo1234!`
- Fecha de nacimiento para recuperación: `01/01/2000` (HTML: `2000-01-01`)
- Código de recuperación de 6 dígitos: aparece como **MODO DEMO** en la pantalla de verificación mientras NO exista proveedor de correo configurado.

Al reiniciar el servidor de desarrollo se restablece el usuario de prueba y su contraseña inicial. El bloqueo de 15 minutos se guarda temporalmente en el servidor y la pestaña recuerda el contador; si se reinicia el servidor, se puede abrir una ventana nueva para repetir el ensayo.

## Rutas

| Ruta | Función |
|---|---|
| `/login` | Usuario, contraseña, reto aritmético, errores, bloqueo temporal |
| `/recuperar-contrasena` | Usuario + fecha de nacimiento; comprobación de campos |
| `/verificar-identidad` | OTP de 6 dígitos, vencimiento 10 min, reenvío 60 s, máximo 3/h |
| `/restablecer-contrasena` | Dos contraseñas, 8–15 caracteres, mayúscula, minúscula, número y símbolo permitido |
| `/contrasena-actualizada` | Confirmación de cambio de clave |
| `/dashboard` | Solo destino mínimo del login de demostración; no son las matrículas reales |
| `/api/demo-auth` | API local de demostración, solo disponible en desarrollo |

## Referencia Figma / pruebas de aceptación

1. El diseño muestra la fotografía institucional a la izquierda (aprox. 60 %) y el panel MiCAMPUS a la derecha (40 %), con el logo y pie.
2. Usuario o contraseña vacíos → error.
3. Reto incorrecto → no se acepta el envío. El desafío es de un solo uso.
4. Contraseña incorrecta → mensaje. Cinco errores seguidos del mismo usuario → bloqueo de 15 min y contador.
5. Recuperación con campos vacíos → mensajes. Usuario o fecha incorrecta → mensaje de demo.
6. Recuperación correcta → código de 6 dígitos; expira a los 10 min. Solo puede usarse una vez.
7. Reenvío → 60 s entre solicitudes; máximo 3 solicitudes por hora.
8. Nueva clave débil → mensaje. Campos distintos → mensaje.
9. Clave correcta y confirmada → estado de éxito y regreso a login.
10. Probar nuevo login con la nueva contraseña dentro de la misma sesión del servidor.

## Arquitectura propuesta (según diagrama entregado)

- Servidor 1: frontend Next.js 16 + React 19, TypeScript, Tailwind CSS, Nginx, Ubuntu.
- Servidor 2: backend NestJS + Node.js, API REST, módulos de autenticación, oferta académica, matrículas, administración, constancias, reportes, notificaciones y auditoría.
- Servidor 3: MariaDB + InnoDB, red privada, respaldos y almacenamiento institucional.

**No confundir el API de demo de Next.js con el backend NestJS.** Para producción, reemplazar `src/lib/auth-client.ts` por un cliente que se comunique con el backend NestJS (idealmente a través de proxy o BFF con sesiones seguras), y migrar reglas, OTP, limitaciones, persistencia y auditoría a servicios y tablas de MariaDB. No guardar datos personales en `public` ni credenciales en GitHub.

## Colaboración con GitHub

Consultar `GUIA_TRABAJO_EQUIPO.md` para la secuencia de los dos programadores y los archivos que corresponde integrar a cada uno.
