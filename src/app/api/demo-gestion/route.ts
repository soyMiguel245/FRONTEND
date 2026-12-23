import { cargaVigente } from "@/lib/demo-carga";
import { cambioDeCasos, confirmarDecision, docenteDemo, pendientes, estudianteDemo } from "@/lib/demo-enlace";
import {NextRequest,NextResponse} from "next/server";
import {conRegistros} from "@/data/demo/escenario";
import {rolActivo} from "@/config/roles";
import {resetAccount,sessionUser,setAccountActive} from "@/lib/demo-auth";
import {fechaLocal} from "@/lib/academico";
import {ErrorGestion,aplicarGestion,construirSeguimiento,inicialGestion,respaldo,vistaPara,type DatosGestionDemo} from "@/lib/demo-gestion";

import { consultar, registrar, type Libro } from "@/lib/gestion";
import { inicial } from "@/lib/demo-registros";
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
  for (const {dni,nombre,programa} of globalThis.libroCampus?.ingresantes ?? []) {
    if (!actual.ingresantes.some(x => x.dni === dni)) actual.ingresantes.push({dni,nombre,programa});
  }
  for (const obs of docenteDemo()?.datos.observaciones ?? []) {
    if (!actual.observaciones.some(o => o.id === obs.id)) actual.observaciones.push({...obs});
  }
  registros.set(clave,actual);
  return actual;
}
function respuesta(d:DatosGestionDemo,rol:typeof ROLES_GESTION[number],usuario:string){
  const seguimiento=rol==="admin"
    ? {unidades:[],matriculas:[],docente:{nombre:d.docente.nombre,especialidad:d.docente.especialidad,unidades:0,disponibilidad:[]}}
    : construirSeguimiento(globalThis.campusCuentas?.entries()??[],d);
  const datos = vistaPara(d,rol);
  if (rol !== "admin") {
    datos.calendario = estudianteDemo()?.datos.matricula.calendario;
    datos.expedientes.push(...pendientes().filter(x => x.ruta[x.etapa] === rol));
  }
  return {datos,seguimiento,usuario,perfil:d.perfiles[usuario]??{correo:"",telefono:""}};
}

