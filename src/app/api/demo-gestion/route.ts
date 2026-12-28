import {ErrorRespaldo,exportarDemo,recuperarDemo,type RestauracionDemo} from "@/lib/demo-respaldo";
import {calendarioMatricula} from "@/lib/periodos";
import { cargaVigente } from "@/lib/demo-carga";
import { cambioDeCasos, confirmarDecision, docenteDemo, pendientes, estudianteDemo } from "@/lib/demo-enlace";
import {NextRequest,NextResponse} from "next/server";
import {conRegistros} from "@/data/demo/escenario";
import {permitted,rolActivo,roles} from "@/config/roles";
import {menusPermitidos} from "@/config/menus";
import {admiteMenu,accesoGestion} from "@/lib/acceso-menu";
import {manageAccess,resetAccount,sessionUser,setAccountActive} from "@/lib/demo-auth";
import {fechaLocal} from "@/lib/academico";
import {historialArea} from "@/lib/demo-enlace";
import {ErrorGestion,aplicarGestion,construirSeguimiento,inicialGestion,respaldo,vistaPara,type DatosGestionDemo} from "@/lib/demo-gestion";

import { consultar, registrar } from "@/lib/gestion";
import { inicial } from "@/lib/demo-registros";
// Registro institucional en memoria del proceso de desarrollo, compartido por los roles de gestión.
// campusCuentas pertenece al adaptador demo-academico; aquí solo se lee para construir resúmenes.
declare global { var campusGestion: Map<string,DatosGestionDemo>|undefined }
const registros=globalThis.campusGestion??=new Map<string,DatosGestionDemo>();
const ROLES_GESTION=["academic","director","admin"] as const;

