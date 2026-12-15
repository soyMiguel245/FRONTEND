/** Operaciones requeridas. El transporte y los DTO definitivos dependen de NestJS. */
export type Acceso =
  | {action:"login";username:string;password:string;captcha?:string;challengeId?:string}
  | {action:"logout"}
  | {action:"changePassword";current:string;password:string;confirm:string}
  | {action:"recovery-start";username:string;birthDate:string}
  | {action:"recovery-verify";requestId:string;code:string}
  | {action:"recovery-resend";requestId:string}
  | {action:"recovery-reset";requestId:string;password:string;confirm:string};

export interface ServicioAcceso {
  sesion():Promise<{usuarioId:string;rol:import("@/config/roles").RoleId;permisos:string[];vence:number} | null>;
  desafio():Promise<{challengeId:string;question:string}>;
  ejecutar(datos:Acceso):Promise<{ok:boolean;error?:string}>;
}

export type EstadoNota = "Borrador" | "En revisión" | "Observado" | "Publicado";
export type MarcaAsistencia = "Presente" | "Tardanza" | "Ausente" | "Justificado";
type Registro = {cargaId:string;estudianteId:string};
type Expediente = {id:string;estado:string;observacion?:string;respuesta?:string};
export interface ServicioAcademico {
  carga(periodo:string):Promise<{id:string;unidad:string;habilitada:boolean;matriculados:string[]}[]>;
  asistencia(registro:Registro & {fecha:string;estado:MarcaAsistencia}):Promise<void>;
  notas(registro:Registro & {ue1:number;ue2:number;final:number;cerrar:boolean}):Promise<{estado:EstadoNota;observacion?:string}>;
  publicadas(periodo:string):Promise<{unidad:string;nota:number}[]>;
  disponibilidad(dia:string,inicio:string,fin:string):Promise<void>;
  material(cargaId:string,titulo:string,archivo:File):Promise<string>;
  requisitos(periodo:string):Promise<{habilitado:boolean;pendientes:string[];maxCreditos:number}>;
  matricular(periodo:string,unidades:string[]):Promise<Expediente>;
  comprobante(solicitudId:string,operacion:string,fecha:string,importe:number,archivo:File):Promise<Expediente>;
  encuesta(periodo:string,respuestas:Record<string,string>):Promise<void>;
  tramite(datos:FormData):Promise<Expediente>;
  seguimiento(id:string):Promise<Expediente>;
  documento(id:string):Promise<Blob>;
}

// Identificadores opacos de los sistemas propietarios. No derivarlos del nombre visible.
export type Identidades = {
  usuarioId:string;rol:import("@/config/roles").RoleId;estudianteId:string;docenteId:string;
  programaId:string;periodoId:string;unidadId:string;matriculaId:string;cargaId:string;
  sesionId:string;asistenciaId:string;evaluacionId:string;calificacionId:string;
  expedienteId:string;documentoId:string;comprobanteId:string;cuponId:string;
};
export type Vinculo = Pick<Identidades,"programaId"|"periodoId"|"unidadId"|"docenteId"|"cargaId">;
export type Inscripcion = Vinculo & Pick<Identidades,"estudianteId"|"matriculaId">;
export type AsistenciaInstitucional = Inscripcion & Pick<Identidades,"sesionId"|"asistenciaId"> & {
  fecha:string;marca:MarcaAsistencia;version:number;
};
export type CalificacionInstitucional = Inscripcion & Pick<Identidades,"evaluacionId"|"calificacionId"> & {
  componente:"UE I"|"UE II"|"Final";valor:number|null;estado:EstadoNota;version:number;
};
export type Justificacion = Pick<AsistenciaInstitucional,"asistenciaId"|"estudianteId"|"sesionId"|"fecha"> & {
  expedienteId:string;motivo:string;documentos:string[];estado:"Presentada"|"Observada"|"Aceptada"|"Rechazada";resolucion?:string;
};
export type Beneficio = Pick<Identidades,"estudianteId"|"periodoId"|"expedienteId"> & {
  desde:string;hasta:string;porcentaje:number;estado:"Solicitado"|"Vigente"|"Vencido"|"Denegado";
};
export type Pago = Pick<Identidades,"cuponId"|"comprobanteId"|"documentoId"|"estudianteId"|"periodoId"> & {
  operacion:string;fecha:string;importeCentimos:number;moneda:"PEN";
  estado:"Presentado"|"Observado"|"Verificado"|"Rechazado";observacion?:string;
};
export type Derivacion = Pick<Identidades,"expedienteId"|"usuarioId"> & {
  origen:Identidades["rol"];destino:Identidades["rol"];fecha:string;motivo:string;version:number;plazo?:string;
};
export interface IntegracionInstitucional {
  convocatoriaPublica():Promise<{convocatoriaId:string;urlFicha:string;hasta:string}|null>;
  beneficios(estudianteId:string,periodoId:string):Promise<Beneficio[]>;
  consultarPago(cuponId:string):Promise<Pago|null>;
  consultarMatricula(matriculaId:string):Promise<{estado:"Prematrícula"|"En revisión"|"Observada"|"Confirmada"|"Denegada";fichaId?:string}>;
  justificaciones(asistenciaId:string):Promise<Justificacion[]>;
  movimientos(expedienteId:string):Promise<Derivacion[]>;
  notasVisibles(matriculaId:string):Promise<CalificacionInstitucional[]>;
}
