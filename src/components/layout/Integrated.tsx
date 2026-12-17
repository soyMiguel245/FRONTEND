import type { ReactNode } from "react";

export function Card({title,children}:{title:string;children:ReactNode}) {
  return <section className="mi-card"><h2>{title}</h2>{children}</section>;
}

export function Table({head,rows}:{head:string[];rows:ReactNode[][]}) {
  if (!rows.length) return <div className="mi-empty">No hay registros disponibles.</div>;
  return <div className="mi-table-wrap"><table className="mi-table">
    <thead><tr>{head.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={head[j]}>{v}</td>)}</tr>)}</tbody>
  </table></div>;
}

const paths = {
  users:"M12 21v-3a5 5 0 0 0-10 0v3M10 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 5a3 3 0 0 1 0 6m1 3q6 0 6 7",
  wallet:"M3 6h18v14H3V6l15-3v3m3 5h-6v4h6",
  chart:"M3 3v18h18M8 17v-5m5 5V6m5 11V9",
  home:"M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  book:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  cal:"M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18",
  check:"M3 12l6 6L21 5",
  file:"M5 3h10l4 4v14H5ZM9 11h6m-6 4h6",
  profile:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0",
  exit:"M10 3H3v18h7M8 12h13l-5-5m5 5-5 5",
  menu:"M3 6h18M3 12h18M3 18h18"
};
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paths[name]}/></svg>;
}
