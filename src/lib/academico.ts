import type {Contacto,Socio} from "@/data/demo/estudiante";
import type {EstadoNota,MarcaAsistencia} from "./contratos";
export type Adjunto={id:string;nombre:string};
export type Cambio={fecha:string;actor:string;texto:string};
export type Caso={
  etapa?:number; decisiones?:import("./gestion").Decision[];
  id:string;tipo:string;asunto:string;periodo:string;detalle:string;area:string;
  estado:"En evaluación"|"Observado"|"Derivado"|"Aceptado"|"Rechazado";
  entrega?:Adjunto & {referencia:string;fecha:string};
  plazo?:string;sesionId?:string;respuesta?:string;documentos:Adjunto[];historial:Cambio[];
};
export type Nota={ue1:string;ue2:string;final:string};
export type Acta={estado:EstadoNota;notas:Record<string,Nota>;referencia?:string;observacion?:string;historial:Cambio[]};
export type SesionClase={id:string;fecha:string;cargaId:string;marcas:Record<string,MarcaAsistencia>;historial:Cambio[]};
export type Franja={id:string;dia:string;inicio:string;fin:string};
export type IdentidadPortal={
  nombre:string;
  documento?:string;
  informacionPersonal?:ReadonlyArray<readonly [string,string]>;
  informacionAcademica?:ReadonlyArray<readonly [string,string]>;
};
export type DatosPortal={
  identidad?:IdentidadPortal;
  asignaciones?:import("@/data/demo/docente").Unidad[];
  resultados?:{id:string;unidad:string;nota?:Nota;asistencia:{id:string;fecha:string;marca:MarcaAsistencia}[]}[];
  programacion?:Pick<import("./gestion").DatosGestion,"cargas"|"horarios"|"comunicados">;
  cierres?:Record<string,string>;
  matricula:import("@/data/demo/matricula").MatriculaDemo;version:number;actas:Record<string,Acta>;sesiones:SesionClase[];franjas:Franja[];
  observaciones:{id:string;fecha:string;texto:string;respuesta?:string}[];
  recursos:{cargaId:string;titulo:string;documento:Adjunto}[];
  personal?:Contacto;hogar?:Socio;sustento?:Adjunto;
  contacto?:{correo:string;celular:string};casos:Caso[];leidos:string[];
  confirmacion?:string; revisionEncuesta?:string;
  recibos:{devolucion?:{recibo:string;egreso:string;fecha:string};verificacion?:string;id:string;cupon:string;operacion:string;fecha:string;importe:number;documento:Adjunto;observacion?:string}[];
};
export type Operacion =
 | {accion:"personal";valor:Contacto}
 | {accion:"hogar";valor:Socio}
 | {accion:"documentosIngreso"}
 | {accion:"corregirMatricula";texto:string}
 | {accion:"matricula";valor:import("@/data/demo/matricula").MatriculaDemo}
 | {accion:"asistencia";cargaId:string;fecha:string;marcas:Record<string,MarcaAsistencia>}
 | {accion:"notas";cargaId:string;notas:Record<string,Nota>;cerrar:boolean}
 | {accion:"disponibilidad";dia:string;inicio:string;fin:string}
 | {accion:"retirar"|"quitarMaterial";id:string}
 | {accion:"observacion";texto:string}
 | {accion:"contacto";correo:string;celular:string}
 | {accion:"material";titulo:string;cargaId:string}
 | {accion:"solicitud";tipo:string;asunto:string;detalle:string;periodo:string;sesionId?:string}
 | {accion:"subsanar";id:string;texto:string}
 | {accion:"resolver";id:string;texto:string;decision:"Observar"|"Derivar"|"Mantener nota";horas?:number}
 | {accion:"lectura";ids:string[]}
 | {accion:"recibo";cupon:string;operacion:string;fecha:string;importe:number};

export function fechaLocal() {
  return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Lima"}).format(new Date());
}
export function fechaValida(d:string){
  return typeof d==="string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
}
export function notaValida(v:string,obligatoria:boolean) {
  return typeof v==="string" && (v==="" ? !obligatoria : /^\d{1,2}(\.\d{1,2})?$/.test(v) && Number(v)<=20);
}
export const estados=["Presente","Tardanza","Ausente","Justificado"] as const;
export function resumen(marcas:readonly MarcaAsistencia[]) {
  const faltas=marcas.filter(x=>x==="Ausente").length;
  return {sesiones:marcas.length,faltas,justificadas:marcas.filter(x=>x==="Justificado").length,porcentaje:marcas.length?100*(marcas.length-faltas-marcas.filter(x=>x==="Justificado").length)/marcas.length:0};
}
export const enPlazo=(fecha:string,inicio:string,fin:string)=>fecha>=inicio && fecha<=fin;
export function disponible(f:Pick<Franja,"dia"|"inicio"|"fin">,lista:Franja[]){
  const hora=/^([01]\d|2[0-3]):[0-5]\d$/;
  return ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"].includes(f.dia) && hora.test(f.inicio) && hora.test(f.fin) && f.inicio<f.fin && !lista.some(x=>x.dia===f.dia && f.inicio<x.fin && f.fin>x.inicio);
}
