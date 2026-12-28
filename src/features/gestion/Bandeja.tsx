"use client";
import { useCallback, useEffect, useState, type ComponentProps } from "react";
import Calendarios from "@/features/secretaria/Calendarios";
import IntegratedShell from "@/components/layout/IntegratedShell";
import { Card, Icon, Table } from "@/components/layout/Integrated";
import { periodoVisible } from "@/data/demo/escenario";
import { PERIODO_MATRICULA } from "@/data/demo/matricula";
import { Catalogo, Alta, Perfil, Resumen } from "./Paneles";
import { CajaDia, DetalleArea, EstadoArea, IndicadoresArea, Ventana } from "./VistasArea";
import { fechaLocal } from "@/lib/academico";
import { salirPorSesion } from "@/lib/auth-client";
import { normalizar } from "@/lib/texto";
import type { Area, Fila, Resultado } from "@/lib/gestion";
import css from "./gestion.module.css";

type Props = {
  role: Area;
  name: string;
  menu: ComponentProps<typeof IntegratedShell>["menu"];
};
export default function Bandeja({ role, name, menu }: Props) {
  const [page, ir] = useState("home"),
    [q, buscar] = useState(""),
    [mensaje, avisar] = useState("");
  const [datos, guardar] = useState<Resultado>(),
    [ocupado, esperar] = useState(false);
  const [detalle, consultar] = useState<Fila>();
  const [accion, elegir] = useState(""),
    [id, seleccionar] = useState("");
  const url = "/api/demo-gestion?rol=" + role;
  const cargar = useCallback(
    async (form?: FormData) => {
      esperar(true);
      avisar("");
      try {
        const r = await fetch(
          url,
          form ? { method: "POST", body: form } : { cache: "no-store" },
        );
        if (r.status === 401) {
          salirPorSesion();
          return;
        }
        const d = await r.json();
        if (!r.ok || !Array.isArray(d.filas) || typeof d.version !== "string")
          throw Error(d.error || "Acceso no disponible.");
        guardar(d);
        elegir("");
        if (form) avisar("Cambio guardado en la demostración.");
      } catch (e) {
        avisar(
          e instanceof TypeError ? "Sin conexión. Pulsa Actualizar para consultar el estado antes de volver a enviar." : e instanceof Error
            ? e.message
            : "Error de conexión. Intenta nuevamente.",
        );
      } finally {
        esperar(false);
      }
    },
    [url],
  );
  useEffect(() => {
    const t = setTimeout(() => void cargar(), 0);
    return () => clearTimeout(t);
  }, [cargar]);
  const [periodoRegistro,setPeriodoRegistro]=useState<string>(PERIODO_MATRICULA);
  const [tipoRegistro,setTipoRegistro]=useState("");
  const filas = datos?.filas ?? [];
  const vista =
    (
      { requests: "workflows", operations: "movements" } as Record<
        string,
        string
      >
    )[page] ?? page;
  const visibles = filas.filter(
    (f) =>
      (page === "reports"
        ? f.vista === "movements"
        : page === "requirements"
          ? ["surveys", "requirements"].includes(f.vista)
          : f.vista === vista) &&
      (page!=="registry" || (periodoRegistro===PERIODO_MATRICULA && f.periodo===periodoRegistro && (!tipoRegistro || f.titulo===tipoRegistro))) &&
      normalizar([f.id, f.titulo, f.detalle, f.estado].join(" ")).includes(
        normalizar(q),
      ),
  );
  const completada = filas.some(
    (f) => f.id === "bienestar" && f.estado !== "Pendiente",
  );
  const seleccionado = id ? filas.find(f=>f.id===id && (f.vista===vista || (vista==="requirements" && f.vista==="surveys"))) : undefined;
  const esDecision = ["workflows","enroll","records","registry"].includes(vista) && !!seleccionado?.acciones.length;
  const resumen = {
    secretary: {
      "Expedientes estudiantiles": filas.filter(
        (f) => f.vista === "students" && f.estado !== "Histórico",
      ).length,
      "Solicitudes de matrícula": filas.filter(
        (f) => f.vista === "enroll" && f.titulo.startsWith("MAT-"),
      ).length,
      "Matrículas registradas": filas.filter(
        (f) => f.vista === "enroll" && f.estado === "Confirmada",
      ).length,
      "Trámites en evaluación": filas.filter(
        (f) => f.vista === "workflows" && f.estado === "En evaluación",
      ).length,
    },
    cash: {
      Ingresos: datos?.ingresos,
      Egresos: datos?.egresos,
      "Saldo de movimientos": datos?.saldo,
      "Pago pendiente": filas.filter(
        (f) => f.vista === "payments" && f.estado === "Pendiente",
      ).length,
    },
    well: {
      "Estudiantes registrados": filas.filter((f) => f.id === "bienestar")
        .length,
      "Encuesta completada": Number(completada),
      Pendiente: Number(!completada),
      "Constancias por revisar": filas.filter(
        (f) =>
          f.id === "sisfoh" &&
          f.archivos?.length &&
          !filas.some((r) => r.id === "hogar" && r.estado === "Revisada"),
      ).length,
    },
  };
  const indicadores =
    page === "home"
      ? resumen[role]
      : role === "cash"
        ? {
            Ingresos: datos?.ingresos,
            Egresos: datos?.egresos,
            Saldo: datos?.saldo,
            Movimientos: filas.filter((x) => x.vista === "movements").length,
          }
        : {
            Registros: filas.length,
            "Por revisar": filas.filter((x) => x.acciones.length).length,
            Observados: filas.filter((x) => x.estado === "Observado").length,
            Expedientes: filas.filter((x) => x.vista === "workflows").length,
          };
  const informacionPeriodo: [string,string|number][] = role==="secretary"
    ? [["Periodo",periodoVisible(PERIODO_MATRICULA)],["Solicitudes de matrícula",resumen.secretary["Solicitudes de matrícula"]],["Matrículas registradas",resumen.secretary["Matrículas registradas"]],["Trámites en evaluación",resumen.secretary["Trámites en evaluación"]]]
    : role==="cash"
      ? [["Periodo de referencia",periodoVisible(PERIODO_MATRICULA)],["Ingresos demo","S/ "+(datos?.ingresos??0).toFixed(2)],["Egresos demo","S/ "+(datos?.egresos??0).toFixed(2)],["Saldo demo","S/ "+(datos?.saldo??0).toFixed(2)],["Pagos pendientes",resumen.cash["Pago pendiente"]]]
      : [["Periodo de referencia",periodoVisible(PERIODO_MATRICULA)],["Encuesta de Bienestar",completada?"Registrada en la demostración":"Pendiente"],["Estudiantes registrados",resumen.well["Estudiantes registrados"]],["Constancias por revisar",resumen.well["Constancias por revisar"]]];
  function abrir(a: string, key: string) {
    consultar(undefined);
    avisar("");
    seleccionar(key);
    elegir(a);
  }
  function exportar() {
    const csv = [
      [...(page==="registry"?["Periodo"]:[]),"Código", "Concepto", "Detalle", "Estado"],
      ...visibles.map((f) => [...(page==="registry"?[periodoRegistro]:[]),f.id, f.titulo, f.detalle, f.estado]),
    ]
      .map((row) =>
        row
          .map(
            (s) =>
              '"' +
              s.replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff" + csv], { type: "text/csv" }),
    );
    a.download = page==="registry" ? "listado-interno-"+periodoRegistro+"-"+(tipoRegistro||"todos")+".csv" : page + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <IntegratedShell
      role={role}
      name={datos?.identidad?.nombre ?? datos?.perfil?.nombre ?? name}
      menu={menu}
      periodo={periodoVisible(PERIODO_MATRICULA)}
      page={page}
      onNavigate={(p) => {
        ir(p);
        consultar(undefined);
        buscar("");
        elegir("");
        avisar("");
      }}
    >
      <div className={css.area} data-vista={page}>
      {page !== "home" && (
        <div className={css.refresh}>
          <span>Demostración local · Datos ficticios</span>
          <button
            className="mi-btn secondary"
            disabled={ocupado}
            onClick={() => cargar()}
          >
            Actualizar
          </button>
        </div>
      )}
      {!accion && <p className={css.status} role="status">{ocupado ? "Cargando…" : mensaje}</p>}
      {!datos && !ocupado && mensaje && page==="home" && <button type="button" className="mi-btn" onClick={()=>cargar()}>Reintentar</button>}
      {role==="secretary" && page==="enroll" && filas.some(f=>f.vista==="enroll" && f.estado.startsWith("Confirmada · revisar devolución")) && (
        <Card title="Matrícula confirmada con devolución pendiente">
          <p>La devolución de un pago no cancela automáticamente una matrícula confirmada. Esta demostración no dispone de una autorización verificable ni de una acción institucional para resolver ese caso; el estado se mantiene sin cambios.</p>
        </Card>
      )}
      {datos && (
        <>
          {["home", "reports", "movements"].includes(page) && (
            <div className="mi-grid">
              {Object.entries(indicadores).map(([k, v]) => (
                <div className="mi-kpi" key={k}>
                  <small>{k}</small>
                  <strong>
                    {role === "cash" &&
                    k !== "Movimientos" &&
                    k !== "Pago pendiente"
                      ? "S/ " + Number(v).toFixed(2)
                      : v}
                  </strong>
                </div>
              ))}
            </div>
          )}
          {page === "home" ? (
            <>
              <div className="mi-work">
      <Card title="Acciones de trabajo">
                <div className="mi-quick">
                  {menu
                    .filter(([key]) => key !== "home" && key !== "profile")
                    .slice(0, 6)
                    .map(([key, label, icon]) => (
                      <button
                        type="button"
                        key={key}
                        onClick={() => {
                          ir(key);
                          avisar("");
                          window.scrollTo(0, 0);
                        }}
                      >
                        <Icon name={icon} />
                        <span>{label}</span>
                      </button>
                    ))}
                </div>
              </Card>
              <Card title="Estado del periodo">
                <dl className="mi-period">{informacionPeriodo.map(([campo,valor])=><div key={campo}><dt>{campo}</dt><dd>{valor}</dd></div>)}</dl>
                <div className="mi-note">Resumen de la demostración local; los saldos, estados y conteos no son registros institucionales oficiales.</div>
              </Card>
    </div>
              {role === "secretary" && <Card title="Comunicados académicos">
                {datos.comunicados?.length ? datos.comunicados.map(c =>
                  <p key={c.id}>{c.fecha} · {c.titulo} · {c.texto}</p>
                ) : <div className="mi-empty">No hay registros disponibles.</div>}
              </Card>}
              <div className="mi-actions">
                <small>Demostración local · Datos ficticios</small>
                <button
                  className="mi-btn secondary"
                  disabled={ocupado}
                  onClick={() => cargar()}
                >
                  Actualizar
                </button>
              </div>
            </>
          ) : page === "profile" ? (
            <Perfil
              datos={datos}
              rol={role}
              guardar={cargar}
              ocupado={ocupado}
            />
          ) : page === "plans" ? (
            <Catalogo curricular={datos.curricular} />
          ) : page === "reports" && role !== "cash" ? (
            <Resumen rol={role} filas={filas} />
          ) : (<>
            <IndicadoresArea vista={vista} datos={datos}/>
            {page==="movements" && <CajaDia datos={datos} nombre={datos.identidad?.nombre??datos.perfil?.nombre??name} abrir={abrir}/>}
            {role === "secretary" && page === "records" && <div className={css.pair}>
              <Card title="Resultados académicos publicados">
                <Table head={["Estudiante","Unidad didáctica","Nota final","Estado"]}
                  rows={(datos.resultados ?? []).filter(r => r.estado === "Publicado").map(r => [r.alumno,r.unidad,r.final,r.estado])}/>
              </Card>
              <Card title="Matrícula oficial">
                <Table head={["Cupón","Referencia","Estado"]}
                  rows={filas.filter(f => f.vista === "enroll" && f.estado === "Confirmada").map(f => [f.titulo,f.detalle,f.estado])}/>
              </Card>
            </div>}
            <div className={page==="registry"?css.split:undefined}>
            <Card
              title={
                (
                  {
                    students: "Fichas y relación oficial",
                    enroll: "Bandeja de solicitudes",
                    records: "Registros cerrados y confirmación institucional",
                    registry: "Registro por tipo",
                    requests: "Solicitudes recibidas",
                    movements: "Registro de operaciones físicas",
                    operations: "Registro de operaciones físicas",
                    payments: "Consulta de pagos de matrícula",
                    surveys: "Encuestas registradas",
                    socio: "Información socioeconómica y familiar",
                    requirements: "Requisitos de bienestar",
                    reports: "Reporte de recaudación",
                  } as Record<string, string>
                )[page] ?? "Expedientes"
              }
            >
              {page === "registry" && (
                <><div className="mi-fields"><label>Periodo de REGISTRA
                  <select className="mi-input" value={periodoRegistro} onChange={e=>setPeriodoRegistro(e.target.value)}>
                    <option value="">Seleccionar periodo</option>
                    <option value={PERIODO_MATRICULA}>{periodoVisible(PERIODO_MATRICULA)}</option>
                  </select>
                </label><label>Preparación de REGISTRA<select className="mi-input" value={tipoRegistro} onChange={e=>setTipoRegistro(e.target.value)}><option value="">Todos los registros</option><option>Ingresantes</option><option>Matrícula</option><option>Calificaciones</option></select></label></div>
                <p role="status">{periodoRegistro ? visibles.length+" referencias internas en el filtro actual." : "Selecciona un periodo para consultar los registros."}</p>
</>
              )}
              {vista === "movements" && (
                <p className="mi-note">
                  Registro físico de demostración. No procesa pagos ni emite
                  comprobantes oficiales. Los depósitos y la conciliación son manuales y no se conectan al banco.
                </p>
              )}
              {page === "socio" && (
                <p className="mi-note">
                  Información de acceso restringido a Bienestar Estudiantil.
                </p>
              )}
              {role==="well" && page==="workflows" && (
                <p className="mi-note">
                  La exoneración de admisión (P13) no modifica el descuento de matrícula (P31); son decisiones y procesos separados.
                </p>
              )}
              {page === "payments" && role === "cash" && (
                <>
                  <p className="mi-note">
                    Las devoluciones de pagos cuyo depósito ya fue registrado quedan
                    bloqueadas hasta contar con un mecanismo institucional de
                    autorización verificable. Una referencia escrita no acredita
                    esa autorización.
                  </p>
                  <p className="mi-note">
                    No hay una tarifa TUPA vigente verificable en esta aplicación; los importes de demostración no son oficiales.
                  </p>
                </>
              )}
              <div className={css.tools}>
                <input
                  className="mi-input"
                  type="search"
                  aria-label="Filtrar registros"
                  placeholder={page==="students"?"Buscar por nombre o código…":"Buscar código, concepto o estado…"}
                  value={q}
                  onChange={(e) => buscar(e.target.value)}
                />
                {role==="well" && vista==="workflows" && <button className="mi-btn" onClick={()=>abrir("Evaluar exoneración","")}>Evaluar exoneración de admisión</button>}
                {page === "students" && (
                  <button
                    className="mi-btn"
                    onClick={() => abrir("Registrar ingresante", "")}
                  >
                    Registrar desde relación oficial
                  </button>
                )}
                {vista === "movements" &&
                  (filas.some(f=>f.vista==="movements" && f.estado==="Abierta")?["Ingreso","Egreso"]:page==="movements"?[]:["Abrir caja"]).map((a) => (
                    <button
                      key={a}
                      className="mi-btn"
                      onClick={() => abrir(a, "")}
                    >
                      {a==="Abrir caja"?a:"Registrar "+a.toLowerCase()}
                    </button>
                  ))}
                {[
                  "payments",
                  "reports",
                  "registry",
                  "movements",
                  "operations",
                  "records",
                ].includes(page) && (
                  <button
                    className="mi-btn secondary"
                    disabled={!visibles.length}
                    onClick={exportar}
                  >
                    Exportar CSV
                  </button>
                )}
              </div>
              {detalle && <DetalleArea fila={detalle} cerrar={()=>consultar(undefined)} abrir={abrir} url={url}/>}
              {accion && (
                <Ventana titulo={accion==="Registrar ingresante"?"Validación del ingresante":page==="registry"?"Resultado de registro · "+seleccionado?.titulo:esDecision?"Revisión de "+id:accion}
                  ocupado={ocupado} cerrar={()=>{elegir("");avisar("")}}>
                <form
                  className={css.form}
                  key={id + accion}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void cargar(new FormData(e.currentTarget));
                  }}
                >
                  {seleccionado && <p className="mi-note">{seleccionado.titulo} · {seleccionado.detalle}</p>}
                  {accion==="Registrar ingresante" && <p className="mi-note">La vacante y los documentos se verifican según la relación oficial de Admisión. No se califica el examen desde MiCAMPUS.</p>}
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="version" value={datos.version} />
                  {esDecision ? <label>{page==="registry"?"Resultado":"Decisión"}
                    <select name="accion" value={accion} onChange={e=>{avisar("");elegir(e.target.value)}}>
                      {seleccionado?.acciones.map(a=><option key={a}>{a}</option>)}
                    </select>
                  </label> : <input type="hidden" name="accion" value={accion} />}
                  {accion==="Evaluar exoneración"?<>
                    <p>Revisa la ficha impresa, DNI, partida de nacimiento y certificado de estudios. Anota el resultado en la ficha e informa al postulante si debe pagar.</p>
                    <label>DNI del postulante<input className="mi-input" name="dni" required pattern="[0-9]{8}" maxLength={8}/></label>
                    <label>Referencia única de ficha<input className="mi-input" name="ficha" maxLength={80} required/></label>
                    <label>Documentos revisados presencialmente<input className="mi-input" required name="sustento" maxLength={240}/></label>
                    <label>Decisión<select className="mi-input" name="decision" required defaultValue=""><option value="">Selecciona</option><option>Aprobar</option><option>Rechazar</option></select></label>
                  </>:accion === "Registrar ingresante" ? (
                    <Alta />
                  ) : (
                    ((!id && accion!=="Abrir caja") || accion==="Corregir recibo") && (
                      <>
                        <label>
                          Fecha
                          <input
                            className="mi-input"
                            name="fecha"
                            type="date"
                            required
                            defaultValue={fechaLocal()}
                            max={fechaLocal()}
                          />
                        </label>
                        <label>
                          Concepto
                          <input
                            className="mi-input"
                            name="concepto"
                            required
                            maxLength={120}
                          />
                        </label>
                        <label>
                          Importe S/{" "}
                          <input
                            className="mi-input"
                            name="importe"
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                          />
                        </label>
                      </>
                    )
                  )}
                  {["Abrir caja","Cerrar caja","Registrar depósito"].includes(accion) && <>

                    <label>{accion==="Abrir caja"?"Fondo inicial":accion==="Cerrar caja"?"Efectivo contado":"Importe depositado"} S/
                      <input className="mi-input" type="number" name="importe" min={accion==="Registrar depósito"?0.01:0} step="0.01" required/>
                    </label>
                  </>}
                  {accion==="Registrar depósito" && <>
                    {filas.filter(f=>f.vista==="movements" && f.estado==="Cerrada" && f.id!==id).map(f=>
                      <label key={f.id}><input type="checkbox" name="jornadas" value={f.id}/> Incluir {f.id} · {f.detalle}</label>)}
                    <label>Fecha del voucher<input className="mi-input" type="date" name="fecha" required max={fechaLocal()}/></label>
                    <label>Número de operación<input className="mi-input" name="operacion" required maxLength={80}/></label>
                  </>}
                  {["Registrar depósito","Anular recibo","Devolver pago acreditado"].includes(accion) && <label>{accion==="Registrar depósito"?"Voucher":"Sustento"} PDF
                    <input className="mi-input" type="file" name="entrega" accept=".pdf" required/>
                  </label>}
                  <label>
                    {accion==="Evaluar exoneración"?"Motivo de la decisión":["Registrar devolución","Devolver pago acreditado"].includes(accion)?"Referencia del egreso":accion==="Corregir recibo"?"Número del nuevo recibo":page==="registry"?"Referencia de la respuesta externa y detalle":accion==="Conciliar"?"Cotejo con el estado de cuenta o solución de la diferencia":
                    accion==="Abrir caja"?"Referencia opcional":
                    ["Cerrar caja","Registrar depósito"].includes(accion)?"Motivo si hay diferencia":
                    accion === "Registrar ingresante"
                      ? "Referencia de vacante o acta presencial"
                      : accion === "Publicar"
                        ? "Referencia del acta"
                        : accion === "Acreditar"
                          ? "Referencia del recibo físico"
                          : "Referencia o motivo"}
                    {esDecision ? <textarea className="mi-input" name="referencia" maxLength={240} required/> : <input
                      className="mi-input"
                      name="referencia"
                      maxLength={240}
                      required={!["Abrir caja","Cerrar caja","Registrar depósito"].includes(accion)}
                    />}
                  </label>
                  {accion==="Devolver pago acreditado" && <>
                    <p>La devolución puede registrar el egreso únicamente si el pago no fue depositado. Un pago depositado requiere una autorización institucional verificable; esta demostración no dispone de ese mecanismo. La matrícula confirmada no se cancela automáticamente.</p>
                    <label>Motivo de anulación<input className="mi-input" name="motivo" required maxLength={100}/></label>
                    <label>Constancia firmada<input className="mi-input" name="constancia" required maxLength={120}/></label>
                  </>}
                  {accion==="Registrar devolución" && <label>Motivo y referencia de la constancia firmada · Se devuelve el importe íntegro en la jornada abierta
                    <input className="mi-input" name="motivo" maxLength={100} required/>
                  </label>}
                  {accion==="Entregar PDF" && <label>Documento de respuesta · Solo demostración, sin validez oficial
                    <input className="mi-input" type="file" name="entrega" accept=".pdf,application/pdf" required/>
                  </label>}
                  {accion === "Aceptar" &&
                    role === "well" &&
                    filas.some(
                      (f) => f.id === id && f.titulo === "Apoyo económico",
                    ) && (
                      <>
                        <label>
                          Porcentaje autorizado
                          <input
                            type="number"
                            name="porcentaje"
                            className="mi-input"
                            required
                            min="0.01"
                            max="100"
                            step="0.01"
                          />
                        </label>
                        <label>
                          Vigente hasta
                          <input
                            type="date"
                            className="mi-input"
                            name="vence"
                            min={fechaLocal()}
                            required
                          />
                        </label>
                      </>
                    )}
                  {accion === "Aceptar" && role === "cash" && filas.find(f=>f.id===id)?.titulo !== "Consulta de pagos" && (
                    <>
                      <label>
                        Recibo o referencia de verificación
                        <input
                          name="recibo"
                          className="mi-input"
                          maxLength={80}
                          required
                        />
                      </label>
                      <label>
                        Importe verificado en soles (0 si no corresponde)
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          name="monto"
                          className="mi-input"
                          required
                        />
                      </label>
                    </>
                  )}
                  {accion === "Observar" &&
                    filas.some(
                      (f) => f.id === id && ["workflows","enroll"].includes(f.vista),
                    ) && (
                      <label>
                        Plazo de subsanación
                        <input
                          type="date"
                          name="plazo"
                          className="mi-input"
                          required
                        />
                      </label>
                    )}
                  {mensaje && <p role="alert" className={css.error}>{mensaje}</p>}
                  <div className={css.foot}>
                    <button type="button" className="mi-btn secondary" disabled={ocupado}
                      onClick={()=>{elegir("");avisar("")}}>Cancelar</button>
                    <button className="mi-btn" disabled={ocupado}>
                      {ocupado?"Guardando…":page==="registry"?"Registrar resultado":esDecision?"Registrar decisión":"Confirmar"}
                    </button>
                  </div>
                </form>
                </Ventana>
              )}
              <Table
                head={[
                  vista==="workflows"?"N.º expediente":vista==="enroll"?"Solicitud":vista==="movements"?"Referencia":"Código",
                  vista==="workflows"?"Trámite":vista==="students"?"Estudiante":vista==="surveys"?"Encuesta":vista==="registry"?"Tipo de carga":"Concepto",
                  vista==="registry"?"Información disponible":"Detalle", "Estado", "Acción"
                ]}
                rows={visibles.map((f) => [
                  f.id,
                  <strong key="titulo">{f.titulo}</strong>,
                  <div className={css.text} key="info">
                    {f.detalle}
                    {f.archivos?.map((a) => (
                      <p key={a.id}>
                        <a href={url + "&archivo=" + encodeURIComponent(a.id)}>
                          {a.nombre}
                        </a>
                      </p>
                    ))}
                  </div>,
                  <EstadoArea key="estado" valor={f.estado}/>,
                  <button type="button" className="mi-btn secondary" key="detalle"
                    onClick={()=>consultar(page==="reports"?{...f,acciones:[]}:f)}>
                    {page==="students"?"Ver expediente":page==="records"?"Ver acta":page==="surveys"?"Consultar respuestas":page==="enroll"?"Revisar":"Ver detalle"}
                  </button>,
                ])}
              />
            </Card>
            {page==="registry" && <Card title="Procedimiento">
                <p className="mi-note">
                  La exportación no realiza un envío automático a REGISTRA. Aquí
                  se anotan respuestas externas con su referencia. El CSV es interno y ninguna anotación acredita aceptación oficial.
                </p>
              <dl className="mi-period">
                <div><dt>Periodo</dt><dd>{periodoRegistro?periodoVisible(periodoRegistro):"—"}</dd></div>
                <div><dt>Responsable de carga</dt><dd>Secretaría Académica</dd></div>
              </dl>
            </Card>}
            </div>
            {role === "secretary" && ["enroll","records","students"].includes(page) && (
              <Card title={page === "students" ? "Expedientes individuales" : page === "records" ? "Calendario de evaluación" : "Calendario de matrícula"}>
                <Calendarios key={page+datos.version} page={page} datos={datos} guardar={cargar} ocupado={ocupado} mensaje={mensaje} limpiar={()=>avisar("")}/>
              </Card>
            )}
            {role === "secretary" && page === "records" && (
              <Card title="Confirmación de calificaciones individuales">
                <Table head={["Estudiante","Unidad didáctica","Nota final","Estado"]}
                  rows={(datos.resultados ?? []).filter(r => r.estado !== "Publicado").map(r => [r.alumno,r.unidad,r.final,r.estado])}/>
              </Card>
            )}
          </>)}
        </>
      )}
      </div>
    </IntegratedShell>
  );
}
