const fs=require('node:fs'); const path=require('node:path'); const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'); const exists=p=>fs.existsSync(path.join(root,p));
for(const file of ['src/components/layout/PortalShell.tsx','src/components/layout/ProtectedStudentPortal.tsx','src/features/dashboard/Dashboard.tsx','src/features/situacion-academica/SituacionAcademica.tsx','src/features/tramites/Tramites.tsx','src/styles/portal.css','public/images/logo-micampus-uiux.png','public/images/escudo-iestp-uiux.png','src/app/(sistema)/layout.tsx','src/app/(sistema)/dashboard/page.tsx','src/app/(sistema)/situacion-academica/page.tsx','src/app/(sistema)/tramites/page.tsx']) assert(exists(file),'Falta '+file);
console.log('OK: rutas, componentes y estilos de los modulos Dashboard, Situacion Academica y Tramites.');
const ts=require('typescript');
require.extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,file);
const {agruparMenu,secretary,cash,well,teacher,academic,director}=require('../src/config/menus.ts');
const admin=[['inicio','Inicio','home'],['usuarios','Gestión de usuarios','users'],['permisos','Roles y permisos','shield'],['configuracion','Configuración del sistema','settings'],['auditoria','Seguridad y auditoría','shield'],['respaldos','Respaldos','file'],['perfil','Mi perfil','profile']];
for(const [rol,menu] of Object.entries({secretary,cash,well,teacher,academic,director,admin})){
  for(const opciones of [menu,menu.filter(([id])=>id!=='profile'&&id!=='inicio'&&id!=='home')]){
    const grupos=agruparMenu(opciones,rol);
    const incluidos=grupos.flatMap(grupo=>grupo.items.map(([id])=>id));
    const directos=opciones.filter(([id])=>['home','inicio','profile'].includes(id)).map(([id])=>id);
    const asignados=[...incluidos,...directos];
    assert.equal(new Set(asignados).size,asignados.length,rol+' contiene opciones duplicadas.');
    assert.deepEqual([...asignados].sort(),opciones.map(([id])=>id).sort(),rol+' perdió opciones al agrupar.');
  }
}
console.log('OK: navegación agrupada conserva todas las opciones y respeta menús filtrados en los siete roles de gestión.');
