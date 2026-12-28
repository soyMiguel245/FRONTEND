// DEMOSTRACIÓN LOCAL de gestión institucional. No utilizar como autoridad institucional.
import {validarPeriodo} from "./periodos";
import {accesoGestion} from "./acceso-menu";
import {opcionesMenu} from "@/config/menus";
import {permitted,roles,type ActiveRole,type RoleId} from "@/config/roles";
import {conRegistros} from "@/data/demo/escenario";
import {cargaVigente} from "./demo-carga";
import {docente as nombreDocente} from "@/data/demo/docente";
import {PERSONAL} from "@/data/demo/estudiante";
import {
  CATALOGO,CICLOS,CICLOS_PERIODO,CUENTAS_SEMILLA,DIAS,DOCENTE_DEMO,EXPEDIENTES_SEMILLA,PROGRAMAS,RUTAS_TRAMITE,periodoGestion,
  type Ciclo,type Programa
} from "@/data/demo/gestion";
import {fechaValida, type DatosPortal} from "./academico";
import {
  HORA,cuentaConAcceso,claveUnidad,dniValido,entero,etapaActual,buscarCruce,texto,urlInstitucional,
  type DatosGestion,type OperacionGestion,type Seguimiento
} from "./gestion";

export type DatosGestionDemo=DatosGestion & {docente:{nombre:string;especialidad:string;condicion:string;formacion:string;documentos:string[]}};
/** Efecto que el adaptador aplica sobre las cuentas de inicio de sesión demo. */
export type Efecto={tipo:"estado";id:string;activo:boolean}|{tipo:"revocar"|"desbloquear"|"restablecer";id:string};

const permisos:Record<OperacionGestion["accion"],string>={
  version:"plan.edit",unidad:"plan.edit",carga:"load.assign",quitarCarga:"load.assign",
  horario:"schedule.edit",quitarHorario:"schedule.edit",publicarHorarios:"schedule.publish",
  responderObservacion:"teacher.review",revisarRectificacion:"teacher.review",revisarDocumento:"teacher.review",
  admision:"admission.edit",comunicado:"announcement.publish",atender:"case.attend",
  padron:"account.manage",cuenta:"account.manage",editarCuenta:"account.manage",estadoCuenta:"account.manage",restablecer:"account.manage",revocar:"account.manage",desbloquear:"account.manage",
  periodo:"settings.edit",activarPeriodo:"settings.edit",heredarMenus:"account.manage",menus:"account.manage",configuracion:"settings.edit",sigaest:"settings.edit",perfil:"profile.edit",exportar:"report.read"
};
const permisoExportar={auditoria:"audit.read",respaldo:"backup.export",reporte:"report.read"} as const;

export class ErrorGestion extends Error {}
function exigir(ok:unknown,msg="Revisa los datos enviados."):asserts ok {
  if(!ok) throw new ErrorGestion(msg);
}
const uid=()=>crypto.randomUUID().slice(0,8).toUpperCase();
const esPrograma=(v:unknown):v is Programa=>typeof v==="string" && (PROGRAMAS as readonly string[]).includes(v);
const esCiclo=(v:unknown):v is Ciclo=>typeof v==="string" && (CICLOS as readonly string[]).includes(v);
const esRol=(v:unknown):v is RoleId=>typeof v==="string" && Object.hasOwn(roles,v);
const unidadesDe=(p:Programa,c:Ciclo)=>CATALOGO[p][c];

