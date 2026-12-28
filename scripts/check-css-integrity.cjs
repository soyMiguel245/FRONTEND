/**
 * Comprueba que las hojas de estilo CSS importadas localmente existan y
 * detecta ciclos. No altera la cascada ni los archivos UI/UX del portal.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const visited = new Set();
const visiting = new Set();
let count = 0;
function check(file) {
  const absolute = path.resolve(root, file);
  assert(fs.existsSync(absolute), 'Falta hoja CSS: ' + file);
  assert(!visiting.has(absolute), 'Import CSS cíclico: ' + file);
  if (visited.has(absolute)) return;
  visiting.add(absolute);
  const css = fs.readFileSync(absolute, 'utf8');
  const regexp = /@import\s+(?:url\(\s*)?["'](\.[^"']+)["']/g;
  for (const match of css.matchAll(regexp)) {
    const imported = path.resolve(path.dirname(absolute), match[1]);
    assert(fs.existsSync(imported), 'Falta @import ' + match[1] + ' desde ' + file);
    check(path.relative(root, imported));
  }
  count++;
  visiting.delete(absolute);
  visited.add(absolute);
}
check('src/app/globals.css');
check('src/styles/portal.css');
check('src/styles/integrado.css');
check('src/styles/micampus.css');
console.log('OK: ' + count + ' hojas CSS enlazadas; archivos presentes y sin ciclos.');
