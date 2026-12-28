import {conRegistros} from "@/data/demo/escenario";
import {avisos} from "@/data/demo/periodo";
import type {DatosPortal} from "./academico";

export function avisosPortal(datos:DatosPortal,rol:"teacher"|"student"){
  const comunicados=datos.programacion?.comunicados.map(c=>({
    id:c.id,fecha:c.fecha,texto:c.titulo+" · "+c.texto,
  })) ?? [];
  const decisiones=datos.casos.flatMap(c=>{
    const ultimo=c.historial.at(-1);
    if(!ultimo || ultimo.actor===(rol==="student"?"Estudiante":"Docente")) return [];
    return [{
      id:"caso:"+c.id+":"+c.historial.length,
      fecha:ultimo.fecha,
      texto:[c.tipo,c.estado,ultimo.actor,ultimo.texto].join(" · "),
    }];
  });
  const pagos=datos.recibos.flatMap(r=>{
    if(!r.observacion && !r.verificacion) return [];
    return [{
      id:"pago:"+r.id+(r.devolucion?":devuelto":""),fecha:r.devolucion?.fecha??r.fecha,
      texto:"Operación "+r.operacion+(r.devolucion?" · "+r.observacion:r.verificacion?" · Acreditada · "+r.verificacion:" · Observada · "+r.observacion),
    }];
  });
  const faltas=(datos.resultados??[]).flatMap(r=>r.asistencia.filter(a=>a.marca==="Ausente").map(a=>({
    id:"falta:"+a.id,fecha:a.fecha,texto:r.unidad+" · Inasistencia registrada. Consulta la sesión en Notas e historial.",
  })));
  const generales=conRegistros?avisos.filter(a=>a.rol==="todos"||a.rol===rol):[];
  return [...decisiones,...faltas,...pagos,...comunicados,...generales].sort((a,b)=>b.fecha.localeCompare(a.fecha));
}
