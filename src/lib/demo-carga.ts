import { carga, periodo, type Unidad } from "@/data/demo/docente";
import { PERSONAL } from "@/data/demo/estudiante";
import { DOCENTE_DEMO, PROGRAMA_INICIAL } from "@/data/demo/gestion";
import { unidades } from "@/data/demo/periodo";
import type { DatosPortal } from "./academico";
import type { DatosGestion } from "./gestion";

export const alumnoDemo = "EST-" + PERSONAL[1][1];

// La oferta de matrícula de esta cuenta corresponde al plan 2024, ciclo IV.
export function unidadOferta(x: {programa:string; ciclo:string; unidad:string}) {
  if (x.programa !== PROGRAMA_INICIAL || x.ciclo !== "IV") return;
  return unidades.find(u => !u.previo && u.nombre === x.unidad);
}

export function cargaVigente(est?:DatosPortal, gestion?:DatosGestion):Unidad[] {
  const cursos = structuredClone(carga);
  for (const a of gestion?.cargas ?? []) {
    if (a.docenteId !== DOCENTE_DEMO.id || a.periodo !== periodo) continue;
    const unidadId = unidadOferta(a)?.id ?? a.id;
    const existente = cursos.find(c => c.unidadId === unidadId && c.ciclo === a.ciclo);
    if (existente) {
      const id = existente.id;
      Object.assign(existente, a, {id});
    } else {
      cursos.push({...carga[0], ...a, unidadId, programaId:a.programa, alumnos:[], dia:"", hora:"", aula:""});
    }
  }
  if (est?.confirmacion && est.matricula.cupon) {
    for (const curso of cursos) {
      if (est.matricula.seleccion.includes(curso.unidadId) && curso.periodo === periodo) {
        curso.alumnos.push({id:alumnoDemo, nombre:PERSONAL[0][1], matriculaId:est.matricula.cupon.codigo});
      }
    }
  }
  const calendario=gestion?.periodos?.find(p=>p.activo);
  if(calendario) for(const curso of cursos){
    curso.apertura=calendario.inicio;
    curso.cierre=calendario.cierre;
  }
  return cursos;
}
