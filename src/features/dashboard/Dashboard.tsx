"use client";
import {conRegistros} from "@/data/demo/escenario";
import {requisitos} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import { Aula, Avisos } from "@/components/Procesos";
import { useRouter } from "next/navigation";
import { ANCLAS, RUTAS } from "@/config/student-navigation";
import { useMatriculaDemo } from "@/lib/use-matricula-demo";
export default function Inicio(){
  const [matricula] = useMatriculaDemo();
  const router=useRouter();
  function go(g:string,i:number){ const url=RUTAS[g];if(url)router.push(url+((ANCLAS[g]??[])[i] ? "#"+(ANCLAS[g]??[])[i]:""), { scroll: false });}
  return (
    <section className="ac-section" id="ac-inicio">
      <div className="mc-greeting">
        <div>
          <h1>
            <svg aria-hidden="true" className="mc-welcome-icon" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="m2 10 10-6 10 6-10 6-10-6Z">
              </path>
              <path d="M6 12.5V17c3.4 2.6 8.6 2.6 12 0v-4.5">
              </path>
              <path d="M22 10v6">
              </path>
            </svg>
            <span>
              {"¡Hola, VALERIA!"}
            </span>
          </h1>
          <p>
            {"Consulta tu información académica y gestiona tu matrícula en MiCAMPUS."}
          </p>
        </div>
      </div>
      <div className="mc-dash">
        <div className="mc-section-title">
          <h2>
            {"Accesos rápidos"}
          </h2>
          <p>
            {"Todo lo que necesitas, a un clic de distancia."}
          </p>
        </div>
        <div className="mc-fast-grid">
          <button className="mc-fast" data-mc-go="situacion:0" onClick={() => go("situacion", 0)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <path d="M8 3h9l4 4v14H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z">
                </path>
                <path d="M17 3v5h5M10 12h8M10 16h7">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Información académica"}
              </strong>
              <small>
                {"Datos y situación del estudiante"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
          <button className="mc-fast" data-mc-go="situacion:1" onClick={() => go("situacion", 1)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <rect height="16" rx="2" width="14" x="5" y="5">
                </rect>
                <path d="M9 5.5V3h6v2.5M9 13l2.5 2.5L16 11">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Estado de requisitos"}
              </strong>
              <small>
                {"Consulta previa a la matrícula"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
          <button className="mc-fast" data-mc-go="matricula:0" onClick={() => go("matricula", 0)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <path d="M8 4h8l3 3v14H5V4h3Z">
                </path>
                <path d="M16 4v4h3M9 12h6M9 16h6">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Mi matrícula"}
              </strong>
              <small>
                {"Proceso e historial de matrículas"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
          <button className="mc-fast" data-mc-go="oferta:1" onClick={() => go("oferta", 1)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <rect height="16" rx="2" width="18" x="3" y="5">
                </rect>
                <path d="M7 3v4M17 3v4M3 10h18M7 14h3M13 14h4">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Horarios y docentes"}
              </strong>
              <small>
                {"Clases y asistencia"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
          <button className="mc-fast" data-mc-go="plan:0" onClick={() => go("plan", 0)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <path d="M12 6C8 4 5 4 2 5v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1ZM12 6v14">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Plan de estudios"}
              </strong>
              <small>
                {"Estructura curricular"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
          <button className="mc-fast" data-mc-go="tramites:0" onClick={() => go("tramites", 0)}>
            <span aria-hidden="true" className="mc-fast-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <path d="M6 3h9l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z">
                </path>
                <path d="M15 3v6h5M9 13h7M9 17h7">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Mis trámites"}
              </strong>
              <small>
                {"Solicitudes y documentos"}
              </small>
            </span>
            <b>
              {"›"}
            </b>
          </button>
        </div>
        <div className="mc-dash-cols">
          <div className="mc-status-card">
            <div className="mc-status-head">
              <div>
                <span className="mc-kicker">
                  {"RESUMEN ACADÉMICO"}
                </span>
                <h2>
                  {"Mi estado académico"}
                </h2>
              </div>
              <span className="mc-pill">
                {"Último ciclo culminado: III"}
              </span>
            </div>
            <div className="mc-status-row">
              <span>
                {"Situación actual"}
              </span>
              <strong>
                {"Regular"}
              </strong>
            </div>
            <div className="mc-status-row">
              <span>
                {"Plan de estudios"}
              </span>
              <strong>
                {"Plan 2024 (2024–2026)"}
              </strong>
            </div>
            <div className="mc-status-row">
              <span>
                {"Periodo académico"}
              </span>
              <strong>
                {"2026-1 - CICLO III"}
              </strong>
            </div>
            <button className="mc-inline-link" data-mc-go="situacion:0" onClick={() => go("situacion", 0)}>
              {"Consultar mi información"}
              <span>
                {"→"}
              </span>
            </button>
          </div>
          <div className="mc-status-card">
            <div className="mc-status-head">
              <div>
                <span className="mc-kicker">
                  {"MATRÍCULA"}
                </span>
                <h2>
                  {"Antes de matricularte"}
                </h2>
              </div>
              <span className="mc-pill mc-pill-gold">
                {matricula.cupon ? "Cupón generado" : requisitos(fechaLocal(),!!matricula.encuestas.bienestar).every(r=>r.ok) ? "Requisitos verificados" : "Requisitos por completar"}
              </span>
            </div>
            <p className="mc-note">
              {"Secretaría Académica, Tesorería y Bienestar Estudiantil verifican los requisitos según corresponda."}
            </p>
            <div className="mc-requirement">
              <span>
                {"01"}
              </span>
              {"Situación académica"}
            </div>
            <div className="mc-requirement">
              <span>
                {"02"}
              </span>
              {"Situación administrativa"}
            </div>
            <div className="mc-requirement">
              <span>
                {"03"}
              </span>
              {"Encuesta de bienestar"}
            </div>
            <button className="mc-inline-link" data-mc-go="situacion:1" onClick={() => go("situacion", 1)}>
              {"Ver estado de requisitos"}
              <span>
                {"→"}
              </span>
            </button>
          </div>
        </div>
        <div className="mc-footer-note">
          {"© 2026 MiCAMPUS - IESTP Pampas – Tayacaja"}
        </div>
      </div>
      <div className="mi-student-extra">
        <article className="mi-card campus-box">
          <h2>Notificaciones y consultas</h2>
          {conRegistros && <p>Bienestar Estudiantil · {matricula.encuestas.bienestar ? "Encuesta registrada." : "Completa la encuesta antes de realizar tu matrícula."}</p>}
          <div className="mi-actions">
            {!conRegistros && <button className="mi-btn secondary" disabled>Marcar avisos como leídos</button>}
            <button className="mi-btn secondary" onClick={()=>router.push("/tramites?tipo=consulta#nuevo",{scroll:false})}>Enviar consulta</button>
          </div>
          {!conRegistros && <div className="mi-empty">No hay registros disponibles.</div>}
        </article>
        <Aula/><Avisos rol="student"/>
      </div>
    </section>
  );
}
