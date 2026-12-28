"use client";
import { useState } from "react";
import { Card, Table } from "@/components/layout/Integrated";
import ChangePassword from "@/components/auth/ChangePassword";
import { catalogoAreas } from "@/data/demo/catalogo-areas";
import { claveUnidad } from "@/lib/gestion";
import type { Resultado, Area, Fila } from "@/lib/gestion";
import { descargarDocumento } from "@/lib/documentos";
import { roles } from "@/config/roles";
import css from "./gestion.module.css";

const programas = Object.keys(catalogoAreas);
export function Catalogo({curricular}: Pick<Resultado,"curricular">) {
  const [programa, cambiar] = useState(programas[0]),
    [ciclo, elegir] = useState("I");
  const plan = catalogoAreas[programa];
  return (
    <Card title="Catálogo curricular">
      <div className={css.form}>
        <label>
          Programa de estudios
          <select
            className="mi-input"
            value={programa}
            onChange={(e) => {
              cambiar(e.target.value);
              elegir(Object.keys(catalogoAreas[e.target.value])[0]);
            }}
          >
            {programas.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Ciclo
          <select
            className="mi-input"
            value={ciclo}
            onChange={(e) => elegir(e.target.value)}
          >
            {Object.keys(plan).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="mi-note">
        Unidades didácticas de los periodos 2026-1 y 2026-2.
      </p>
      {curricular?.versiones.filter(v => v.programa === programa).map(v =>
        <p key={v.id}>{v.plan} · {v.desde} – {v.hasta} · {v.referencia}</p>)}
      <Table
        head={["Código", "Unidad didáctica", "Ciclo", "Créditos"]}
        rows={(plan[ciclo] ?? []).map((x, i) => {
          const unidad = curricular?.unidades[claveUnidad(programa,ciclo,x)];
          return [unidad?.codigo ?? i + 1, x, ciclo, unidad?.creditos ?? "—"];
        })}
      />
    </Card>
  );
}
export function Perfil({
  datos,
  rol,
  guardar,
  ocupado,
}: {
  datos: Resultado;
  rol: Area;
  guardar: (form: FormData) => Promise<void>;
  ocupado: boolean;
}) {
  return (
    <>
      <div className={css.split}>
      <Card title="Datos personales">
        <form
          key={datos.version}
          className={css.form}
          onSubmit={(e) => {
            e.preventDefault();
            void guardar(new FormData(e.currentTarget));
          }}
        >
          <input type="hidden" name="accion" value="Guardar perfil" />
          <input type="hidden" name="version" value={datos.version} />
          {datos.identidad && <label>
            DNI
            <input className="mi-input" readOnly value={datos.identidad.documento}/>
          </label>}
          <label>
            Nombres y apellidos
            <input
              className="mi-input"
              name="nombre"
              required
              maxLength={90}
              defaultValue={datos.perfil?.nombre ?? roles[rol].label}
            />
          </label>
          <label>
            Correo electrónico
            <input
              className="mi-input"
              name="correo"
              type="email"
              maxLength={120}
              defaultValue={datos.perfil?.correo}
            />
          </label>
          <label>
            Celular
            <input
              className="mi-input"
              name="telefono"
              type="tel"
              maxLength={18}
              defaultValue={datos.perfil?.telefono}
            />
          </label>
          <div className={css.foot}>
            <button className="mi-btn" disabled={ocupado}>
              Guardar datos permitidos
            </button>
          </div>
        </form>
      </Card>
      <Card title="Vinculación">
        <dl className="mi-period">
          <div><dt>Cargo actual</dt><dd>{roles[rol].label}</dd></div>
          {datos.identidad && <div><dt>Cuenta</dt><dd>{datos.identidad.nombre}</dd></div>}
        </dl>
      </Card>
      </div>
      <Card title="Seguridad">
        <ChangePassword />
      </Card>
    </>
  );
}
export function Alta() {
  return (
    <>
      <label>
        DNI
        <input
          className="mi-input"
          name="dni"
          required
          inputMode="numeric"
          pattern="[0-9]{8}"
          maxLength={8}
        />
      </label>
      <label>
        Nombres y apellidos
        <input className="mi-input" name="nombre" required maxLength={90} />
      </label>
      <label>Fecha de nacimiento<input className="mi-input" type="date" name="nacimiento" required/></label>
      <label>Correo institucional<input className="mi-input" type="email" name="institucional" maxLength={120} required/>
      </label>
      <label>
        Programa
        <select className="mi-input" required name="programa">
          {programas.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
    </>
  );
}
export function Resumen({ rol, filas }: { rol: Area; filas: Fila[] }) {
  const bienestar = rol === "well";
  const head = bienestar
    ? ["Programa", "Completadas", "Pendientes"]
    : ["Programa", "Matrículas registradas", "Notas publicadas"];
  const completa = Number(
    filas.some((f) => f.id === "bienestar" && f.estado !== "Pendiente"),
  );
  const rows = bienestar
    ? [[programas[3], String(completa), String(1 - completa)]]
    : programas.map((p, i) => [
        p,
        String(
          i === 3
            ? filas.filter(
                (f) => f.vista === "enroll" && f.estado === "Confirmada",
              ).length
            : 0,
        ),
        String(
          i === 3
            ? filas.filter(
                (f) => f.vista === "records" && f.estado === "Publicado",
              ).length
            : 0,
        ),
      ]);
  const titulo = bienestar
    ? "Cumplimiento de bienestar"
    : "Resumen del periodo";
  function exportar() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        ["\ufeff" + [head, ...rows].map((r) => r.join(";")).join("\r\n")],
        { type: "text/csv" },
      ),
    );
    a.download = titulo + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <Card title={titulo}>
      <Table head={head} rows={rows} />
      <div className={css.foot}>
        <button className="mi-btn" onClick={exportar}>
          Exportar CSV
        </button>
        <button
          className="mi-btn secondary"
          onClick={() =>
            descargarDocumento(
              titulo,
              [head, ...rows].map((r) => r.join(" · ")),
            )
          }
        >
          Reporte PDF
        </button>
      </div>
    </Card>
  );
}
