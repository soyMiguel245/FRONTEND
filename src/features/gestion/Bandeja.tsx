"use client";
import { useCallback, useEffect, useState, type ComponentProps } from "react";
import Calendarios from "@/features/secretaria/Calendarios";
import IntegratedShell from "@/components/layout/IntegratedShell";
import { Card, Icon, Table } from "@/components/layout/Integrated";
import { periodoVisible } from "@/data/demo/escenario";
import { PERIODO_MATRICULA } from "@/data/demo/matricula";
import { Catalogo, Alta, Perfil, Resumen } from "./Paneles";
import { descargarDocumento } from "@/lib/documentos";
import { fechaLocal } from "@/lib/academico";
import { roles } from "@/config/roles";
import { salirPorSesion } from "@/lib/auth-client";
import { normalizar } from "@/lib/texto";
import type { Area, Resultado } from "@/lib/gestion";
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
          e instanceof Error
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
      normalizar([f.id, f.titulo, f.detalle, f.estado].join(" ")).includes(
        normalizar(q),
      ),
  );
  const completada = filas.some(
    (f) => f.id === "bienestar" && f.estado !== "Pendiente",
  );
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
  function abrir(a: string, key: string) {
    seleccionar(key);
    elegir(a);
  }
  function exportar() {
    const csv = [
      ["Código", "Concepto", "Detalle", "Estado"],
      ...visibles.map((f) => [f.id, f.titulo, f.detalle, f.estado]),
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
    a.download = page + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <IntegratedShell
      role={role}
      name={datos?.perfil?.nombre ?? name}
      menu={menu}
      periodo={periodoVisible(PERIODO_MATRICULA)}
      page={page}
      onNavigate={(p) => {
        ir(p);
        buscar("");
        elegir("");
        avisar("");
      }}
    >
      {page !== "home" && (
        <div className="mi-actions">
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
      <p role="status">{ocupado ? "Cargando…" : mensaje}</p>
      {datos && (
        <>
          {page === "home" && (
            <div className="mi-welcome">
              <h2>Bienvenido a {roles[role].label}</h2>
              <p className="mi-muted">
                Gestiona las actividades del periodo{" "}
                {periodoVisible(PERIODO_MATRICULA)} desde tu espacio MiCAMPUS.
              </p>
            </div>
          )}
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
              <Card title="Accesos rápidos">
                <div className="mi-quick">
                  {menu
                    .filter(([key]) => key !== "home")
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
              <Card title="Información del periodo">
                <div className="mi-note">
                  Consulta las actividades y registros correspondientes al
                  periodo académico vigente.
                </div>
              </Card>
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
            {role === "secretary" && page === "records" && <>
              <Card title="Resultados académicos publicados">
                <Table head={["Estudiante","Unidad didáctica","Nota final","Estado"]}
                  rows={(datos.resultados ?? []).filter(r => r.estado === "Publicado").map(r => [r.alumno,r.unidad,r.final,r.estado])}/>
              </Card>
              <Card title="Matrícula oficial">
                <Table head={["Cupón","Referencia","Estado"]}
                  rows={filas.filter(f => f.vista === "enroll" && f.estado === "Confirmada").map(f => [f.titulo,f.detalle,f.estado])}/>
              </Card>
            </>}
            <Card
              title={
                (
                  {
                    students: "Padrón de estudiantes",
                    enroll: "Solicitudes de matrícula",
                    records: "Registros cerrados y confirmación institucional",
                    registry: "Seguimiento de registro institucional",
                    requests: "Solicitudes recibidas",
                    movements: "Registro de operaciones físicas",
                    operations: "Registro de operaciones físicas",
                    payments: "Consulta de pagos de matrícula",
                    surveys: "Encuesta de Bienestar Estudiantil",
                    socio: "Información socioeconómica y familiar",
                    requirements: "Requisitos de bienestar",
                    reports: "Registro de operaciones físicas",
                  } as Record<string, string>
                )[page] ?? "Bandeja de expedientes"
              }
            >
              {page === "registry" && (
                <p className="mi-note">
                  La exportación no realiza un envío automático a REGISTRA. Aquí
                  se muestran las referencias de las confirmaciones registradas.
                </p>
              )}
              {vista === "movements" && (
                <p className="mi-note">
                  Registro físico de demostración. No procesa pagos ni emite
                  comprobantes oficiales.
                </p>
              )}
              {page === "socio" && (
                <p className="mi-note">
                  Información de acceso restringido a Bienestar Estudiantil.
                </p>
              )}
              <div className="mi-actions">
                <input
                  className="mi-input"
                  type="search"
                  aria-label="Filtrar registros"
                  placeholder="Buscar código, concepto o estado"
                  value={q}
                  onChange={(e) => buscar(e.target.value)}
                />
                {page === "students" && (
                  <button
                    className="mi-btn"
                    onClick={() => abrir("Registrar ingresante", "")}
                  >
                    Registrar ingresante presencial
                  </button>
                )}
                {vista === "movements" &&
                  ["Ingreso", "Egreso"].map((a) => (
                    <button
                      key={a}
                      className="mi-btn"
                      onClick={() => abrir(a, "")}
                    >
                      Registrar {a.toLowerCase()}
                    </button>
                  ))}
                {[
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
              {accion && (
                <form
                  className={css.form}
                  key={id + accion}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void cargar(new FormData(e.currentTarget));
                  }}
                >
                  <strong>
                    {accion} · {id || "Registro físico"}
                  </strong>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="version" value={datos.version} />
                  <input type="hidden" name="accion" value={accion} />
                  {accion === "Registrar ingresante" ? (
                    <Alta />
                  ) : (
                    !id && (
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
                  <label>
                    {accion === "Registrar ingresante"
                      ? "Referencia de vacante o acta presencial"
                      : accion === "Publicar"
                        ? "Referencia del acta"
                        : accion === "Acreditar"
                          ? "Referencia del recibo físico"
                          : "Referencia o motivo"}
                    <input
                      className="mi-input"
                      name="referencia"
                      maxLength={240}
                      required
                    />
                  </label>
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
                  {accion === "Aceptar" && role === "cash" && (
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
                      (f) => f.id === id && f.vista === "workflows",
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
                  <div className="mi-actions">
                    <button className="mi-btn" disabled={ocupado}>
                      Confirmar
                    </button>
                    <button
                      type="button"
                      className="mi-btn secondary"
                      onClick={() => elegir("")}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
              {page === "requests" && <h2>Solicitudes individuales</h2>}
              {page === "requirements" && <h2>Encuesta de Bienestar Estudiantil</h2>}
              <Table
                head={["Código", "Concepto", "Detalle", "Estado", "Acción"]}
                rows={visibles.map((f) => [
                  f.id,
                  f.titulo,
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
                  <span key="estado" className="mi-tag">
                    {f.estado}
                  </span>,
                  <div className="mi-actions" key="acciones">
                    {["students", "records", "surveys"].includes(page) && (
                      <details>
                        <summary>
                          {page === "students"
                            ? "Ver expediente"
                            : page === "records"
                              ? "Ver acta"
                              : "Consultar respuestas"}
                        </summary>
                        <p>
                          {f.titulo} · {f.estado}
                        </p>
                        <p>{f.detalle}</p>
                        {page !== "surveys" && (
                          <button
                            className="mi-btn secondary"
                            onClick={() =>
                              descargarDocumento(
                                page === "records"
                                  ? "Acta de demostración"
                                  : "Expediente de demostración",
                                [f.id, f.titulo, f.detalle, f.estado],
                              )
                            }
                          >
                            Descargar PDF
                          </button>
                        )}
                      </details>
                    )}
                    {!["reports", "registry"].includes(page) &&
                      f.acciones.map((a) => (
                        <button
                          className="mi-btn"
                          key={a}
                          onClick={() => abrir(a, f.id)}
                        >
                          {a}
                        </button>
                      ))}
                  </div>,
                ])}
              />
            </Card>
            {role === "secretary" && ["enroll","records","students"].includes(page) && (
              <Card title={page === "students" ? "Expedientes individuales" : page === "records" ? "Calendario de evaluación" : "Calendario de matrícula"}>
                <Calendarios key={page} page={page} datos={datos} guardar={cargar} ocupado={ocupado}/>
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
    </IntegratedShell>
  );
}
