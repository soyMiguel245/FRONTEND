"use client";

import { useState } from "react";
import {
  ASISTENCIAS, CATALOGO, CICLOS, NOTAS, PERIODOS,
  opcionesPeriodos, type Periodo,
} from "@/data/demo/academicos";

const promedio = (nums: readonly number[]) => (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
function Estado({ cursado, aprobado }: { cursado: boolean; aprobado: boolean }) {
  const texto = !cursado ? "Aún no cursado" : aprobado ? "Aprobado" : "Desaprobado";
  const clase = !cursado ? "mc-state-unsubmitted" : aprobado ? "mc-state-ok" : "mc-state-denied";
  return <span className={`mc-state-badge ${clase}`}>{texto}</span>;
}

export default function NotasHistorial() {
  const [periodo, setPeriodo] = useState<Periodo>("2025-I");
  const cursado = periodo === "2025-I";
  const ciclo = CICLOS[PERIODOS.indexOf(periodo)];
  const aprobadas = NOTAS.filter(n => n >= 13).length;

  function verHistorial() {
    const idx = PERIODOS.indexOf(periodo);
    document.getElementById(`historial-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return <section className="ac-section" id="ac-notas">
    <div className="mc-section-intro"><h1 className="ac-heading">Notas e historial académico</h1>
      <p className="ac-lead">Consulta calificaciones publicadas y tu trayectoria académica. Nota mínima: 13; asistencia superior al 70%. Con asistencia igual o inferior al 70%, la nota final es 00.</p>
    </div>
    <div className="ac-grid ac-grid-2 mc-full-panel-group">
      <article className="ac-card mc-notes-card" id="mcBoletaPanel">
        <div className="mc-boleta-grid"><div className="mc-panel-lite" id="boleta">
          <h3>Consultar boleta</h3><p>Selecciona el periodo lectivo para revisar tus resultados.</p>
          <label className="ac-field">Periodo lectivo
            <select id="mcBoletaPeriodo" value={periodo} onChange={e => setPeriodo(e.target.value as Periodo)}>
              {opcionesPeriodos.map(o => <option key={o.periodo} value={o.periodo}>{o.label}</option>)}
            </select>
          </label>
          <button type="button" className="ac-action mc-small-action" id="mcVerCalificaciones" onClick={verHistorial}>Ver historial académico</button>
          <button type="button" className="ac-action secondary mc-small-action" aria-disabled="true" disabled title="Descarga no disponible hasta conectar un servicio institucional">Descargar boleta de notas en PDF</button>
        </div>
        <div className="mc-panel-lite mc-boleta-details"><h3>Resumen de la boleta</h3>
          <dl className="mc-summary-dl">
            <div><dt>Periodo lectivo</dt><dd id="mcBoletaPeriodoTexto">{periodo}</dd></div>
            <div><dt>Ciclo académico</dt><dd id="mcBoletaCiclo">{ciclo}</dd></div>
            <div><dt>Promedio</dt><dd id="mcBoletaPromedio">{cursado ? promedio(NOTAS) : "—"}</dd></div>
            <div><dt>Condición</dt><dd id="mcBoletaCondicion">{cursado ? "Con unidad desaprobada" : "Aún no cursado"}</dd></div>
            <div><dt>Unidades aprobadas</dt><dd id="mcBoletaAprobadas">{cursado ? aprobadas : "—"}</dd></div>
            <div><dt>Asistencia promedio</dt><dd id="mcBoletaAsistencia">{cursado ? `${promedio(ASISTENCIAS)}%` : "—"}</dd></div>
          </dl>
        </div></div>
      </article>
      <article className="ac-card mc-notes-card" id="mcHistorialPanel">
        <h3>Historial académico por periodos</h3><p>Consulta tus resultados organizados por cada periodo lectivo.</p>
        <div className="mc-history-groups" id="mc26Historial">
          {CICLOS.map((c, i) => <section key={c} id={`historial-${i}`}>
            <div className="mc-history-heading"><strong>{PERIODOS[i]}</strong><span>Ciclo {c}</span></div>
            <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Unidad didáctica</th><th>Asistencia</th><th>Nota</th><th>Condición</th></tr></thead>
              <tbody>{CATALOGO["2022"][c].map((nombre, j) => <tr key={nombre}>
                <td>{nombre}</td>
                <td>{i === 0 ? <span className={`mc-state-badge ${ASISTENCIAS[j] > 70 ? "mc-state-ok" : "mc-state-denied"}`}>{ASISTENCIAS[j]}%</span> : "—"}</td>
                <td>{i === 0 ? String(NOTAS[j]).padStart(2, "0") : "—"}</td>
                <td><Estado cursado={i === 0} aprobado={i === 0 && NOTAS[j] >= 13 && ASISTENCIAS[j] > 70} /></td>
              </tr>)}</tbody>
            </table></div>
          </section>)}
        </div>
      </article>
    </div>
  </section>;
}
