import {NextRequest,NextResponse} from "next/server";
import {conRegistros} from "@/data/demo/escenario";
import {rolActivo} from "@/config/roles";
import {resetAccount,sessionUser,setAccountActive} from "@/lib/demo-auth";
import {fechaLocal} from "@/lib/academico";
import {ErrorGestion,aplicarGestion,construirSeguimiento,inicialGestion,respaldo,vistaPara,type DatosGestionDemo} from "@/lib/demo-gestion";

// Registro institucional en memoria del proceso de desarrollo, compartido por los roles de gestión.
// campusCuentas pertenece al adaptador demo-academico; aquí solo se lee para construir resúmenes.
declare global { var campusGestion: Map<string,DatosGestionDemo>|undefined }
const registros=globalThis.campusGestion??=new Map<string,DatosGestionDemo>();
const ROLES_GESTION=["academic","director","admin"] as const;

function json(value:unknown,status=200){
  return NextResponse.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
}
function sesionGestion(req:NextRequest){
  const sesion=sessionUser(req.cookies.get("micampus_session")?.value);
  if(!sesion)return {error:json({error:"Sesión vencida."},401)};
  const rol=sesion.role;
  if(!rolActivo(rol) || !ROLES_GESTION.some(r=>r===rol))return {error:json({error:"Operación no permitida."},403)};
  return {sesion,rol:rol as typeof ROLES_GESTION[number]};
}
function registro(){
  const clave=String(conRegistros);
  const actual=registros.get(clave)??inicialGestion();
  registros.set(clave,actual);
  return actual;
}
function respuesta(d:DatosGestionDemo,rol:typeof ROLES_GESTION[number],usuario:string){
  const seguimiento=rol==="admin"
    ? {unidades:[],matriculas:[],docente:{nombre:d.docente.nombre,especialidad:d.docente.especialidad,unidades:0,disponibilidad:[]}}
    : construirSeguimiento(globalThis.campusCuentas?.entries()??[],d);
  return {datos:vistaPara(d,rol),seguimiento,usuario,perfil:d.perfiles[usuario]??{correo:"",telefono:""}};
}

export async function GET(req:NextRequest){
  if(process.env.NODE_ENV!=="development")return json({},404);
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  const d=registro();
  if(req.nextUrl.searchParams.get("respaldo")==="1"){
    if(acceso.rol!=="admin")return json({error:"Operación no permitida."},403);
    return new Response(JSON.stringify(respaldo(d),null,2),{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":"attachment; filename=\"MiCAMPUS - Exportacion de datos.json\"","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }
  return json(respuesta(d,acceso.rol,acceso.sesion.username));
}

export async function POST(req:NextRequest){
  if(process.env.NODE_ENV!=="development")return json({},404);
  if(req.headers.get("origin")!==req.nextUrl.origin || !req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Solicitud no permitida."},403);
  if(Number(req.headers.get("content-length")??0)>32_768)return json({error:"Solicitud demasiado grande."},413);
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  let cuerpo:unknown;
  try{cuerpo=await req.json()}catch{return json({error:"Solicitud JSON inválida."},400)}
  if(!cuerpo || typeof cuerpo!=="object" || Array.isArray(cuerpo))return json({error:"Solicitud inválida."},400);
  const {version,operacion}=cuerpo as {version?:unknown;operacion?:unknown};
  const actual=registro();
  if(version!==actual.version)return json({error:"El registro cambió en otra pestaña. Recarga para continuar."},409);
  const datos=structuredClone(actual);
  try{
    const efecto=aplicarGestion(datos,acceso.rol,acceso.sesion.username,operacion as Parameters<typeof aplicarGestion>[3],fechaLocal());
    let aviso="";
    if(efecto?.tipo==="estado")aviso=setAccountActive(efecto.id,efecto.activo)?"":"La cuenta no tiene acceso de inicio de sesión en la demostración.";
    if(efecto?.tipo==="restablecer")aviso=resetAccount(efecto.id)?"Se restableció la contraseña inicial configurada y se cerraron sus sesiones.":"La cuenta no tiene acceso de inicio de sesión en la demostración; no se cambió ninguna contraseña.";
    registros.set(String(conRegistros),datos);
    return json({...respuesta(datos,acceso.rol,acceso.sesion.username),aviso});
  }catch(error){
    const mensaje=error instanceof ErrorGestion?error.message:"Datos inválidos.";
    return json({error:mensaje},mensaje==="Operación no permitida."?403:400);
  }
}