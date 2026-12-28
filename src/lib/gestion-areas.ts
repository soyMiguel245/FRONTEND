import {filasCaja, gestionarCaja, type Jornada} from "./jornadas";
import { catalogoAreas } from "@/data/demo/catalogo-areas";
import { carga, periodo } from "@/data/demo/docente";
import {restriccionApoyo} from "./tramites";
import { periodoAplicable, restriccionExtra } from "@/data/demo/periodo";
import { PERSONAL } from "@/data/demo/estudiante";
export type PerfilArea = { nombre: string; correo: string; telefono: string };
type Ingresante = {
  correo:string;
  nacimiento:string;
  dni: string;
  nombre: string;
  programa: string;
  referencia: string;
};
import type { DatosPortal, Adjunto } from "./academico";
import { fechaLocal, fechaValida } from "./academico";
import {
  descuentoVigente,
  requisitos,
  seleccionValida,
} from "@/data/demo/periodo";
import { ENCUESTAS, IMPORTE_MATRICULA, PERIODO_MATRICULA } from "@/data/demo/matricula";
import { catalogoTramites } from "@/data/demo/tramites";
import { permitted, roles } from "@/config/roles";

const tramitesConEntrega = new Set([
  "Constancia de notas","Certificado de estudios","Certificado modular","Constancia de idiomas",
  "Constancia de no adeudo","Convalidación","Reserva de matrícula","Licencia de estudios","Reincorporación",
  "Retiro voluntario","Traslado interno","Traslado externo","Prácticas preprofesionales (EFSRT)","Titulación"
]);

export type Area = "secretary" | "cash" | "well";
export type Fila = {
  id: string;
  vista: string;
  periodo?: string;
  titulo: string;
  detalle: string;
  estado: string;
  acciones: string[];
  archivos?: Adjunto[];
};
export type Movimiento = {
  jornada:string;
  manual:boolean;
  origen?:string;
  reembolso?:{egreso:string;motivo:string;archivo:Adjunto};
  anulado?:{motivo:string;archivo:Adjunto;correccion?:string;devolucion?:string};
  tipo: "Ingreso" | "Egreso";
  referencia: string;
  concepto: string;
  centimos: number;
  fecha: string;
};
export type Libro = {
  jornadas?:Jornada[];
  exoneraciones?:{dni:string;ficha:string;motivo:string;sustento:string;fecha:string;usuario:string;aprobada:boolean}[];
  pagosTramite?: { expediente: string; recibo: string; centimos: number; fecha: string }[];
  version: number;
  movimientos: Movimiento[];
  perfiles?: Partial<Record<Area, PerfilArea>>;
  ingresantes?: Ingresante[];
  revisionHogar?: string;
  registros?: Fila[];
  acuses?: {registro:string;estado:string;detalle:string}[];
};
export type Contexto = { usuario?:string; cursos?:typeof carga; est: DatosPortal; doc: DatosPortal; libro: Libro };
export type Resultado = {
  identidad?:{nombre:string;documento:string};
  cursos?:{id:string;unidad:string;apertura:string;cierre:string}[];
  resultados?:{alumno:string;unidad:string;final:string;estado:string}[];
  comunicados?:import("./gestion").Comunicado[];
  curricular?: Pick<import("./gestion").DatosGestion, "unidades" | "versiones">;
  version: string;
  filas: Fila[];
  calendario?: import("@/data/demo/matricula").Calendario;
  cierres?: Record<string, string>;
  perfil?: PerfilArea;
  saldo?: number;
  ingresos?: number;
  egresos?: number;
};

