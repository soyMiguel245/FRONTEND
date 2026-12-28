"use client";
import {CICLOS as ciclosPlan, RESULTADOS, notaFinal} from "@/data/demo/academicos";
import {conRegistros,periodoVisible} from "@/data/demo/escenario";
import {Fragment} from "react";

import PortalSectionIntro from "@/components/layout/PortalSectionIntro";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PERIODO_MATRICULA } from "@/data/demo/matricula";
import {periodoAplicable,requisitos as evaluar} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import {useAcademico} from "@/components/layout/AcademicProvider";
import { useMatriculaDemo } from "@/lib/use-matricula-demo";
import { CICLOS, NOMBRES_TRAMITE, PERIODOS, TRAMITES_INICIALES, statusClass } from "@/data/demo/tramites";


type Requisito={ nombre: string; estado: string; area: string };
/** Estados DEMO trasladados literalmente de mc26-logica del HTML original. */
export default function SituacionAcademica(){
  const router=useRouter(); const [periodo,setPeriodo]=useState<string>(PERIODO_MATRICULA);
  const {datos}=useAcademico();
  const informacionAcademica=datos.identidad?.informacionAcademica??[];
  const [matricula] = useMatriculaDemo();
  const calendario=periodoAplicable(matricula);
  const avances=ciclosPlan.flatMap(ciclo=>{
    const registro=conRegistros ? RESULTADOS[ciclo] : undefined;
    if(!registro?.notas.length) return [];
    const total=registro.notas.length;
    const aprobadas=registro.notas.filter((_,i)=>(notaFinal(ciclo,i)??0)>=13).length;
    return [{ciclo,total,aprobadas}];
  });
  const cursadas=avances.reduce((total,c)=>total+c.total,0);
  const aprobadas=avances.reduce((total,c)=>total+c.aprobadas,0);
  const solicitudes=TRAMITES_INICIALES;
  const requisitos=useMemo<Requisito[]>(()=>{
    if (periodo === PERIODO_MATRICULA) return [
      ...evaluar(fechaLocal(),!!matricula.encuestas.bienestar).map(r=>({nombre:r.nombre,estado:r.ok?"Verificado":"Pendiente",area:r.area})),
      ...datos.casos.filter(c=>c.periodo===periodo).map(c=>({nombre:c.tipo,estado:c.estado,area:c.area})),
      { nombre: "Derecho de matrícula (posterior a la confirmación)", estado: "Pendiente", area: "Tesorería" },
    ];
    const inicial=periodo==="2025-I";
    const base:Requisito[]=[
      {nombre:"Condición académica y unidades pendientes", estado:inicial?"Verificado":"Pendiente",area:"Secretaría Académica"},
      {nombre:"Pago de derecho de matrícula", estado:inicial?"En revisión":"Pendiente",area:"Tesorería"},
      {nombre:"Encuesta de Bienestar Estudiantil", estado:inicial?"Corregir":"Pendiente",area:"Bienestar Estudiantil"},
    ];
    const aprobadas=solicitudes.filter(r=>r.periodo===periodo && r.estado==="Aceptado" && ["descuento","reincorporacion"].includes(r.tipo));
    if(aprobadas.length)aprobadas.forEach(r=>base.push({nombre:"Solicitud especial: "+NOMBRES_TRAMITE[r.tipo],estado:"Verificado",area:"Secretaría Académica"}));
    else base.push({nombre:"Solicitudes especiales", estado:inicial?"No aplica":"Pendiente",area:"Secretaría Académica"});
    return base;
  },[datos.casos,periodo,solicitudes,matricula.encuestas.bienestar]);
  return (
    <div>
    <section className="ac-section" id="ac-situacion">
      <PortalSectionIntro title="Situación académica" description="Consulta tu programa, periodo académico y condición de matrícula." />
      <div className="ac-grid ac-grid-2">
        <article className="ac-card" id="informacion">
          <span className="ac-card-brow">
            {"IDENTIFICACIÓN"}
          </span>
          <div className="ac-data">
            <span>
              {"Estudiante"}
            </span>
            <strong>
              {datos.identidad?.nombre??"Estudiante"}
            </strong>
            {datos.identidad?.documento&&<><span>Documento</span><strong>{datos.identidad.documento}</strong></>}
            {informacionAcademica.length
              ? informacionAcademica.map(([campo,valor])=><Fragment key={campo}><span>{campo}</span><strong>{valor}</strong></Fragment>)
              : <><span>Información académica</span><strong>No disponible para esta cuenta de demostración.</strong></>}
          </div>
        </article>
        <div className="trajectory">
          <div className="trajectory-stats">
            <div>Unidades cursadas<strong>{cursadas}</strong></div>
            <div>Unidades aprobadas<strong>{aprobadas}</strong></div>
            <div>Créditos aprobados<strong aria-label="Sin datos">—</strong></div>
            <div>Créditos por recuperar<strong aria-label="Sin datos">—</strong></div>
          </div>
          <article className="ac-card">
            <h3>Avance de unidades cursadas</h3>
            {cursadas ? <>
              <strong>{Math.round(100*aprobadas/cursadas)} %</strong> · {aprobadas} de {cursadas} unidades aprobadas
              <progress aria-label="Avance total" max={cursadas} value={aprobadas}/>
              {avances.map(c=><div key={c.ciclo}>Ciclo {c.ciclo} · {c.aprobadas} de {c.total}
                <progress aria-label={"Ciclo "+c.ciclo} max={c.total} value={c.aprobadas}/>
              </div>)}
            </> : <p>No hay unidades cursadas registradas.</p>}
            <button className="ac-action secondary" onClick={()=>router.push("/notas-historial#historial")}>Ver historial académico</button>
          </article>
        </div>
        <article className="ac-card">
          <span className="ac-card-brow">
            {"ANTES DE MATRÍCULA"}
          </span>
          <h3>
            {"¿Qué se verifica?"}
          </h3>
          <p>
            {"Secretaría Académica revisa la situación académica y administrativa: cursos desaprobados, repitencia, reincorporaciones o convalidaciones cuando corresponda."}
          </p>
          <p>
            {"Los requisitos de Tesorería y Bienestar Estudiantil forman parte del procedimiento institucional."}
          </p>
          <button className="ac-action secondary" data-ac-target="matricula" onClick={() => router.push("/matricula")}>
            {"Ver proceso de matrícula →"}
          </button>
        </article>
      </div>
      <div id="requisitos">
      <article className="ac-card">
        <h3>
          {"Requisitos de matrícula"}
        </h3>
        <p>
          {"Consulta el estado de cada requisito según el ciclo académico."}
        </p>
        <label className="mc-period-control mc26-period">
          {"Ciclo académico"}
          <select id="reqPeriodo" value={periodo} onChange={e => setPeriodo(e.target.value)}>
            <option value="2025-I">
              {"Ciclo I"}
            </option>
            <option value="2025-II">
              {"Ciclo II"}
            </option>
            <option value="2026-I">
              {"Ciclo III"}
            </option>
            <option value="2026-II">
              {"Ciclo IV"}
            </option>
            <option value="2027-I">
              {"Ciclo V"}
            </option>
            <option value="2027-II">
              {"Ciclo VI"}
            </option>
          </select>
        </label>
        <div className="ac-table-wrap">
          <table className="ac-table">
            <thead>
              <tr>
                <th>
                  {"Requisito"}
                </th>
                <th>
                  {"Responsable"}
                </th>
                <th>
                  {"Estado"}
                </th>
              </tr>
            </thead>
            <tbody id="reqTabla">
              {requisitos.map((r, i) => (
                <tr key={`${periodo}-${i}`}><td>{r.nombre}</td><td>{r.area}</td><td><span className={`mc-state-badge mc-state-${statusClass(r.estado)}`}>{r.estado}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ac-muted" id="reqResumen">
          {`Ciclo ${CICLOS[PERIODOS.findIndex(p => p === periodo)]} | Periodo lectivo ${periodoVisible(periodo)} | ${requisitos.filter(r => ["Verificado", "No aplica"].includes(r.estado)).length} de ${requisitos.length - Number(periodo===PERIODO_MATRICULA)} requisitos previos verificados.`}
        </p>
        {periodo===PERIODO_MATRICULA && <div className="req-actions">
          <button className="ac-action secondary" onClick={()=>router.push("/matricula#bienestar")}>Encuesta de Bienestar</button>
          <button className="ac-action" onClick={()=>router.push("/matricula#proceso")}>Realizar matrícula</button>
        </div>}
      </article>
      <aside className="ac-card">
        <h3>Calendario y seguimiento</h3>
        <div className="ac-data">
          <span>Periodo</span><strong>{periodoVisible(periodo)}</strong>
          {periodo===PERIODO_MATRICULA && <>
            <span>Inicio regular</span><strong>{calendario.inicio}</strong>
            <span>Fin regular</span><strong>{calendario.fin}</strong>
            {calendario.autorizadoExtra && <><span>Fin extemporáneo</span><strong>{calendario.extraFin}</strong></>}
          </>}
        </div>
        <button className="ac-action secondary" onClick={()=>router.push("/matricula#seguimiento")}>Historial de matrículas</button>
      </aside>
      </div>
    </section>
    </div>
  );
}
