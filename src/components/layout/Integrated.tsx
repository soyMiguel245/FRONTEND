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
  wallet:"M3 6h18v14H3V6l15-3v3m3 5h-6v4h6",
  home:"M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  book:"M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15",
  cal:"M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18",
  check:"M3 12l6 6L21 5",
  file:"M5 3h10l4 4v14H5ZM9 11h6m-6 4h6",
  profile:"M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0",
  exit:"M10 3H3v18h7M8 12h13l-5-5m5 5-5 5",
  menu:"M3 6h18M3 12h18M3 18h18",
  users:"M12 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 20v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3m2-15a3 3 0 0 1 0 6m1 3a4 4 0 0 1 3 4v2",
  chart:"M3 3v18h18M8 17v-5m5 5V7m5 10v-8",
  shield:"M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6ZM8 12l3 3 5-6",
  settings:"M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"
};
export type IconName=keyof typeof paths;
export function Icon({name}:{name:IconName}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paths[name]}/></svg>;
}