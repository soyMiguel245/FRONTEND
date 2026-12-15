const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const files = [
  'src/features/matricula/MatriculaSeguimiento.tsx',
  'src/features/perfil/PerfilEstudiante.tsx',
  'src/data/demo/estudiante.ts',
  'src/app/(sistema)/matricula/page.tsx',
  'src/app/(sistema)/perfil/page.tsx',
];
for (const file of files) { if (!fs.existsSync(path.join(root, file))) throw Error(`Archivo faltante: ${file}`); }
const clave = read("src/components/auth/ChangePassword.tsx");
if (!clave.includes('action:"changePassword"') || !clave.includes('passwordValid') || !clave.includes("No se guardó ninguna contraseña")) throw Error("Revisar cambio autenticado de contraseña");
const mat = read(files[0]); const perfil = read(files[1]);
for (const label of ['Proceso de matrícula','Consulta de pagos','Encuesta de Bienestar','Historial de matrículas','PERIODO_MATRICULA','id="bienestar"','id="pagos"']) {
  if (!mat.includes(label)) throw Error(`No se encuentra en matrícula: ${label}`);
}
for (const label of ['Información personal','Información académica','Información de contacto','Información socioeconómica y familiar','Cambiar contraseña','SISFOH','<ChangePassword']) {
  if (!perfil.includes(label)) throw Error(`No se encuentra en perfil: ${label}`);
}
for (const route of [files[3], files[4]]) if (!read(route).includes('@/features/')) throw Error(`Ruta sin componente: ${route}`);
console.log('OK: rutas, matricula, perfil, datos y validaciones de demostracion.');