export function inicialGestion():DatosGestionDemo {
  return {
    version:0,periodos:[],
    cuentas:CUENTAS_SEMILLA.map(c=>({id:c.id,nombre:c.nombre,rol:c.rol,activo:true,origen:"semilla"})),
    horarios:[],cargas:[],versiones:[],unidades:{},
    observaciones:conRegistros?[{id:"OBS-01",fecha:"2026-11-08",texto:"Solicito revisar el cruce del laboratorio 1 los lunes."}]:[],
    rectificaciones:conRegistros?[{id:"REC-01",fecha:"2026-11-09",campo:"Especialidad",valor:"Ingeniería de sistemas",estado:"Pendiente"}]:[],
    revision:{},
    admision:{fechas:"Fechas de admisión pendientes de publicación",instrucciones:"Presentar la ficha impresa y continuar el proceso presencial.",abierta:true},
    ingresantes:conRegistros?[{dni:"70000001",correo:"ingresante@example.invalid",nombre:"Carlos Ñaupari Rojas",programa:"Arquitectura de Plataformas y Servicios de TI"}]:[],
    comunicados:[],
    expedientes:EXPEDIENTES_SEMILLA.map(x=>({...x,ruta:RUTAS_TRAMITE[x.tipo],estado:"En evaluación",decisiones:[]})),
    configuracion:{institucion:"IESTP Pampas–Tayacaja",sigaest:""},
    auditoria:[],perfiles:{},
    docente:{nombre:nombreDocente,especialidad:DOCENTE_DEMO.especialidad,condicion:"Sin registro",formacion:"Sin registro",documentos:[...DOCENTE_DEMO.documentos]}
  };
}

/** Datos que cada rol puede leer. El administrador técnico no recibe expedientes académicos. */
export function vistaPara(d:DatosGestionDemo,rol:ActiveRole):DatosGestionDemo {
  const copia=structuredClone(d);
  copia.expedientes=rol==="admin"?[]:copia.expedientes.filter(x=>x.ruta.slice(0,x.etapa+1).includes(rol));
  if(rol!=="admin"){copia.ingresantes=[];delete copia.menus;copia.cuentas=copia.cuentas.filter(c=>c.rol==="teacher");copia.auditoria=[]}
  copia.perfiles={};
  return copia;
}

