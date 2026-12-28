/** Tipos y reglas puras de gestión institucional (Unidad Académica, Dirección General y Administrador/TIC).
 * El adaptador local es demostrativo; NestJS será la autoridad institucional. */
import type {RoleId} from "@/config/roles";
import type {Ciclo} from "@/data/demo/gestion";

export function cuentaConAcceso(c:Cuenta){
  return c.activo && c.origen==="semilla";
}
export type Cuenta={id:string;nombre:string;rol:RoleId;activo:boolean;origen:"semilla"|"directorio"};
export type Horario={id:string;programa:string;ciclo:Ciclo;unidad:string;docenteId:string;dia:string;inicio:string;fin:string;ambiente:string;estado:"Borrador"|"Publicado"};
export type CargaDocente={id:string;docenteId:string;programa:string;ciclo:Ciclo;unidad:string;teoria:number;practica:number;periodo:string};
export type VersionCurricular={id:string;programa:string;plan:string;desde:number;hasta:number;referencia:string;estado:"En preparación"|"Aprobado"};
export type DatoUnidad={codigo:string;teoria:number;practica:number;creditos:number};
export type ObservacionDocente={id:string;fecha:string;texto:string;respuesta?:string};
export type Rectificacion={id:string;fecha:string;campo:string;valor:string;estado:"Pendiente"|"Aprobado"|"Observado"|"Rechazado";respuesta?:string};
export type RevisionDocumental={estado:"Conforme"|"Observado";motivo:string;fecha:string};
export type Comunicado={id:string;fecha:string;titulo:string;destinatarios:"Todos"|"Estudiantes"|"Docentes";texto:string};
export type Decision={decision?:"aceptar"|"rechazar"|"observar";plazo?:string;rol:RoleId;fecha:string;respuesta:string;referencia?:string};
export type ExpedienteInstitucional={
  id:string;tipo:string;estudiante:string;asunto:string;motivo:string;fecha:string;
  ruta:readonly RoleId[];etapa:number;estado:"En evaluación"|"Observado"|"Aceptado"|"Rechazado";
  docente?:boolean;documentos?:import("./academico").Adjunto[];respuesta?:string;plazo?:string;decisiones:Decision[];
};
export type Evento={fecha:string;usuario:string;rol:string;accion:string};
export type DatosGestion={
  calendario?:import("@/data/demo/matricula").Calendario;
  version:number;
  menus?:import("@/config/menus").ReglasMenu;
  periodos:import("./periodos").PeriodoConfigurado[];
  cuentas:Cuenta[];
  horarios:Horario[];
  cargas:CargaDocente[];
  versiones:VersionCurricular[];
  unidades:Record<string,DatoUnidad>;
  observaciones:ObservacionDocente[];
  rectificaciones:Rectificacion[];
  revision:Record<string,RevisionDocumental>;
  admision:{fechas:string;instrucciones:string;abierta:boolean};
  ingresantes:{dni:string;nombre:string;programa:string;correo:string}[];
  comunicados:Comunicado[];
  expedientes:ExpedienteInstitucional[];
  configuracion:{institucion:string;sigaest:string};
  auditoria:Evento[];
  perfiles:Record<string,{correo:string;telefono:string}>;
};
/** Resumen de solo lectura construido por el adaptador a partir de los portales Estudiante y Docente. */
export type Seguimiento={
  unidades:{unidad:string;programa:string;ciclo:string;docente:string;sesiones:number;matriculados:number;nota:string;estado:string}[];
  matriculas:{estudiante:string;cupon:string;importe:string;pago:string;estado:string}[];
  docente:{nombre:string;especialidad:string;unidades:number;disponibilidad:{dia:string;inicio:string;fin:string}[]};
};
export type RespuestaGestion={datos:DatosGestion;seguimiento:Seguimiento;usuario:string};

