import { notaFinal, type Ciclo } from "@/data/demo/academicos";

const iconos = {
  ok: "M8 12l2.5 2.5L16 9",
  denied: "m9 9 6 6m0-6-6 6",
  available: "M8 12l2.5 2.5L16 9",
  locked: "M8 10V7a4 4 0 0 1 8 0v3 M5 10h14v11H5z",
};

export function CondicionCurso({ ciclo, indice }: { ciclo: Ciclo; indice: number }) {
  const nota = notaFinal(ciclo, indice);
  const estado = nota !== undefined ? (nota >= 13 ? "ok" : "denied") : ciclo === "IV" ? "available" : "locked";
  const texto = { ok: "Aprobado", denied: "Desaprobado", available: "Disponible", locked: "Bloqueado" }[estado];

  return <span className={`mc-unit-state mc-unit-${estado}`}>
    <span className="mc-unit-symbol" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {estado !== "locked" && <circle cx="12" cy="12" r="10" />}
        <path d={iconos[estado]} />
      </svg>
    </span>{texto}
  </span>;
}
