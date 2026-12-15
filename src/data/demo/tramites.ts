/** Datos de DEMOSTRACIÓN extraídos de MiCAMPUS_Estudiante_Actualizado.html.
 * No utilizar como información institucional real. */
export const PERIODOS = ["2025-I", "2025-II", "2026-I", "2026-II", "2027-I", "2027-II"] as const;
export const CICLOS = ["I", "II", "III", "IV", "V", "VI"] as const;
export const NOMBRES_TRAMITE: Record<string, string> = {
  consulta: "Consulta académica",
  revision: "Revisión de calificación",
  justificacion: "Justificación de inasistencia",
  fut: "Formato Único de Trámite (FUT)",
  solicitud: "Solicitud académica general",
  descuento: "Solicitud de evaluación de descuento de matrícula",
  reincorporacion: "Solicitud de reincorporación",
  otro: "Otro trámite académico",
};
export type TramiteDemo = {
  tipo: string; periodo: string; fecha: string; asunto: string; estado: string;
  expediente?: string; area?: string; respuesta?: string; observacion?: string; detalle?: string; archivos?: string[];
};
export const ASUNTO_FUT_ECONOMICO = "Descuento por situación económica";
export const TRAMITES_INICIALES: TramiteDemo[] = [
  {fecha:"12/03/2025", periodo:"2025-I", tipo:"solicitud", asunto:"Constancia de estudios", estado:"Aceptado"},
  {fecha:"17/03/2025", periodo:"2025-I", tipo:"fut", asunto:"Rectificación de datos", estado:"Rechazado", observacion:"Falta el documento de sustento.", respuesta:"Presenta un nuevo FUT con el documento adjunto."},
  {fecha:"05/08/2025", periodo:"2025-II", tipo:"solicitud", asunto:"Constancia de matrícula", estado:"En evaluación"},
  {fecha:"08/08/2025", periodo:"2025-II", tipo:"descuento", asunto:"Evaluación de descuento de matrícula", estado:"Aceptado"},
  {fecha:"15/08/2025", periodo:"2025-II", tipo:"reincorporacion", asunto:"Solicitud de reincorporación", estado:"Aceptado"},
  {fecha:"12/03/2026", periodo:"2026-I", tipo:"fut", asunto:"Solicitud de revisión de calificación", estado:"Rechazado"},
  {fecha:"05/11/2026", periodo:"2026-II", tipo:"fut", asunto:ASUNTO_FUT_ECONOMICO, estado:"Aceptado"},
];
export function statusClass(estado: string): string {
  if (["Pendiente","Aún no cursado","Sin presentar"].includes(estado)) return "unsubmitted";
  if (["En revisión","En evaluación"].includes(estado)) return "review";
  if (["Verificado","Aceptado","Aprobado"].includes(estado)) return "ok";
  if (["Corregir","Rechazado","Desaprobado"].includes(estado)) return "denied";
  return "info";
}

export const catalogoTramites = [
  {"nombre":"Constancia de notas","ruta":["Secretaría Académica","Caja","Secretaría Académica"],"req":"Periodo o ciclo solicitado","campo":"Periodo / ciclo","adjunto":false},
  {"nombre":"Certificado de estudios","ruta":["Secretaría Académica","Caja","Dirección General","Secretaría Académica"],"req":"Fotografía y documentación requerida","campo":"Periodos solicitados","adjunto":true},
  {"nombre":"Certificado modular","ruta":["Secretaría Académica","Caja","Unidad Académica","Dirección General","Secretaría Académica"],"req":"Módulo formativo y acreditación de EFSRT","campo":"Módulo formativo","adjunto":false},
  {"nombre":"Constancia de idiomas","ruta":["Secretaría Académica","Unidad Académica","Caja","Secretaría Académica"],"req":"Acreditación del idioma; revisión del área competente","campo":"Idioma y acreditación","adjunto":true},
  {"nombre":"Constancia de no adeudo","ruta":["Secretaría Académica","Caja","Secretaría Académica"],"req":"Verificación de obligaciones pendientes","campo":"Finalidad de la constancia","adjunto":false},
  {"nombre":"Rectificación de datos","ruta":["Secretaría Académica"],"req":"DNI o partida que sustente el cambio","campo":"Dato actual y dato correcto","adjunto":true},
  {"nombre":"Convalidación","ruta":["Secretaría Académica","Unidad Académica","Dirección General","Secretaría Académica"],"req":"Certificado de estudios y sílabos","campo":"Unidades cuya equivalencia solicita","adjunto":true},
  {"nombre":"Reserva de matrícula","ruta":["Secretaría Académica","Dirección General","Secretaría Académica"],"req":"Solicitud y sustento","campo":"Periodo solicitado","adjunto":true},
  {"nombre":"Licencia de estudios","ruta":["Secretaría Académica","Dirección General","Secretaría Académica"],"req":"Solicitud y sustento","campo":"Periodo y duración","adjunto":true},
  {"nombre":"Reincorporación","ruta":["Secretaría Académica","Dirección General","Secretaría Académica"],"req":"Antecedente de reserva o licencia, periodo y sustento","campo":"Periodo de reincorporación","adjunto":true},
  {"nombre":"Retiro voluntario","ruta":["Secretaría Académica","Dirección General","Secretaría Académica"],"req":"Solicitud y motivo de retiro","campo":"Periodo y alcance del retiro","adjunto":false},
  {"nombre":"Traslado interno","ruta":["Secretaría Académica","Unidad Académica","Caja","Dirección General","Secretaría Académica"],"req":"Requisitos de traslado y antecedentes académicos","campo":"Programa de destino","adjunto":true},
  {"nombre":"Traslado externo","ruta":["Secretaría Académica","Unidad Académica","Caja","Dirección General","Secretaría Académica"],"req":"Requisitos de traslado y antecedentes académicos","campo":"Institución y programa de destino","adjunto":true},
  {"nombre":"Apoyo económico","ruta":["Bienestar Estudiantil"],"req":"FUT y sustento de la situación económica","campo":"Situación económica y beneficio solicitado","adjunto":true},
  {"nombre":"Matrícula extemporánea","ruta":["Secretaría Académica"],"req":"Calendario académico y justificación","campo":"Motivo de matrícula fuera del plazo regular","adjunto":false},
  {"nombre":"Subsanación de unidades desaprobadas","ruta":["Unidad Académica","Secretaría Académica"],"req":"Unidad desaprobada y verificación de oferta / créditos","campo":"Unidad didáctica y periodo","adjunto":false},
  {"nombre":"Prácticas preprofesionales (EFSRT)","ruta":["Unidad Académica","Docente","Secretaría Académica"],"req":"Condición académica, sede, plan de actividades y evidencias","campo":"Módulo, sede y actividades","adjunto":true},
  {"nombre":"Titulación","ruta":["Secretaría Académica","Caja","Dirección General","Unidad Académica","Dirección General","Secretaría Académica"],"req":"Egreso, módulos, EFSRT, idioma, no adeudo y modalidad","campo":"Modalidad de titulación","adjunto":true},
  {"nombre":"Consulta académica","ruta":["Secretaría Académica"],"req":"Indicar el motivo de la consulta","campo":"Asunto de consulta","adjunto":false},
  {"nombre":"Consulta de pagos","ruta":["Caja"],"req":"Identificar el concepto o recibo","campo":"Concepto / referencia","adjunto":false},
  {"nombre":"Consulta de bienestar","ruta":["Bienestar Estudiantil"],"req":"Indicar el motivo de la consulta","campo":"Asunto de consulta","adjunto":false}
];
