const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const files = [
  'src/components/estudiante/p3/MatriculaSeguimiento.tsx',
  'src/components/estudiante/p3/PerfilEstudiante.tsx',
  'src/components/estudiante/p3/datos-estudiante.ts',
  'src/app/(sistema)/matricula/page.tsx',
  'src/app/(sistema)/perfil/page.tsx',
];
for (const file of files) { if (!fs.existsSync(path.join(root, file))) throw Error(`Archivo faltante: ${file}`); }
const mat = read(files[0]); const perfil = read(files[1]);
for (const label of ['Proceso de matrícula','Consulta de pagos','Encuesta de Bienestar','Seguimiento de matrícula','2025-II','id="bienestar"','id="pagos"']) {
  if (!mat.includes(label)) throw Error(`No se encuentra en matrícula: ${label}`);
}
for (const label of ['Información personal','Información académica','Información de contacto','Información socioeconómica y familiar','Cambiar contraseña','SISFOH','No se guardó ninguna contraseña']) {
  if (!perfil.includes(label)) throw Error(`No se encuentra en perfil: ${label}`);
}
for (const route of [files[3], files[4]]) if (!read(route).includes('PortalServerP1')) throw Error(`Ruta sin portal compartido: ${route}`);
console.log('OK: rutas, módulos P3, etapas, perfil, validaciones de demostración y PortalServerP1.');
