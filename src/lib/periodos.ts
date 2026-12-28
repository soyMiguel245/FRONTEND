import {fechaValida} from "./academico";

export const camposPeriodo={
  inicio:"Inicio del periodo", fin:"Fin del periodo", admisionInicio:"Inicio de admisión", admisionFin:"Fin de admisión",
  matriculaInicio:"Inicio de matrícula", matriculaFin:"Fin de matrícula", extraInicio:"Inicio extemporáneo",
  extraFin:"Fin extemporáneo", cierre:"Cierre de notas"
} as const;
export type FechasPeriodo=Record<keyof typeof camposPeriodo,string>;
export type CalendarioInstitucional=FechasPeriodo & {nombre:string;sinClases:string[]};
export type PeriodoConfigurado=CalendarioInstitucional & {id:string;activo:boolean};

export function calendarioMatricula(p:CalendarioInstitucional){
  return {inicio:p.matriculaInicio,fin:p.matriculaFin,extraInicio:p.extraInicio,extraFin:p.extraFin};
}

export function validarPeriodo(p:CalendarioInstitucional,otros:PeriodoConfigurado[],id?:string){
  if(!p || typeof p.nombre!=="string" || !p.nombre.trim() || p.nombre.length>60) return "Escribe el nombre del periodo.";
  for(const k of Object.keys(camposPeriodo) as (keyof FechasPeriodo)[]){
    if(!fechaValida(p[k])) return "Fecha inválida · "+camposPeriodo[k];
  }
  if(p.inicio>p.fin) return "El inicio del periodo supera la fecha final.";
  if(p.admisionInicio>p.admisionFin) return "Revisa las fechas de admisión.";
  if(p.matriculaInicio>p.matriculaFin || p.matriculaFin>=p.extraInicio || p.extraInicio>p.extraFin)
    return "La matrícula regular debe terminar antes de la extemporánea.";
  if(p.cierre<p.inicio || p.cierre>p.fin) return "El cierre de notas debe estar dentro del periodo.";
  if(!Array.isArray(p.sinClases) || p.sinClases.some(f=>!fechaValida(f)||f<p.inicio||f>p.fin))
    return "Revisa los días sin clases. Deben estar dentro del periodo.";
  if(new Set(p.sinClases).size!==p.sinClases.length) return "Hay días sin clases repetidos.";
  for(const otro of otros){
    if(otro.id===id)continue;
    if(otro.nombre.toUpperCase()===p.nombre.trim().toUpperCase())return "El periodo ya existe.";
    if(p.inicio<=otro.fin && otro.inicio<=p.fin) return "Cruce con "+otro.nombre+" · "+otro.inicio+" al "+otro.fin;
  }
  return "";
}
