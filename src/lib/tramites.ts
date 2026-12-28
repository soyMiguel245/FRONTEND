import { ASUNTO_FUT_ECONOMICO, NOMBRES_TRAMITE } from "@/data/demo/tramites";

import type {DatosPortal} from "./academico";
import {conRegistros} from "@/data/demo/escenario";
import {ausencias,seleccionValida} from "@/data/demo/periodo";
import {PERIODO_MATRICULA,type MatriculaDemo} from "@/data/demo/matricula";

export function restriccionApoyo(m:MatriculaDemo,hoy:string){
  if(m.cupon) return "El cupón ya fue emitido. Consulta con Bienestar.";
  if((m.paso??0)<2 || !seleccionValida(m.seleccion,m)) return "Primero registra tu selección de cursos en Mi matrícula.";
  if(m.autorizacion?.periodo===PERIODO_MATRICULA && m.autorizacion.vence>=hoy) return "Ya tienes un beneficio vigente para este periodo.";
  return "";
}

export function nombreTramite(tipo:string, asunto="") {
  if (tipo==="descuento" || tipo==="fut_economico" || (tipo==="fut" && asunto.trim()===ASUNTO_FUT_ECONOMICO)) return "Apoyo económico";
  if (tipo==="reincorporacion") return "Reincorporación";
  return Object.hasOwn(NOMBRES_TRAMITE,tipo) ? NOMBRES_TRAMITE[tipo] : tipo;
}

export function faltasEstudiante(datos:DatosPortal){
  const actuales=(datos.resultados??[]).flatMap(r=>r.asistencia
    .filter(a=>a.marca==="Ausente" || a.marca==="Justificado")
    .map(a=>({id:a.id,periodo:PERIODO_MATRICULA,fecha:a.fecha,unidad:r.unidad,estado:a.marca})));
  const anteriores=conRegistros?ausencias.map(a=>datos.casos.some(c=>c.sesionId===a.id && c.estado==="Aceptado")?{...a,estado:"Justificado"}:a):[];
  return [...actuales,...anteriores];
}
