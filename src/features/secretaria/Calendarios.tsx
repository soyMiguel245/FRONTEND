"use client";
import { useState } from "react";
import { carga as inicial } from "@/data/demo/docente";
import { PERSONAL } from "@/data/demo/estudiante";
import { periodoDemo } from "@/data/demo/periodo";
import type { Resultado } from "@/lib/gestion";
import css from "../gestion/gestion.module.css";
import { Ventana } from "../gestion/VistasArea";

export default function Calendarios({
  page,
  datos,
  guardar,
  ocupado,
  mensaje,
  limpiar,
}: {
  page: string;
  datos: Resultado;
  guardar: (f: FormData) => Promise<void>;
  ocupado: boolean;
  mensaje: string;
  limpiar: () => void;
}) {
  const carga = datos.cursos ?? inicial;
  const [curso, elegir] = useState(carga[0]?.id);
  const [abierto, mostrar] = useState(false);
  const fechas = datos.calendario ?? periodoDemo;
  const unidad = carga.find((c) => c.id === curso) ?? carga[0];
  const esAlta = page === "students",
    esPeriodo = page === "enroll";
  const titulo = esAlta
    ? "Registrar antecedente de matrícula"
    : esPeriodo
      ? "Editar calendario"
      : "Editar fecha de cierre";
  return (
    <>
      {esPeriodo && <dl className="mi-period">
        <div><dt>Matrícula regular</dt><dd>{fechas.inicio} – {fechas.fin}</dd></div>
        <div><dt>Matrícula extemporánea</dt><dd>{fechas.extraInicio} – {fechas.extraFin}</dd></div>
      </dl>}
      {!esAlta && !esPeriodo && !unidad && <p className="mi-empty">No hay unidades disponibles.</p>}
      <div className={css.foot}>
        <button className="mi-btn secondary" disabled={ocupado || (!esAlta && !esPeriodo && !unidad)}
          onClick={()=>{limpiar();mostrar(true)}}>{titulo}</button>
      </div>
      {abierto && <Ventana titulo={titulo} ocupado={ocupado} cerrar={()=>mostrar(false)}>
      <form
        className={css.form}
        onSubmit={(e) => {
          e.preventDefault();
          void guardar(new FormData(e.currentTarget));
        }}
      >
        <input
          type="hidden"
          name="accion"
          value={esAlta ? "Antecedente" : esPeriodo ? "Calendario" : "Cierre"}
        />
        <input type="hidden" name="version" value={datos.version} />
        {esAlta ? (
          <>
            <strong>{PERSONAL[0][1]}</strong>
            <label>
              Periodo anterior
              <input
                className="mi-input"
                name="periodo"
                pattern="[0-9]{4}-[12]"
                placeholder="2026-1"
                required
              />
            </label>
            <label>
              Ciclo
              <select className="mi-input" name="ciclo">
                {["I", "II", "III", "IV", "V", "VI"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Referencia de matrícula institucional
              <input
                className="mi-input"
                name="referencia"
                required
                maxLength={240}
              />
            </label>
            <label>
              Unidades didácticas registradas
              <textarea
                name="unidades"
                className="mi-input"
                required
                maxLength={700}
              />
            </label>
          </>
        ) : esPeriodo ? (
          (
            [
              ["inicio", "Inicio regular"],
              ["fin", "Fin regular"],
              ["extraInicio", "Inicio extemporáneo"],
              ["extraFin", "Fin extemporáneo"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                className="mi-input"
                type="date"
                name={key}
                required
                defaultValue={fechas[key]}
              />
            </label>
          ))
        ) : (
          <>
            <label>
              Unidad didáctica
              <select
                name="curso"
                className="mi-input"
                value={curso}
                onChange={(e) => elegir(e.target.value)}
              >
                {carga.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.unidad}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha de cierre
              <input
                className="mi-input"
                key={curso}
                type="date"
                name="dia"
                required
                min={unidad.apertura}
                defaultValue={datos.cierres?.[curso] ?? unidad.cierre}
              />
            </label>
          </>
        )}
        {mensaje && <p className={css.error} role="alert">{mensaje}</p>}
        <div className={css.foot}>
          <button className="mi-btn secondary" type="button" disabled={ocupado} onClick={()=>mostrar(false)}>Cancelar</button>
          <button className="mi-btn" disabled={ocupado}>
            {ocupado?"Guardando…":"Guardar registro"}
          </button>
        </div>
      </form>
      </Ventana>}
    </>
  );
}
