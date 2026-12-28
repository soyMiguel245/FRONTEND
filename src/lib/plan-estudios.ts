/** Plan de estudios: tipos y reglas puras (RF-PLA-001 a RF-PLA-008 y RF-HOR-001/004 del HTML MiCAMPUS 4).
 * Las usan la pantalla y el adaptador local. NestJS será la autoridad institucional. */
import type {Ciclo} from "@/data/demo/gestion";

export type ProgramaRegistrado={
  /** Nombre con el que el catálogo, los horarios y las cargas identifican al programa. No cambia. */
  clave:string;codigo:string;nombre:string;resolucion:string;estado:"Habilitado"|"No habilitado";
  anteriores:{nombre:string;hasta:string}[];
};
export type EstadoPlan="En preparación"|"En revisión"|"Aprobado"|"Histórico";
export type VersionCurricular={
  id:string;programa:string;plan:string;desde:number;hasta:number;referencia:string;estado:EstadoPlan;
  cohortes?:string[];
  /** Totales del documento de aprobación, declarados al remitir el plan. */
  totales?:{horas:number;creditos:number};
  observacion?:string;
  aprobacion?:{usuario:string;fecha:string};
};
export type ModuloFormativo={id:string;versionId:string;numero:number;nombre:string;competencias:string;ciclos:Ciclo[];perfil:string};
export const TIPOS_UNIDAD=["Específica","Empleabilidad","EFSRT"] as const;
export type TipoUnidad=typeof TIPOS_UNIDAD[number];
export type UnidadPlan={
  id:string;versionId:string;moduloId:string;codigo:string;nombre:string;ciclo:Ciclo;tipo:TipoUnidad;
  teoria:number;practica:number;creditos:number;prerrequisitos:string[];
};
export type Equivalencia={id:string;programa:string;anteriorId:string;equivalenteId:string;documento:string;fecha:string;anulada?:string};
export type Lineamiento={
  id:string;programa:string;versionId:string;periodo:string;texto:string;transversales:string[];
  disponibilidad:string;propuesta:string;aprobacion:string;comunicado:string;
};
export type RevisionHorario={version:number;resultado:"Conforme"|"Observada";observaciones:string;fecha:string;usuario:string;detalle:string[]};
export type Convocatoria={nombre:string;estado:"Cerrada"|"Abierta"|"Finalizada";inicio:string;fin:string;examen:string};

/** Parte del registro institucional que corresponde al plan de estudios. */
export type DatosPlan={
  programas:ProgramaRegistrado[];
  versiones:VersionCurricular[];
  modulos:ModuloFormativo[];
  malla:UnidadPlan[];
  equivalencias:Equivalencia[];
  lineamientos:Lineamiento[];
  revisionesHorario:RevisionHorario[];
  /** Indica si la última conformidad sigue vigente. Cualquier cambio de horario la anula. */
  horarioConforme:boolean;
};

export type FilaImportada={codigo:string;nombre:string;modulo:number;ciclo:Ciclo;tipo:TipoUnidad;teoria:number;practica:number;creditos:number};
type UnidadEditada=Omit<UnidadPlan,"id"|"prerrequisitos"> & {id?:string;prerrequisitos:string[]};
export type OperacionPlan=
 | {accion:"programa";clave?:string;codigo:string;nombre:string;resolucion:string;estado:ProgramaRegistrado["estado"]}
 | {accion:"version";id?:string;programa:string;plan:string;desde:number;hasta:number;referencia:string;estado:EstadoPlan;cohortes?:string[]}
 | ({accion:"modulo";id?:string} & Omit<ModuloFormativo,"id">)
 | {accion:"quitarModulo";id:string}
 | ({accion:"unidadPlan"} & UnidadEditada)
 | {accion:"quitarUnidadPlan";id:string}
 | {accion:"importarMalla";versionId:string;filas:FilaImportada[]}
 | {accion:"remitirPlan";id:string;horas:number;creditos:number}
 | {accion:"resolverPlan";id:string;decision:"aprobar"|"observar";texto:string}
 | {accion:"equivalencia";anteriorId:string;equivalenteId:string;documento:string;fecha:string}
 | {accion:"anularEquivalencia";id:string;motivo:string}
 | ({accion:"lineamientos"} & Omit<Lineamiento,"id"|"periodo"|"comunicado">)
 | {accion:"revisarHorario";resultado:RevisionHorario["resultado"];observaciones:string}
 | ({accion:"convocatoria";instrucciones:string} & Convocatoria);

