"use client";

import PortalSectionIntro from "@/components/layout/PortalSectionIntro";

import { CREDITOS_CICLO_IV } from "@/data/demo/matricula";
import { useState } from "react";
import { CondicionCurso } from "@/components/CondicionCurso";
import { CATALOGO, RESULTADOS, CICLOS, PLANES_CONSULTA, normalizar, notaFinal, type Ciclo, type PlanKey } from "@/data/demo/academicos";

function CiclosPlan({ plan, ciclos, busqueda, itinerario = false }: {
  plan: PlanKey;
  ciclos: readonly Ciclo[];
  busqueda: string;
  itinerario?: boolean;
}) {
  const grupos = ciclos.map(ciclo => ({
    ciclo,
    cursos: CATALOGO[plan][ciclo].map((nombre, indice) => ({ nombre, indice }))
      .filter(curso => normalizar(curso.nombre).includes(normalizar(busqueda.trim()))),
  })).filter(grupo => grupo.cursos.length > 0);

  if (!grupos.length) return <p className="ac-muted">No se encontraron cursos.</p>;

  return <div className="mc-plan-accordion" id={itinerario ? "mcPlanAcordeones" : "mc26PlanCompleto"}>
    {grupos.map(({ ciclo, cursos }, posicion) => <details className="mc-cycle-details" key={ciclo} open={!!busqueda.trim() || !itinerario || posicion === 0 || undefined}>
      <summary><strong>Ciclo {ciclo}</strong><span className="mc-cycle-count">{cursos.length} unidades</span></summary>
      <div className="ac-table-wrap"><table className="ac-table mc-plan-table">
        <thead><tr><th>N.º</th><th>Unidad didáctica</th><th>Ciclo</th><th>Créditos</th>{!itinerario && <th>Asistencia</th>}<th>Nota</th><th>Condición</th></tr></thead>
        <tbody>{cursos.map(({ nombre, indice }) => {
          const nota = plan === "2024" ? notaFinal(ciclo, indice) : undefined;
          const asistencia = plan === "2024" ? RESULTADOS[ciclo]?.asistencia[indice] : undefined;
          return <tr key={nombre}><td>{String(indice + 1).padStart(2, "0")}</td><td>{nombre}</td><td>{ciclo}</td><td>{plan==="2024" && ciclo==="IV"?CREDITOS_CICLO_IV[indice]??"—":"—"}</td>
            {!itinerario && <td>{asistencia === undefined ? "—" : asistencia + "%"}</td>}
            <td>{nota === undefined ? "—" : String(nota).padStart(2, "0")}</td>
            <td>{plan === "2024" ? <CondicionCurso ciclo={ciclo} indice={indice} /> : "—"}</td></tr>;
        })}</tbody>
      </table></div>
    </details>)}
  </div>;
}

function SelectorPlan({ id, plan, cambiar }: { id: string; plan: PlanKey; cambiar: (plan: PlanKey) => void }) {
  return <label>Plan de estudios<select id={id} value={plan} onChange={e => cambiar(e.target.value as PlanKey)}>
    {PLANES_CONSULTA.map(item => <option key={item} value={item}>Plan {item} {item==="2024"?"(2024–2026)":"(2010–2023)"}</option>)}
  </select></label>;
}

export default function PlanEstudios() {
  const [plan, setPlan] = useState<PlanKey>("2024");
  const [busqueda, setBusqueda] = useState("");
  const [planUnidades, setPlanUnidades] = useState<PlanKey>("2024");
  const [consulta,setConsulta]=useState("");
  const cursosVisibles = CICLOS.slice(0,4);
  const total = CICLOS.flatMap(item => CATALOGO[plan][item]).filter(nombre => normalizar(nombre).includes(normalizar(busqueda.trim()))).length;

  return <section className="ac-section" id="ac-plan">
    <PortalSectionIntro title="Plan de estudios" description="Consulta el itinerario curricular y las unidades de tu programa de estudios." />
    <article className="ac-card" id="itinerario">
      <p className="ac-muted">Consulta la malla curricular de cada plan, organizada en seis ciclos académicos. Los ciclos V y VI figuran como disponibles para consulta; no se aplican prerrequisitos. Todas las unidades sin calificación están disponibles. Créditos establecidos por periodo académico: 24.</p>
      <div className="ac-filter-grid">
        <SelectorPlan id="plPrograma" plan={plan} cambiar={setPlan} />
        <label>Buscar curso<input id="plBuscar" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar curso" /></label>
      </div>
      <div className="ac-row ac-block-sm"><h3>Unidades didácticas</h3><span className="ac-status" id="plTotal">{total} {total === 1 ? "unidad" : "unidades"}</span></div>
      <CiclosPlan itinerario plan={plan} ciclos={CICLOS} busqueda={busqueda} />
    </article>
    <article className="ac-card ac-block" id="unidades"><p>Consulta la condición individual de los cursos de tu plan.</p>

      <div className="ac-filter-grid ac-block-sm">
        <SelectorPlan id="udPrograma" plan={planUnidades} cambiar={setPlanUnidades} />
        <label>Buscar unidad didáctica<input id="udBuscar" type="search" value={consulta} onChange={e=>setConsulta(e.target.value)} placeholder="Nombre de la unidad"/></label>
      </div>
      <span className="ac-status">Consulta de unidades: ciclos I a IV ({cursosVisibles.reduce((n,c)=>n+CATALOGO[planUnidades][c].length,0)} unidades)</span>
      <CiclosPlan plan={planUnidades} ciclos={cursosVisibles} busqueda={consulta} />
      <p className="mc-condition-legend">Consulta los ciclos I al IV sin cambiar de filtro. Los ciclos I, II y III están culminados; el IV está disponible para matrícula y aún no tiene notas.</p>
    </article>
  </section>;
}
