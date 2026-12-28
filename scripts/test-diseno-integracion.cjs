const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const login = read('src/app/(auth)/login/page.tsx');
const form = read('src/app/(auth)/login/LoginForm.tsx');
const preview = read('src/app/demo-diseno/page.tsx');
assert.match(login, /<LoginForm\s*\/>/);
assert.doesNotMatch(login, /micampus\.css|<MiCampus/);
assert.match(form, /authApi\(/);
assert.match(form, /roles\[result\.role\]\.home/);
assert.match(preview, /process\.env\.NODE_ENV !== "development"\) notFound\(\)/);
assert.match(preview, /<MiCampus\s*\/>/);
const scripts = fs.readdirSync(path.join(root, 'public/micampus/js'));
assert.equal(scripts.filter(name => name.endsWith('.js')).length, 14);
for (const name of scripts.filter(name => name.endsWith('.js'))) {
  assert.doesNotMatch(read('public/micampus/js/' + name), /\b(?:localStorage|sessionStorage)\b/, name + ' persiste datos del prototipo.');
}
console.log('OK: autenticación React, prototipo independiente y sin persistencia en Web Storage.');
