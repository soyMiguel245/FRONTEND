const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const files = [
  'src/components/estudiante/p2/CursosHorarios.tsx',
  'src/components/estudiante/p2/PlanEstudios.tsx',
  'src/components/estudiante/p2/NotasHistorial.tsx',
  'src/components/estudiante/p2/datos-academicos.ts',
  'src/app/(sistema)/cursos-horarios/page.tsx',
  'src/app/(sistema)/plan-estudios/page.tsx',
  'src/app/(sistema)/notas-historial/page.tsx',
];
for (const file of files) assert(fs.existsSync(path.join(root, file)), `Falta ${file}`);
for (const [ruta, componente] of [
  ['cursos-horarios', 'CursosHorarios'],
  ['plan-estudios', 'PlanEstudios'],
  ['notas-historial', 'NotasHistorial'],
]) {
  const code = read(`src/app/(sistema)/${ruta}/page.tsx`);
  assert(code.includes(`p2/${componente}`), `Ruta ${ruta} no importa ${componente}`);
  assert(code.includes('PortalServerP1'), `Ruta ${ruta} sin layout compartido`);
}
const datos = read('src/components/estudiante/p2/datos-academicos.ts');
for (const periodo of ['2025-I', '2025-II', '2026-I', '2026-II', '2027-I', '2027-II']) {
  assert(datos.includes(periodo), `Falta periodo ${periodo}`);
}
for (const texto of [
  'Administración del Centro de Procesamiento de Datos',
  'Algoritmos y programación de computadoras',
  'Seguridad informática',
]) assert(datos.includes(texto), `Falta dato UI/UX ${texto}`);
assert(read('src/components/estudiante/p2/CursosHorarios.tsx').includes('mcWeeklySchedule'));
assert(read('src/components/estudiante/p2/PlanEstudios.tsx').includes('mc26PlanCompleto'));
assert(read('src/components/estudiante/p2/NotasHistorial.tsx').includes('mc26Historial'));
console.log('OK: 3 rutas, 3 componentes P2, datos UI/UX, busqueda, horarios e historial presentes.');
console.log('NOTA: es una prueba estatica; completar con npm run build y pruebas de navegador.');
