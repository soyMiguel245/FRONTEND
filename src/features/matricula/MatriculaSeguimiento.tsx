"use client";
import {periodoVisible} from "@/data/demo/escenario";

import { descargarDocumento } from "@/lib/documentos";
import PortalSectionIntro from "@/components/layout/PortalSectionIntro";

import { useRef, useState } from "react";
import Link from "next/link";
import { cicloDe, periodoOpciones, PERIODOS, type Periodo } from "@/data/demo/estudiante";

import ProcesoMatricula, { soles } from "./ProcesoMatricula";
import { useMatriculaDemo } from "@/lib/use-matricula-demo";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {Archivo} from "@/components/Procesos";
import {fechaLocal} from "@/lib/academico";
import { ENCUESTAS, IMPORTE_MATRICULA, PERIODO_MATRICULA, type EncuestaId, type MatriculaDemo } from "@/data/demo/matricula";

const MATRICULAS_PREVIAS = {
  "2025-I": { codigo: "MAT-20251-0048", fechaPago: "10/03/2025", fechaEncuesta: "11/03/2025", operacion: "00048216" },
  "2025-II": { codigo: "MAT-20252-0049", fechaPago: "11/08/2025", fechaEncuesta: "12/08/2025", operacion: "00048217" },
  "2026-I": { codigo: "MAT-20261-0050", fechaPago: "10/03/2026", fechaEncuesta: "11/03/2026", operacion: "00048218" },
} satisfies Partial<Record<Periodo, { codigo: string; fechaPago: string; fechaEncuesta: string; operacion: string }>>;

function matriculaPrevia(periodo: Periodo) {
  return periodo in MATRICULAS_PREVIAS ? MATRICULAS_PREVIAS[periodo as keyof typeof MATRICULAS_PREVIAS] : undefined;
}

const PREGUNTAS = [
  "¿Recibiste información sobre los servicios de Bienestar Estudiantil?",
  "¿Conoces cómo solicitar orientación estudiantil?",
  "¿Te gustaría recibir información adicional sobre estos servicios?",
];

const ETAPAS = [
  { titulo: "Situación académica", estado: "Requisitos por verificar", href: "/situacion-academica", texto: "Consultar situación →" },
  { titulo: "Pagos y beneficios", estado: "Consulta de pagos y beneficios", href: "#pagos", texto: "Consultar pagos →" },
  { titulo: "Bienestar Estudiantil", estado: "Encuesta por completar", href: "#bienestar", texto: "Consultar encuesta →" },
  { titulo: "Consultar cursos y clases", estado: "Consulta las unidades del plan", href: "/cursos-horarios", texto: "Consultar cursos →" },
  { titulo: "Pre-matrícula y revisión", estado: "Solicitud por presentar" },
  { titulo: "Ficha de matrícula", estado: "Ficha aún no disponible" },
] as const;

function Resumen({ titulo, estado, campos }: { titulo: string; estado: string; campos: ReadonlyArray<readonly [string, string]> }) {
  return <div className="mc26-record">
    <div className="mc-record-head"><strong>{titulo}</strong><span className={`mc-state-badge ${estado === "En revisión" ? "mc-state-review" : estado === "Corregir" ? "mc-state-denied" : estado === "Verificado" ? "mc-state-ok" : "mc-state-unsubmitted"}`}>{estado}</span></div>
    <dl className="mc26-record-dl">{campos.map(([clave, valor]) => <div key={clave}><dt>{clave}</dt><dd>{valor}</dd></div>)}</dl>
  </div>;
}

