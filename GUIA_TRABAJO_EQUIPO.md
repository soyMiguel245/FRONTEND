# Cómo continuar desde el ZIP ORIGINAL y colaborar en GitHub

## Dato de partida confirmado

El primer programador creó la estructura del login (`46d4f08`) y fusionó el PR #1. Los otros dos deben aportar cambios reales en sus cuentas. El repositorio es `https://github.com/soyMiguel245/FRONTEND.git`.

**No deben subir el ZIP original de 206 MB**: contiene `node_modules`, `.next` y una carpeta `.git` copiada. Esto genera conflictos innecesarios y podría exponer archivos no destinados al repositorio. Usen el repositorio remoto y los *parches de código fuente* que se entregan por separado.

## Antes de empezar (cada uno en su propia computadora)

1. Aceptar la invitación de GitHub al repositorio privado.
2. Abrir PowerShell:

```powershell
cd "$HOME\Documents"
git clone https://github.com/soyMiguel245/FRONTEND.git MiCAMPUS-TRABAJO
cd MiCAMPUS-TRABAJO
npm.cmd install
code .
```

Si ya tienen un clon Git auténtico, no clonar otra vez: confirmar `git remote -v` y `git status` antes de continuar. **Una carpeta descomprimida de ZIP no garantiza vinculación al repositorio remoto.**

## Programador 2 — visual/UI

```powershell
git switch main
git pull origin main
git switch -c feature/login-estilos
```

Descomprimir `MiCAMPUS_PARTE_2_UI.zip` y copiar el contenido de la carpeta `frontend` SOBRE la carpeta clonada `MiCAMPUS-TRABAJO` sin borrar `.git`. No copiar los archivos del parche 3 todavía.

Archivos que le corresponden:

- `src/app/login/login.module.css`: todas las clases, adaptación responsive y medidas Figma.
- `src/app/login/page.tsx`: reutilizar el marco visual.
- `src/components/auth/AuthFrame.tsx`: fondo, columnas, logo y pie de página.
- `src/app/globals.css` y `src/app/layout.tsx`: estilos comunes y metadatos.

El CSS del parche mantiene clases de **compatibilidad** para que el `LoginForm.tsx` original del Programador 1 siga funcionando mientras llega el tercero.

El programador 2 debe abrir `/login`, **comprobar y corregir realmente** diferencias con Figma; tomar captura; realizar build; y entonces registrar su contribución:

```powershell
npm.cmd run build
git status
git add src/app/login/login.module.css src/app/login/page.tsx src/components/auth/AuthFrame.tsx src/app/globals.css src/app/layout.tsx
git commit -m "Ajustar UI del login MiCAMPUS segun Figma"
git push -u origin feature/login-estilos
```

Crear Pull Request hacia `main`; revisar y fusionar antes del trabajo final del tercero. **El commit debe pertenecer a quien realmente hizo/revisó el trabajo.**

## Programador 3 — lógica/validaciones/recuperación

Después de que el PR del programador 2 esté fusionado:

```powershell
git switch main
git pull origin main
git switch -c feature/login-validaciones
```

Descomprimir `MiCAMPUS_PARTE_3_VALIDACIONES.zip`. Copiar su contenido `frontend` a `MiCAMPUS-TRABAJO` SIN sustituir el `login.module.css` que trabajó el programador 2.

Archivos que le corresponden:

- `src/app/login/LoginForm.tsx` y `src/components/auth/Icons.tsx` / `Toast.tsx`.
- Páginas y formularios de recuperar, verificar, restablecer y contraseña actualizada.
- `src/lib/demo-auth.ts`, `src/lib/auth-client.ts` y `src/app/api/demo-auth/route.ts`.
- `/dashboard` de demostración y script de pruebas de reglas.
- `package.json` añade `test:auth` SIN cambiar dependencias, y documentación del prototipo.

Debe verificar **individualmente** los casos vacíos, errores, cinco fallos, bloqueo 15 minutos, OTP 6 dígitos / 10 min / 60 s / 3 por hora, y contraseña 8–15 caracteres con complejidad. La recuperación por correo auténtico queda pendiente de configuración institucional.

```powershell
npm.cmd run lint
npm.cmd run test:auth
npm.cmd run build
npm.cmd run dev
```

Después detener servidor con `Ctrl+C`, hacer `git status`, revisar cambios y commit:

```powershell
git add src/app/login/LoginForm.tsx src/app/api src/app/recuperar-contrasena src/app/verificar-identidad src/app/restablecer-contrasena src/app/contrasena-actualizada src/app/dashboard src/components/auth/Icons.tsx src/components/auth/Toast.tsx src/lib scripts package.json README.md GUIA_TRABAJO_EQUIPO.md
git commit -m "Implementar validaciones y flujo demo de recuperacion MiCAMPUS"
git push -u origin feature/login-validaciones
```

Crear y revisar PR hacia `main` y fusionarlo. No usar `git add .` sin revisar. Si un archivo no existe en su rama, quitarlo del comando correspondiente. Si se cambió CSS, coordinar con el programador 2.

## Responsable del repositorio: comprobación final

```powershell
cd "C:\Users\previ\Documents\PROYECTO_IESTP\frontend"
git status
git switch main
git pull origin main
npm.cmd install
npm.cmd run lint
npm.cmd run test:auth
npm.cmd run build
npm.cmd run dev
```

Abrir `http://localhost:3000/login` y hacer el recorrido de las 10 capturas. Comprobar autorías con:

```powershell
git fetch origin --prune
git --no-pager log origin/main -15 --format="%h | %an | %ae | %s"
```

Las contribuciones deben ser genuinas; no se deben fabricar commits o cambiar el correo de Git para simular que otro programó.

## El proyecto completo también viene en un ZIP

`MiCAMPUS_FRONTEND_COMPLETO_DEMO.zip` sirve como **copia de referencia ejecutable** y muestra el resultado esperado una vez fusionadas las dos partes. No sustituye ni inventa el trabajo de los programadores. No subir el ZIP completo como un único commit del primer programador si el objetivo es demostrar contribuciones independientes.