export const CICLOS_PLAN:readonly Ciclo[]=["I","II","III","IV","V","VI"];
export const CODIGO=/^[A-Z0-9-]{1,15}$/;
export const COHORTE=/^20\d{2}-[12]$/;
/** Letras, números, espacios, tildes, ñ y los signos . , ; : ( ) - */
export const TEXTO_OFICIAL=/^[\p{L}\p{N}\s.,;:()-]+$/u;
export const RESOLUCION=/^[\p{L}\p{N} /-]{1,40}$/u;
export const textoOficial=(v:unknown,min:number,max:number):v is string=>
  typeof v==="string" && v.trim().length>=min && v.trim().length<=max && TEXTO_OFICIAL.test(v.trim());

export const nombrePrograma=(d:DatosPlan,clave:string)=>d.programas.find(p=>p.clave===clave)?.nombre??clave;
export const unidadesDeVersion=(d:DatosPlan,id:string)=>d.malla.filter(u=>u.versionId===id)
  .sort((a,b)=>CICLOS_PLAN.indexOf(a.ciclo)-CICLOS_PLAN.indexOf(b.ciclo)||a.codigo.localeCompare(b.codigo));
export const modulosDeVersion=(d:DatosPlan,id:string)=>d.modulos.filter(m=>m.versionId===id).sort((a,b)=>a.numero-b.numero);
/** Solo se edita un plan En preparación (RN-PLA-010 y RN-PLA-019). */
export const editable=(v?:VersionCurricular)=>v?.estado==="En preparación";
export const cicloAnterior=(a:Ciclo,b:Ciclo)=>CICLOS_PLAN.indexOf(a)<CICLOS_PLAN.indexOf(b);

export function resumenPlan(unidades:readonly UnidadPlan[]){
  const suma=(lista:readonly UnidadPlan[])=>({
    unidades:lista.length,
    horas:lista.reduce((n,u)=>n+u.teoria+u.practica,0),
    creditos:lista.reduce((n,u)=>n+u.creditos,0)
  });
  return {ciclos:CICLOS_PLAN.map(ciclo=>({ciclo,...suma(unidades.filter(u=>u.ciclo===ciclo))})),total:suma(unidades)};
}

/** Observaciones que impiden remitir el plan (RF-PLA-005). */
export function observacionesPlan(d:DatosPlan,versionId:string):string[] {
  const unidades=unidadesDeVersion(d,versionId),modulos=modulosDeVersion(d,versionId);
  const lista:string[]=[];
  if(!modulos.length)lista.push("El plan no tiene módulos formativos.");
  for(const m of modulos){
    if(!m.perfil.trim())lista.push(`Falta el perfil de egreso del módulo ${m.numero}.`);
    if(!unidades.some(u=>u.moduloId===m.id))lista.push(`El módulo ${m.numero} no tiene unidades didácticas.`);
  }
  for(const c of CICLOS_PLAN)if(!unidades.some(u=>u.ciclo===c))lista.push(`Ciclo ${c} sin unidades didácticas.`);
  const codigos=new Set<string>(),nombres=new Set<string>();
  for(const u of unidades){
    const nombre=u.ciclo+"|"+u.nombre.toLowerCase();
    if(codigos.has(u.codigo))lista.push(`Código repetido: ${u.codigo}.`);
    if(nombres.has(nombre))lista.push(`Unidad duplicada en el ciclo ${u.ciclo}: ${u.nombre}.`);
    codigos.add(u.codigo);nombres.add(nombre);
  }
  return lista;
}

/** Unidades de planes anteriores que ya no se imparten y no tienen equivalencia vigente (RN-PLA-030). */
export function casosPorRevisar(d:DatosPlan,programa:string):UnidadPlan[] {
  const planes=d.versiones.filter(v=>v.programa===programa).sort((a,b)=>b.desde-a.desde);
  const [actual,...anteriores]=planes;
  if(!actual)return [];
  const vigentes=new Set(unidadesDeVersion(d,actual.id).map(u=>u.nombre.toLowerCase()));
  if(!vigentes.size)return [];
  return anteriores.flatMap(v=>unidadesDeVersion(d,v.id)).filter(u=>
    !vigentes.has(u.nombre.toLowerCase()) && !d.equivalencias.some(e=>!e.anulada && e.anteriorId===u.id));
}