export default function MatriculaSeguimiento() {
  const [pagoPeriodo, setPagoPeriodo] = useState<Periodo>(PERIODO_MATRICULA);
  const [bienestarPeriodo, setBienestarPeriodo] = useState<Periodo>(PERIODO_MATRICULA);
  const [matricula, setMatricula] = useMatriculaDemo();
  const [vista, setVista] = useState<EncuestaId | "cupon" | "constancia">("cupon");
  const [periodoDocumento, setPeriodoDocumento] = useState<Periodo>(PERIODO_MATRICULA);
  const [error, setError] = useState("");
  const dialogo = useRef<HTMLDialogElement>(null);
  const encuesta = ENCUESTAS.find(item => item.id === vista);
  const cupon = matricula.cupon;
  const {datos,guardar,busy}=useAcademico();
  const recibos=datos.recibos.filter(r=>r.cupon===cupon?.codigo);
  const comprobante=recibos[0];
  const previo = matriculaPrevia(periodoDocumento);
  const documento = periodoDocumento === PERIODO_MATRICULA ? cupon
    : previo && { codigo: previo.codigo, importe: IMPORTE_MATRICULA, descuento: 0 };

  function actualizar(valor:MatriculaDemo){
    setError("");
    void setMatricula(valor);
  }

  function abrir(id: EncuestaId | "cupon" | "constancia", periodo: Periodo = PERIODO_MATRICULA) {
    setPeriodoDocumento(periodo);
    setVista(id);
    dialogo.current?.showModal();
  }

  const presentado=pagoPeriodo===PERIODO_MATRICULA?comprobante:undefined;
  const pagoPrevio = matriculaPrevia(pagoPeriodo);
  const bienestarPrevio = matriculaPrevia(bienestarPeriodo);

  const observada=matricula.observacion;
  const vencida=observada && fechaLocal()>observada.plazo;
  return <section className="ac-section" id="ac-matricula">
    {observada && <div className="mc-gestion-box">
      <h3>{vencida?"Matrícula anulada por vencimiento":"Matrícula observada"}</h3>
      <p>{observada.motivo} · Plazo de corrección {observada.plazo}</p>
      {!vencida && <form className="mi-fields" onSubmit={async event=>{
        event.preventDefault();
        const form=new FormData(event.currentTarget), file=form.get("archivo");
        await guardar({accion:"corregirMatricula",texto:String(form.get("texto"))},
          file instanceof File && file.size ? [file] : []);
      }}>
        <label>Corrección solicitada<textarea name="texto" required maxLength={1200}/></label>
        <label>Documento corregido<input type="file" name="archivo" accept=".pdf,.png,.jpg,.jpeg"/></label>
        <button className="mi-btn" disabled={busy}>Reenviar a Secretaría</button>
      </form>}
    </div>}
    {!!matricula.historial?.length && <details><summary>Historial de revisión de matrícula</summary>
      {matricula.historial.map((h,index)=><p key={index}>{h.fecha} · {h.actor} · {h.texto}</p>)}
      {matricula.correcciones?.map(doc=><Archivo key={doc.id} doc={doc}/>)}
    </details>}

    <PortalSectionIntro title="Mi matrícula" description="Conoce y sigue las etapas del proceso institucional de matrícula." />
    <div className="ac-card" id="proceso" role="region" aria-label="Proceso de matrícula">
      <div className="ac-row"><div><span className="ac-card-brow">ESTADO DE LA SOLICITUD</span></div><span className="ac-status">{cupon ? "Cupón generado · Ciclo IV" : "Matrícula pendiente - Ciclo IV"}</span></div>
      <ProcesoMatricula datos={matricula} actualizar={actualizar} />
      <details className="ac-block"><summary>Etapas y consultas de matrícula</summary><div className="ac-process">{ETAPAS.map((e, i) => <article key={e.titulo} className={`mc-process-tone-${i + 1}`}>
        <span aria-label={`Etapa ${i + 1}`}>{String(i + 1).padStart(2, "0")}</span>
        <div><h4>{e.titulo}</h4><p>{i===2&&matricula.encuestas.bienestar?"Encuesta registrada":i===4&&observada?(vencida?"Anulada":"Observada"):i===4&&datos.confirmacion?"Matrícula confirmada":i===4&&cupon?"Prematrícula registrada":i===1&&comprobante?.devolucion?"Pago devuelto":comprobante?.verificacion?"Pago verificado":i===1&&comprobante?.observacion?"Pago observado":i===1&&comprobante?"Comprobante en revisión":e.estado}</p>{"href" in e && e.href
          ? <Link className="ac-link" href={e.href}>{e.texto}</Link>
          : <span className="ac-info">{i===4&&cupon?"En revisión":"Pendiente"}</span>}</div>
      </article>)}</div></details>
    </div>
    <div className="ac-grid ac-block mc-enrollment-panels">
      <article className="ac-card mc-record-panel" id="pagos">
        <h3>Obligaciones de pago</h3><p>Revisa el pago de matrícula y sus comprobantes por ciclo.</p>
        <label className="mc-period-control mc26-period">Ciclo académico
          <select id="pagoPeriodo" value={pagoPeriodo} onChange={e => setPagoPeriodo(e.target.value as Periodo)}>
            {periodoOpciones.slice(0,4).map(o => <option key={o.periodo} value={o.periodo}>Ciclo {o.ciclo}</option>)}
          </select>
        </label>
        <div className="ac-table-wrap"><table className="ac-table">
          <thead><tr><th>Código</th><th>Concepto</th><th>Importe</th><th>Estado</th><th>Recibo</th></tr></thead>
          <tbody>{pagoPrevio || (pagoPeriodo===PERIODO_MATRICULA && cupon)
            ? <tr><td>{pagoPrevio?.codigo??cupon?.codigo}</td><td>Matrícula</td><td>{soles(pagoPrevio?IMPORTE_MATRICULA:cupon?.importe??0)}</td>
              <td>{pagoPrevio?"Pagado":presentado?.devolucion?"Devuelto":presentado?.verificacion?"Verificado":presentado?.observacion?"Observado":presentado?"En revisión":"Pendiente"}</td>
              <td>{pagoPrevio?.operacion??presentado?.operacion??"—"}</td></tr>
            : <tr><td colSpan={5}>Sin obligaciones de matrícula para este ciclo.</td></tr>}</tbody>
        </table></div>
        <div id="pagoVista" className="mc-record">
          <Resumen titulo="Derecho de matrícula" estado={pagoPrevio || presentado?.verificacion ? "Verificado" : presentado?.devolucion?"Devuelto":presentado?.observacion ? "Corregir" : presentado ? "En revisión" : "Pendiente"} campos={[
            ["Periodo lectivo", periodoVisible(pagoPeriodo)], ["Ciclo", "Ciclo "+cicloDe(pagoPeriodo)],
            ["Código de cupón", pagoPrevio?.codigo ?? (pagoPeriodo===PERIODO_MATRICULA ? cupon?.codigo : undefined) ?? "—"],
            ["Importe a pagar", pagoPrevio ? soles(IMPORTE_MATRICULA) : pagoPeriodo===PERIODO_MATRICULA && cupon ? soles(cupon.importe) : "—"],
            ["Fecha de pago", pagoPrevio?.fechaPago ?? presentado?.fecha ?? "—"],
            ["N.º de operación", pagoPrevio?.operacion ?? presentado?.operacion ?? "—"],
            ...(pagoPeriodo===PERIODO_MATRICULA && cupon ? [["Beneficio aprobado",soles(cupon.descuento)]] as const : []),
          ]} />
        </div>
        {pagoPeriodo === PERIODO_MATRICULA && cupon && <button className="ac-action secondary" type="button" onClick={() => abrir("cupon")}>Ver cupón</button>}
        {pagoPeriodo === PERIODO_MATRICULA && cupon && <div className="mc-gestion-box">
          <h4>Comprobante de pago</h4>
          {recibos.map(r=><p key={r.id}>{r.fecha} · {r.operacion} · {soles(r.importe)} · {r.devolucion ? r.observacion : r.verificacion ? "Acreditado" : r.observacion ? "Observado · "+r.observacion : r.id===comprobante?.id ? "En revisión" : "Reemplazado"} · <Archivo doc={r.documento}/></p>)}
          {comprobante && <p role="status">{comprobante.operacion} · <Archivo doc={comprobante.documento}/> · {comprobante.verificacion ? "Verificado · "+comprobante.verificacion : comprobante.observacion ?? "En revisión por Caja"}</p>}
          {!comprobante?.verificacion && <form className="ac-form" onSubmit={async e=>{
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const archivo = fd.get("archivo");
            const operacion = String(fd.get("operacion")).trim();
            if (!operacion || !(archivo instanceof File) || !archivo.size || archivo.size > 5242880 || !/\.(pdf|png|jpe?g)$/i.test(archivo.name)) {
              setError("Verifica la operación y adjunta un PDF, JPG o PNG de hasta 5 MB.");return;
            }
            const form=e.currentTarget;
            const fecha=String(fd.get("fecha")),importe=Number(fd.get("importe"));
            if(importe!==cupon.importe)return setError("El importe debe coincidir con el cupón.");
            setError("");
            if(await guardar({accion:"recibo",operacion,fecha,importe,cupon:cupon.codigo},[archivo]))form.reset();
          }}>
            <label>N.º de operación<input name="operacion" required maxLength={30}/></label>
            <label>Fecha de pago<input name="fecha" type="date" max={fechaLocal()} required/></label>
            <label>Importe (S/)<input name="importe" type="number" min="0" step="0.01" defaultValue={cupon.importe} required/></label>
            <label>Archivo<input type="file" name="archivo" accept=".pdf,.png,.jpg,.jpeg" required/></label>
            <p>Demostración · Usa únicamente documentos ficticios. El registro no confirma el pago.</p>
            <button className="ac-action" disabled={busy}>{comprobante?"Corregir comprobante":"Registrar comprobante"}</button>
            {error && <p role="alert">{error}</p>}
          </form>}
        </div>}
        {cupon && <>
        <p className="mc-hint">Las solicitudes de descuento se presentan desde «Mis trámites».</p>
        <Link className="ac-action secondary" href="/tramites#nuevo">Nuevo trámite →</Link></>}
      </article>
      <aside className="ac-card payment-channel">
        <h3>Canal de pago</h3>
        <p>Realiza el pago en la caja de la institución. Tesorería registra el recibo físico.</p>
        <span className="ac-status">Pago presencial</span>
      </aside>
      <article className="ac-card mc-record-panel" id="bienestar">
        <h3>Encuesta de Bienestar</h3><p>Consulta y responde las encuestas de Bienestar Estudiantil por ciclo.</p>
        <label className="mc-period-control mc26-period">Ciclo académico
          <select id="bienestarPeriodo" value={bienestarPeriodo} onChange={e => setBienestarPeriodo(e.target.value as Periodo)}>
            {periodoOpciones.slice(0,4).map(o => <option key={o.periodo} value={o.periodo}>Ciclo {o.ciclo}</option>)}
          </select>
        </label>
        <div className="mc-record" id="bienestarVista"><Resumen titulo={"Encuestas del periodo "+periodoVisible(bienestarPeriodo)} estado={bienestarPrevio || (bienestarPeriodo === PERIODO_MATRICULA && matricula.encuestas.bienestar) ? "Verificado" : "Pendiente"} campos={!bienestarPrevio ? [] : [
          ["Periodo lectivo", periodoVisible(bienestarPeriodo)], ["Ciclo", cicloDe(bienestarPeriodo)],
          ["Fecha de registro", bienestarPrevio?.fechaEncuesta ?? "—"],
          ["Área responsable", "Bienestar Estudiantil"],
        ]}/></div>
        {bienestarPeriodo === PERIODO_MATRICULA && ENCUESTAS.map(item => <div className="mc-gestion-box mc-survey-row" key={item.id}>
          <div><h4>{item.titulo}</h4><p>{item.fecha} · {item.obligatoria ? "Obligatoria para matrícula" : "Voluntaria"} · {matricula.encuestas[item.id] ? "Registrada" : "Pendiente"}</p></div>
          <button className="ac-action secondary" type="button" onClick={() => abrir(item.id)}>{matricula.encuestas[item.id] ? "Ver encuesta" : "Ingresar a la encuesta"}</button>
        </div>)}
      </article>
      <aside className="ac-card survey-channel">
        <h3>Matrícula</h3>
        <p>{matricula.encuestas.bienestar?"Cumplimiento registrado.":"Completa la encuesta obligatoria del periodo para continuar."}</p>
        <Link className="ac-action secondary" href="/situacion-academica#requisitos">Estado de requisitos</Link>
      </aside>
    </div>
    <article className="ac-card ac-block" id="seguimiento">
      <div className="ac-row"><h3>Historial de matrículas</h3><Link className="ac-action" href="#proceso">{cupon?"Consultar solicitud":"Realizar matrícula"}</Link></div>
      <div className="ac-table-wrap"><table className="ac-table mc-matricula-history"><thead><tr>
        <th>Periodo lectivo</th><th>Ciclo</th><th>Solicitud</th><th>Estado</th><th>Situación académica</th><th>Matrícula</th>
      </tr></thead><tbody id="matriculaTabla">{PERIODOS.slice(0,4).map(p => {
        const anterior = matriculaPrevia(p);
        const verificado = !!anterior || (p===PERIODO_MATRICULA && !!comprobante?.verificacion);
        const tieneCupon = p === PERIODO_MATRICULA && Boolean(cupon);
        return <tr key={p}>
        <td>{periodoVisible(p)}</td><td>{cicloDe(p)}</td><td>{p === PERIODO_MATRICULA ? cupon?.codigo ?? "—" : anterior?.codigo ?? "—"}</td>
        <td><span className={`mc-state-badge ${verificado ? "mc-state-ok" : "mc-state-unsubmitted"}`}>{verificado ? "Pagado" : "Pendiente"}</span></td>
        <td>{tieneCupon && observada ? (vencida?"Anulada":"Observada") : tieneCupon && datos.confirmacion ? "Confirmada internamente" : tieneCupon && verificado ? "Pago acreditado · Pendiente de Secretaría" : tieneCupon ? comprobante?.observacion ?? (comprobante ? "Comprobante en revisión" : "Pendiente de pago y confirmación") : anterior ? "Matrícula registrada" : "Disponible para iniciar matrícula"}</td>
        <td className="mc-doc-actions">
          <button className="ac-action secondary" type="button" disabled={!anterior && !tieneCupon} onClick={() => abrir("cupon", p)}>Ver cupón</button>
          <button className="ac-action secondary" type="button" disabled={!anterior && !(tieneCupon && datos.confirmacion)} onClick={() => abrir("constancia", p)}>Ver constancia</button>
        </td>
      </tr>; })}</tbody></table></div>
      {matricula.antecedentes?.map(a=><p key={a.periodo}>Antecedente {a.periodo} · Ciclo {a.ciclo} · {a.referencia} · {a.unidades}</p>)}
    </article>
    {error && <p role="alert">{error}</p>}
    <dialog id="mcEnrollmentDialog" ref={dialogo} aria-labelledby="mcDialogTitle">
      <div className="ac-row"><h3 id="mcDialogTitle">{encuesta?.titulo ?? (vista === "constancia" ? "Constancia de matrícula" : "Cupón de pago de matrícula")}</h3>
        <button className="ac-action secondary" type="button" onClick={() => dialogo.current?.close()}>Cerrar</button></div>
      {encuesta ? <form className="ac-form" key={encuesta.id} onSubmit={e => {
        e.preventDefault();
        const valores = new FormData(e.currentTarget);
        actualizar({ ...matricula, encuestas: { ...matricula.encuestas, [encuesta.id]: PREGUNTAS.map((_, i) => String(valores.get(String(i)))) } });
      }}>
        <p>{encuesta.fecha}</p>
        {PREGUNTAS.map((pregunta, i) => <label key={pregunta}>{pregunta}
          <select name={String(i)} required defaultValue={matricula.encuestas[encuesta.id]?.[i] ?? ""} disabled={Boolean(matricula.encuestas[encuesta.id])}>
            <option value="">Selecciona una respuesta</option><option>Sí</option><option>No</option>
          </select>
        </label>)}
        <button className="ac-action" disabled={Boolean(matricula.encuestas[encuesta.id])}>{matricula.encuestas[encuesta.id] ? "Encuesta guardada" : "Guardar encuesta"}</button>
        {error && <p role="alert">{error}</p>}
      </form> : documento && <div className="mc-gestion-box">
        <h4>IESTP Pampas – Tayacaja</h4><p><strong>{documento.codigo}</strong></p>
        {!previo && datos.confirmacion && vista==="constancia" && <button className="ac-action secondary" type="button" onClick={()=>descargarDocumento("Ficha de matrícula demo "+periodoDocumento,["Demostración sin validez oficial",documento.codigo,"Referencia "+datos.confirmacion,...matricula.seleccion])}>Descargar ficha</button>}
        {previo && vista==="constancia" && <button className="ac-action secondary" onClick={()=>descargarDocumento("Ficha de matrícula "+periodoDocumento,[datos.identidad?.nombre??"Estudiante","Ciclo "+cicloDe(periodoDocumento),previo.codigo,"Matrícula registrada","Pago verificado · "+previo.operacion])}>Descargar ficha</button>}
        <p>Estudiante: {datos.identidad?.nombre??"Estudiante"}</p><p>Periodo lectivo: {periodoDocumento} · Ciclo {cicloDe(periodoDocumento)}</p>
        {vista === "constancia" ? <p>Matrícula registrada.</p> : <><p>Importe regular: {soles(IMPORTE_MATRICULA)}</p>
        <p>Descuento: {soles(documento.descuento)}</p><h4>Total: {soles(documento.importe)}</h4>
        <p>{previo || comprobante?.verificacion ? "Pago verificado." : "Presenta este código en Tesorería para realizar el pago presencial."}</p></>}
      </div>}
    </dialog>
  </section>;
}
