import {calendarioMatricula} from "@/lib/periodos";
import {accesoAcademico} from "@/lib/acceso-menu";
import {menusPermitidos} from "@/config/menus";
import {avisosPortal} from "@/lib/avisos";
import { cargaVigente } from "@/lib/demo-carga";
import { cambioDeCasos, estudianteDemo, gestionActual, paraDocente, paraEstudiante } from "@/lib/demo-enlace";
import {conRegistros} from "@/data/demo/escenario";
import {NextRequest,NextResponse} from "next/server";
import {sessionUser} from "@/lib/demo-auth";
import {aplicar,inicial} from "@/lib/demo-registros";
import {fechaLocal,type DatosPortal} from "@/lib/academico";
import {CUENTAS_SEMILLA} from "@/data/demo/gestion";
import {ACADEMICA,PERSONAL} from "@/data/demo/estudiante";

type Cuenta={datos:DatosPortal;archivos:Map<string,File>};
declare global { var campusCuentas: Map<string,Cuenta>|undefined }
const cuentas=globalThis.campusCuentas??=new Map<string,Cuenta>();
function identidadPortal(username:string,role:"student"|"teacher"):NonNullable<DatosPortal["identidad"]>{
  const cuenta=gestionActual()?.cuentas.find(c=>c.id===username&&c.rol===role)
    ??CUENTAS_SEMILLA.find(c=>c.id===username&&c.rol===role);
  const nombre=cuenta?.nombre??(role==="teacher"?"Docente":"Estudiante");
  const identidad:NonNullable<DatosPortal["identidad"]>={
    nombre,
    ...( /^\d{8}$/.test(username)?{documento:username}:{}),
  };
  if(role==="student"&&username==="12345678"){
    identidad.informacionPersonal=PERSONAL.map(([campo,valor])=>[
      campo,campo==="Nombre completo"?nombre:campo==="Documento"?username:valor,
    ] as const);
    identidad.informacionAcademica=ACADEMICA;
  }
  return identidad;
}
function json(value:unknown,status=200){
  return NextResponse.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
}
async function atender(req:NextRequest){
  if(process.env.NODE_ENV!=="development")return json({},404);
  const sesion=sessionUser(req.cookies.get("micampus_session")?.value);
  if(!sesion)return json({error:"Sesión vencida."},401);
  const role=sesion.role;
  if(role!=="student" && role!=="teacher")return json({},403);
  const key=[role,sesion.username,conRegistros].join(":");
  const cuenta=cuentas.get(key)??{datos:inicial(sesion.role),archivos:new Map<string,File>()};
  cuenta.datos.matricula ??= inicial(sesion.role).matricula;
  const activo=gestionActual()?.periodos?.find(p=>p.activo);
  if(activo && sesion.role==="student")cuenta.datos.matricula.calendario??=calendarioMatricula(activo);
  cuentas.set(key,cuenta);
  const vista = () => {
    const datos=role==="teacher"
      ? paraDocente(cuenta.datos,gestionActual())
      : paraEstudiante(cuenta.datos);
    return {...datos,identidad:identidadPortal(sesion.username,role)};
  };
  if(req.method==="GET"){
    const id=req.nextUrl.searchParams.get("archivo");
    if(!id)return json(vista());
    const file=cuenta.archivos.get(id) ?? (sesion.role === "teacher" && vista().casos.some(c => c.area === "Docente" && c.documentos.some(a => a.id === id)) ? estudianteDemo()?.archivos.get(id) : undefined);
    return file?new Response(file,{headers:{"Content-Type":"application/octet-stream","Content-Disposition":"attachment; filename*=UTF-8''"+encodeURIComponent(file.name),"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store"}}):json({},404);
  }
  if(req.headers.get("origin")!==req.nextUrl.origin)return json({},403);
  if(Number(req.headers.get("content-length"))>16*1024*1024)return json({error:"Solicitud demasiado grande."},413);
  try{
    const form=await req.formData();
    const op=JSON.parse(String(form.get("operacion")));
    const files=form.getAll("archivo");
    if(files.length>3)return json({error:"Máximo tres archivos."},400);
    const nuevos=new Map<string,File>();
    for(const file of files){
      if(!(file instanceof File)||file.size>5242880||!file.size||file.name.length>160)return json({error:"Archivo inválido. Máximo 5 MB."},400);
      const tipo=file.name.toLowerCase().endsWith(".pdf")?"application/pdf":file.name.toLowerCase().endsWith(".png")?"image/png":"image/jpeg";
      if(file.type!==tipo)return json({error:"Verifica el formato del adjunto."},400);
      const firma=Buffer.from(await file.slice(0,8).arrayBuffer()).toString("hex");
      if(!((/\.pdf$/i.test(file.name)&&firma.startsWith("255044462d"))||(/\.png$/i.test(file.name)&&firma==="89504e470d0a1a0a")||(/\.jpe?g$/i.test(file.name)&&firma.startsWith("ffd8ff"))))return json({error:"El contenido no corresponde a PDF, JPG o PNG."},400);
      nuevos.set(crypto.randomUUID(),file);
    }
    if([...cuenta.archivos.values(),...nuevos.values()].reduce((n,x)=>n+x.size,0)>52428800)return json({error:"Límite de 50 MB de demostración."},413);
    if(String(cuenta.datos.version)!==form.get("version"))return json({error:"El registro cambió en otra pestaña. Recarga para continuar."},409);
    const menus=menusPermitidos(gestionActual()?.menus,sesion.role,sesion.username);
    if(!accesoAcademico(menus,role,op.accion))return json({error:"Operación no permitida."},403);
    if(op.accion==="lectura"){
      const permitidos=new Set(avisosPortal(vista(),role).map(a=>a.id));
      if(!Array.isArray(op.ids) || op.ids.some((id:unknown)=>typeof id!=="string" || !permitidos.has(id))) return json({error:"Actualiza los avisos antes de marcarlos como leídos."},400);
    }
    if(op.accion==="asistencia" && activo?.sinClases.includes(op.fecha))
      return json({error:"No se puede registrar asistencia en un día sin clases."},400);
    const datos=structuredClone(cuenta.datos);
    const origen = estudianteDemo()?.datos;
    const vinculado = sesion.role === "teacher" && op.accion === "resolver"
      ? origen?.casos.find(c => c.id === op.id && c.area === "Docente" && c.estado === "En evaluación") : undefined;
    if (vinculado) datos.casos.unshift(structuredClone(vinculado));
    aplicar(datos,sesion.role,op,[...nuevos].map(([id,f])=>({id,nombre:f.name})),fechaLocal(),cargaVigente(origen,gestionActual()),op.accion==="solicitud" && op.tipo==="justificacion"?vista().resultados:undefined);
    if(!sessionUser(req.cookies.get("micampus_session")?.value))return json({},401);
    if (vinculado && origen) {
      const resuelto = datos.casos.shift()!;
      if (resuelto.estado === "Derivado") {
        resuelto.estado = "En evaluación";
        resuelto.etapa = (resuelto.etapa ?? 0) + 1;
      }
      Object.assign(vinculado, resuelto);
      origen.version++;
    }
    if (["solicitud","subsanar","resolver","observacion"].includes(op.accion)) cambioDeCasos();
    cuenta.datos=datos;
    for(const [id,file] of nuevos)cuenta.archivos.set(id,file);
    if(op.accion==="quitarMaterial" && !datos.recursos.some(x=>x.documento.id===op.id) && !datos.casos.some(c=>c.documentos.some(d=>d.id===op.id)) && !datos.recibos.some(r=>r.documento.id===op.id))cuenta.archivos.delete(op.id);
    return json(vista());
  } catch(error){
    const mensaje=error instanceof Error && error.constructor===Error ? error.message:"Datos inválidos.";
    return json({error:mensaje},mensaje==="Operación no permitida."?403:400);
  }
}
export const GET=atender;
export const POST=atender;
