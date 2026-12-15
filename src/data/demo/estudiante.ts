/** Valores de ejemplo fieles al HTML de UI/UX. NO representan datos institucionales. */
export const PERIODOS = ["2025-I", "2025-II", "2026-I", "2026-II", "2027-I", "2027-II"] as const;
export const CICLOS = ["I", "II", "III", "IV", "V", "VI"] as const;
export type Periodo = (typeof PERIODOS)[number];
export const periodoOpciones = PERIODOS.map((periodo, i) => ({ periodo, ciclo: CICLOS[i], label: `Ciclo ${CICLOS[i]} · ${periodo}` }));

export const PERSONAL = [
  ["Nombre completo", "VALERIA QUISPE HUAMÁN"],
  ["Documento", "12345678"],
  ["Fecha de nacimiento", "06/03/2006"],
  ["Sexo", "Femenino"],
  ["Edad", "20 años"],
  ["Estado civil", "Soltera"],
] as const;

export const ACADEMICA = [
  ["Programa de estudios", "Arquitectura de Plataformas y Servicios de TI"],
  ["Plan de estudios", "Plan 2024 (2024–2026)"],
  ["Periodo académico", "2026-2 - CICLO IV"],
  ["Condición académica", "Regular"],
  ["Institución", "IESTP Pampas – Tayacaja"],
] as const;

export type Contacto = { email: string; telefono: string; direccion: string };
export const CONTACTO_INICIAL: Contacto = {
  email: "valeria.qu144@correo.edu.pe", telefono: "900123456", direccion: "Pampas, Tayacaja",
};

export type Socio = {
  familia: string; integrantes: string; vivienda: string; servicios: string;
  sostenimiento: string; cse: string; sisfoh: string;
};
export const SOCIO_INICIAL: Socio = {
  familia: "Vive con su familia", integrantes: "5", vivienda: "Vivienda familiar",
  servicios: "Agua, electricidad e internet", sostenimiento: "Apoyo familiar",
  cse: "No consignada", sisfoh: "",
};

export const OPCIONES_FAMILIA = ["Vive con su familia", "Vive con familiares", "Vive de forma independiente", "Otra situación"];
export const OPCIONES_VIVIENDA = ["Vivienda familiar", "Vivienda propia", "Alquilada", "Prestada", "Otra situación"];
export const OPCIONES_SOSTENIMIENTO = ["Apoyo familiar", "Trabajo propio", "Beca", "Apoyo familiar y trabajo", "Otro"];
export const OPCIONES_CSE = ["No consignada", "No pobre", "Pobre", "Pobre extremo"];

export function cicloDe(periodo: Periodo) { return CICLOS[PERIODOS.indexOf(periodo)]; }
