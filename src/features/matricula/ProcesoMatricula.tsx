"use client";
import {periodoVisible} from "@/data/demo/escenario";

import Link from "next/link";
import { useState } from "react";
import {descuentoVigente,periodoAplicable,requisitos,unidades as cursos,elegible,seleccionValida} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import {descargarDocumento} from "@/lib/documentos";
import { TRAMITES_INICIALES } from "@/data/demo/tramites";
import { IMPORTE_MATRICULA, LIMITE_CREDITOS, PERIODO_MATRICULA, type MatriculaDemo } from "@/data/demo/matricula";

const titulos = ["Verificar requisitos", "Seleccionar cursos", "Descuentos de matrícula", "Resumen y confirmación", "Cupón generado"];
export const soles = (importe: number) => `S/ ${importe.toFixed(2)}`;

export default function ProcesoMatricula({ datos, actualizar }: { datos: MatriculaDemo; actualizar: (datos: MatriculaDemo) => void }) {
  const [seleccionDraft, setSeleccion] = useState<string[]>();
  const [beneficioDraft, setBeneficio] = useState<string>();
  const [codigoDraft, setCodigo] = useState<string>();
  const [error, setError] = useState("");
  const etapa = datos.cupon ? 4 : datos.paso ?? 0;
  const seleccion = seleccionDraft ?? datos.seleccion;
  const beneficio = beneficioDraft ?? datos.beneficio ?? "";
  const codigo = codigoDraft ?? datos.codigoHermano ?? "";
  const bienestar = Boolean(datos.encuestas.bienestar);
  const elegidos = cursos.filter(c => seleccion.includes(c.id));
  const creditos = elegidos.reduce((total, curso) => total + curso.creditos, 0);
  const hoy=fechaLocal();
  const periodoDemo=periodoAplicable(datos);
  const condiciones=requisitos(hoy,bienestar,periodoDemo);
  const motivos=[
    "Ciclo III culminado, cursos pendientes identificados.",
    "Sin impedimentos registrados.",
    periodoVisible(PERIODO_MATRICULA)+" - Ciclo IV",
    bienestar ? "Encuesta de inicio de ciclo registrada." : "Completa la encuesta de inicio de ciclo.",
  ];
  const fut = descuentoVigente("fut","",hoy,periodoDemo)>0 && (!!datos.autorizacion || TRAMITES_INICIALES.some(t => t.periodo === PERIODO_MATRICULA && t.estado === "Aceptado"
    && ["fut", "descuento"].includes(t.tipo) && /descuento.*(económica|economica|pobreza)/i.test(t.asunto)));
  const hermano = descuentoVigente("hermano",codigo,hoy)>0;
  const descuento = descuentoVigente(beneficio,codigo,hoy,periodoDemo);
  const habilitado = condiciones.every(x=>x.ok) && (etapa===0 || seleccionValida(seleccion));

  function avanzar() {
    if (!habilitado || creditos > LIMITE_CREDITOS) return;
    if (etapa < 3) {
      actualizar({ ...datos, paso: etapa + 1, seleccion, beneficio, codigoHermano: codigo });
      return;
    }
    if ((beneficio === "fut" && !fut) || (beneficio === "hermano" && !hermano)) {
      setError("El descuento seleccionado dejó de estar disponible.");
      return;
    }
    actualizar({ ...datos, seleccion, cupon: {
      codigo: "PENDIENTE",
      importe: IMPORTE_MATRICULA - descuento, descuento,
    } });
  }

  return <div className="mc-enroll">
    <div className="mc-enroll-banner">
      <div><span className="mc-enroll-eyebrow">Periodo lectivo</span><strong>{periodoVisible(PERIODO_MATRICULA)}</strong></div>
      <div><span className="mc-enroll-eyebrow">Ciclo a matricular</span><strong>IV</strong></div>
      <div><span className="mc-enroll-eyebrow">Créditos máximos</span><strong>{LIMITE_CREDITOS}</strong></div>
    </div>
    <div className="mc-enroll-progress">
    <div className="mc-enroll-progress-top"><strong>Avance de tu matrícula</strong><span>Paso {etapa + 1} de 5</span></div>
    <div className="mc-enroll-track" role="progressbar" aria-label="Progreso de matrícula" aria-valuemin={0} aria-valuemax={5} aria-valuenow={etapa + 1}><span style={{ width: `${(etapa + 1) * 20}%` }} /></div>
    </div>
    <div className="mc-enroll-step">
    <div className="mc-enroll-step-heading"><span className="mc-enroll-no">0{etapa + 1}</span><h4>{titulos[etapa]}</h4></div>
    <div className="mc-enroll-step-body">
    {etapa === 0 && <>
      {["Situación académica", "Situación administrativa", "Periodo de matrícula", "Encuesta de Bienestar Estudiantil"].map((texto, i) => {
        const verificado = condiciones[i].ok;
        return <div className="mc-enroll-check" key={texto}><div><strong>{texto}</strong><p>{verificado || i === 3 ? motivos[i] : "Requisito pendiente de validación."}</p></div><span className={`mc-state-badge mc-state-${verificado ? "ok" : "unsubmitted"}`}>{verificado ? "Verificado" : "Pendiente"}</span></div>;
      })}
      {!bienestar && <Link className="ac-action secondary" href="#bienestar">Ir a encuesta de Bienestar</Link>}
      <p className="mc-hint">El pago se realiza después de generar el cupón. Los descuentos se evalúan en el paso 3.</p>
    </>}
    {etapa === 1 && <>
      {[false, true].map(previo => <div key={String(previo)}>
        <h5>{previo ? "Cursos desaprobados · Ciclos anteriores" : "Cursos regulares · Ciclo IV"}</h5>
        <div className="mc-enroll-choices">{cursos.filter(c => c.previo === previo).map(c => <label className="mc-enroll-choice" key={c.id}>
          <input type="checkbox" checked={seleccion.includes(c.id)} disabled={!elegible(c)||(!seleccion.includes(c.id) && creditos + c.creditos > LIMITE_CREDITOS)}
            onChange={e => setSeleccion(e.target.checked ? [...seleccion, c.id] : seleccion.filter(nombre => nombre !== c.id))} />
          <span>{c.nombre}<small> · {c.vacantes} vacantes {c.previa && " · Requisito "+c.previa}</small></span><span>{c.creditos} cr.</span>
        </label>)}</div>
      </div>)}
      <div className="mc-enroll-total"><strong>Créditos seleccionados</strong><strong>{creditos} / {LIMITE_CREDITOS}</strong></div>
    </>}
    {etapa === 2 && <div className="ac-form">
      <div className="mc-gestion-box">
        <h4>Descuento por situación económica</h4>
        <p>{fut ? "FUT aceptado para el periodo vigente." : "El FUT debe figurar como Aceptado en el historial de trámites."}</p>
        <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={beneficio === "fut"} disabled={!fut} onChange={() => setBeneficio("fut")} /> Descuento por FUT</label>
        <Link className="ac-action secondary" href="/tramites#historial">Consultar trámites</Link>
      </div>
      <div className="mc-gestion-box">
        <h4>Descuento por hermanos matriculados</h4>
        <label>Código de estudiante del hermano<input value={codigo} maxLength={24} onChange={e => { setCodigo(e.target.value); if (beneficio === "hermano") setBeneficio(""); }} /></label>
        <p aria-live="polite">{codigo && (hermano ? "Comprobación correcta" : "No registrado")}</p>
        <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={beneficio === "hermano"} disabled={!hermano} onChange={() => setBeneficio("hermano")} /> Descuento por hermanos</label>
      </div>
      <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={!beneficio} onChange={() => setBeneficio("")} /> Continuar sin descuento</label>
    </div>}
    {etapa === 3 && <>
      <div className="mc-review-info"><div><span>Periodo lectivo</span><strong>2026-II</strong></div><div><span>Ciclo</span><strong>IV</strong></div><div><span>Plan de estudios</span><strong>2024</strong></div><div><span>Créditos</span><strong>{creditos} / {LIMITE_CREDITOS}</strong></div></div>
      <div className="mc-review-table-wrap"><table className="mc-review-table"><thead><tr><th>Curso</th><th>Ciclo</th><th>Créditos</th></tr></thead>
        <tbody>{elegidos.map(c => <tr key={c.id}><td>{c.nombre}</td><td>{c.previo ? "III" : "IV"}</td><td>{c.creditos}</td></tr>)}</tbody>
      </table></div>
      <div className="mc-gestion-box"><p>Importe regular: {soles(IMPORTE_MATRICULA)}</p><p>Descuento: {soles(descuento)}</p><h4>Total a pagar: {soles(IMPORTE_MATRICULA - descuento)}</h4></div>
      <p>La matrícula se formaliza después del pago y la validación académica.</p>
    </>}
    {datos.cupon && <div className="mc-gestion-box"><h4>Prematrícula registrada · Pendiente de validación</h4><p><strong>{datos.cupon.codigo}</strong> · {soles(datos.cupon.importe)}</p><Link className="ac-action" href="#seguimiento">Ir a Historial de matrículas</Link></div>}
    </div></div>
    <div className="mc-gestion-box"><h4>Beneficios y calendario</h4>
      <p>Periodo regular · {periodoDemo.inicio} al {periodoDemo.fin}. Extemporánea con autorización · {periodoDemo.extraInicio} al {periodoDemo.extraFin}.</p>
      <p>{fut?"Beneficio vigente · "+periodoDemo.beneficio.porcentaje+" % hasta "+periodoDemo.beneficio.vence:"Sin beneficio vigente"}</p>
      <Link className="ac-action secondary" href="/tramites?tipo=Apoyo%20económico#nuevo">Solicitar apoyo económico</Link>
      <Link className="ac-action secondary" href="/tramites?tipo=Matrícula%20extemporánea#nuevo">Matrícula extemporánea</Link>
      <h4>Prematrícula</h4>
      <button type="button" className="ac-action secondary" disabled={!seleccionValida(seleccion)} onClick={()=>descargarDocumento("Ficha de prematrícula",[PERIODO_MATRICULA,"No acredita matrícula oficial",...elegidos.map(x=>x.nombre+" · "+x.creditos+" cr."),"Créditos: "+creditos])}>Descargar ficha de prematrícula</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {etapa < 4 && <div className="ac-row">
      {etapa > 0 && <button className="ac-action secondary" type="button" onClick={() => { setError(""); actualizar({ ...datos, paso: etapa - 1 }); }}>Atrás</button>}
      <button className="ac-action" type="button" disabled={!habilitado} onClick={avanzar}>{etapa === 3 ? "Generar cupón" : "Siguiente"}</button>
    </div>}
  </div>;
}
