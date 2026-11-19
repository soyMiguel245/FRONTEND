/** Datos de DEMOSTRACIÓN extraídos de MiCAMPUS_Estudiante_Actualizado.html.
 * No utilizar como información institucional real. */
export const PERIODOS = ["2025-I", "2025-II", "2026-I", "2026-II", "2027-I", "2027-II"] as const;
export const CICLOS = ["I", "II", "III", "IV", "V", "VI"] as const;
export const NOMBRES_TRAMITE: Record<string, string> = {
  fut: "Formato Único de Trámite (FUT)",
  solicitud: "Solicitud académica general",
  descuento: "Solicitud de evaluación de descuento de matrícula",
  reincorporacion: "Solicitud de reincorporación",
  otro: "Otro trámite académico",
};
export type TramiteDemo = {
  tipo: string; periodo: string; fecha: string; asunto: string; estado: string;
  detalle?: string; archivos?: string[];
};
export const TRAMITES_INICIALES: TramiteDemo[] = [
  {fecha:"12/03/2025", periodo:"2025-I", tipo:"solicitud", asunto:"Constancia de estudios", estado:"Aceptado"},
  {fecha:"17/03/2025", periodo:"2025-I", tipo:"fut", asunto:"Rectificación de datos", estado:"Rechazado"},
  {fecha:"05/08/2025", periodo:"2025-II", tipo:"solicitud", asunto:"Constancia de matrícula", estado:"En evaluación"},
  {fecha:"08/08/2025", periodo:"2025-II", tipo:"descuento", asunto:"Evaluación de descuento de matrícula", estado:"Aceptado"},
];
const KEY="micampus-tramites-estudiante-v3";
export function leerTramites(): TramiteDemo[] {
  if (typeof window === "undefined") return [...TRAMITES_INICIALES];
  try {
    const raw=JSON.parse(localStorage.getItem(KEY) ?? "[]");
    const rows: TramiteDemo[]=Array.isArray(raw) ? raw.filter(x => x && typeof x === "object" && typeof x.periodo === "string" && typeof x.tipo === "string") : [];
    return [...TRAMITES_INICIALES,...rows];
  } catch { return [...TRAMITES_INICIALES]; }
}
export function guardarTramites(lista: TramiteDemo[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(lista)); return true; }
  catch { return false; }
}
export function statusClass(estado: string): string {
  if (["Pendiente","Aún no cursado","Sin presentar"].includes(estado)) return "unsubmitted";
  if (["En revisión","En evaluación"].includes(estado)) return "review";
  if (["Verificado","Aceptado","Aprobado"].includes(estado)) return "ok";
  if (["Corregir","Rechazado","Desaprobado"].includes(estado)) return "denied";
  return "info";
}
