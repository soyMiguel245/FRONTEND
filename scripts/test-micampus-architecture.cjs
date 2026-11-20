const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const src=path.join(root,'src');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(dir,d.name)):[path.join(dir,d.name)]);}
const files=walk(src);const paths=files.map(f=>path.relative(root,f).replaceAll('\\','/'));
for (const name of ['p1','p2','p3'])assert(!paths.some(f=>f.split('/').includes(name)),'Existe carpeta temporal '+name);
assert(paths.includes('src/app/(sistema)/layout.tsx'),'Falta layout compartido');
assert(paths.includes('src/styles/portal.css'),'Falta manifiesto CSS');
for(const slug of ["dashboard","situacion-academica","tramites","cursos-horarios","plan-estudios","notas-historial","matricula","perfil"]) assert(paths.includes('src/app/(sistema)/'+slug+'/page.tsx'),'Falta ruta '+slug);
for(const f of files.filter(x=>/\.(ts|tsx|css)$/.test(x))){const s=fs.readFileSync(f,'utf8');assert(!/components\/estudiante\/(?:p1|p2|p3)/.test(s),'Import temporal en '+f);}
console.log('OK: arquitectura por funcionalidades, rutas y estilos separados sin carpetas p1/p2/p3.');
