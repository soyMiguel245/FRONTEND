"use client";

import { useMemo, useState } from "react";
import {
  ASISTENCIAS, CATALOGO, CICLOS, DIAS, DOCENTES, HORAS, PERIODOS,
  PROGRAMA, SEMANA, TONOS, normalizar, opcionesPeriodos,
  type Ciclo, type Periodo, type PlanKey,
} from "@/data/demo/academicos";

const PROGRAMAS: PlanKey[] = ["2022", "2018"];

function Asistencia({ valor }: { valor: number }) {
  return <span className={`mc-state-badge ${valor > 70 ? "mc-state-ok" : "mc-state-denied"}`}>{valor}%</span>;
}

function horariosDeUnidad(indice: number) {
  const resultado: string[] = [];
  SEMANA.forEach((dia, d) => {
    for (let i = 0; i < HORAS.length;) {
      let siguiente = i + 1;
      while (siguiente < HORAS.length && siguiente !== 4 && dia[siguiente] === dia[i]) siguiente++;
      if (dia[i] === indice) {
        const inicio = HORAS[i].split("–")[0];
        const fin = HORAS[siguiente - 1].split("–")[1];
        resultado.push(`${DIAS[d]} ${inicio}–${fin}`);
      }
      i = siguiente;
    }
  });
  return resultado.join(" · ");
}