export async function GET(req:NextRequest){
  if(req.nextUrl.searchParams.has("rol")) return atender(req);
  if(process.env.NODE_ENV!=="development")return json({},404);
  if (req.nextUrl.searchParams.size === 1 && req.nextUrl.searchParams.get("convocatoria") === "1") {
    const {fechas,instrucciones,abierta} = registro().admision;
    return json({fechas,instrucciones,abierta});
  }
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  const d=registro();
  const archivo = req.nextUrl.searchParams.get("archivo");
  if (archivo) {
    const caso = pendientes().find(x => x.ruta[x.etapa] === acceso.rol && x.documentos?.some(a => a.id === archivo));
    const file = caso && (caso.docente ? docenteDemo() : estudianteDemo())?.archivos.get(archivo);
    return file ? descarga(file) : json({},404);
  }
  if(req.nextUrl.searchParams.get("respaldo")==="1"){
    if(acceso.rol!=="admin")return json({error:"Operación no permitida."},403);
    return new Response(JSON.stringify(respaldo(d),null,2),{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":"attachment; filename=\"MiCAMPUS - Exportacion de datos.json\"","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }
  return json(respuesta(d,acceso.rol,acceso.sesion.username));
}

export async function POST(req:NextRequest){
  if(req.nextUrl.searchParams.has("rol")) return atender(req);
  if(process.env.NODE_ENV!=="development")return json({},404);
  if(req.headers.get("origin")!==req.nextUrl.origin || !req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Solicitud no permitida."},403);
  if(Number(req.headers.get("content-length")??0)>32_768)return json({error:"Solicitud demasiado grande."},413);
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  let cuerpo:unknown;
  try{cuerpo=await req.json()}catch{return json({error:"Solicitud JSON inválida."},400)}
  if(sessionUser(req.cookies.get("micampus_session")?.value)?.username!==acceso.sesion.username)return json({},401);
  if(!cuerpo || typeof cuerpo!=="object" || Array.isArray(cuerpo))return json({error:"Solicitud inválida."},400);
  const {version,operacion}=cuerpo as {version?:unknown;operacion?:unknown};
  const actual=registro();
  if(version!==actual.version)return json({error:"El registro cambió en otra pestaña. Recarga para continuar."},409);
  const datos=structuredClone(actual);
  const propios = datos.expedientes.length;
  datos.expedientes.push(...pendientes().filter(x => x.ruta[x.etapa] === acceso.rol));
  try{
    const efecto=aplicarGestion(datos,acceso.rol,acceso.sesion.username,operacion as Parameters<typeof aplicarGestion>[3],fechaLocal());
    const vinculados = datos.expedientes.splice(propios);
    if (operacion && typeof operacion === "object" && "accion" in operacion && operacion.accion === "atender" && "id" in operacion) {
      const caso = vinculados.find(x => x.id === operacion.id);
      if (caso) confirmarDecision(caso);
    }
    const docente = docenteDemo()?.datos;
    if (docente && operacion && typeof operacion === "object" && "accion" in operacion && operacion.accion === "responderObservacion" && "id" in operacion) {
      const observacion = docente.observaciones.find(o => o.id === operacion.id);
      if (observacion) {
        observacion.respuesta = datos.observaciones.find(o => o.id === operacion.id)?.respuesta;
        docente.version++;
      }
    }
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

declare global {
  var libroCampus: Libro | undefined;
}
async function atender(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") return json({}, 404);
  const token = req.cookies.get("micampus_session")?.value;
  const role = sessionUser(token)?.role;
  if (!role) return json({}, 401);
  if (
    (role !== "cash" && role !== "secretary" && role !== "well") ||
    role !== req.nextUrl.searchParams.get("rol")
  )
    return json({}, 403);
  if (req.method === "POST" && req.headers.get("origin") !== req.nextUrl.origin)
    return json({}, 403);
  if (Number(req.headers.get("content-length")) > 8192) return json({}, 413);
  try {
    const form = req.method === "POST" ? await req.formData() : null;
    if (sessionUser(token)?.role !== role) return json({}, 401);
    const cuentas = (globalThis.campusCuentas ??= new Map<string, {datos:ReturnType<typeof inicial>;archivos:Map<string,File>}>());
    function cuenta(r: "student" | "teacher", user: string) {
      const key = [r, user.trim(), conRegistros].join(":");
      const registro = cuentas.get(key) ?? {
        datos: inicial(r),
        archivos: new Map<string, File>(),
      };
      cuentas.set(key, registro);
      return registro;
    }
    const estudiante = cuenta("student", process.env.DEMO_USER ?? "12345678");
    const ctx = {
      cursos:role === "secretary" ? cargaVigente(estudiante.datos,registro()) : undefined,
      est: estudiante.datos,
      doc: cuenta("teacher", process.env.DEMO_TEACHER_USER ?? "87654321").datos,
      libro: (globalThis.libroCampus ??= { movimientos: [], version: 0 }),
    };
    const id = req.nextUrl.searchParams.get("archivo");
    if (id) {
      const permitido = consultar(role, ctx).filas.some((f) =>
        f.archivos?.some((a) => a.id === id),
      );
      const file = permitido && estudiante.archivos.get(id);
      return file ? descarga(file) : json({},404);
    }
    if (form) {
      if (role === "secretary" && form.get("accion") === "Registrar ingresante") {
        const dni = String(form.get("dni")).trim();
        const datos = registro();
        if (datos.ingresantes.some(x => x.dni === dni) || datos.cuentas.some(x => x.id === dni)) throw Error("DNI ya registrado.");
      }
      registrar(role, ctx, form);
      cambioDeCasos();
    }
    const resultado = consultar(role, ctx);
    if (role === "secretary") {
      const {unidades, versiones, comunicados} = registro();
      resultado.resultados = Object.entries(ctx.doc.actas).flatMap(([id,acta]) => {
        if (acta.estado === "Borrador") return [];
        const curso = ctx.cursos?.find(c => c.id === id);
        return Object.entries(acta.notas).map(([codigo,nota]) => ({
          alumno:curso?.alumnos.find(a => a.id === codigo)?.nombre ?? codigo,
          unidad:curso?.unidad ?? id, final:nota.final, estado:acta.estado,
        }));
      });
      resultado.cursos = ctx.cursos?.map(({id,unidad,apertura,cierre})=>({id,unidad,apertura,cierre}));
      resultado.comunicados = comunicados.filter(c => c.destinatarios === "Todos");
      resultado.curricular = {unidades, versiones:versiones.filter(v => v.estado === "Aprobado")};
    }
    return json(resultado);
  } catch (e) {
    return json(
      {
        error:
          e instanceof Error && e.constructor === Error
            ? e.message
            : "Solicitud inválida.",
      },
      400,
    );
  }
}

function descarga(file: File) {
  return new Response(file, {headers:{
    "Content-Disposition":"attachment; filename*=UTF-8''" + encodeURIComponent(file.name),
    "Content-Type":"application/octet-stream", "X-Content-Type-Options":"nosniff",
    "Cache-Control":"private, no-store",
  }});
}
