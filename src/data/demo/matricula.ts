export const PERIODO_MATRICULA = "2026-II";
export const IMPORTE_MATRICULA = 120;
export const LIMITE_CREDITOS = 24;
export const CREDITOS_CICLO_IV = [3, 2, 2, 4, 2, 3, 3, 2] as const;
export const ENCUESTAS = [
  { id: "bienestar", titulo: "Encuesta de Bienestar Estudiantil – inicio de ciclo", fecha: "05/11/2026", obligatoria: true },
  { id: "aniversario", titulo: "Encuesta de satisfacción – aniversario institucional", fecha: "19/11/2026", obligatoria: false },
] as const;

export type EncuestaId = (typeof ENCUESTAS)[number]["id"];
export type Cupon = { codigo: string; importe: number; descuento: number };
export type Calendario = {inicio:string;fin:string;extraInicio:string;extraFin:string};
export type MatriculaDemo = {
  oferta?:import("@/lib/oferta-matricula").OfertaMatricula;
  motivoAdelanto?:string;
  documentosIngreso?:import("@/lib/academico").Adjunto[];
  observacion?:{motivo:string;plazo:string};
  historial?:import("@/lib/academico").Cambio[];
  correcciones?:import("@/lib/academico").Adjunto[];
  calendario?:Calendario;
  autorizacion?:{periodo:string;porcentaje:number;vence:string;expediente:string};
  autorizadoExtra?:boolean;
  antecedentes?:{periodo:string;ciclo:string;referencia:string;unidades:string}[];
  encuestas: Partial<Record<EncuestaId, string[]>>;
  seleccion: string[];
  paso?: number;
  beneficio?: string;
  codigoHermano?: string;
  declaracionAceptada?: boolean;
  cupon?: Cupon;
  comprobante?: {operacion:string;archivo:string;observacion?:string};
};
export const MATRICULA_INICIAL: MatriculaDemo = { encuestas: {}, seleccion: [] };