export function aplicarGestion(d:DatosGestionDemo,rol:ActiveRole,usuario:string,op:OperacionGestion,hoy:string):Efecto|undefined {
  exigir(op && typeof op==="object" && Object.hasOwn(permisos,op.accion),"Operación no permitida.");
  const permiso=op.accion==="exportar" ? permisoExportar[op.tipo] : permisos[op.accion];
  exigir(permiso && permitted(rol,permiso) && accesoGestion(d.menus,rol,usuario,op.accion),"Operación no permitida.");
  let efecto:Efecto|undefined;
  const registrar=(accion:string)=>{
    d.auditoria.unshift({fecha:hoy,usuario,rol:roles[rol].label,accion});
    d.auditoria=d.auditoria.slice(0,250);
  };
  const docenteActivo=(id:string)=>d.cuentas.some(c=>c.id===id && c.rol==="teacher" && cuentaConAcceso(c));
  switch(op.accion){
    case "version":{
      exigir(esPrograma(op.programa) && texto(op.plan,60) && entero(op.desde,1900,2100) && entero(op.hasta,1900,2100) && op.desde<=op.hasta,"Verifique la vigencia del plan.");
      exigir(["En preparación","Aprobado"].includes(op.estado) && typeof op.referencia==="string" && op.referencia.length<=120);
      exigir(op.estado!=="Aprobado" || op.referencia.trim(),"Un plan aprobado requiere documento de aprobación.");
      exigir(!d.versiones.some(x=>x.programa===op.programa && x.plan.toLowerCase()===op.plan.trim().toLowerCase()),"La denominación del plan ya está registrada.");
      d.versiones.push({id:uid(),programa:op.programa,plan:op.plan.trim(),desde:op.desde,hasta:op.hasta,referencia:op.referencia.trim(),estado:op.estado});
      registrar("Registró versión curricular "+op.plan.trim());break;
    }
    case "unidad":{
      exigir(esPrograma(op.programa) && esCiclo(op.ciclo) && unidadesDe(op.programa,op.ciclo).includes(op.unidad),"Unidad didáctica no registrada en el catálogo.");
      exigir(texto(op.codigo,20) && entero(op.teoria) && entero(op.practica) && op.teoria+op.practica>0,"Verifique el código y las horas.");
      exigir(typeof op.creditos==="number" && op.creditos>=0.5 && op.creditos<=24 && Number.isInteger(op.creditos*2),"Créditos entre 0,5 y 24.");
      const clave=claveUnidad(op.programa,op.ciclo,op.unidad);
      exigir(!Object.entries(d.unidades).some(([k,x])=>k!==clave && JSON.parse(k)[0]===op.programa && x.codigo.toUpperCase()===op.codigo.trim().toUpperCase()),"El código curricular ya existe en el programa.");
      d.unidades[clave]={codigo:op.codigo.trim().toUpperCase(),teoria:op.teoria,practica:op.practica,creditos:op.creditos};
      registrar("Actualizó datos curriculares de "+op.unidad);break;
    }
    case "carga":{
      exigir(esPrograma(op.programa) && esCiclo(op.ciclo) && unidadesDe(op.programa,op.ciclo).includes(op.unidad),"Unidad didáctica no disponible.");
      exigir(docenteActivo(op.docenteId),"Seleccione un docente activo.");
      exigir(entero(op.teoria) && entero(op.practica) && op.teoria+op.practica>0,"Verifique las horas.");
      exigir(!d.cargas.some(x=>x.programa===op.programa && x.ciclo===op.ciclo && x.unidad===op.unidad && x.periodo===periodoGestion),"La unidad ya tiene una asignación en el periodo.");
      d.cargas.push({id:uid(),docenteId:op.docenteId,programa:op.programa,ciclo:op.ciclo,unidad:op.unidad,teoria:op.teoria,practica:op.practica,periodo:periodoGestion});
      registrar("Registró carga académica");break;
    }
    case "quitarCarga": {
      const asignada = d.cargas.find(x=>x.id===op.id);
      exigir(asignada,"Asignación inexistente.");
      const vigente = cargaVigente(undefined,d).find(c => c.programa === asignada.programa && c.ciclo === asignada.ciclo && c.unidad === asignada.unidad);
      if (vigente) {
        const registrada = [...(globalThis.campusCuentas?.entries() ?? [])].some(([clave,{datos}]) =>
          clave.startsWith("teacher:") && clave.endsWith(":"+conRegistros) &&
          (datos.actas[vigente.id] || datos.sesiones.some(s=>s.cargaId===vigente.id) || datos.recursos.some(r=>r.cargaId===vigente.id)));
        exigir(!registrada,"La carga tiene registros docentes vinculados.");
      }
      d.cargas=d.cargas.filter(x=>x.id!==op.id);registrar("Retiró carga académica");break;
    }
    case "horario":{
      exigir(esPrograma(op.programa) && esCiclo(op.ciclo) && CICLOS_PERIODO.includes(op.ciclo),"Solo ciclos pares en "+periodoGestion+".");
      exigir(unidadesDe(op.programa,op.ciclo).includes(op.unidad),"Unidad didáctica no disponible.");
      exigir(docenteActivo(op.docenteId),"Seleccione un docente activo.");
      exigir((DIAS as readonly string[]).includes(op.dia) && HORA.test(op.inicio) && HORA.test(op.fin) && op.inicio<op.fin,"Verifica la hora final.");
      exigir(texto(op.ambiente,60),"Indique el aula o laboratorio.");
      const nuevo={id:uid(),programa:op.programa,ciclo:op.ciclo,unidad:op.unidad,docenteId:op.docenteId,dia:op.dia,inicio:op.inicio,fin:op.fin,ambiente:op.ambiente.trim(),estado:"Borrador" as const};
      const cruce=buscarCruce(nuevo,d.horarios);
      if(cruce){
        const causas=[
          cruce.docenteId===nuevo.docenteId && "docente",
          cruce.ambiente.trim().toLowerCase()===nuevo.ambiente.toLowerCase() && "ambiente "+cruce.ambiente,
          cruce.programa===nuevo.programa && cruce.ciclo===nuevo.ciclo && "grupo "+cruce.programa+" "+cruce.ciclo
        ].filter(Boolean);
        throw Error("Cruce de "+causas.join(", ")+" con "+cruce.unidad+" · "+cruce.dia+" "+cruce.inicio+"–"+cruce.fin+".");
      }
      d.horarios.push(nuevo);registrar("Creó asignación en borrador");break;
    }
    case "quitarHorario":
      exigir(d.horarios.some(x=>x.id===op.id && x.estado==="Borrador"),"Solo se retiran asignaciones en borrador.");
      d.horarios=d.horarios.filter(x=>x.id!==op.id);registrar("Retiró asignación en borrador");break;
    case "publicarHorarios":
      exigir(d.horarios.some(x=>x.estado==="Borrador"),"No hay asignaciones en borrador.");
      exigir(d.horarios.every(x=>x.estado!=="Borrador" || docenteActivo(x.docenteId)),"Revise los docentes inactivos antes de publicar.");
      for(const x of d.horarios)x.estado="Publicado";
      registrar("Publicó programación académica");break;
    case "responderObservacion":{
      const x=d.observaciones.find(o=>o.id===op.id);
      exigir(x && texto(op.respuesta),"Escriba la respuesta.");
      x.respuesta=op.respuesta.trim();registrar("Respondió observación docente");break;
    }
    case "revisarRectificacion":{
      const x=d.rectificaciones.find(r=>r.id===op.id);
      exigir(x && x.estado==="Pendiente","La solicitud ya fue revisada.");
      exigir(["Aprobado","Observado","Rechazado"].includes(op.estado) && texto(op.respuesta),"Sustente la decisión.");
      if(op.estado==="Aprobado"){
        if(x.campo==="Condición laboral")exigir(["Nombrado","Contratado"].includes(x.valor.trim()),"La condición laboral debe ser Nombrado o Contratado.");
        const campo=({"Nombres y apellidos":"nombre","Condición laboral":"condicion","Especialidad":"especialidad","Formación académica":"formacion"} as const)[x.campo as "Especialidad"];
        if(campo)d.docente[campo]=x.valor.trim();
      }
      x.estado=op.estado;x.respuesta=op.respuesta.trim();registrar("Revisó solicitud docente");break;
    }
    case "revisarDocumento":
      exigir(d.docente.documentos.includes(op.documento) && ["Conforme","Observado"].includes(op.estado) && texto(op.motivo),"Complete la revisión.");
      d.revision[op.documento]={estado:op.estado,motivo:op.motivo.trim(),fecha:hoy};registrar("Revisó expediente docente");break;
    case "admision":
      exigir(texto(op.fechas,200) && texto(op.instrucciones,1000) && typeof op.abierta==="boolean","Complete la información de admisión.");
      d.admision={fechas:op.fechas.trim(),instrucciones:op.instrucciones.trim(),abierta:op.abierta};
      registrar("Actualizó información de admisión");break;
    case "comunicado":
      exigir(texto(op.titulo,120) && texto(op.texto,1500) && ["Todos","Estudiantes","Docentes"].includes(op.destinatarios),"Complete el comunicado.");
      d.comunicados.unshift({id:uid(),fecha:hoy,titulo:op.titulo.trim(),destinatarios:op.destinatarios,texto:op.texto.trim()});
      registrar("Publicó comunicado académico");break;
    case "atender":{
      const x=d.expedientes.find(e=>e.id===op.id);
      exigir(x && x.estado==="En evaluación" && etapaActual(x)===rol,"El expediente no está asignado a su área.");
      exigir(["aceptar","observar","rechazar"].includes(op.decision) && texto(op.respuesta,1000),"Sustente la decisión.");
      const referencia=typeof op.referencia==="string"?op.referencia.trim():"";
      if(op.decision==="observar"){
        exigir(typeof op.plazo==="string" && fechaValida(op.plazo) && op.plazo>=hoy,"Indica un plazo vigente de subsanación.");
        Object.assign(x,{estado:"Observado",plazo:op.plazo,respuesta:op.respuesta.trim()});
      }else if(op.decision==="rechazar"){
        Object.assign(x,{estado:"Rechazado",respuesta:op.respuesta.trim()});
      }else{
        if(rol==="director")exigir(referencia && referencia.length<=120,"Indica la referencia de la autorización institucional.");
        if(x.tipo==="Titulación" && rol==="academic")exigir(referencia,"Registra la evaluación y el acta.");
        x.respuesta=op.respuesta.trim();
        if(x.etapa>=x.ruta.length-1)x.estado="Aceptado";else x.etapa++;
      }
      x.decisiones.push({rol,fecha:hoy,decision:op.decision,plazo:op.decision==="observar"?op.plazo:undefined,respuesta:op.respuesta.trim(),referencia:referencia||undefined});
      registrar("Atendió expediente "+x.id);break;
    }
    case "padron":{
      const pendientes=d.ingresantes.filter(i=>!d.cuentas.some(c=>c.id===i.dni));
      exigir(pendientes.length>0,"No hay ingresantes pendientes.");
      exigir(new Set(pendientes.map(i=>i.dni)).size===pendientes.length &&
        pendientes.every(i=>dniValido(i.dni) && texto(i.nombre,120) && i.correo && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.correo)),
        "Secretaría debe completar los datos y correos del padrón.");
      for(const i of pendientes){
        d.cuentas.push({id:i.dni,nombre:i.nombre,rol:"student",activo:true,origen:"directorio"});
      }
      registrar("Registró padrón de ingresantes en directorio · "+pendientes.length);
      break;
    }
    case "cuenta":{
      exigir(dniValido(op.id) && texto(op.nombre,120) && esRol(op.rol),"Verifique DNI, nombre y rol.");
      exigir(!d.cuentas.some(c=>c.id===op.id),"El DNI ya está registrado.");
      let nombre=op.nombre.trim();
      if(op.rol==="student"){
        const ingresante=d.ingresantes.find(x=>x.dni===op.id);
        exigir(ingresante,"Registre previamente al ingresante en Secretaría Académica.");
        nombre=ingresante.nombre;
      }
      d.cuentas.push({id:op.id,nombre,rol:op.rol,activo:true,origen:"directorio"});
      registrar("Registró en directorio pendiente de activación "+op.id);break;
    }
    case "editarCuenta":{
      const c=d.cuentas.find(x=>x.id===op.id);
      exigir(c && texto(op.nombre,120),"Cuenta inexistente.");
      if(op.rol!==undefined && op.rol!==c.rol){
        exigir(esRol(op.rol) && !["student","teacher"].includes(op.rol) && !["student","teacher"].includes(c.rol),"El rol académico no se modifica desde esta opción.");
        exigir(c.id!==usuario && c.origen==="directorio","El rol de esta cuenta depende del servicio de autenticación.");
        if(c.rol!=="admin"){const reglas=d.menus?.[c.rol];if(reglas) delete reglas.personas[c.id];}
        c.rol=op.rol;
      }
      c.nombre=op.nombre.trim();registrar("Editó usuario "+c.id);break;
    }
    case "estadoCuenta":{
      const c=d.cuentas.find(x=>x.id===op.id);
      exigir(c && typeof op.activo==="boolean","Cuenta inexistente.");
      exigir(c.id!==usuario,"No puede desactivar su propia cuenta.");
      c.activo=op.activo;efecto={tipo:"estado",id:c.id,activo:op.activo};
      registrar((op.activo?"Activó ":"Desactivó ")+(c.origen==="directorio"?"registro del directorio ":"")+c.id);break;
    }
    case "desbloquear":
    case "revocar":{
      const c=d.cuentas.find(x=>x.id===op.id);
      exigir(c && c.origen==="semilla" && c.id!==usuario && c.activo,"Cuenta no administrable.");
      efecto={tipo:op.accion,id:c.id};
      registrar((op.accion==="revocar"?"Revocó sesiones de ":"Desbloqueó acceso de ")+c.id);
      break;
    }
    case "restablecer":{
      const c=d.cuentas.find(x=>x.id===op.id);
      exigir(c,"Cuenta inexistente.");
      efecto={tipo:"restablecer",id:c.id};registrar("Restableció cuenta "+c.id);break;
    }
    case "heredarMenus":{
      const cuenta=d.cuentas.find(c=>c.id===op.persona);
      exigir(cuenta && cuenta.rol!=="admin","Cuenta no configurable.");
      const reglas=d.menus?.[cuenta.rol];
      exigir(reglas && Object.hasOwn(reglas.personas,cuenta.id),"Sin excepción individual.");
      delete reglas.personas[cuenta.id];
      registrar("Restableció menús del rol para "+cuenta.id);
      break;
    }
    case "menus":{
      exigir(esRol(op.rol) && !Object.is(op.rol,"admin"),"Rol no configurable.");
      const persona=op.persona;
      if(persona!==undefined) exigir(dniValido(persona) && d.cuentas.some(c=>c.id===persona && c.rol===op.rol),"Crea la cuenta del trabajador antes de asignar menús.");
      const catalogo=opcionesMenu(op.rol);
      exigir(Array.isArray(op.seleccion) && op.seleccion.length>0,"Selecciona al menos un menú.");
      exigir(op.seleccion.length<=catalogo.length && new Set(op.seleccion).size===op.seleccion.length &&
        op.seleccion.every(id=>catalogo.some(m=>m.key===id)),"Menú inválido o duplicado.");
      d.menus??={};
      const reglas=d.menus[op.rol]??{personas:{}};
      if(persona) reglas.personas[persona]=[...op.seleccion];
      else reglas.rol=[...op.seleccion];
      d.menus[op.rol]=reglas;
      registrar("Configuró menús de "+(persona??op.rol)+" · "+op.seleccion.join(", "));
      break;
    }
    case "periodo":{
      const anterior=d.periodos.find(p=>p.id===op.id);
      exigir(op.id===undefined || anterior,"Periodo inexistente.");
      exigir(!anterior?.activo,"Calendario activo. Las rectificaciones requieren autorización institucional.");
      const aviso=validarPeriodo(op.valor,d.periodos,op.id);
      exigir(!aviso,aviso);
      const nuevo={...op.valor,nombre:op.valor.nombre.trim().toUpperCase(),id:anterior?.id??uid(),activo:false};
      if(anterior) Object.assign(anterior,nuevo);
      else d.periodos.push(nuevo);
      registrar("Guardó calendario "+nuevo.nombre+" en revisión");break;
    }
    case "activarPeriodo":{
      const p=d.periodos.find(x=>x.id===op.id);
      exigir(p && !p.activo,"Selecciona un periodo en revisión.");
      const aviso=validarPeriodo(p,d.periodos,p.id);
      exigir(!aviso,aviso);
      exigir(p.nombre===periodoGestion,"La demostración solo tiene oferta para "+periodoGestion+". La activación de otros periodos requiere datos institucionales.");
      p.activo=true;
      registrar("Activó calendario "+p.nombre);break;
    }
    case "configuracion":
      exigir(texto(op.institucion,120),"Indique la institución.");
      d.configuracion.institucion=op.institucion.trim();registrar("Actualizó parámetros informativos");break;
    case "sigaest":
      exigir(typeof op.url==="string" && urlInstitucional(op.url.trim()),"Ingrese una dirección HTTPS válida.");
      d.configuracion.sigaest=op.url.trim();registrar("Actualizó acceso al aula virtual");break;
    case "perfil":
      exigir(typeof op.correo==="string" && (op.correo==="" || /^\S+@\S+\.\S+$/.test(op.correo)) && op.correo.length<=150,"Verifique el correo electrónico.");
      exigir(typeof op.telefono==="string" && (op.telefono==="" || /^9\d{8}$/.test(op.telefono)),"El teléfono debe tener 9 dígitos.");
      d.perfiles[usuario]={correo:op.correo,telefono:op.telefono};registrar("Actualizó su perfil");break;
    case "exportar":
      registrar({auditoria:"Exportó auditoría",respaldo:"Exportó copia de datos",reporte:"Exportó reporte académico"}[op.tipo]);break;
  }
  d.version++;
  return efecto;
}

