import { catalogoAreas } from "@/data/demo/catalogo-areas";
import { carga, periodo } from "@/data/demo/docente";
import { periodoAplicable } from "@/data/demo/periodo";
import { PERSONAL } from "@/data/demo/estudiante";
export type PerfilArea = { nombre: string; correo: string; telefono: string };
type Ingresante = {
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
import { ENCUESTAS, IMPORTE_MATRICULA } from "@/data/demo/matricula";
import { catalogoTramites } from "@/data/demo/tramites";
import { permitted, roles } from "@/config/roles";

export type Area = "secretary" | "cash" | "well";
export type Fila = {
  id: string;
  vista: string;
  titulo: string;
  detalle: string;
  estado: string;
  acciones: string[];
  archivos?: Adjunto[];
};
export type Movimiento = {
  tipo: "Ingreso" | "Egreso";
  referencia: string;
  concepto: string;
  centimos: number;
  fecha: string;
};
export type Libro = {
  version: number;
  movimientos: Movimiento[];
  perfiles?: Partial<Record<Area, PerfilArea>>;
  ingresantes?: Ingresante[];
  revisionHogar?: string;
  registros?: Fila[];
};
export type Contexto = { cursos?:typeof carga; est: DatosPortal; doc: DatosPortal; libro: Libro };
export type Resultado = {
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
      archivos: c.documentos,
      acciones:
        c.estado === "En evaluación" ? ["Aceptar", "Observar", "Rechazar"] : [],
    });
  }
  if (rol === "secretary") {
    filas.push({
      id: PERSONAL[1][1],
      vista: "students",
      titulo: PERSONAL[0][1],
      detalle:
        "Arquitectura de Plataformas y Servicios de TI · " +
        (m.seleccion.join(", ") || "Sin unidades seleccionadas"),
      estado: est.confirmacion ? "Matriculado" : "Activo",
      acciones: [],
    });
    for (const x of libro.ingresantes ?? [])
      filas.push({
        id: x.dni,
        vista: "students",
        titulo: x.nombre,
        detalle: x.programa + " · Acta " + x.referencia,
        estado: "Registrado",
        acciones: [],
      });
    filas.push(...(libro.registros ?? []));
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
    if (!seleccionValida(m.seleccion)) faltan.push("Selección de unidades");
    if (!pago) faltan.push("Acreditación de Caja");
    filas.push({
      id: "MAT-01",
      vista: "enroll",
      titulo: m.cupon?.codigo ?? "Matrícula",
      detalle: est.confirmacion || faltan.join(" · ") || m.seleccion.join(", "),
      estado: est.confirmacion
        ? "Confirmada"
        : faltan.length
          ? "Pendiente"
          : "Conforme",
      acciones:
        !est.confirmacion && !faltan.length ? ["Confirmar matrícula"] : [],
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
        estado: r.verificacion
          ? "Verificado"
          : r.observacion
            ? "Observado"
            : r === est.recibos[0]
              ? "En revisión"
              : "Reemplazado",
        acciones:
          !pago && !r.observacion && r === est.recibos[0]
            ? ["Acreditar", "Observar"]
            : [],
      });
    let ingresos = 0,
      egresos = 0;
    for (const x of libro.movimientos) {
      if (x.tipo === "Ingreso") ingresos += x.centimos;
      else egresos += x.centimos;
      filas.push({
        id: x.referencia,
        vista: "movements",
        titulo: x.tipo,
        detalle:
          x.concepto +
          " · " +
          x.fecha +
          " · S/ " +
          (x.centimos / 100).toFixed(2),
        estado: "Registrado",
        acciones: [],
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

export function registrar(rol: Area, ctx: Contexto, form: FormData) {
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
    libro.ingresantes.push({ dni, programa, nombre, referencia });
    libro.version++;
    return;
  }
  const f = actual.filas.find(
    (x) => x.id === id && x.acciones.includes(accion),
  );
  function movimiento(tipo: Movimiento["tipo"], centimos: number) {
    if (
      !Number.isSafeInteger(centimos) ||
      centimos <= 0 ||
      libro.movimientos.some(
        (x) => x.referencia.toUpperCase() === referencia.toUpperCase(),
      )
    )
      throw Error("Importe inválido o referencia duplicada.");
    const manual = accion !== "Acreditar",
      concepto = manual ? campo("concepto") : "Matrícula",
      dia = manual ? campo("fecha") : fecha;
    if (!concepto || concepto.length > 120 || !fechaValida(dia) || dia > fecha)
      throw Error("Revisa concepto y fecha del movimiento.");
    libro.movimientos.unshift({
      tipo,
      centimos,
      referencia,
      fecha: dia,
      concepto,
    });
    libro.version++;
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
      id: referencia,
      titulo: tipo,
      detalle: fecha + " · " + id,
      estado: "Confirmado",
      acciones: [],
      vista: "registry",
    });
  }
  if (f.vista === "socio" && rol === "well") {
    libro.revisionHogar = referencia;
    libro.version++;
    return;
  }
  if (f.vista === "workflows" && permitted(rol, "case.review")) {
    const c = est.casos.find((x) => x.id === id)!;
    if (accion === "Observar") {
      const plazo = campo("plazo");
      if (!fechaValida(plazo) || plazo < fecha)
        throw Error("Indica un plazo vigente.");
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
          est.matricula.cupon ||
          c.periodo !== periodo ||
          !c.documentos.length ||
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
        cambio.texto += " · " + porcentaje + " % hasta " + vence;
      }
      if (
        rol === "secretary" &&
        c.tipo === "Matrícula extemporánea" &&
        c.periodo === periodo
      )
        est.matricula.autorizadoExtra = true;
      if (rol === "cash") {
        if (
          !/^\d{1,9}([.]\d{1,2})?$/.test(campo("monto")) ||
          !campo("recibo") ||
          campo("recibo").length > 80
        )
          throw Error("Indica referencia e importe de verificación.");
        cambio.texto += " · " + campo("recibo") + " · S/ " + campo("monto");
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
          .some((x) => x.operacion === r.operacion && !x.observacion)
      )
        throw Error("Revisa cupón, importe, duplicados y beneficio.");
      movimiento("Ingreso", Math.round(r.importe * 100));
      r.verificacion = referencia;
    }
  } else if (f.vista === "enroll" && permitted(rol, "enroll.confirm")) {
    anotar("Matrícula");
    est.confirmacion = referencia;
  } else if (f.vista === "surveys" && permitted(rol, "survey.review"))
    est.revisionEncuesta = referencia;
  else throw Error("Acción no permitida.");
  est.version++;
}
