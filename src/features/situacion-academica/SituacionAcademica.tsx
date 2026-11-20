"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CICLOS, NOMBRES_TRAMITE, PERIODOS, TRAMITES_INICIALES, statusClass } from "@/data/demo/tramites";
import type { TramiteDemo } from "@/data/demo/tramites";

type Requisito={ nombre: string; estado: string; area: string };
/** Estados DEMO trasladados literalmente de mc26-logica del HTML original. */
export default function SituacionAcademica(){
  const router=useRouter(); const [periodo,setPeriodo]=useState<string>("2025-II");
  const [solicitudes,setSolicitudes]=useState<TramiteDemo[]>(TRAMITES_INICIALES);
  // Carga local de registros guardados; no realiza solicitudes institucionales.
  function refreshReq(){
    try{const rows=JSON.parse(localStorage.getItem("micampus-tramites-estudiante-v3")??"[]");
    if(Array.isArray(rows)) setSolicitudes([...TRAMITES_INICIALES,...rows]);}catch{/* conservamos datos demo */}
  }
  const requisitos=useMemo<Requisito[]>(()=>{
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
  },[periodo,solicitudes]);
  return (
    <div onFocusCapture={refreshReq}>
    <section className="ac-section" id="ac-situacion">
      <div className="mc-section-intro">
        <h1 className="ac-heading">
          {"Situación académica"}
        </h1>
        <p className="ac-lead">
          {"Consulta tu programa, periodo académico y condición de matrícula."}
        </p>
        <div className="mc-subtitle">
        </div>
      </div>
      <div className="ac-grid ac-grid-2">
        <article className="ac-card" id="informacion">
          <span className="ac-card-brow">
            {"IDENTIFICACIÓN"}
          </span>
          <h3>
            {"Información académica"}
          </h3>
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
              {"Programa de estudios"}
            </span>
            <strong>
              {"Arquitectura de Plataformas y Servicios de TI – Plan 2022"}
            </strong>
            <span>
              {"Periodo académico (ciclo)"}
            </span>
            <strong>
              {"I (cursado)"}
            </strong>
            <span>
              {"Periodo académico lectivo"}
            </span>
            <strong>
              {"2025-I"}
            </strong>
            <span>
              {"Periodo de matrícula"}
            </span>
            <strong>
              {"2025-II · Ciclo II"}
            </strong>
            <span>
              {"Situación actual"}
            </span>
            <strong>
              {"Regular"}
            </strong>
            <span>
              {"Unidades pendientes"}
            </span>
            <strong>
              {"Una unidad por recuperar"}
            </strong>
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
            {"Secretaría Académica revisa la situación académica y administrativa: unidades desaprobadas, repitencia, reincorporaciones o convalidaciones cuando corresponda."}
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
          {"Consulta el estado de cada requisito de matrícula según el ciclo y periodo lectivo."}
        </p>
        <label className="mc-period-control mc26-period">
          {"Ciclo y periodo lectivo"}
          <select id="reqPeriodo" value={periodo} onChange={e => setPeriodo(e.target.value)}>
            <option value="2025-I">
              {"Ciclo I · 2025-I"}
            </option>
            <option value="2025-II">
              {"Ciclo II · 2025-II"}
            </option>
            <option value="2026-I">
              {"Ciclo III · 2026-I"}
            </option>
            <option value="2026-II">
              {"Ciclo IV · 2026-II"}
            </option>
            <option value="2027-I">
              {"Ciclo V · 2027-I"}
            </option>
            <option value="2027-II">
              {"Ciclo VI · 2027-II"}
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
          {`Ciclo ${CICLOS[PERIODOS.findIndex(p => p === periodo)]} · ${periodo} | ${requisitos.filter(r => ["Verificado", "No aplica"].includes(r.estado)).length} de ${requisitos.length} requisitos verificados o no aplicables.`}
        </p>
      </article>
    </section>
    </div>
  );
}
