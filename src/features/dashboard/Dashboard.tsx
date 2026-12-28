"use client";
import {conRegistros,periodoVisible} from "@/data/demo/escenario";
import {periodoAplicable,requisitos} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import {useContext} from "react";
import {PortalPanelTitle} from "@/components/layout/PortalSectionIntro";
import { Aula, Avisos } from "@/components/Procesos";
import { useRouter } from "next/navigation";
import { ANCLAS, RUTAS } from "@/config/student-navigation";
import { useMatriculaDemo } from "@/lib/use-matricula-demo";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {PERIODO_MATRICULA} from "@/data/demo/matricula";
export default function Inicio(){
  const [matricula] = useMatriculaDemo();
  const {datos}=useAcademico();
  const router=useRouter();
  const nombreEstudiante=datos.identidad?.nombre.trim()||"Estudiante";
  const primerNombre=nombreEstudiante.split(/\s+/)[0];
  const recibo=matricula.cupon?datos.recibos.find(item=>item.cupon===matricula.cupon?.codigo):undefined;
  const estadoMatricula=recibo?.devolucion
    ? datos.confirmacion?"Pago devuelto; matrícula confirmada":"Pago devuelto"
    : datos.confirmacion?"Confirmada por Secretaría"
      : recibo?.observacion?"Comprobante observado"
        : recibo?.verificacion?"Pago acreditado; pendiente de Secretaría"
          : recibo?"Comprobante en revisión"
            : matricula.cupon?"Pendiente de pago":"Sin solicitud de matrícula";
  function go(g:string,i:number){ const url=RUTAS[g];if(url)router.push(url+((ANCLAS[g]??[])[i] ? "#"+(ANCLAS[g]??[])[i]:""), { scroll: false });}
  const panel=useContext(PortalPanelTitle);
  if(panel==="Servicios institucionales")return <section className="ac-section" id="servicios">
    <h1 className="ac-heading">{panel}</h1>
    <div className="student-services">
      <Aula/>
      <article className="ac-card">
        <h3>Correo institucional</h3>
        <p>{datos.identidad?.informacionPersonal?.find(([campo])=>campo.toLowerCase().includes("correo institucional"))?.[1]||"Sin correo institucional registrado"}</p>
        <a className="ac-action secondary" href="https://iestppampastayacaja.edu.pe/" target="_blank" rel="noopener noreferrer">Consultar servicios institucionales ↗</a>
      </article>
    </div>
  </section>;
  if(panel==="Comunicados académicos")return <section className="ac-section" id="comunicados">
    <h1 className="ac-heading">Comunicados académicos</h1>
    <Avisos rol="student"/>
  </section>;
  const periodo=periodoAplicable(matricula);
  const controles=requisitos(fechaLocal(),!!matricula.encuestas.bienestar,periodo);
  const ficha=Object.fromEntries(datos.identidad?.informacionAcademica??[]);
  const iniciales=nombreEstudiante.split(/\s+/).slice(0,2).map(n=>n[0]).join("");
  return (
    <section className="ac-section" id="ac-inicio">
      <header className="home-title">
        <div>
          <h1>¡Hola, {primerNombre.toUpperCase()}!</h1>
          <p>Consulta tu información académica y gestiona tus trámites.</p>
        </div>
        <span>{periodoVisible(PERIODO_MATRICULA)}</span>
      </header>
      <div className="home-grid">
        <article>
          <h2>Accesos rápidos</h2>
          <div className="home-links">
          <button className="home-tile" data-mc-go="situacion:0" onClick={() => go("situacion", 0)}>
            <span aria-hidden="true" className="home-icon">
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
                {"Trayectoria y situación académica"}
              </small>
            </span>
          </button>
          <button className="home-tile" data-mc-go="situacion:1" onClick={() => go("situacion", 1)}>
            <span aria-hidden="true" className="home-icon">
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
                {"Revisión previa a la matrícula"}
              </small>
            </span>
          </button>
          <button className="home-tile" data-mc-go="matricula:0" onClick={() => go("matricula", 0)}>
            <span aria-hidden="true" className="home-icon">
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
                {"Proceso e historial"}
              </small>
            </span>
          </button>
          <button className="home-tile" data-mc-go="oferta:1" onClick={() => go("oferta", 1)}>
            <span aria-hidden="true" className="home-icon">
              <svg fill="none" height="25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24" width="25">
                <rect height="16" rx="2" width="18" x="3" y="5">
                </rect>
                <path d="M7 3v4M17 3v4M3 10h18M7 14h3M13 14h4">
                </path>
              </svg>
            </span>
            <span>
              <strong>
                {"Horario y docentes"}
              </strong>
              <small>
                {"Clases y ambientes"}
              </small>
            </span>
          </button>
          <button className="home-tile" data-mc-go="plan:0" onClick={() => go("plan", 0)}>
            <span aria-hidden="true" className="home-icon">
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
          </button>
          <button className="home-tile" data-mc-go="tramites:0" onClick={() => go("tramites", 0)}>
            <span aria-hidden="true" className="home-icon">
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
          </button>
          </div>
        </article>
        <article>
          <h2>Mi estado académico</h2>
          <div className="home-person">
            <span aria-hidden="true">{iniciales}</span>
            <div><strong>{nombreEstudiante}</strong><small>{ficha["Programa de estudios"]}</small></div>
          </div>
          <dl>
            <div><dt>Situación actual</dt><dd>{ficha["Condición académica"] || "—"}</dd></div>
            <div><dt>Plan de estudios</dt><dd>{ficha["Plan de estudios"] || "—"}</dd></div>
            <div><dt>Periodo académico</dt><dd>{ficha["Periodo académico"] || periodoVisible(periodo.id)}</dd></div>
          </dl>
          <span className="home-state">{estadoMatricula}</span>
          <button onClick={()=>go("situacion",0)}>Consultar mi información</button>
        </article>
        <article>
          <h2>Antes de matricularte</h2>
          <ul>
            {controles.map(({nombre,ok})=><li key={nombre}>
              <span className="home-icon" aria-hidden="true">{ok?"✓":"◷"}</span>
              <strong>{nombre}</strong>
              <span className="home-state" data-ready={ok}>{ok?"Conforme":"Por completar"}</span>
            </li>)}
          </ul>
          <button onClick={()=>go("situacion",1)}>Ver estado de requisitos</button>
        </article>
        <article>
          <h2>Periodo académico</h2>
          <dl>
            <div><dt>Periodo</dt><dd>{periodoVisible(periodo.id)}</dd></div>
            <div><dt>Inicio de matrícula</dt><dd>{periodo.inicio}</dd></div>
            <div><dt>Fin de matrícula</dt><dd>{periodo.fin}</dd></div>
            {periodo.autorizadoExtra && <div><dt>Fin de matrícula extemporánea</dt><dd>{periodo.extraFin}</dd></div>}
          </dl>
          {datos.confirmacion && <button onClick={()=>go("matricula",3)}>Ver ficha de matrícula</button>}
        </article>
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
