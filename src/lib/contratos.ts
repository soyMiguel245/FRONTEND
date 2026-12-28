/** Operaciones requeridas. El transporte y los DTO definitivos dependen de NestJS. */
export type Acceso =
  | {action:"email-status"}
  | {action:"email-start";email:string;current:string}
  | {action:"email-confirm";code:string}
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

/** Propuesta V5. No asigna URLs ni habilita permisos en el adaptador local. */
export type CambioVersionado<T> = {id:string;version:number;datos:T};
export type ErrorServicio = {
  estado:400|401|403|404|409|413|422|429|503;
  mensaje:string; campos?:Record<string,string>; reintentarEn?:number;
};
export type CuentaInstitucional = {
  id:string;dni:string;rol:Identidades["rol"];estado:"Pendiente de activación"|"Activa"|"Inactiva"|"Bloqueada";
  correoVerificado:boolean;version:number;
};
export type PoliticaAcceso = {
  titular:{tipo:"rol";rol:Identidades["rol"]}|{tipo:"persona";usuarioId:string};
  menus:string[];operaciones:string[];
};
export type RegistroExterno = {
  periodoId:string;tipo:"Ingresantes"|"Matrícula"|"Calificaciones";registros:string[];
} & ({estado:"Preparación"}|{estado:"Observado";errores:string[]}|{estado:"Aceptado";acuseId:string;reporteId:string});
export type EventoInstitucional = {
  id:string;actorId:string;fecha:string;recursoId:string;accion:string;resultado:string;
};
export interface ServiciosV5 extends IntegracionInstitucional {
  cuenta(dni:string):Promise<CuentaInstitucional|null>;
  invitar(datos:{personaId:string;correo:string;rol:Identidades["rol"]}):Promise<CuentaInstitucional>;
  activar(invitacion:string,clave:string,confirmacion:string):Promise<void>;
  accesos(usuarioId:string):Promise<PoliticaAcceso>;
  actualizarAccesos(cambio:CambioVersionado<PoliticaAcceso>):Promise<void>;
  revocarSesiones(usuarioId:string):Promise<void>;
  perfil(id:string):Promise<{id:string;nombre:string;correoContacto:string;version:number}>;
  verificarCorreo(datos:Extract<Acceso,{action:"email-start"|"email-confirm"|"email-status"}>):Promise<{email?:string}>;
  oferta(periodoId:string,estudianteId:string):Promise<import("./oferta-matricula").OfertaMatricula>;
  solicitarMatricula(cambio:CambioVersionado<{periodoId:string;unidades:string[];documentos:string[];motivo?:string}>):Promise<Expediente>;
  corregirMatricula(cambio:CambioVersionado<{texto:string;documentos:string[]}>):Promise<Expediente>;
  acreditar(cambio:CambioVersionado<Pago>):Promise<Pago>;
  solicitarApoyo(cambio:CambioVersionado<{
    periodoId:string;matriculaId:string;tipoApoyoId:string;motivo:string;documentos:string[];
  }>):Promise<Expediente>;
  revisarPagoTramite(cambio:CambioVersionado<{expedienteId:string;ordenId:string;comprobanteId:string} & (
    {decision:"Verificar";operacion:string;importeCentimos:number} |
    {decision:"Observar";motivo:string;plazo:string}
  )>):Promise<Expediente>;
  subsanarExpediente(cambio:CambioVersionado<{motivo:string;documentos:string[]}>):Promise<Expediente>;
  guardarPeriodo(cambio:CambioVersionado<import("./periodos").CalendarioInstitucional>):Promise<import("./periodos").PeriodoConfigurado>;
  activarPeriodo(cambio:CambioVersionado<{periodoId:string}>):Promise<void>;
  entregarDocumento(cambio:CambioVersionado<{expedienteId:string;documentoId:string;referencia:string}>):Promise<Expediente>;
  marcarNotificacionesLeidas(ids:string[]):Promise<void>;
  resolverBeneficio(cambio:CambioVersionado<Beneficio>):Promise<Beneficio>;
  guardarAsistencia(datos:AsistenciaInstitucional[]):Promise<void>;
  guardarNotas(datos:CalificacionInstitucional[]):Promise<void>;
  adjuntar(expedienteId:string,archivo:File):Promise<{documentoId:string}>;
  derivar(cambio:Derivacion):Promise<Expediente>;
  registra(cambio:CambioVersionado<RegistroExterno>):Promise<RegistroExterno>;
  notificaciones():Promise<{id:string;fecha:string;texto:string;recursoId:string}[]>;
  reporte(periodoId:string,tipo:string,formato:"PDF"|"CSV"):Promise<Blob>;
  auditoria(desde:string,hasta:string):Promise<EventoInstitucional[]>;
}
