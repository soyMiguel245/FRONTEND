import css from "./HorarioSemanal.module.css";

type Clase = {
  dia:string;
  hora:string;
  unidad:string;
  aula:string;
  docente?:string;
  estado?:string;
};

export default function HorarioSemanal({clases}:{clases:Clase[]}) {
  const dias=Array.from(new Set(["Lunes","Martes","Miércoles","Jueves","Viernes",...clases.map(c=>c.dia)]));
  const horas=Array.from(new Set(clases.map(c=>c.hora))).sort();
  if (!horas.length) return <div className="mi-empty">No hay clases programadas para esta consulta.</div>;
  return <div className={css.scroll} role="region" aria-label="Horario semanal" tabIndex={0}>
    <table className={css.grid}>
      <thead><tr><th scope="col">Hora</th>{dias.map(d=><th scope="col" key={d}>{d}</th>)}</tr></thead>
      <tbody>{horas.map(hora=><tr key={hora}>
        <th scope="row">{hora}</th>
        {dias.map(dia=>{
          const lista=clases.filter(c=>c.hora===hora&&c.dia===dia);
          return <td key={dia} className={lista.length?css.filled:undefined}>
            {lista.map(c=><div key={[c.unidad,c.aula,c.docente,c.estado].join("|")}>
              <b>{c.unidad}</b>
              <div>{c.aula}</div>
              {c.docente&&<div>{c.docente}</div>}
              {c.estado&&<small>{c.estado}</small>}
            </div>)}
          </td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>;
}
