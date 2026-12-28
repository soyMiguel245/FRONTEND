import {revisarSeleccion,type OfertaMatricula} from "@/lib/oferta-matricula";
import type {MatriculaDemo} from "./matricula";
import {PLANES} from "./academicos";
import {CREDITOS_CICLO_IV} from "./matricula";
import {enPlazo} from "@/lib/academico";
import {PERIODO_MATRICULA,IMPORTE_MATRICULA} from "./matricula";

export const periodoDemo={
  id:PERIODO_MATRICULA,condicion:"Activo",impedimentos:[] as string[],
  inicio:"2026-07-01",fin:"2026-12-31",extraInicio:"2027-01-01",extraFin:"2027-01-15",
  autorizadoExtra:false,beneficio:{periodo:PERIODO_MATRICULA,porcentaje:0,vence:"2026-12-31"},
  hermano:"",porcentajeHermano:0
};
export function requisitos(hoy:string,encuesta:boolean,p:typeof periodoDemo & {soloExtra?:boolean}=periodoDemo){
  return [
    {nombre:"Situación académica",ok:p.condicion==="Activo",area:"Secretaría Académica"},
    {nombre:"Situación administrativa",ok:p.impedimentos.length===0,area:"Secretaría Académica"},
    {nombre:"Periodo de matrícula",ok:(!p.soloExtra && enPlazo(hoy,p.inicio,p.fin))||(p.autorizadoExtra && enPlazo(hoy,p.extraInicio,p.extraFin)),area:"Secretaría Académica"},
    {nombre:"Encuesta de Bienestar Estudiantil",ok:encuesta,area:"Bienestar Estudiantil"}
  ];
}
export function restriccionExtra(m:MatriculaDemo,hoy:string){
  const {extraInicio,extraFin}=periodoAplicable(m);
  if(hoy<extraInicio)return "El plazo extemporáneo inicia el "+extraInicio+" y termina el "+extraFin+".";
  if(hoy>extraFin)return "El plazo extemporáneo venció el "+extraFin+". Consulta el próximo calendario con Secretaría Académica.";
  if(m.cupon)return "Ya tienes un cupón de matrícula para este periodo.";
  if(m.autorizadoExtra)return "Matrícula extemporánea autorizada hasta el "+extraFin+".";
  return "";
}
export function descuentoVigente(tipo:string,codigo:string,hoy:string,p=periodoDemo){
  const b=p.beneficio;
  const porcentaje=tipo==="fut" && b.periodo===p.id && hoy<=b.vence ? b.porcentaje : tipo==="hermano" && !!codigo.trim() && codigo.trim()===p.hermano ? p.porcentajeHermano : 0;
  return porcentaje>0 && porcentaje<=100 ? Math.round(IMPORTE_MATRICULA*porcentaje)/100 : 0;
}
export const ausencias=[{id:"SES-2026-I-042",fecha:"2026-05-18",unidad:"Fundamentos de programación",periodo:"2026-I",estado:"Ausente"},{id:"SES-2026-I-016",fecha:"2026-04-06",unidad:"Fundamentos de programación",periodo:"2026-I",estado:"Justificado"}];
export const avisos=[
  {id:"A1",rol:"todos",fecha:"2026-11-05",texto:"Consulta el calendario académico y los horarios publicados."},
  {id:"A2",rol:"student",fecha:"2026-11-06",texto:"Completa la encuesta de Bienestar antes de generar el cupón."},
  {id:"A3",rol:"teacher",fecha:"2026-11-06",texto:"Revisa la carga y el plazo de cierre de registros."}
];

const oferta=[
  ["BD04",8,"BD01"],["ET04",12,""],["IN04",9,"IN03"],["DA04",7,""],["EF04",8,""],
  ["DW04",10,""],["MD04",6,""],["PD04",9,""]
] as const;
export const aprobadas=["BD01","IN03"];
export const unidades=[
  ...PLANES["2024"].IV.map((nombre,i)=>({id:oferta[i][0],nombre,creditos:CREDITOS_CICLO_IV[i],vacantes:oferta[i][1],previa:oferta[i][2],previo:false})),
  {id:"FP03",nombre:"Fundamentos de programación",creditos:3,vacantes:5,previa:"",previo:true}
];
export function elegible(c:typeof unidades[number]){
  return c.vacantes>0 && (!c.previa || aprobadas.includes(c.previa));
}
export function ofertaActual(m:MatriculaDemo):OfertaMatricula{
  if(m.oferta)return m.oferta;
  const repite=unidades.some(u=>u.previo && m.seleccion.includes(u.id));
  return {modalidad:repite?"Con repitencia":m.autorizadoExtra?"Extemporánea":"Regular",
    ciclo:"IV",plan:"2024",unidades,aprobadas};
}
export function seleccionValida(ids:string[],m:MatriculaDemo={seleccion:ids,encuestas:{}}){
  return !revisarSeleccion({...m,seleccion:ids},ofertaActual({...m,seleccion:ids}));
}

export function periodoAplicable(m:import("./matricula").MatriculaDemo){
  const p={...periodoDemo,...m.calendario,autorizadoExtra:m.autorizadoExtra??periodoDemo.autorizadoExtra,beneficio:m.autorizacion??periodoDemo.beneficio};
  return {...p,soloExtra:ofertaActual(m).modalidad==="Extemporánea"};
}