export const COLUMNAS_IMPORTACION=["código","denominación","módulo","ciclo","tipo","horas T","horas P","créditos"];
const simple=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase();

/** Separa un CSV con comas o punto y coma, respetando comillas. */
function celdas(contenido:string):string[][] {
  const textoPlano=contenido.replace(/^\ufeff/,"");
  const separador=(textoPlano.split(/\r?\n/,1)[0].includes(";"))?";":",";
  const filas:string[][]=[];
  let fila:string[]=[],celda="",comillas=false;
  for(let i=0;i<textoPlano.length;i++){
    const c=textoPlano[i];
    if(comillas){
      if(c==='"' && textoPlano[i+1]==='"'){celda+='"';i++}
      else if(c==='"')comillas=false;
      else celda+=c;
    }else if(c==='"')comillas=true;
    else if(c===separador){fila.push(celda);celda=""}
    else if(c==="\n"){fila.push(celda);filas.push(fila);fila=[];celda=""}
    else if(c!=="\r")celda+=c;
  }
  fila.push(celda);filas.push(fila);
  return filas.filter(f=>f.some(x=>x.trim()));
}

/** Lee la plantilla de importación. Devuelve las filas válidas y los errores por fila (VF-PLA-023 a 025). */
export function leerPlantilla(contenido:string):{filas:FilaImportada[];errores:string[]} {
  const [cabecera,...resto]=celdas(contenido);
  if(!cabecera)return {filas:[],errores:["El archivo está vacío."]};
  const posicion=COLUMNAS_IMPORTACION.map(c=>cabecera.findIndex(x=>simple(x)===simple(c)));
  if(posicion.includes(-1))return {filas:[],errores:["Faltan columnas en el archivo: "+COLUMNAS_IMPORTACION.filter((_,i)=>posicion[i]<0).join(", ")+"."]};
  const filas:FilaImportada[]=[],errores:string[]=[];
  resto.forEach((r,i)=>{
    const [codigo,nombre,modulo,ciclo,tipo,teoria,practica,creditos]=posicion.map(p=>(r[p]??"").trim());
    const fila={
      codigo:codigo.toUpperCase(),nombre,ciclo:ciclo.toUpperCase() as Ciclo,
      tipo:TIPOS_UNIDAD.find(t=>simple(t)===simple(tipo)) as TipoUnidad,
      modulo:modulo===""?NaN:Number(modulo),teoria:teoria===""?NaN:Number(teoria),
      practica:practica===""?NaN:Number(practica),creditos:creditos===""?NaN:Number(creditos)
    };
    const error=errorUnidad(fila) ?? (Number.isInteger(fila.modulo)?null:"módulo inválido")
      ?? (filas.some(x=>x.codigo===fila.codigo)?"código repetido en el archivo":null);
    if(error)errores.push(`Fila ${i+2}: ${error}.`);else filas.push(fila);
  });
  if(!resto.length)errores.push("El archivo no tiene unidades.");
  return {filas,errores};
}

const enRango=(v:unknown,min:number,max:number)=>typeof v==="number" && Number.isInteger(v) && v>=min && v<=max;
/** Validación común al formulario y a la importación (VF-PLA-016 y 017). */
export function errorUnidad(u:Pick<UnidadPlan,"codigo"|"nombre"|"ciclo"|"tipo"|"teoria"|"practica"|"creditos">):string|null {
  if(!CODIGO.test(u.codigo))return "el código solo admite mayúsculas, números y guion, máximo 15 caracteres";
  if(!textoOficial(u.nombre,1,120))return "la denominación tiene caracteres no permitidos o supera 120";
  if(!CICLOS_PLAN.includes(u.ciclo))return "el ciclo debe ser de I a VI";
  if(!TIPOS_UNIDAD.includes(u.tipo))return "el tipo debe ser Específica, Empleabilidad o EFSRT";
  if(!enRango(u.teoria,0,400) || !enRango(u.practica,0,400) || u.teoria+u.practica===0)return "las horas deben ser enteros de 0 a 400 y sumar más de cero";
  if(u.tipo==="EFSRT" && u.teoria!==0)return "una EFSRT no lleva horas teóricas";
  if(!enRango(u.creditos,1,20))return "los créditos deben ser enteros de 1 a 20";
  return null;
}
