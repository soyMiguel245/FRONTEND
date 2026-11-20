"use client";

import { useMemo, useState } from "react";
import { CATALOGO, CICLOS, PERIODOS, PROGRAMA, normalizar, opcionesPeriodos, type Ciclo, type PlanKey } from "@/data/demo/academicos";

export default function PlanEstudios() {
  const [plan, setPlan] = useState<PlanKey>("2022");
  const [ciclo, setCiclo] = useState<Ciclo | "all">("all");
  const [busqueda, setBusqueda] = useState("");
  const filtradas = useMemo(() => CICLOS.flatMap(c => (ciclo === "all" || c === ciclo)
    ? CATALOGO[plan][c].filter(u => normalizar(u).includes(normalizar(busqueda.trim())))
      .map(u => ({ ciclo: c, unidad: u })) : []), [plan, ciclo, busqueda]);

  return <section className="ac-section" id="ac-plan">
    <div className="mc-section-intro"><h1 className="ac-heading">Plan de estudios</h1><p className="ac-lead">Consulta la estructura de unidades didácticas de tu plan de estudios.</p></div>
    <article className="ac-card" id="itinerario">
      <h3>Itinerario curricular</h3>
      <p className="ac-muted">Consulta las unidades didácticas del itinerario curricular de tu programa.</p>
      <div className="ac-filter-grid">
        <label>Programa de estudios<select id="plPrograma" value={plan} onChange={e => setPlan(e.target.value as PlanKey)}>
          {(["2022", "2018"] as const).map(y => <option key={y} value={y}>{PROGRAMA} – Plan {y}</option>)}
        </select></label>
        <label>Periodo académico<select id="plPeriodo" value={ciclo} onChange={e => setCiclo(e.target.value as Ciclo | "all")}>
          <option value="all">Todos los ciclos</option>{opcionesPeriodos.map(o => <option key={o.ciclo} value={o.ciclo}>{o.label}</option>)}
        </select></label>
        <label>Buscar unidad<input id="plBuscar" autoComplete="off" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar unidad didáctica" /></label>
      </div>
      <div className="ac-row ac-block-sm"><h3>Unidades didácticas</h3><span className="ac-status" id="plTotal">{filtradas.length} {filtradas.length === 1 ? "unidad" : "unidades"}</span></div>
      <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Ciclo</th><th>Unidad didáctica</th></tr></thead>
        <tbody id="plTabla">{filtradas.length ? filtradas.map(({ ciclo: c, unidad }, i) => <tr key={`${c}-${unidad}-${i}`}><td>{c}</td><td>{unidad}</td></tr>) :
          <tr><td colSpan={2} className="ac-center">No se encontraron unidades didácticas.</td></tr>}</tbody>
      </table></div>
    </article>
    <article className="ac-card ac-block" id="unidades"><h3>Unidades didácticas</h3>
      <p className="ac-muted">{PROGRAMA} – Plan 2022</p>
      <div className="mc-history-groups" id="mc26PlanCompleto">
        {CICLOS.map((c, i) => <section key={c}>
          <div className="mc-history-heading"><strong>{PERIODOS[i]}</strong><span>Ciclo {c}</span></div>
          <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>N.º</th><th>Unidad didáctica</th></tr></thead>
            <tbody>{CATALOGO["2022"][c].map((nombre, j) => <tr key={nombre}><td>{String(j + 1).padStart(2, "0")}</td><td>{nombre}</td></tr>)}</tbody>
          </table></div>
        </section>)}
      </div>
    </article>
  </section>;
}
