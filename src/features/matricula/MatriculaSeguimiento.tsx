"use client";

import { useState } from "react";
import Link from "next/link";
import { cicloDe, periodoOpciones, PERIODOS, type Periodo } from "@/data/demo/estudiante";

const ETAPAS = [
  { titulo: "Situación académica", estado: "Requisitos por verificar", href: "/situacion-academica", texto: "Consultar situación →" },
  { titulo: "Pagos y beneficios", estado: "Consulta de pagos y beneficios", href: "#pagos", texto: "Consultar pagos →" },
  { titulo: "Bienestar Estudiantil", estado: "Encuesta por completar", href: "#bienestar", texto: "Consultar encuesta →" },
  { titulo: "Consultar cursos y clases", estado: "Consulta las unidades del plan", href: "/cursos-horarios", texto: "Consultar cursos →" },
  { titulo: "Pre-matrícula y revisión", estado: "Solicitud por presentar" },
  { titulo: "Ficha de matrícula", estado: "Ficha aún no disponible" },
] as const;

function Resumen({ titulo, estado, campos }: { titulo: string; estado: string; campos: ReadonlyArray<readonly [string, string]> }) {
  return <div className="mc26-record">
    <div className="mc-record-head"><strong>{titulo}</strong><span className={`mc-state-badge ${estado === "En revisión" ? "mc-state-review" : estado === "Corregir" ? "mc-state-denied" : "mc-state-unsubmitted"}`}>{estado}</span></div>
    <dl className="mc26-record-dl">{campos.map(([clave, valor]) => <div key={clave}><dt>{clave}</dt><dd>{valor}</dd></div>)}</dl>
  </div>;
}

export default function MatriculaSeguimiento() {
  // El HTML de UI/UX selecciona inicialmente 2025-II. Datos simulados, no conectados a pagos reales.
  const [pagoPeriodo, setPagoPeriodo] = useState<Periodo>("2025-II");
  const [bienestarPeriodo, setBienestarPeriodo] = useState<Periodo>("2025-II");
  const pagoPrimero = pagoPeriodo === "2025-I";
  const bienestarPrimero = bienestarPeriodo === "2025-I";

  return <section className="ac-section" id="ac-matricula">
    <style>{"#ac-matricula, #ac-matricula * { box-sizing: border-box; }"}</style>
    <div className="mc-section-intro"><h1 className="ac-heading">Mi matrícula</h1><p className="ac-lead">Conoce y sigue las etapas del proceso institucional de matrícula.</p></div>
    <div className="ac-card" id="proceso">
      <div className="ac-row"><div><span className="ac-card-brow">ESTADO DE LA SOLICITUD</span><h3>Proceso de matrícula</h3></div><span className="ac-status">Matrícula por completar · Ciclo II</span></div>
      <div className="ac-process">{ETAPAS.map((e, i) => <article key={e.titulo} className={`mc-process-tone-${i + 1}`}>
        <span aria-label={`Etapa ${i + 1}`}>{String(i + 1).padStart(2, "0")}</span>
        <div><h4>{e.titulo}</h4><p>{e.estado}</p>{"href" in e && e.href
          ? <Link className="ac-link" href={e.href}>{e.texto}</Link>
          : <span className="ac-info">Pendiente</span>}</div>
      </article>)}</div>
    </div>
    <div className="ac-grid ac-grid-2 ac-block" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <article className="ac-card mc-record-panel" id="pagos" style={{ minWidth: 0, boxSizing: "border-box" }}>
        <h3>Consulta de pagos</h3><p>Revisa el pago de matrícula y sus comprobantes por ciclo.</p>
        <label className="mc-period-control mc26-period">Ciclo y periodo lectivo
          <select id="pagoPeriodo" value={pagoPeriodo} onChange={e => setPagoPeriodo(e.target.value as Periodo)}>
            {periodoOpciones.map(o => <option key={o.periodo} value={o.periodo}>{o.label}</option>)}
          </select>
        </label>
        <div id="pagoVista" className="mc-record">
          <Resumen titulo="Derecho de matrícula" estado={pagoPrimero ? "En revisión" : "Pendiente"} campos={[
            ["Periodo lectivo", pagoPeriodo], ["Ciclo", cicloDe(pagoPeriodo)],
            ["Importe registrado", pagoPrimero ? "S/ 120.00" : "—"],
            ["Fecha de pago", pagoPrimero ? "10/03/2025" : "—"],
            ["N.º de operación", pagoPrimero ? "00048216" : "—"],
            ["Beneficio aprobado", "—"],
          ]} />
        </div>
        <p className="mc-hint">Las solicitudes de descuento se presentan desde «Mis trámites».</p>
        <Link className="ac-action secondary" href="/tramites#nuevo">Nuevo trámite →</Link>
      </article>
      <article className="ac-card mc-record-panel" id="bienestar" style={{ minWidth: 0, boxSizing: "border-box" }}>
        <h3>Encuesta de Bienestar</h3><p>Consulta el estado de tu encuesta de Bienestar Estudiantil por ciclo.</p>
        <label className="mc-period-control mc26-period">Ciclo y periodo lectivo
          <select id="bienestarPeriodo" value={bienestarPeriodo} onChange={e => setBienestarPeriodo(e.target.value as Periodo)}>
            {periodoOpciones.map(o => <option key={o.periodo} value={o.periodo}>{o.label}</option>)}
          </select>
        </label>
        <div className="mc-record" id="bienestarVista"><Resumen titulo="Encuesta socioeconómica" estado={bienestarPrimero ? "Corregir" : "Pendiente"} campos={[
          ["Periodo lectivo", bienestarPeriodo], ["Ciclo", cicloDe(bienestarPeriodo)],
          ["Fecha de registro", bienestarPrimero ? "11/03/2025" : "—"],
          ["Área responsable", "Bienestar Estudiantil"],
        ]}/></div>
      </article>
    </div>
    <article className="ac-card ac-block" id="seguimiento"><h3>Seguimiento de matrícula</h3>
      <div className="ac-table-wrap"><table className="ac-table"><thead><tr>
        <th>Periodo lectivo</th><th>Ciclo</th><th>Solicitud</th><th>Estado</th><th>Ficha</th>
      </tr></thead><tbody id="matriculaTabla">{PERIODOS.map((p,i) => <tr key={p}>
        <td>{p}</td><td>{cicloDe(p)}</td><td>{i === 0 ? "MAT-2025-0048" : "—"}</td>
        <td><span className={`mc-state-badge ${i === 0 ? "mc-state-review" : "mc-state-unsubmitted"}`}>{i === 0 ? "En revisión" : "Pendiente"}</span></td>
        <td>{i === 0 ? "En revisión" : "Sin ficha emitida"}</td>
      </tr>)}</tbody></table></div>
    </article>
  </section>;
}