export function consultar(rol: Area, { est, doc, libro }: Contexto): Resultado {
  const filas: Fila[] = [];
  const perfil = libro.perfiles?.[rol];
  const version = [est.version, doc.version, libro.version].join("-");
  const m = est.matricula;
  const observada=m.observacion;
  const pago = est.recibos.find(
    (r) => r.verificacion && r.cupon === m.cupon?.codigo,
  );
  const area = rol === "cash" ? "Caja" : roles[rol].label;
  for (const c of est.casos.filter((x) => x.area === area)) {
    filas.push({
      id: c.id,
      vista: "workflows",
      titulo: c.tipo,
      detalle: [
        c.asunto,
        c.detalle,
        ...c.historial.map((h) => h.fecha + " · " + h.texto),
      ].join(" · "),
      estado: c.estado,
      archivos: c.entrega?[...c.documentos,c.entrega]:c.documentos,
      acciones:
        c.estado === "En evaluación" ? ["Aceptar", "Observar", "Rechazar"] :
        rol==="secretary" && c.estado==="Aceptado" && !c.entrega && tramitesConEntrega.has(c.tipo) ? ["Entregar PDF"] : [],
    });
  }
  for(const e of libro.exoneraciones??[]){
    filas.push({id:e.ficha,vista:rol==="cash"?"payments":rol==="secretary"?"students":"workflows",
      titulo:"Exoneración de admisión",estado:e.aprobada?"Exoneración aprobada":"No procede · debe pagar",
      detalle:[e.dni,e.fecha,...(rol==="well"?[e.motivo,e.sustento,e.usuario]:[])].join(" · "),acciones:[]});
  }
  if((rol==="secretary" || rol==="cash") && m.autorizacion){
    const b=m.autorizacion;
    filas.push({vista:rol==="cash"?"payments":"enroll",id:b.expediente,titulo:"Beneficio autorizado por Bienestar",
      detalle:[b.periodo,b.porcentaje+" %","Hasta "+b.vence].join(" · "),
      estado:b.vence>=fechaLocal() && b.periodo===periodo?"Vigente":"Vencido",acciones:[]});
  }
  if (rol === "secretary") {
    filas.push({
      id: PERSONAL[1][1],
      vista: "students",
      titulo: PERSONAL[0][1],
      detalle:
        "Arquitectura de Plataformas y Servicios de TI · " +
        (m.seleccion.join(", ") || "Sin unidades seleccionadas"),
      estado: observada ? (observada.plazo<fechaLocal()?"Anulada por vencimiento":"Observada") : est.confirmacion ? "Matriculado" : "Activo",
      acciones: [],
    });
    for (const x of libro.ingresantes ?? [])
      filas.push({
        id: x.dni,
        vista: "students",
        titulo: x.nombre,
        detalle: x.programa + " · "+x.correo+" · Acta " + x.referencia,
        estado: "Registrado",
        acciones: [],
      });
    for(const x of libro.ingresantes??[])filas.push({
      id:"Ingreso-"+x.dni,periodo:PERIODO_MATRICULA,vista:"registry",titulo:"Ingresantes",
      detalle:[PERIODO_MATRICULA,x.programa,x.referencia].join(" · "),
      estado:"Pendiente de acuse de REGISTRA",acciones:[]
    });
    filas.push(...(libro.registros ?? []).map(r=>({...r})));
    for(const fila of filas.filter(f=>f.vista==="registry")){
      const eventos=libro.acuses?.filter(a=>a.registro===fila.id)??[];
      for(const evento of eventos){
        fila.estado=evento.estado;
        fila.detalle+=" · "+evento.detalle;
      }
      fila.acciones=["Registrar recepción","Registrar errores","Anotar confirmación"];
    }
    for (const a of m.antecedentes ?? [])
      filas.push({
        id: a.periodo,
        vista: "students",
        titulo: "Antecedente · " + PERSONAL[0][1],
        detalle: "Ciclo " + a.ciclo + " · " + a.unidades + " · " + a.referencia,
        estado: "Histórico",
        acciones: [],
      });
    const faltan = requisitos(
      fechaLocal(),
      !!m.encuestas.bienestar,
      periodoAplicable(m),
    )
      .filter((r) => !r.ok)
      .map((r) => r.nombre);
    if (!seleccionValida(m.seleccion,m)) faltan.push("Selección de unidades");
    if (!pago) faltan.push("Acreditación de Caja");
    if (pago && m.cupon && pago.importe!==IMPORTE_MATRICULA-descuentoVigente(
      m.beneficio??"",m.codigoHermano??"",fechaLocal(),periodoAplicable(m)
    )) faltan.push("Revisar vigencia del beneficio e importe");

    filas.push({
      id: "MAT-01",
      vista: "enroll",
      titulo: m.cupon?.codigo ?? "Matrícula",
      archivos: [...m.documentosIngreso??[],...m.correcciones??[]],
      detalle: [est.confirmacion, ...faltan, m.oferta?.modalidad,m.motivoAdelanto,m.seleccion.join(", "), ...(m.historial??[]).map(h=>h.fecha+" · "+h.actor+" · "+h.texto)].filter(Boolean).join(" · "),
      estado: est.confirmacion && !pago && est.recibos.some(r=>r.devolucion)?"Confirmada · revisar devolución":
        observada ? (observada.plazo<fechaLocal()?"Anulada por vencimiento":"Observada") : est.confirmacion
        ? "Confirmada"
        : faltan.length
          ? "Pendiente"
          : "Conforme",
      acciones:
        !est.confirmacion && !observada && !faltan.length ? ["Confirmar matrícula","Observar"] : [],
    });
    for (const [id, a] of Object.entries(doc.actas)) {
      if (a.estado === "Borrador") continue;
      filas.push({
        id,
        vista: "records",
        titulo: "Acta " + id,
        detalle: [
          a.referencia,
          a.observacion,
          ...Object.entries(a.notas).map(
            ([al, n]) =>
              al +
              " · UE I " +
              n.ue1 +
              " · UE II " +
              n.ue2 +
              " · Final " +
              n.final,
          ),
        ]
          .filter(Boolean)
          .join(" / "),
        estado: a.estado,
        acciones: a.estado === "En revisión" ? ["Publicar", "Observar"] : [],
      });
    }
  }
  if (rol === "well") {
    for (const e of ENCUESTAS) {
      const resp = m.encuestas[e.id];
      filas.push({
        id: e.id,
        vista: "surveys",
        titulo: e.titulo,
        detalle: resp
          ? resp.join(" · ") +
            (e.id === "bienestar" && est.revisionEncuesta
              ? " · " + est.revisionEncuesta
              : "")
          : e.fecha,
        estado: resp
          ? e.id === "bienestar" && est.revisionEncuesta
            ? "Revisada"
            : "Completada"
          : "Pendiente",
        acciones:
          resp && e.id === "bienestar" && !est.revisionEncuesta
            ? ["Registrar revisión"]
            : [],
      });
    }
    if (est.hogar)
      filas.push({
        id: "hogar",
        vista: "socio",
        titulo: "Revisión de información familiar",
        detalle: libro.revisionHogar || "Pendiente de revisión",
        estado: libro.revisionHogar ? "Revisada" : "Pendiente",
        acciones: ["Revisar sustento"],
      });
    for (const [id, valor] of Object.entries(est.hogar ?? {}))
      filas.push({
        id,
        vista: "socio",
        titulo: id,
        detalle: String(valor),
        estado: "Registrado",
        acciones: [],
        archivos: id === "sisfoh" && est.sustento ? [est.sustento] : [],
      });
    filas.push({
      id: "REQ",
      vista: "requirements",
      titulo: "Encuesta obligatoria",
      detalle: est.revisionEncuesta || "Encuesta de inicio de ciclo",
      estado: m.encuestas.bienestar ? "Cumple" : "Pendiente",
      acciones: [],
    });
  }
  if (rol === "cash") {
    if (m.cupon)
      filas.push({
        id: m.cupon.codigo,
        vista: "payments",
        titulo: "Cupón de matrícula",
        detalle:
          "S/ " + m.cupon.importe + " · Descuento S/ " + m.cupon.descuento,
        estado: pago ? "Acreditado" : "Pendiente",
        acciones: [],
      });
    for (const r of est.recibos)
      filas.push({
        id: r.id,
        vista: "payments",
        titulo: r.operacion,
        detalle: [
          r.cupon,
          r.fecha,
          "S/ " + r.importe,
          r.observacion,
          r.verificacion,
        ]
          .filter(Boolean)
          .join(" · "),
        archivos: [r.documento],
        estado: r.devolucion?"Devuelto":r.verificacion
          ? "Verificado"
          : r.observacion
            ? "Observado"
            : r === est.recibos[0]
              ? "En revisión"
              : "Reemplazado",
        acciones:
          r.verificacion && libro.movimientos.some(x=>x.referencia===r.verificacion && !x.reembolso)
            ? ["Devolver pago acreditado"]
            : !pago && !r.observacion && r === est.recibos[0]
            ? ["Acreditar", "Observar"]
            : [],
      });
    filas.push(...filasCaja(libro));
    let ingresos = 0,
      egresos = 0;
    for (const x of libro.movimientos) {
      if (!x.anulado || x.anulado.devolucion) {
        if (x.tipo === "Ingreso") ingresos += x.centimos;
        else egresos += x.centimos;
      }
      filas.push({
        id: x.referencia,
        vista: "movements",
        titulo: x.tipo,
        detalle:
          [x.jornada,x.reembolso?.motivo,x.reembolso?.egreso,x.origen && "Recibo original "+x.origen,x.anulado?.motivo,x.anulado?.correccion,x.anulado?.devolucion,x.concepto].filter(Boolean).join(" · ") +
          " · " +
          x.fecha +
          " · S/ " +
          (x.centimos / 100).toFixed(2),
        estado:x.reembolso?"Devuelto":x.anulado?.devolucion?"Devuelto":x.anulado?.correccion?"Corregido":x.anulado?"Anulado":"Registrado",
        archivos:x.reembolso?[x.reembolso.archivo]:x.anulado?[x.anulado.archivo]:[],
        acciones:x.manual && libro.jornadas?.some(j=>j.id===x.jornada && j.contado===undefined)
          ? !x.anulado?["Anular recibo"]:x.tipo==="Ingreso" && !x.anulado.correccion && !x.anulado.devolucion
            ? ["Corregir recibo","Registrar devolución"]:[]
          :[],
      });
    }
    return {
      version,
      filas,
      perfil,
      ingresos: ingresos / 100,
      egresos: egresos / 100,
      saldo: (ingresos - egresos) / 100,
    };
  }
  if (rol === "secretary")
    return {
      version,
      filas,
      perfil,
      calendario: m.calendario,
      cierres: doc.cierres,
    };
  return { version, filas, perfil };
}

