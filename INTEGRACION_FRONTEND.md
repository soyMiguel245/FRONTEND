# MiCAMPUS — Frontend integrado (11 de noviembre de 2026)

## Estado
El proyecto contiene las pantallas de login, recuperacion, verificacion, restablecimiento y confirmacion, asi como un destino minimo de dashboard. El API /api/demo-auth solamente funciona en modo desarrollo. No hay NestJS ni MariaDB conectados.

## Estructura
- src/app/(auth): pantallas de autenticacion; los parentesis no afectan las rutas publicas.
- src/app/(sistema)/dashboard: destino de demostracion.
- src/app/api/demo-auth: API temporal de desarrollo.
- src/components/auth: componentes visuales compartidos.
- src/lib: reglas de demostracion y cliente API.
- public/images: imagenes institucionales originales.

## Ejecucion
En la carpeta frontend:
```powershell
npm.cmd install
Copy-Item .env.local.example .env.local
npm.cmd run test:auth
npm.cmd run build
npm.cmd run dev
```
Abrir /login en el puerto indicado por Next.js.

El usuario de demostracion es 12345678 y la clave Demo1234!, fecha de nacimiento 01/01/2000. Los cambios en memoria se pierden al reiniciar. Solo para pruebas: no introducir credenciales reales.

## Integracion a Git existente
Este ZIP deliberadamente no contiene .git, node_modules, .next ni .env.local. Usar el script INSTALAR_EN_REPOSITORIO.ps1 del mismo paquete para copiar los archivos al repositorio Git original. El instalador crea un respaldo y no toca .git ni .env.local.
