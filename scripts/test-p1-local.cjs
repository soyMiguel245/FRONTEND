const fs = require("node:fs"); const path=require("node:path");
const root=path.resolve(__dirname,"..");
for(const rel of ["src/components/estudiante/p1/PortalShell.tsx","src/components/estudiante/p1/Inicio.tsx","src/components/estudiante/p1/SituacionAcademica.tsx","src/components/estudiante/p1/Tramites.tsx","src/components/estudiante/p1/uiux-original.css","public/images/logo-micampus-uiux.png","public/images/escudo-iestp-uiux.png","src/app/(sistema)/dashboard/page.tsx","src/app/(sistema)/situacion-academica/page.tsx","src/app/(sistema)/tramites/page.tsx"]){
 if(!fs.existsSync(path.join(root,rel)))throw Error("Falta: "+rel);
}
console.log("OK: rutas, componentes P1, CSS original e imagenes UI/UX.");