export function registrar(rol: Area, ctx: Contexto, form: FormData, documento?:Adjunto) {
  const { est, doc, libro } = ctx;
  const actual = consultar(rol, ctx);
  const campo = (k: string) => String(form.get(k) ?? "").trim();
  const referencia = campo("referencia"),
    accion = campo("accion"),
    id = campo("id"),
    fecha = fechaLocal();
  if (campo("version") !== actual.version)
    throw Error("Datos desactualizados. Pulsa Actualizar.");
  if (accion === "Guardar perfil") {
    const nombre = campo("nombre"),
      correo = campo("correo"),
      telefono = campo("telefono");
    if (
      !nombre ||
      nombre.length > 90 ||
      correo.length > 120 ||
      (correo && !/^[^@\s]+@[^@\s]+[.][^@\s]+$/.test(correo)) ||
      (telefono && !/^[+0-9 ()-]{7,18}$/.test(telefono))
    )
      throw Error("Revisa los datos personales.");
    libro.perfiles ??= {};
    libro.perfiles[rol] = { nombre, correo, telefono };
    libro.version++;
    return;
  }
  if (rol === "secretary" && accion === "Calendario") {
    const [inicio, fin, extraInicio, extraFin] = [
      "inicio",
      "fin",
      "extraInicio",
      "extraFin",
    ].map(campo);
    if (
      ![inicio, fin, extraInicio, extraFin].every(fechaValida) ||
      !(inicio <= fin && fin < extraInicio && extraInicio <= extraFin)
    )
      throw Error("Revisa el orden de las cuatro fechas.");
    est.matricula.calendario = { inicio, fin, extraInicio, extraFin };
    est.version++;
    return;
  }
  if (rol === "secretary" && accion === "Cierre") {
    const curso = (ctx.cursos ?? carga).find((x) => x.id === campo("curso")),
      dia = campo("dia");
    if (
      !curso ||
      !fechaValida(dia) ||
      dia < curso.apertura ||
      doc.actas[curso.id]?.estado === "Publicado"
    )
      throw Error("Fecha inválida o acta publicada.");
    doc.cierres ??= {};
    doc.cierres[curso.id] = dia;
    doc.version++;
    return;
  }
  if(rol==="cash" && ["Abrir caja","Cerrar caja","Registrar depósito","Informar diferencia","Conciliar"].includes(accion)){
    if(referencia.length>240)throw Error("Motivo demasiado largo.");
    return gestionarCaja(libro,form,fecha,ctx.usuario??"Caja",documento);
  }
  if (!referencia || referencia.length > 240)
    throw Error("Escribe una referencia o motivo válido.");
  if (rol === "secretary" && accion === "Antecedente") {
    const anterior = campo("periodo"),
      ciclo = campo("ciclo"),
      unidades = campo("unidades");
    if (
      !/^[0-9]{4}-[12]$/.test(anterior) ||
      anterior >= periodo.replace("-II", "-2") ||
      est.matricula.antecedentes?.some((a) => a.periodo === anterior) ||
      !["I", "II", "III", "IV", "V", "VI"].includes(ciclo) ||
      !unidades ||
      unidades.length > 700
    )
      throw Error("Revisa periodo anterior, duplicados, ciclo y unidades.");
    est.matricula.antecedentes ??= [];
    est.matricula.antecedentes.push({
      periodo: anterior,
      ciclo,
      unidades,
      referencia,
    });
    est.version++;
    return;
  }
  if(rol==="well" && accion==="Evaluar exoneración"){
    const dni=campo("dni"), ficha=campo("ficha").toUpperCase(), sustento=campo("sustento"), decision=campo("decision");
    if(!/^\d{8}$/.test(dni) || !ficha || ficha.length>80 || !sustento || sustento.length>240 ||
      !["Aprobar","Rechazar"].includes(decision))throw Error("Revisa DNI, ficha, documentos y decisión.");
    if(libro.exoneraciones?.some(e=>e.ficha===ficha))throw Error("La ficha ya tiene decisión.");
    libro.exoneraciones??=[];
    libro.exoneraciones.unshift({dni,ficha,motivo:referencia,sustento,fecha,usuario:ctx.usuario??"Bienestar",aprobada:decision==="Aprobar"});
    libro.version++;
    return;
  }
  if (rol === "secretary" && accion === "Registrar ingresante") {
    const dni = campo("dni"),
      programa = campo("programa"),
      nombre = campo("nombre");
    if (
      !/^[0-9]{8}$/.test(dni) ||
      actual.filas.some((x) => x.vista === "students" && x.id === dni)
    )
      throw Error("DNI inválido o ya registrado.");
    if (
      !nombre ||
      nombre.length > 90 ||
      !Object.hasOwn(catalogoAreas, programa)
    )
      throw Error("Revisa el nombre y el programa.");
    libro.ingresantes ??= [];
    const correo=campo("institucional").toLowerCase(), nacimiento=campo("nacimiento");
    if(!fechaValida(nacimiento) || nacimiento>=fecha || correo.length>120 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo) ||
      libro.ingresantes.some(i=>i.correo===correo))throw Error("Revisa la fecha de nacimiento y el correo institucional único.");
    libro.ingresantes.push({ dni, programa, nombre, referencia,correo,nacimiento });
    libro.version++;
    return;
  }
  const f = actual.filas.find(
    (x) => x.id === id && x.acciones.includes(accion),
  );
  if(rol==="cash" && accion==="Anular recibo" && f){
    const m=libro.movimientos.find(x=>x.referencia===id && x.manual && !x.anulado);
    if(!m || !documento)throw Error("Adjunta el sustento de la anulación.");
    m.anulado={archivo:documento,motivo:[referencia,ctx.usuario??"Caja",new Date().toISOString()].join(" · ")};
    libro.version++;
    return;
  }
  function movimiento(tipo: Movimiento["tipo"], centimos: number) {
    if (
      !Number.isSafeInteger(centimos) ||
      centimos <= 0 ||
      libro.movimientos.some(
        (x) => x.referencia.toUpperCase() === referencia.toUpperCase(),
      )
    )
      throw Error("Importe inválido o referencia duplicada.");
    const manual = !["Acreditar","Registrar devolución","Devolver pago acreditado"].includes(accion),
      concepto = tipo==="Egreso" && !manual?"Devolución · "+campo("motivo"):manual ? campo("concepto") : "Matrícula",
      dia = manual ? campo("fecha") : fecha;
    if (!concepto || concepto.length > 120 || !fechaValida(dia) || dia > fecha)
      throw Error("Revisa concepto y fecha del movimiento.");
    const jornada=libro.jornadas?.find(j=>j.contado===undefined);
    if(!jornada)throw Error("Abre una jornada de caja primero.");
    if(/^J-\d+$/i.test(referencia))throw Error("Referencia reservada para jornadas.");
    libro.movimientos.unshift({
      jornada:jornada.id,manual,
      origen:accion==="Devolver pago acreditado"?est.recibos.find(r=>r.id===id)?.verificacion:["Corregir recibo","Registrar devolución"].includes(accion)?id:undefined,
      tipo,
      centimos,
      referencia,
      fecha: dia,
      concepto,
    });
    libro.version++;
  }
  if(rol==="cash" && f?.vista==="payments" && accion==="Devolver pago acreditado"){
    const r=est.recibos.find(x=>x.id===id);
    const ingreso=libro.movimientos.find(x=>x.referencia===r?.verificacion && x.tipo==="Ingreso" && !x.manual);
    const jornada=libro.jornadas?.find(j=>j.id===ingreso?.jornada);
    const motivo=campo("motivo");
    if(!r?.verificacion || r.devolucion || !ingreso || ingreso.reembolso || !jornada ||
      ingreso.centimos!==Math.round(r.importe*100) || est.matricula.cupon?.codigo!==r.cupon ||
      !documento || !motivo || !campo("constancia") || campo("constancia").length>120)
      throw Error("Verifica el pago, el motivo, el sustento y la constancia firmada.");
    if(jornada.deposito)throw Error("Pago depositado: el egreso queda bloqueado porque no hay una autorización institucional verificable.");
    const recibo=r.verificacion;
    movimiento("Egreso",ingreso.centimos);
    ingreso.reembolso={egreso:referencia,archivo:documento,
      motivo:[motivo,campo("constancia"),fecha,ctx.usuario??"Caja"].join(" · ")};
    r.devolucion={recibo,egreso:referencia,fecha};
    delete r.verificacion;
    r.observacion="Devuelto · "+recibo+" · Egreso "+referencia;
    (est.matricula.historial??=[]).push({actor:"Caja",fecha,texto:r.observacion+
      (est.confirmacion?" · Revisar matrícula confirmada en Secretaría":" · Acreditación pendiente")});
    est.version++;
    return;
  }
  if(rol==="cash" && f && (accion==="Corregir recibo" || accion==="Registrar devolución")){
    const original=libro.movimientos.find(x=>x.referencia===id);
    if(!original?.anulado)throw Error("Selecciona un recibo anulado.");
    if(accion==="Registrar devolución"){
      if(!campo("motivo"))throw Error("Indica la constancia firmada.");
      movimiento("Egreso",original.centimos);
      original.anulado.devolucion=referencia;
    }else{
      if(!/^\d{1,9}([.]\d{1,2})?$/.test(campo("importe")))throw Error("Importe inválido.");
      movimiento("Ingreso",Math.round(Number(campo("importe"))*100));
      original.anulado.correccion=referencia;
    }
    return;
  }
  if (rol === "cash" && (accion === "Ingreso" || accion === "Egreso")) {
    if (!/^\d{1,9}([.]\d{1,2})?$/.test(campo("importe")))
      throw Error("Importe inválido.");
    movimiento(accion, Math.round(Number(campo("importe")) * 100));
    return;
  }
  if (!f) throw Error("Operación no permitida.");
  const cambio = {
    actor: roles[rol].label,
    fecha,
    texto: accion + " · " + referencia,
  };
  function anotar(tipo: string) {
    libro.registros ??= [];
    libro.registros.unshift({
      id: [PERIODO_MATRICULA,tipo,id].join("-"),
      titulo: tipo,
      detalle: [PERIODO_MATRICULA,fecha,id,referencia].join(" · "),
      estado: "Pendiente de acuse de REGISTRA",
      acciones: [],
      periodo: PERIODO_MATRICULA,
      vista: "registry",
    });
  }
  if(rol==="secretary" && f.vista==="registry"){
    const estado=accion==="Registrar errores"?"Errores comunicados":accion==="Registrar recepción"?"Recepción informada":"Confirmación declarada sin validar";
    const detalle=[fecha,ctx.usuario??"Secretaría",estado,referencia].join(" · ");
    libro.acuses??=[];
    if(libro.acuses.some(a=>a.registro===id && a.detalle===detalle))throw Error("Respuesta ya registrada.");
    libro.acuses.push({registro:id,estado,detalle});
    libro.version++;
    return;
  }
  if (f.vista === "socio" && rol === "well") {
    libro.revisionHogar = referencia;
    libro.version++;
    return;
  }
  if (f.vista === "workflows" && permitted(rol, "case.review")) {
    const coincidencias = est.casos.filter((x) => x.id === id);
    if (coincidencias.length !== 1) throw Error("Identificador de expediente ambiguo.");
    const [c] = coincidencias;
    if(accion==="Entregar PDF"){
      if(rol!=="secretary" || !documento || c.estado!=="Aceptado" || c.entrega)
        throw Error("Revisa el documento y el expediente aceptado.");
      if(est.casos.some(x=>x.entrega?.referencia.toUpperCase()===referencia.toUpperCase()))
        throw Error("La referencia documental ya se utilizó.");
      c.entrega={...documento,referencia,fecha};
      c.historial.push({...cambio,texto:"Documento disponible en demostración · "+referencia});
      est.version++;
      return;
    }
    if (accion === "Observar") {
      const plazo = campo("plazo");
      if (!fechaValida(plazo) || plazo < fecha)
        throw Error("Indica un plazo vigente.");
      cambio.texto += " · Subsanar hasta " + plazo;
      c.plazo = plazo;
      c.estado = "Observado";
    } else if (accion === "Rechazar") c.estado = "Rechazado";
    else {
      const ruta: readonly string[] =
        catalogoTramites.find((t) => t.nombre === c.tipo)?.ruta ?? [];
      const etapa = c.etapa ?? ruta.indexOf(c.area);
      if (ruta.length && ruta[etapa] !== c.area)
        throw Error("Etapa incompatible con el área.");
      if (rol === "well" && c.tipo === "Apoyo económico") {
        const porcentaje = Number(campo("porcentaje")),
          vence = campo("vence");
        if (
          restriccionApoyo(est.matricula,fecha) ||
          c.periodo !== periodo ||
          new Set(c.documentos.map(d=>d.id)).size<2 ||
          !Number.isFinite(porcentaje) ||
          porcentaje <= 0 ||
          porcentaje > 100 ||
          !fechaValida(vence) ||
          vence < fecha
        )
          throw Error(
            "Revisa periodo, sustento, cupón emitido, porcentaje y vigencia.",
          );
        est.matricula.autorizacion = {
          periodo,
          porcentaje,
          vence,
          expediente: c.id,
        };
        const rebaja = descuentoVigente("fut", "", fecha, periodoAplicable(est.matricula));
        cambio.texto += " · " + porcentaje + " % hasta " + vence + " · Total con beneficio S/ " + (IMPORTE_MATRICULA - rebaja).toFixed(2);
      }
      if(rol==="secretary" && c.tipo==="Matrícula extemporánea"){
        const aviso=restriccionExtra(est.matricula,fecha);
        if(aviso || c.periodo!==periodo || !c.documentos.length)throw Error(aviso||"Revisa periodo y sustento de matrícula extemporánea.");
        est.matricula.autorizadoExtra=true;
        cambio.texto+=" · Autorizada hasta "+periodoAplicable(est.matricula).extraFin;
      }
      if (rol === "cash" && c.tipo !== "Consulta de pagos") {
        if (
          !/^\d{1,9}([.]\d{1,2})?$/.test(campo("monto")) ||
          !campo("recibo") ||
          campo("recibo").length > 80
        )
          throw Error("Indica referencia e importe de verificación.");
        const recibo = campo("recibo");
        const centimos = Math.round(Number(campo("monto")) * 100);
        // Verificar un recibo no implica un segundo ingreso de efectivo.
        if (centimos > 0) {
          const pagos = libro.pagosTramite ?? [];
          if (pagos.some(p => p.recibo.toUpperCase() === recibo.toUpperCase() || p.expediente === id))
            throw Error("El recibo o el expediente ya tiene un pago verificado.");
          libro.pagosTramite = [...pagos, { expediente: id, recibo, centimos, fecha }];
          libro.version++;
          cambio.texto += " · Pago verificado";
        }
        cambio.texto += " · " + recibo + " · S/ " + (centimos / 100).toFixed(2);
      }
      const siguiente = ruta[etapa + 1];
      if (siguiente) {
        c.etapa = etapa + 1;
        cambio.texto += " · Derivado a " + siguiente;
        c.area = siguiente;
        c.estado = "En evaluación";
      } else c.estado = "Aceptado";
    }
    c.respuesta = referencia;
    c.historial.push(cambio);
  } else if (f.vista === "records" && permitted(rol, "grade.publish")) {
    const a = doc.actas[id];
    if (accion === "Publicar") {
      anotar("Calificaciones");
      a.estado = "Publicado";
      a.referencia = referencia;
      delete a.observacion;
    } else {
      a.estado = "Observado";
      a.observacion = referencia;
    }
    a.historial.push(cambio);
    doc.version++;
    return;
  } else if (f.vista === "payments" && permitted(rol, "payment.verify")) {
    const r = est.recibos[0],
      m = est.matricula;
    if (accion === "Observar") r.observacion = referencia;
    else {
      const descuento = descuentoVigente(
        m.beneficio ?? "",
        m.codigoHermano ?? "",
        fecha,
        periodoAplicable(m),
      );
      if (
        !m.cupon ||
        m.cupon.codigo !== r.cupon ||
        r.importe !== IMPORTE_MATRICULA - descuento ||
        m.cupon.importe !== r.importe ||
        est.recibos
          .slice(1)
          .some((x) => x.operacion.trim() === r.operacion.trim() && !x.observacion)
      )
        throw Error("Revisa cupón, importe, duplicados y beneficio.");
      movimiento("Ingreso", Math.round(r.importe * 100));
      r.verificacion = referencia;
    }
  } else if (f.vista === "enroll" && permitted(rol, "enroll.confirm")) {
    const m=est.matricula;
    if(accion==="Observar"){
      const plazo=campo("plazo");
      if(!fechaValida(plazo)||plazo<fecha||!referencia)throw Error("Indica el motivo y un plazo vigente.");
      m.observacion={plazo,motivo:referencia};
      (m.historial??=[]).push({...cambio,texto:cambio.texto+" · hasta "+plazo});
      est.version++;
      return;
    }
    (m.historial??=[]).push(cambio);
    anotar("Matrícula");
    est.confirmacion = referencia;
  } else if (f.vista === "surveys" && permitted(rol, "survey.review"))
    est.revisionEncuesta = referencia;
  else throw Error("Acción no permitida.");
  est.version++;
}
