"use client";

import Link from "next/link";
import { CREDITOS_CICLO_IV } from "@/data/demo/matricula";
import { useAcademico } from "@/components/layout/AcademicProvider";
import { Card, Table } from "@/components/layout/Integrated";
import PortalSectionIntro from "@/components/layout/PortalSectionIntro";

import { useMemo, useState } from "react";
import {
  ASISTENCIAS, CATALOGO, CICLOS, DIAS, DOCENTES, HORAS, PERIODOS, PLANES_CONSULTA, RESULTADOS,
  PROGRAMA, SEMANA, TONOS, cumpleAsistencia, normalizar, opcionesPeriodos,
  type Ciclo, type Periodo, type PlanKey,
} from "@/data/demo/academicos";

import { descargarHorarioPDF } from "./descargar-horario";

const CICLOS_GENERALES = ["II", "IV", "VI"] as const;

function Asistencia({ valor }: { valor: number }) {
  return <span className={`mc-state-badge ${cumpleAsistencia(valor) ? "mc-state-ok" : "mc-state-denied"}`}>{valor}%</span>;
}

function horariosDeUnidad(indice: number, semana: readonly (readonly number[])[]) {
  const resultado: string[] = [];
  semana.forEach((dia, d) => {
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

function semanaDe(ciclo: Ciclo) {
  const cantidad = CATALOGO["2024"][ciclo].length;
  const posicion = CICLOS.indexOf(ciclo);
  return SEMANA.map((dia, indice) => dia.map(valor => (valor + posicion * 2 + (indice === 2 ? 1 : 0)) % cantidad));
}

function HorarioSemanal({ ciclo, general }: { ciclo: Ciclo; general:boolean }) {
  return <section className="mc-schedule-cycle">
    <div className="mc-schedule-title"><h4>Ciclo {ciclo}</h4><p className="ac-muted">Periodo lectivo {general ? "2026-2" : PERIODOS[CICLOS.indexOf(ciclo)]} | Horario de clases</p></div>
    <div className="ac-table-wrap"><table className="mc-week-table"><thead><tr><th>Hora</th>{DIAS.map(dia => <th key={dia}>{dia}</th>)}</tr></thead>
      <tbody>{HORAS.flatMap((hora, fila) => {
        const filaHorario = <tr key={hora}><th>{hora}</th>{semanaDe(ciclo).map((dia, d) => {
          const indice = dia[fila];
          if (fila !== 0 && fila !== 4 && dia[fila - 1] === indice) return null;
          let fin = fila + 1;
          while (fin < HORAS.length && fin !== 4 && dia[fin] === indice) fin++;
          const nombre = CATALOGO["2024"][ciclo][indice];
          return <td className="mc-schedule-class" key={d} rowSpan={fin - fila} style={{ backgroundColor: TONOS[indice] }}>
            <strong className="mc-schedule-name" data-size={fin-fila>=3 ? 12 : fin-fila===2 && nombre.length>64 ? 10 : fin-fila===1 && nombre.length>47 ? 9 : 11} title={nombre}>{nombre}</strong><small>Lab. 0{indice % 2 + 1}</small>
          </td>;
        })}</tr>;
        return fila === 4 ? [<tr key="receso"><th>11:00–11:20</th><td colSpan={5} className="mc-recess">RECESO</td></tr>, filaHorario] : [filaHorario];
      })}</tbody>
    </table></div>
  </section>;
}
export default function CursosHorarios() {
  const horarios = useAcademico().datos.programacion?.horarios ?? [];
  const [plan, setPlan] = useState<PlanKey>("2024");
  const [ciclo, setCiclo] = useState<Ciclo | "all">("all");
  const [busqueda, setBusqueda] = useState("");
  const [periodoHorario, setPeriodoHorario] = useState<Periodo | "general">("general")
;

  const unidades = useMemo(() => CICLOS.flatMap(c => (ciclo === "all" || c === ciclo)
    ? CATALOGO[plan][c].filter(unidad => normalizar(unidad).includes(normalizar(busqueda.trim())))
      .map(unidad => ({ ciclo: c, unidad })) : []), [plan, ciclo, busqueda]);

  const general = periodoHorario === "general";
  const cicloHorario = general ? "IV" : CICLOS[PERIODOS.indexOf(periodoHorario)];
  const ciclosVisibles = general ? CICLOS_GENERALES : [cicloHorario];
  const [errorPDF, setErrorPDF] = useState("");
  const unidadesHorario = CATALOGO["2024"][cicloHorario];
  const semanaHorario = semanaDe(cicloHorario);

  return <section className="ac-section" id="ac-oferta">
    <PortalSectionIntro title="Cursos y horarios" description="Consulta las unidades didácticas del catálogo curricular y la programación de clases." />
    {!!horarios.length && <Card title="Mi horario publicado">
      <Table head={["Día","Hora","Unidad didáctica","Ambiente"]} rows={horarios.map(h=>[h.dia,h.inicio+" – "+h.fin,h.unidad,h.ambiente])}/>
    </Card>}

    <div className="ac-card" id="unidades">
      <h3>Buscar unidades didácticas</h3>
      <p className="ac-muted">Consulta las unidades didácticas por plan de estudios y ciclo. La programación de clases depende de las secciones disponibles.</p>
      <div className="ac-filter-grid">
        <label>Programa de estudios
          <select id="ofPrograma" value={plan} onChange={e => setPlan(e.target.value as PlanKey)}>
            {PLANES_CONSULTA.map(v => <option key={v} value={v}>{PROGRAMA} – Plan {v}</option>)}
          </select>
        </label>
        <label>Periodo académico
          <select id="ofPeriodo" value={ciclo} onChange={e => setCiclo(e.target.value as Ciclo | "all")}>
            <option value="all">Todos los ciclos</option>
            {opcionesPeriodos.map(o => <option key={o.ciclo} value={o.ciclo}>Ciclo {o.ciclo}</option>)}
          </select>
        </label>
        <label>Buscar unidad
          <input id="ofBuscar" type="search" autoComplete="off" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Nombre de la unidad didáctica" />
        </label>
      </div>
      <div className="ac-row ac-block-sm"><h3>Unidades didácticas</h3><span className="ac-status" id="ofTotal">{unidades.length} {unidades.length === 1 ? "unidad" : "unidades"}</span></div>
      <div className="ac-table-wrap mc26-catalog">
        <table className="ac-table"><thead><tr><th>Ciclo</th><th>Unidad didáctica</th><th>Créditos</th><th>Programación</th><th>Asistencia</th></tr></thead>
          <tbody id="ofTabla">
            {unidades.length ? unidades.map(({ ciclo: c, unidad }, i) => {
              const indice = CATALOGO[plan][c].indexOf(unidad);
              const asistencia = plan === "2024" ? RESULTADOS[c]?.asistencia[indice] : plan === "2022" && c === "I" ? ASISTENCIAS[indice] : undefined;
              return <tr key={`${c}-${unidad}-${i}`}><td>{c}</td><td><span title={unidad}>{unidad}</span></td>
                <td>{plan==="2024" && c==="IV"?CREDITOS_CICLO_IV[indice]??"—":"—"}</td>
                <td>{plan==="2024" ? <Link className="ac-action secondary" href="#horarios" onClick={()=>setPeriodoHorario(PERIODOS[CICLOS.indexOf(c)])}>Consultar horarios</Link> : plan==="2022" && c==="I" ? <Link className="ac-link" href="#horarios">Horario general</Link> : "Sin programación"}</td>
                <td>{asistencia === undefined ? "—" : <Asistencia valor={asistencia} />}</td></tr>;
            }) : <tr><td colSpan={5} className="ac-center">No se encontraron unidades didácticas.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    <div className="ac-card ac-block mc-schedule-wrap" id="horarios">
      <div className="mc26-schedule-heading"><div><h3>{general ? "Horario general de clases (2026-2)" : "Horario de clases"}</h3><p>Consulta los horarios de los ciclos II, IV y VI del periodo 2026-2.</p></div>
        <label className="mc-period-control mc26-period">Ciclo académico
          <select id="mcHorarioPeriodo" value={periodoHorario} onChange={e => setPeriodoHorario(e.target.value as Periodo | "general")}>
            <option value="general">Horario general</option>
            {opcionesPeriodos.map(o => <option key={o.periodo} value={o.periodo}>Ciclo {o.ciclo}</option>)}
          </select>
        </label>
      </div>
      {!general && <div className="ac-table-wrap"><table className="ac-table"><thead><tr><th>Unidad didáctica</th><th>Ciclo</th><th>Docente</th><th>Día y horario</th><th>Aula</th><th>Vacantes</th><th>Asistencia</th></tr></thead>
        <tbody id="mcHorariosTabla">{unidadesHorario.map((nombre, i) => {
          const asistencia = RESULTADOS[cicloHorario]?.asistencia[i];
          return <tr key={nombre}><td>{nombre}</td><td>{cicloHorario}</td><td>{DOCENTES[i]}</td>
            <td>{horariosDeUnidad(i, semanaHorario) || "Sin programación"}</td><td>Lab. 0{i % 2 + 1}</td>
            <td>{asistencia === undefined ? "—" : "0 · Periodo cerrado"}</td>
            <td>{asistencia === undefined ? "—" : <Asistencia valor={asistencia} />}</td></tr>;
        })}</tbody>
      </table></div>}
        <div className="ac-row"><p className="ac-muted">{general ? "Periodo 2026-2: ciclos II, IV y VI (24 créditos por ciclo)" : PROGRAMA}</p>
          <button className="ac-action secondary" type="button" onClick={() => {
            try { descargarHorarioPDF(ciclosVisibles.map(ciclo => ({ ciclo, semana: semanaDe(ciclo) }))); setErrorPDF(""); }
            catch { setErrorPDF("No se pudo descargar el horario."); }
          }}>Descargar horario en PDF</button></div>
      <div className="mc-weekly" id="mcWeeklySchedule">
        <h3>{general ? "Horario semanal general · 2026-2" : "Horario semanal de clases"}</h3>
        {errorPDF && <p role="alert">{errorPDF}</p>}
        {ciclosVisibles.map(ciclo => <HorarioSemanal general={general} ciclo={ciclo} key={ciclo} />)}
      </div>
    </div>
  </section>;
}
