import {PLANES} from "./academicos";
import {CREDITOS_CICLO_IV,LIMITE_CREDITOS} from "./matricula";
import {enPlazo} from "@/lib/academico";
import {PERIODO_MATRICULA,IMPORTE_MATRICULA} from "./matricula";

export const periodoDemo={
  id:PERIODO_MATRICULA,condicion:"Activo",impedimentos:[] as string[],
  inicio:"2026-07-01",fin:"2026-12-31",extraInicio:"2027-01-01",extraFin:"2027-01-15",
  autorizadoExtra:false,beneficio:{periodo:PERIODO_MATRICULA,porcentaje:50,vence:"2026-12-31"},
  hermano:"20250049",porcentajeHermano:50
};
export function requisitos(hoy:string,encuesta:boolean,p=periodoDemo){
  return [
    {nombre:"Situación académica",ok:p.condicion==="Activo",area:"Secretaría Académica"},
    {nombre:"Situación administrativa",ok:p.impedimentos.length===0,area:"Secretaría Académica"},
    {nombre:"Periodo de matrícula",ok:enPlazo(hoy,p.inicio,p.fin)||(p.autorizadoExtra && enPlazo(hoy,p.extraInicio,p.extraFin)),area:"Secretaría Académica"},
    {nombre:"Encuesta de Bienestar Estudiantil",ok:encuesta,area:"Bienestar Estudiantil"}
  ];
}
export function descuentoVigente(tipo:string,codigo:string,hoy:string,p=periodoDemo){
  const b=p.beneficio;
  const porcentaje=tipo==="fut" && b.periodo===p.id && hoy<=b.vence ? b.porcentaje : tipo==="hermano" && codigo.trim()===p.hermano ? p.porcentajeHermano : 0;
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
export function seleccionValida(ids:string[]){
  const lista=unidades.filter(c=>ids.includes(c.id));
  return lista.length===ids.length && lista.some(c=>!c.previo) && lista.every(elegible) && lista.reduce((n,c)=>n+c.creditos,0)<=LIMITE_CREDITOS;
}

export function periodoAplicable(m:import("./matricula").MatriculaDemo){
  return {...periodoDemo,...m.calendario,autorizadoExtra:m.autorizadoExtra??periodoDemo.autorizadoExtra,beneficio:m.autorizacion??periodoDemo.beneficio};
}
