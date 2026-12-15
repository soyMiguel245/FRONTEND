"use client";
import {periodoVisible} from "@/data/demo/escenario";

import PortalSectionIntro from "@/components/layout/PortalSectionIntro";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PERIODO_MATRICULA } from "@/data/demo/matricula";
import {periodoDemo,requisitos as evaluar} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import {useAcademico} from "@/components/layout/AcademicProvider";
import { useMatriculaDemo } from "@/lib/use-matricula-demo";
import { CICLOS, NOMBRES_TRAMITE, PERIODOS, TRAMITES_INICIALES, statusClass } from "@/data/demo/tramites";


type Requisito={ nombre: string; estado: string; area: string };
/** Estados DEMO trasladados literalmente de mc26-logica del HTML original. */
export default function SituacionAcademica(){
  const router=useRouter(); const [periodo,setPeriodo]=useState<string>(PERIODO_MATRICULA);
  const {datos}=useAcademico();
  const [matricula] = useMatriculaDemo();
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
              {"VALERIA QUISPE HUAMÁN"}
            </strong>
            <span>
              {"Documento"}
            </span>
            <strong>
              {"12345678"}
            </strong>
            <span>
              {"Plan de estudios"}
            </span>
            <strong>
              {"Plan 2024 (2024–2026)"}
            </strong>
            <span>
              {"Periodo académico (ciclo)"}
            </span>
            <strong>
              {"III (culminado)"}
            </strong>
            <span>
              {"Periodo académico lectivo"}
            </span>
            <strong>
              {"2026-1"}
            </strong>
            <span>
              {"Periodo de matrícula"}
            </span>
            <strong>
              {"2026-2 - CICLO IV"}
            </strong>
            <span>
              {"Situación actual"}
            </span>
            <strong>
              {"Regular"}
            </strong>
            <span>
              {"Cursos pendientes"}
            </span>
            <strong>
              {"Un curso por recuperar"}
            </strong>
          </div>
          <div id="wfCondition" className="mi-student-extra">
            <section className="mi-card">
              <h2>Condición académica</h2>
              <span className="mi-status ok">{periodoDemo.condicion}</span>
            </section>
          </div>
        </article>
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
      <article className="ac-card ac-block" id="requisitos">
        <h3>
          {"Estado de requisitos"}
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
                  {"Estado"}
                </th>
                <th>
                  {"Área responsable"}
                </th>
              </tr>
            </thead>
            <tbody id="reqTabla">
              {requisitos.map((r, i) => (
                <tr key={`${periodo}-${i}`}><td>{r.nombre}</td><td><span className={`mc-state-badge mc-state-${statusClass(r.estado)}`}>{r.estado}</span></td><td>{r.area}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="ac-muted" id="reqResumen">
          {`Ciclo ${CICLOS[PERIODOS.findIndex(p => p === periodo)]} | Periodo lectivo ${periodoVisible(periodo)} | ${requisitos.filter(r => ["Verificado", "No aplica"].includes(r.estado)).length} de ${requisitos.length - Number(periodo===PERIODO_MATRICULA)} requisitos previos verificados.`}
        </p>
      </article>
    </section>
    </div>
  );
}