export default function CursosHorarios() {
  const [plan, setPlan] = useState<PlanKey>("2022");
  const [ciclo, setCiclo] = useState<Ciclo | "all">("all");
  const [busqueda, setBusqueda] = useState("");
  const [periodoHorario, setPeriodoHorario] = useState<Periodo>("2025-I");

  const unidades = useMemo(() => CICLOS.flatMap(c => (ciclo === "all" || c === ciclo)
    ? CATALOGO[plan][c].filter(unidad => normalizar(unidad).includes(normalizar(busqueda.trim())))
      .map(unidad => ({ ciclo: c, unidad })) : []), [plan, ciclo, busqueda]);

  const indicePeriodo = PERIODOS.indexOf(periodoHorario);
  const cicloHorario = CICLOS[indicePeriodo];
  const unidadesHorario = CATALOGO["2022"][cicloHorario];
  const horarioPublicado = indicePeriodo === 0;

  return <section className="ac-section" id="ac-oferta">
    <div className="mc-section-intro">
      <h1 className="ac-heading">Cursos y horarios</h1>
      <p className="ac-lead">Consulta las unidades didácticas del catálogo curricular y la programación de clases.</p>
    </div>

    <div className="ac-card" id="unidades">
      <h3>Buscar unidades didácticas</h3>
      <p className="ac-muted">Consulta las unidades didácticas por plan de estudios y ciclo. La programación de clases depende de las secciones disponibles.</p>
      <div className="ac-filter-grid">
        <label>Programa de estudios
          <select id="ofPrograma" value={plan} onChange={e => setPlan(e.target.value as PlanKey)}>
            {PROGRAMAS.map(v => <option key={v} value={v}>{PROGRAMA} – Plan {v}</option>)}
          </select>
        </label>
        <label>Periodo académico
          <select id="ofPeriodo" value={ciclo} onChange={e => setCiclo(e.target.value as Ciclo | "all")}>
            <option value="all">Todos los ciclos</option>
            {opcionesPeriodos.map(o => <option key={o.ciclo} value={o.ciclo}>{o.label}</option>)}
          </select>
        </label>
        <label>Buscar unidad
          <input id="ofBuscar" autoComplete="off" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Nombre de la unidad didáctica" />
        </label>
      </div>
      <div className="ac-row ac-block-sm"><h3>Resultados del catálogo</h3><span className="ac-status" id="ofTotal">{unidades.length} {unidades.length === 1 ? "unidad" : "unidades"}</span></div>
      <div className="ac-table-wrap mc26-catalog">
        <table className="ac-table"><thead><tr><th>Ciclo</th><th>Unidad didáctica</th><th>Programación</th><th>Asistencia</th></tr></thead>
          <tbody id="ofTabla">
            {unidades.length ? unidades.map(({ ciclo: c, unidad }, i) => {
              const primera = plan === "2022" && c === "I";
              const indice = CATALOGO["2022"]["I"].indexOf(unidad);
              return <tr key={`${c}-${unidad}-${i}`}><td>{c}</td><td><span title={unidad}>{unidad}</span></td>
                <td><span>{primera ? "Consultar horarios" : "Sin programación"}</span></td>
                <td>{primera && indice >= 0 ? <Asistencia valor={ASISTENCIAS[indice]} /> : "—"}</td></tr>;
            }) : <tr><td colSpan={4} className="ac-center">No se encontraron unidades didácticas.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    <div className="ac-card ac-block mc-schedule-wrap" id="horarios">
      <div className="mc26-schedule-heading"><div><h3>Horarios, docentes y vacantes</h3><p>Consulta las secciones del periodo lectivo y su disponibilidad.</p></div>
        <label className="mc-period-control mc26-period">Periodo lectivo
          <select id="mcHorarioPeriodo" value={periodoHorario} onChange={e => setPeriodoHorario(e.target.value as Periodo)}>
            {opcionesPeriodos.map(o => <option key={o.periodo} value={o.periodo}>{o.label}</option>)}
          </select>
        </label>
      </div>
      <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Unidad didáctica</th><th>Ciclo</th><th>Docente</th><th>Día y horario</th><th>Aula</th><th>Vacantes</th><th>Asistencia</th></tr></thead>
        <tbody id="mcHorariosTabla">{unidadesHorario.map((nombre, i) => <tr key={`${periodoHorario}-${nombre}`}>
          <td>{nombre}</td><td>{cicloHorario}</td><td>{horarioPublicado ? DOCENTES[i] : "—"}</td>
          <td>{horarioPublicado ? horariosDeUnidad(i) : "Sin programación"}</td>
          <td>{horarioPublicado ? `Lab. ${i % 2 === 0 ? "01" : "02"}` : "—"}</td>
          <td>{horarioPublicado ? "0 · Periodo cerrado" : "—"}</td>
          <td>{horarioPublicado ? <Asistencia valor={ASISTENCIAS[i]} /> : "—"}</td>
        </tr>)}</tbody>
      </table></div>
      <div className="mc-weekly" id="mcWeeklySchedule">
        <h3>Horario semanal de clases</h3>
        <p className="ac-muted">{PROGRAMA} · Ciclo {cicloHorario} · {periodoHorario}</p>
        {!horarioPublicado ? <p className="ac-muted">Horario aún no publicado.</p> :
          <div className="ac-table-wrap"><table className="mc-week-table"><thead><tr><th>Hora</th>{DIAS.map(d => <th key={d}>{d}</th>)}</tr></thead>
            <tbody>{HORAS.flatMap((hora, fila) => {
              const tr = <tr key={hora}><th>{hora}</th>{SEMANA.map((dia, d) => {
                const actual = dia[fila];
                if (fila !== 0 && fila !== 4 && dia[fila - 1] === actual) return null;
                let siguiente = fila + 1;
                while (siguiente < HORAS.length && siguiente !== 4 && dia[siguiente] === actual) siguiente++;
                return <td key={d} rowSpan={siguiente - fila} style={{ backgroundColor: TONOS[actual] }}>
                  <strong>{CATALOGO["2022"]["I"][actual]}</strong>
                  <small>Lab. {actual % 2 === 0 ? "01" : "02"}</small>
                </td>;
              })}</tr>;
              if (fila !== 4) return [tr];
              return [<tr key="receso"><th>11:00–11:20</th><td colSpan={5} className="mc-recess">RECESO</td></tr>, tr];
            })}</tbody>
          </table></div>}
      </div>
    </div>
  </section>;
}