/** Copia de respaldo sin contraseñas, sesiones ni adjuntos. */
export function respaldo(d:DatosGestionDemo){
  return {generado:new Date().toISOString(),periodo:periodoGestion,...structuredClone(d),perfiles:Object.keys(d.perfiles).length};
}

/** Resumen de solo lectura a partir de los registros en memoria de Estudiante y Docente. */
export function construirSeguimiento(cuentas:Iterable<[string,{datos:DatosPortal}]>,d:DatosGestionDemo):Seguimiento {
  const lista=[...cuentas].filter(([k])=>k.endsWith(":"+conRegistros));
  const docentes=lista.filter(([k])=>k.startsWith("teacher:")).map(([,c])=>c.datos);
  const estudiantes=lista.filter(([k])=>k.startsWith("student:"));
  const unidades=cargaVigente(estudiantes[0]?.[1].datos,d).map(c=>{
    const acta=docentes.map(x=>x.actas[c.id]).find(Boolean);
    const notas=acta?Object.values(acta.notas).map(n=>Number(n.final)).filter(Number.isFinite):[];
    return {
      unidad:c.unidad,programa:c.programa,ciclo:c.ciclo,docente:d.docente.nombre,
      sesiones:docentes.reduce((n,x)=>n+x.sesiones.filter(s=>s.cargaId===c.id).length,0),
      matriculados:c.alumnos.length,
      nota:acta?.estado==="Publicado" && notas.length?(notas.reduce((a,b)=>a+b,0)/notas.length).toFixed(2):acta?"Pendiente":"—",
      estado:acta?.estado??"Sin registro"
    };
  });
  for (const a of d.cargas) {
    if (unidades.some(u => u.programa === a.programa && u.ciclo === a.ciclo && u.unidad === a.unidad)) continue;
    const asignado = d.cuentas.find(c => c.id === a.docenteId);
    unidades.push({unidad:a.unidad, programa:a.programa, ciclo:a.ciclo, docente:asignado?.nombre ?? d.docente.nombre,
      sesiones:0, matriculados:0, nota:"—", estado:"Sin registro"});
  }
  const matriculas=estudiantes.flatMap(([k,c])=>{
    const cupon=c.datos.matricula?.cupon;
    if(!cupon)return [];
    const recibo=c.datos.recibos.find(r=>r.cupon===cupon.codigo);
    const pago=recibo?.devolucion?"Devuelto":recibo?.verificacion?"Acreditado":recibo?.observacion?"Observado":recibo?"Comprobante presentado":"Pendiente";
    const estado=c.datos.confirmacion?"Confirmada":"Prematrícula";
    return [{estudiante:k.split(":")[1]===PERSONAL[1][1]?PERSONAL[0][1]:"Estudiante "+k.split(":")[1],cupon:cupon.codigo,importe:"S/ "+cupon.importe.toFixed(2),pago,estado}];
  });
  const franjas=docentes.flatMap(x=>x.franjas);
  return {unidades,matriculas,docente:{nombre:d.docente.nombre,especialidad:d.docente.especialidad,unidades:unidades.filter(u=>u.docente===d.docente.nombre).length,disponibilidad:franjas.map(f=>({dia:f.dia,inicio:f.inicio,fin:f.fin}))}};
}