function json(value:unknown,status=200){
  return NextResponse.json(value,{status,headers:{"Cache-Control":"private, no-store"}});
}
type ResultadoJson={tipo:"ok";valor:unknown}|{tipo:"invalido"}|{tipo:"grande"};
async function leerJson(req:NextRequest,limite:number):Promise<ResultadoJson>{
  const longitud=req.headers.get("content-length");
  if(longitud && /^\d+$/.test(longitud) && Number(longitud)>limite)return {tipo:"grande"};
  const lector=req.body?.getReader();
  if(!lector)return {tipo:"invalido"};
  const partes:Uint8Array[]=[];
  let total=0;
  try{
    while(true){
      const {done,value}=await lector.read();
      if(done)break;
      total+=value.byteLength;
      if(total>limite){
        await lector.cancel().catch(()=>undefined);
        return {tipo:"grande"};
      }
      partes.push(value);
    }
  }finally{
    lector.releaseLock();
  }
  const bytes=new Uint8Array(total);
  let offset=0;
  for(const parte of partes){bytes.set(parte,offset);offset+=parte.byteLength}
  try{
    return {tipo:"ok",valor:JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes))};
  }catch(error){
    if(error instanceof SyntaxError || error instanceof TypeError)return {tipo:"invalido"};
    throw error;
  }
}
function sesionGestion(req:NextRequest){
  const sesion=sessionUser(req.cookies.get("micampus_session")?.value);
  if(!sesion)return {error:json({error:"Sesión vencida."},401)};
  const rol=sesion.role;
  if(!rolActivo(rol) || !ROLES_GESTION.some(r=>r===rol))return {error:json({error:"Operación no permitida."},403)};
  return {sesion,rol:rol as typeof ROLES_GESTION[number]};
}
function puedeRespaldar(d:DatosGestionDemo,rol:typeof ROLES_GESTION[number],usuario:string){
  return rol==="admin" && permitted(rol,"backup.export") && accesoGestion(d.menus,rol,usuario,"exportar");
}
function registro(){
  const clave=String(conRegistros);
  const actual=registros.get(clave)??inicialGestion();
  actual.periodos??=[];
  for (const {dni,nombre,programa,correo} of globalThis.libroCampus?.ingresantes ?? []) {
    if (!actual.ingresantes.some(x => x.dni === dni)) actual.ingresantes.push({dni,nombre,programa,correo});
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
  const cuentaPropia=d.cuentas.find(c=>c.id===usuario);
  if (rol !== "admin") {
    datos.calendario = estudianteDemo()?.datos.matricula.calendario;
    datos.expedientes.push(...pendientes().filter(x => x.ruta[x.etapa] === rol),...historialArea(rol));
  }
  return {
    datos,seguimiento,usuario,
    identidad:{nombre:cuentaPropia?.nombre??roles[rol].label,documento:usuario},
    perfil:d.perfiles[usuario]??{correo:"",telefono:""},
  };
}

export async function GET(req:NextRequest){
  if(req.nextUrl.searchParams.has("rol")) return atender(req);
  if(process.env.NODE_ENV!=="development")return json({},404);
  if (req.nextUrl.searchParams.size === 1 && req.nextUrl.searchParams.get("convocatoria") === "1") {
    const datos=registro();
    const {fechas,instrucciones,abierta} = datos.admision;
    const periodo=datos.periodos.find(p=>p.activo);
    if(periodo) return json({fechas:periodo.admisionInicio+" al "+periodo.admisionFin,instrucciones,
      abierta:abierta && fechaLocal()>=periodo.admisionInicio && fechaLocal()<=periodo.admisionFin});
    return json({fechas,instrucciones,abierta});
  }
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  const d=registro();
  const archivo = req.nextUrl.searchParams.get("archivo");
  if (archivo) {
    if(!accesoGestion(registro().menus,acceso.rol,acceso.sesion.username,"atender"))return json({},404);
    const caso = pendientes().find(x => x.ruta[x.etapa] === acceso.rol && x.documentos?.some(a => a.id === archivo));
    const file = caso && (caso.docente ? docenteDemo() : estudianteDemo())?.archivos.get(archivo);
    return file ? descarga(file) : json({},404);
  }
  if(req.nextUrl.searchParams.get("respaldo")==="integral"){
    if(!puedeRespaldar(d,acceso.rol,acceso.sesion.username))return json({},403);
    try{
      const copia=await exportarDemo(d);
      if(sesionGestion(req).error)return json({},401);
      return json(copia);
    }catch(error){
      if(error instanceof ErrorRespaldo)return json({error:error.message},400);
      throw error;
    }
  }
  if(req.nextUrl.searchParams.get("respaldo")==="1"){
    if(!puedeRespaldar(d,acceso.rol,acceso.sesion.username))return json({error:"Operación no permitida."},403);
    return new Response(JSON.stringify(respaldo(d),null,2),{headers:{"Content-Type":"application/json; charset=utf-8","Content-Disposition":"attachment; filename=\"MiCAMPUS - Exportacion de datos.json\"","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  }
  return json(respuesta(d,acceso.rol,acceso.sesion.username));
}

export async function POST(req:NextRequest){
  if(req.nextUrl.searchParams.has("rol")) return atender(req);
  if(process.env.NODE_ENV!=="development")return json({},404);
  if(req.headers.get("origin")!==req.nextUrl.origin || !req.headers.get("content-type")?.startsWith("application/json"))return json({error:"Solicitud no permitida."},403);
  const restaurar=req.nextUrl.searchParams.get("respaldo")==="integral";
  const acceso=sesionGestion(req);
  if(acceso.error)return acceso.error;
  if(restaurar && acceso.rol!=="admin")return json({},403);
  const cuerpoLeido=await leerJson(req,restaurar?200*1024*1024:32_768);
  if(cuerpoLeido.tipo==="grande")return json({error:"Solicitud demasiado grande."},413);
  if(cuerpoLeido.tipo==="invalido")return json({error:"Solicitud JSON inválida."},400);
  const cuerpo=cuerpoLeido.valor;
  if(sessionUser(req.cookies.get("micampus_session")?.value)?.username!==acceso.sesion.username)return json({},401);
  if(!cuerpo || typeof cuerpo!=="object" || Array.isArray(cuerpo))return json({error:"Solicitud inválida."},400);
  const {version,operacion}=cuerpo as {version?:unknown;operacion?:unknown};
  const actual=registro();
  if(version!==actual.version)return json({error:"El registro cambió en otra pestaña. Recarga para continuar."},409);
  if(restaurar){
    if(!puedeRespaldar(actual,acceso.rol,acceso.sesion.username) || !("copia" in cuerpo))return json({},403);
    let restauracion:RestauracionDemo;
    let cuentas:Map<string,{datos:ReturnType<typeof inicial>;archivos:Map<string,File>}>;
    try{
      restauracion=await recuperarDemo(cuerpo.copia,actual,acceso.sesion.username);
      cuentas=new Map(globalThis.campusCuentas??[]);
      const sufijo=":"+String(conRegistros);
      for(const clave of cuentas.keys())if(clave.endsWith(sufijo))cuentas.delete(clave);
      for(const portal of restauracion.portales){
        const archivos=new Map<string,File>();
        for(const archivo of portal.archivos){
          archivos.set(archivo.id,new File([new Uint8Array(Buffer.from(archivo.contenido,"base64"))],archivo.nombre,{type:archivo.tipo}));
        }
        cuentas.set(portal.idCuenta,{datos:portal.datos,archivos});
      }
    }catch(error){
      if(error instanceof ErrorRespaldo)return json({error:error.message},400);
      throw error;
    }
    registros.set(String(conRegistros),restauracion.gestion);
    globalThis.campusCuentas=cuentas;
    globalThis.libroCampus=restauracion.libro;
    for(const c of restauracion.gestion.cuentas)if(c.origen==="semilla"){
      setAccountActive(c.id,c.activo);
      if(c.id!==acceso.sesion.username)manageAccess(c.id,"revocar");
    }
    return json({ok:true});
  }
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
    if(efecto?.tipo==="revocar" || efecto?.tipo==="desbloquear"){
      if(!manageAccess(efecto.id,efecto.tipo))return json({error:"Cuenta sin acceso demo."},400);
      aviso=efecto.tipo==="revocar"?"Sesiones revocadas.":"Bloqueo por intentos retirado.";
    }
    if(efecto?.tipo==="estado")aviso=setAccountActive(efecto.id,efecto.activo)?"":"La cuenta no tiene acceso de inicio de sesión en la demostración.";
    if(efecto?.tipo==="restablecer")aviso=resetAccount(efecto.id)?"Se restableció la contraseña inicial configurada y se cerraron sus sesiones.":"La cuenta no tiene acceso de inicio de sesión en la demostración; no se cambió ninguna contraseña.";
    const activo=datos.periodos.find(p=>p.activo);
    if(activo && !actual.periodos.some(p=>p.activo)){
      const est=estudianteDemo()?.datos;
      if(est){ est.matricula.calendario=calendarioMatricula(activo);est.version++; }
      if(docente) docente.version++;
    }
    registros.set(String(conRegistros),datos);
    return json({...respuesta(datos,acceso.rol,acceso.sesion.username),aviso});
  }catch(error){
    const mensaje=error instanceof ErrorGestion?error.message:"Datos inválidos.";
    return json({error:mensaje},mensaje==="Operación no permitida."?403:400);
  }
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
  if (Number(req.headers.get("content-length")) > 5242880 + 8192) return json({}, 413);
  try {
    const form = req.method === "POST" ? await req.formData() : null;
    const adjuntos=form?.getAll("entrega")??[];
    const archivo=adjuntos[0];
    const adjuntoCaja=["Registrar depósito","Anular recibo","Devolver pago acreditado"].includes(String(form?.get("accion")));
    if(form?.get("accion")==="Entregar PDF" || adjuntoCaja){
      if(role!==(adjuntoCaja?"cash":"secretary"))return json({error:"Operación no permitida."},403);
      if(adjuntos.length!==1 || !(archivo instanceof File) || !archivo.size || archivo.size>5242880 ||
        archivo.type!=="application/pdf" || archivo.name.length>160 || !/\.pdf$/i.test(archivo.name) ||
        await archivo.slice(0,5).text()!=="%PDF-" || !(await archivo.slice(-1024).text()).trimEnd().endsWith("%%EOF"))
        return json({error:"Adjunta un PDF válido de hasta 5 MB."},400);
    }else if(adjuntos.length || Number(req.headers.get("content-length"))>8192)return json({error:"Solicitud inválida."},400);
    const actual=sessionUser(token);
    if (!actual || actual.role !== role) return json({}, 401);
    const menus=menusPermitidos(registro().menus,role,actual.username);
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
      usuario:actual.username,
      cursos:role === "secretary" ? cargaVigente(estudiante.datos,registro()) : undefined,
      est: estudiante.datos,
      doc: cuenta("teacher", process.env.DEMO_TEACHER_USER ?? "87654321").datos,
      libro: (globalThis.libroCampus ??= { movimientos: [], version: 0 }),
    };
    const activo=registro().periodos.find(p=>p.activo);
    if(activo) estudiante.datos.matricula.calendario??=calendarioMatricula(activo);
    const id = req.nextUrl.searchParams.get("archivo");
    if (id) {
      const permitido = consultar(role, ctx).filas.some((f) =>
        admiteMenu(menus,f.vista) && f.archivos?.some((a) => a.id === id),
      );
      const file = permitido && estudiante.archivos.get(id);
      return file ? descarga(file) : json({},404);
    }
    if (form) {
      const accion=String(form.get("accion"));
      const vistas=new Map([["Evaluar exoneración","workflows"],["Registrar ingresante","students"],["Antecedente","students"],["Calendario","enroll"],
        ["Cierre","records"],["Abrir caja","movements"],["Ingreso","movements"],["Egreso","movements"],["Guardar perfil","profile"]]);
      const vista=vistas.get(accion)??consultar(role,ctx).filas.find(f=>f.id===form.get("id") && f.acciones.includes(accion))?.vista;
      if(!admiteMenu(menus,vista??""))return json({error:"Operación no permitida."},403);
      if (role === "secretary" && form.get("accion") === "Registrar ingresante") {
        const dni = String(form.get("dni")).trim();
        const datos = registro();
        if (datos.ingresantes.some(x => x.dni === dni) || datos.cuentas.some(x => x.id === dni)) throw Error("DNI ya registrado.");
      }
      const documento=archivo instanceof File?{id:crypto.randomUUID(),nombre:archivo.name}:undefined;
      if(archivo instanceof File && [...estudiante.archivos.values(),archivo].reduce((n,f)=>n+f.size,0)>52428800)
        return json({error:"Límite de adjuntos de demostración."},413);
      registrar(role, ctx, form,documento);
      if(documento && archivo instanceof File)estudiante.archivos.set(documento.id,archivo);
      cambioDeCasos();
    }
    const resultado = consultar(role, ctx);
    resultado.filas=resultado.filas.filter(f=>admiteMenu(menus,f.vista));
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
    const cuentaPropia=registro().cuentas.find(c=>c.id===actual.username);
    resultado.identidad={nombre:cuentaPropia?.nombre??roles[role].label,documento:actual.username};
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
