"use client";
import {periodoVisible} from "@/data/demo/escenario";

import {resumen} from "@/lib/academico";
import {PERIODO_MATRICULA} from "@/data/demo/matricula";
import { descargarDocumento } from "@/lib/documentos";
import {Card,Table} from "@/components/layout/Integrated";
import PortalSectionIntro from "@/components/layout/PortalSectionIntro";

import {faltasEstudiante} from "@/lib/tramites";
import {normalizar} from "@/lib/texto";
import {useAcademico} from "@/components/layout/AcademicProvider";
import Link from "next/link";
import { Fragment, useState } from "react";
import {
  CATALOGO, CICLOS, PERIODOS, RESULTADOS, notaFinal,
  ASISTENCIA_MINIMA, cumpleAsistencia, opcionesPeriodos, type Periodo,
} from "@/data/demo/academicos";

const promedio = (nums: readonly number[]) => (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
function Estado({ cursado, aprobado }: { cursado: boolean; aprobado: boolean }) {
  const texto = !cursado ? "Aún no cursado" : aprobado ? "Aprobado" : "Desaprobado";
  const clase = !cursado ? "mc-state-unsubmitted" : aprobado ? "mc-state-ok" : "mc-state-denied";
  return <span className={`mc-state-badge ${clase}`}>{texto}</span>;
}

export default function NotasHistorial() {
  const {datos}=useAcademico();
  const ausencias=faltasEstudiante(datos);
  const vigentes=datos.resultados??[];
  const publicadas=vigentes.filter(r=>r.nota);
  const [filtro,setFiltro]=useState("");
  const [busqueda,setBusqueda]=useState("");
  const [periodo, setPeriodo] = useState<Periodo>("2025-I");
  const [mostrarNotas,setMostrarNotas]=useState(false);
  const [detalle, setDetalle] = useState<string>();
  const ciclo = CICLOS[PERIODOS.indexOf(periodo)];
  const resultados = RESULTADOS[ciclo];
  const notas = resultados?.notas.map((_, i) => notaFinal(ciclo, i) ?? 0) ?? [];
  const aprobadas = notas.filter(n => n >= 13).length;

  function verHistorial() {
    setFiltro(periodo);setBusqueda("");
    const idx = PERIODOS.indexOf(periodo);
    window.location.hash = "historial";
    window.setTimeout(() => document.getElementById(`historial-${idx}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  return <section className="ac-section" id="ac-notas">
    <PortalSectionIntro title="Notas e historial académico" description={`Consulte las calificaciones publicadas y su trayectoria académica. Nota mínima aprobatoria: 13. Asistencia mínima requerida: ${ASISTENCIA_MINIMA} %. Las calificaciones corresponden a los resultados registrados y publicados.`} />
    <Card title="Calificaciones del periodo vigente">
      {vigentes.length ? <>
      <Table head={["Unidad didáctica","UE I","UE II","Final","Asistencia"]} rows={vigentes.map(r => [
        r.unidad,r.nota?.ue1 ?? "—",r.nota?.ue2 ?? "—",r.nota?.final ?? "—",
        r.asistencia.length ? <details key={r.id}>
          <summary>{resumen(r.asistencia.map(a=>a.marca)).porcentaje.toFixed(1)} % · Ver sesiones</summary>
          {r.asistencia.map(a=><p key={a.fecha}>{a.fecha} · {a.marca}</p>)}
        </details> : "Sin sesiones",
      ])}/>
      {publicadas.length ? <button type="button" className="ac-action secondary" onClick={()=>descargarDocumento("Calificaciones publicadas",[
        periodoVisible(PERIODO_MATRICULA)+" · Consulta de demostración sin validez oficial",
        "Unidad · UE I · UE II · Final",
        ...publicadas.map(r=>[r.unidad,r.nota?.ue1,r.nota?.ue2,r.nota?.final].join(" · "))
      ])}>Descargar notas vigentes en PDF</button> : <p className="mi-note">Aún no hay notas publicadas.</p>}
      </> : <div className="mi-empty">No hay registros disponibles.</div>}
    </Card>
    <div className="ac-grid ac-grid-2 mc-full-panel-group">
      <article className="ac-card mc-notes-card" id="mcBoletaPanel">
        <div className="mc-boleta-grid"><div className="mc-panel-lite" id="boleta">
          <h3>Calificaciones por periodo</h3><p>Seleccione un ciclo culminado para revisar sus resultados.</p>
          <label className="ac-field">Ciclo académico
            <select id="mcBoletaPeriodo" value={periodo} onChange={e => setPeriodo(e.target.value as Periodo)}>
              {opcionesPeriodos.filter(o=>RESULTADOS[o.ciclo]).map(o => <option key={o.periodo} value={o.periodo}>Ciclo {o.ciclo}</option>)}
            </select>
          </label>
          <button type="button" className="ac-action mc-small-action" id="mcVerCalificaciones" onClick={verHistorial}>Ver historial académico</button>
          <button type="button" className="ac-action secondary mc-small-action" disabled={!notas.length} onClick={()=>descargarDocumento("Boleta de notas "+periodo,notas.map((n,i)=>CATALOGO["2024"][ciclo][i]+" · "+n))}>Descargar boleta de notas en PDF</button>
        </div>
        <div className="mc-panel-lite mc-boleta-details"><h3>Resumen de la boleta</h3>
          <dl className="mc-summary-dl">
            <div><dt>Periodo lectivo</dt><dd id="mcBoletaPeriodoTexto">{periodoVisible(periodo)}</dd></div>
            <div><dt>Ciclo académico</dt><dd id="mcBoletaCiclo">{ciclo}</dd></div>
            <div><dt>Promedio de notas registradas</dt><dd id="mcBoletaPromedio">{resultados ? promedio(notas) : "—"}</dd></div>
            <div><dt>Condición</dt><dd id="mcBoletaCondicion">{resultados ? (aprobadas === notas.length ? "Aprobado" : "Con unidad desaprobada") : "Aún no cursado"}</dd></div>
            <div><dt>Unidades aprobadas</dt><dd id="mcBoletaAprobadas">{resultados ? aprobadas : "—"}</dd></div>
            <div><dt>Asistencia promedio</dt><dd id="mcBoletaAsistencia">{resultados ? `${promedio(resultados.asistencia)}%` : "—"}</dd></div>
          </dl>
          <details className="mc-notas-detalle" open={mostrarNotas} onToggle={e=>setMostrarNotas(e.currentTarget.open)}><summary>Notas publicadas</summary>{mostrarNotas&&notas.length>0&&<div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Unidad didáctica</th><th>Nota publicada</th></tr></thead><tbody>{notas.map((nota,i)=><tr key={CATALOGO["2024"][ciclo][i]}><td>{CATALOGO["2024"][ciclo][i]}</td><td>{nota}</td></tr>)}</tbody></table></div>}</details>
        </div></div>

      </article>
      <article className="ac-card mc-notes-card" id="mcHistorialPanel">
        <h3>Resultados por periodo</h3><p>Consulta tus resultados organizados por ciclo y periodo lectivo.</p>
        <div className="campus-form mc-history-filters">
          <label>Periodo académico<select value={filtro} onChange={e=>setFiltro(e.target.value)}><option value="">Todos</option>{PERIODOS.filter((_,i)=>RESULTADOS[CICLOS[i]]).map(p=><option key={p} value={p}>{periodoVisible(p)}</option>)}</select></label>
          <label>Unidad didáctica<input type="search" placeholder="Buscar unidad didáctica" value={busqueda} onChange={e=>setBusqueda(e.target.value)}/></label>
        </div>
        <div className="mc-history-groups" id="mc26Historial">
          {CICLOS.map((c, i) => RESULTADOS[c] && <section hidden={!!filtro && PERIODOS[i]!==filtro} key={c} id={`historial-${i}`}>
            <div className="mc-history-heading"><strong>{periodoVisible(PERIODOS[i])}</strong><span>Ciclo {c}</span></div>
            <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Unidad didáctica</th><th>Asistencia</th><th>Nota</th><th>Condición</th></tr></thead>
              <tbody>{CATALOGO["2024"][c].map((nombre, j) => {
                if(!normalizar(nombre).includes(normalizar(busqueda.trim()))) return null;
                const clave = `${c}-${j}`;
                const nota = notaFinal(c, j);
                const asistencia = RESULTADOS[c]?.asistencia[j];
                return <Fragment key={clave}>
                  <tr className={nota === undefined ? undefined : "mc-history-clickable"}>
                    <td>{nota === undefined ? nombre : <button className="mc-history-course" type="button" aria-expanded={detalle === clave} onClick={() => setDetalle(detalle === clave ? undefined : clave)}>{nombre}</button>}</td>
                    <td>{asistencia === undefined ? "—" : <span className={`mc-state-badge ${cumpleAsistencia(asistencia) ? "mc-state-ok" : "mc-state-denied"}`}>{asistencia}%</span>}</td>
                    <td>{nota === undefined ? "—" : String(nota).padStart(2, "0")}</td>
                    <td><Estado cursado={nota !== undefined} aprobado={(nota ?? 0) >= 13} /></td>
                  </tr>
                  {detalle === clave && <tr className="mc-history-expand-row"><td colSpan={4}>
                    <div className="mc-unit-detail"><strong>Detalle del curso</strong>
                      <Link className="ac-action secondary" href={{pathname:"/tramites",query:{tipo:"revision",periodo:PERIODOS[i],unidad:nombre},hash:"nuevo"}}>Solicitar revisión</Link>
                        <dl className="mc-unit-detail-grid">{[["Curso", nombre], ["Ciclo", c], ["Periodo lectivo", PERIODOS[i]], ["Nota final", nota], ["Asistencia", `${asistencia}%`]].map(([etiqueta, valor]) => <div key={etiqueta}><dt>{etiqueta}</dt><dd>{valor}</dd></div>)}</dl>
                    </div>
                  </td></tr>}
                </Fragment>;
              })}</tbody>
            </table></div>
          </section>)}
        </div>
        <Card title={"Calificaciones publicadas · "+periodoVisible(PERIODO_MATRICULA)}>
          {publicadas.length ? <Table head={["Unidad didáctica","UE I","UE II","Final","Acción"]}
            rows={publicadas.map(r=>[r.unidad,r.nota?.ue1,r.nota?.ue2,r.nota?.final,
              <Link key={r.id} className="ac-action secondary" href={{pathname:"/tramites",query:{tipo:"revision",periodo:PERIODO_MATRICULA,unidad:r.unidad},hash:"nuevo"}}>Solicitar revisión</Link>])}/>
            : <div className="mi-empty">Aún no hay notas publicadas.</div>}
        </Card>
        <div className="attendance-panels" id="asistencia">
        <Card title={"Asistencia registrada · "+periodoVisible(PERIODO_MATRICULA)}>
          {vigentes.some(r=>r.asistencia.length) ? <Table head={["Unidad didáctica","Fecha","Estado"]}
            rows={vigentes.flatMap(r=>r.asistencia.map(a=>[r.unidad,a.fecha,a.marca]))}/>
            : <div className="mi-empty">No hay sesiones registradas.</div>}
        </Card>
        <Card title="Justificación de inasistencias">
          {ausencias.length ? <>
          <p>Los porcentajes por unidad figuran en el historial. Sesiones con inasistencia registradas en la demostración</p>
          {ausencias.map(a=>{
            const caso=datos.casos.find(c=>c.sesionId===a.id && c.estado!=="Rechazado");
            return <p key={a.id}>{a.fecha} · {a.unidad} · {a.estado} · {caso?caso.estado+" · "+(caso.respuesta??"Resolución pendiente"):a.estado==="Ausente"&&<Link href={{pathname:"/tramites",query:{tipo:"justificacion",periodo:a.periodo,unidad:a.unidad,sesion:a.id},hash:"nuevo"}}>Justificar inasistencia</Link>}</p>
          })}
          </> : <div className="mi-empty">No hay registros disponibles.</div>}
        </Card>
        <Card title="Resumen de asistencia">
          <Table head={["Unidad didáctica","Sesiones","Faltas","Justificadas","Asistencia","Inasistencia","Cumplimiento"]}
            rows={vigentes.map(r=>{
              const a=resumen(r.asistencia.map(s=>s.marca));
              return [r.unidad,a.sesiones,a.faltas,a.justificadas,
                a.sesiones?a.porcentaje.toFixed(1)+" %":"—",
                a.sesiones?(100-a.porcentaje).toFixed(1)+" %":"—",
                !a.sesiones?"Sin registro":cumpleAsistencia(a.porcentaje)?"Cumple":"Por debajo del mínimo"];
            })}/>
        </Card>
        </div>
        <Card title="Récord académico">
          <button className="ac-action secondary" onClick={()=>descargarDocumento("Récord académico",[...CICLOS.flatMap((c,i)=>CATALOGO["2024"][c].flatMap((nombre,j)=>notaFinal(c,j)===undefined?[]:[PERIODOS[i]+" · "+nombre+" · "+notaFinal(c,j)])),...publicadas.map(r=>PERIODO_MATRICULA+" · "+r.unidad+" · "+r.nota?.final)])}>Descargar resumen académico PDF</button>
        </Card>
      </article>
    </div>
  </section>;
}
