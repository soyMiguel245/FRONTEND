import {ausencias} from "@/data/demo/periodo";
import { alumnoDemo, cargaVigente, unidadOferta } from "./demo-carga";
import { DOCENTE_DEMO } from "@/data/demo/gestion";
import { roles, type RoleId } from "@/config/roles";
import { conRegistros } from "@/data/demo/escenario";
import { PERSONAL } from "@/data/demo/estudiante";
import { catalogoTramites, NOMBRES_TRAMITE } from "@/data/demo/tramites";
import type { Caso, DatosPortal } from "./academico";
import type { DatosGestion, ExpedienteInstitucional } from "./gestion";

export function estudianteDemo() {
  return globalThis.campusCuentas?.get(["student", (process.env.DEMO_USER ?? "12345678").trim(), conRegistros].join(":"));
}

export function docenteDemo() {
  return globalThis.campusCuentas?.get(["teacher", (process.env.DEMO_TEACHER_USER ?? "87654321").trim(), conRegistros].join(":"));
}

export function gestionActual() {
  return globalThis.campusGestion?.get(String(conRegistros));
}

export function cambioDeCasos() {
  const gestion = gestionActual();
  if (gestion) gestion.version++;
}

function nombre(rol: RoleId) {
  return rol === "cash" ? "Caja" : roles[rol].label;
}

function rutaCaso(c: Caso): RoleId[] {
  if (c.tipo === NOMBRES_TRAMITE.revision) return ["teacher", "academic"];
  if (c.tipo === NOMBRES_TRAMITE.justificacion) return ["academic"];
  const ruta = catalogoTramites.find(t => t.nombre === c.tipo)?.ruta ?? [];
  const ids = Object.keys(roles) as RoleId[];
  return ruta.map(area => ids.find(id => nombre(id) === area))
    .filter((id): id is RoleId => id !== undefined);
}

// Solo se proyecta la etapa asignada. El caso original conserva la historia completa.
export function pendientes(): ExpedienteInstitucional[] {
  const estudiantes = (estudianteDemo()?.datos.casos ?? []).map(c => ({c, docente:false}));
  const docentes = (docenteDemo()?.datos.casos ?? []).filter(c => c.area === "Unidad Académica").map(c => ({c, docente:true}));
  return [...estudiantes,...docentes].flatMap(({c,docente}) => {
    if (c.estado !== "En evaluación" && c.estado !== "Observado") return [];
    const ruta:RoleId[] = docente ? ["academic"] : rutaCaso(c);
    const etapa = c.etapa ?? ruta.findIndex(id => nombre(id) === c.area);
    const actual = ruta[etapa];
    if ((actual !== "academic" && actual !== "director") || nombre(actual) !== c.area) return [];
    return [{
      id:c.id, tipo:c.tipo, docente, estudiante:docente ? DOCENTE_DEMO.nombre : PERSONAL[0][1], asunto:c.asunto,
      motivo:[c.detalle, ...c.historial.map(h => h.texto)].join(" · "),
      documentos:c.documentos, fecha:c.historial[0]?.fecha ?? "", ruta, etapa, estado:c.estado,
      respuesta:c.respuesta, plazo:c.plazo, decisiones:[...(c.decisiones ?? [])],
    }];
  });
}

export function historialArea(rol:"academic"|"director"){
  return [...(estudianteDemo()?.datos.casos??[]),...(docenteDemo()?.datos.casos??[])].flatMap(c=>{
    const decisiones=c.decisiones?.filter(d=>d.rol===rol);
    if(!decisiones?.length || (c.area===nombre(rol) && ["En evaluación","Observado"].includes(c.estado)))return [];
    const ultima=decisiones.at(-1)!;
    const estado:ExpedienteInstitucional["estado"]=c.estado==="Derivado"?"En evaluación":c.estado;
    const ruta=rutaCaso(c);
    const etapa=ruta.findIndex(r=>nombre(r)===c.area);
    const fila:ExpedienteInstitucional={
      id:c.id,tipo:c.tipo,estudiante:c.id,asunto:c.asunto,motivo:"Historial de decisiones del área",
      fecha:ultima.fecha,ruta,etapa,estado,decisiones,respuesta:ultima.respuesta
    };
    return [fila];
  });
}

export function confirmarDecision(x: ExpedienteInstitucional) {
  const datos = (x.docente ? docenteDemo() : estudianteDemo())?.datos;
  const caso = datos?.casos.find(c => c.id === x.id);
  const decision = x.decisiones.at(-1);
  if (!datos || !caso || !decision || caso.area !== nombre(decision.rol)) throw Error("Etapa inválida");
  if(caso.sesionId && caso.tipo===NOMBRES_TRAMITE.justificacion && x.estado==="Aceptado"){
    const docente=docenteDemo()?.datos;
    const sesion=docente?.sesiones.find(s=>s.id===caso.sesionId);
    if(sesion && docente){
      if(sesion.marcas[alumnoDemo]!=="Ausente") throw Error("La asistencia cambió.");
      sesion.marcas[alumnoDemo]="Justificado";
      sesion.historial.push({fecha:decision.fecha,actor:nombre(decision.rol),texto:"Justificación · "+caso.id});
      docente.version++;
    }else if(!ausencias.some(a=>a.id===caso.sesionId)) throw Error("Sesión ausente.");
  }
  Object.assign(caso, {estado:x.estado, etapa:x.etapa, area:nombre(x.ruta[x.etapa]),
    respuesta:x.respuesta, plazo:x.plazo, decisiones:x.decisiones});
  caso.historial.push({fecha:decision.fecha, actor:nombre(decision.rol),
    texto:[decision.respuesta, decision.referencia, x.estado === "En evaluación" ? "Derivado a " + caso.area : x.estado].filter(Boolean).join(" · ")});
  datos.version++;
}

export function paraDocente(datos: DatosPortal, gestion?: DatosGestion): DatosPortal {
  const casos = estudianteDemo()?.datos.casos.filter(c => c.area === "Docente") ?? [];
  return {...datos, asignaciones:cargaVigente(estudianteDemo()?.datos, gestion), casos:[...casos, ...datos.casos], programacion:gestion && {
    cargas:gestion.cargas.filter(c => c.docenteId === DOCENTE_DEMO.id),
    horarios:gestion.horarios.filter(h => h.docenteId === DOCENTE_DEMO.id && h.estado === "Publicado"),
    comunicados:gestion.comunicados.filter(c => c.destinatarios !== "Estudiantes"),
  }};
}

export function paraEstudiante(datos: DatosPortal): DatosPortal {
  const gestion = gestionActual();
  const docente = docenteDemo()?.datos;
  const cursos = cargaVigente(datos, gestion).filter(c => c.alumnos.some(a => a.id === alumnoDemo));
  return {...datos,
    resultados:cursos.map(c => {
      const acta = docente?.actas[c.id];
      return {id:c.id, unidad:c.unidad,
        nota:acta?.estado === "Publicado" ? acta.notas[alumnoDemo] : undefined,
        asistencia:docente?.sesiones.filter(s => s.cargaId === c.id && s.marcas[alumnoDemo])
          .map(s => ({id:s.id,fecha:s.fecha,marca:s.marcas[alumnoDemo]})) ?? []};
    }),
    programacion:{
      cargas:[],
      horarios:gestion?.horarios.filter(h => h.estado === "Publicado" && datos.confirmacion &&
        datos.matricula.seleccion.includes(unidadOferta(h)?.id ?? "")) ?? [],
      comunicados:gestion?.comunicados.filter(c => c.destinatarios !== "Docentes") ?? [],
    },
  };
}