export type OperacionGestion=
 | {accion:"version";programa:string;plan:string;desde:number;hasta:number;referencia:string;estado:VersionCurricular["estado"]}
 | {accion:"unidad";programa:string;ciclo:Ciclo;unidad:string;codigo:string;teoria:number;practica:number;creditos:number}
 | {accion:"carga";programa:string;ciclo:Ciclo;unidad:string;docenteId:string;teoria:number;practica:number}
 | {accion:"quitarCarga";id:string}
 | {accion:"horario";programa:string;ciclo:Ciclo;unidad:string;docenteId:string;dia:string;inicio:string;fin:string;ambiente:string}
 | {accion:"quitarHorario";id:string}
 | {accion:"publicarHorarios"}
 | {accion:"responderObservacion";id:string;respuesta:string}
 | {accion:"revisarRectificacion";id:string;estado:"Aprobado"|"Observado"|"Rechazado";respuesta:string}
 | {accion:"revisarDocumento";documento:string;estado:RevisionDocumental["estado"];motivo:string}
 | {accion:"admision";fechas:string;instrucciones:string;abierta:boolean}
 | {accion:"comunicado";titulo:string;destinatarios:Comunicado["destinatarios"];texto:string}
 | {accion:"atender";id:string;decision:"aceptar"|"observar"|"rechazar";respuesta:string;plazo?:string;referencia?:string}
 | {accion:"padron"}
 | {accion:"cuenta";id:string;nombre:string;rol:RoleId}
 | {accion:"editarCuenta";id:string;nombre:string;rol?:RoleId}
 | {accion:"estadoCuenta";id:string;activo:boolean}
 | {accion:"revocar"|"desbloquear";id:string}
 | {accion:"restablecer";id:string}
 | {accion:"heredarMenus";persona:string}
 | {accion:"menus";rol:import("@/config/menus").RolMenu;persona?:string;seleccion:string[]}
 | {accion:"periodo";id?:string;valor:import("./periodos").CalendarioInstitucional}
 | {accion:"activarPeriodo";id:string}
 | {accion:"configuracion";institucion:string}
 | {accion:"sigaest";url:string}
 | {accion:"perfil";correo:string;telefono:string}
 | {accion:"exportar";tipo:"auditoria"|"respaldo"|"reporte"};

export const HORA=/^([01]\d|2[0-3]):[0-5]\d$/;
export const claveUnidad=(programa:string,ciclo:string,unidad:string)=>JSON.stringify([programa,ciclo,unidad]);
export const texto=(v:unknown,max=600):v is string=>typeof v==="string" && !!v.trim() && v.trim().length<=max;
export const entero=(v:unknown,min=0,max=60):v is number=>typeof v==="number" && Number.isInteger(v) && v>=min && v<=max;

/** Cruce por docente, ambiente o mismo programa y ciclo, conforme al HTML definitivo. */
export function buscarCruce(nuevo:Pick<Horario,"dia"|"inicio"|"fin"|"docenteId"|"ambiente"|"programa"|"ciclo">,lista:readonly Horario[]){
  return lista.find(x=>x.dia===nuevo.dia && x.inicio<nuevo.fin && nuevo.inicio<x.fin && (
    x.docenteId===nuevo.docenteId || x.ambiente.trim().toLowerCase()===nuevo.ambiente.trim().toLowerCase() ||
    (x.programa===nuevo.programa && x.ciclo===nuevo.ciclo)));
}
export function hayCruce(...args:Parameters<typeof buscarCruce>){return !!buscarCruce(...args)}
/** Solo direcciones HTTPS sin credenciales embebidas. */
export function urlInstitucional(valor:string){
  if(!valor)return true;
  try{
    const url=new URL(valor);
    return url.protocol==="https:" && !url.username && !url.password && valor.length<=300;
  }catch{return false}
}
export const dniValido=(v:unknown):v is string=>typeof v==="string" && /^\d{8}$/.test(v);
export function etapaActual(x:ExpedienteInstitucional){
  return x.estado==="En evaluación" || x.estado==="Observado" ? x.ruta[x.etapa] : undefined;
}
export function csv(cabecera:string[],filas:(string|number)[][]){
  const celda=(v:string|number)=>{
    const s=String(v);
    // Evita fórmulas al abrir el archivo en hojas de cálculo.
    const seguro=/^[=+\-@]/.test(s)?"'"+s:s;
    return '"'+seguro.replace(/"/g,'""')+'"';
  };
  return "\ufeff"+[cabecera,...filas].map(f=>f.map(celda).join(";")).join("\r\n");
}

export * from "./gestion-areas";
