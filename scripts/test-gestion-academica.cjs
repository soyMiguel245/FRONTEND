const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const existsLayout=()=>fs.existsSync(path.join(root,'src/app/(sistema)/layout.tsx'));
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const files = [
  'src/features/cursos-horarios/CursosHorarios.tsx',
  'src/features/plan-estudios/PlanEstudios.tsx',
  'src/features/notas-historial/NotasHistorial.tsx',
  'src/data/demo/academicos.ts',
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
  assert(code.includes(`@/features/${ruta}/${componente}`), `Ruta ${ruta} no importa ${componente}`);
  assert(existsLayout(), 'Falta layout compartido');
}
const datos = read('src/data/demo/academicos.ts');
for (const periodo of ['2025-I', '2025-II', '2026-I', '2026-II', '2027-I', '2027-II']) {
  assert(datos.includes(periodo), `Falta periodo ${periodo}`);
}
for (const texto of [
  'Administración del Centro de Procesamiento de Datos',
  'Algoritmos y programación de computadoras',
  'Seguridad informática',
]) assert(datos.includes(texto), `Falta dato UI/UX ${texto}`);
assert(read('src/features/cursos-horarios/CursosHorarios.tsx').includes('mcWeeklySchedule'));
assert(read('src/features/plan-estudios/PlanEstudios.tsx').includes('mc26PlanCompleto'));
assert(read('src/features/notas-historial/NotasHistorial.tsx').includes('mc26Historial'));
console.log('OK: 3 rutas, 3 componentes de gestion academica, datos UI/UX, busqueda, horarios e historial presentes.');
console.log('NOTA: es una prueba estatica; completar con npm run build y pruebas de navegador.');
