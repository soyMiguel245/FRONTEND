"use client";
import {periodoVisible} from "@/data/demo/escenario";

import {disponibleEnOferta,revisarSeleccion} from "@/lib/oferta-matricula";
import {useAcademico} from "@/components/layout/AcademicProvider";
import Link from "next/link";
import { useState } from "react";
import {descuentoVigente,periodoAplicable,requisitos,ofertaActual} from "@/data/demo/periodo";
import {fechaLocal} from "@/lib/academico";
import {descargarDocumento} from "@/lib/documentos";
import { IMPORTE_MATRICULA, LIMITE_CREDITOS, PERIODO_MATRICULA, type MatriculaDemo } from "@/data/demo/matricula";

const titulos = ["Verificar requisitos", "Seleccionar cursos", "Descuentos de matrícula", "Resumen y confirmación", "Cupón generado"];
export const soles = (importe: number) => `S/ ${importe.toFixed(2)}`;

export default function ProcesoMatricula({ datos, actualizar }: { datos: MatriculaDemo; actualizar: (datos: MatriculaDemo) => void }) {
  const [aceptada,setAceptada]=useState(false);
  const [seleccionDraft, setSeleccion] = useState<string[]>();
  const [beneficioDraft, setBeneficio] = useState<string>();
  const [error, setError] = useState("");
  const etapa = datos.cupon ? 4 : datos.paso ?? 0;
  const seleccion = seleccionDraft ?? datos.seleccion;
  const {guardar,busy,datos:{identidad}}=useAcademico();
  const [motivo,setMotivo]=useState(datos.motivoAdelanto??"");
  const solicitud={...datos,seleccion,motivoAdelanto:motivo};
  const oferta=ofertaActual(solicitud);
  const cursos=oferta.unidades;
  const problema=revisarSeleccion(solicitud,oferta);
  const beneficio = beneficioDraft ?? datos.beneficio ?? "";
  const [codigo,setCodigo]=useState(datos.codigoHermano??"");
  const bienestar = Boolean(datos.encuestas.bienestar);
  const elegidos = cursos.filter(c => seleccion.includes(c.id));
  const creditos = elegidos.reduce((total, curso) => total + curso.creditos, 0);
  const hoy=fechaLocal();
  const periodoDemo=periodoAplicable(datos);
  const condiciones=requisitos(hoy,bienestar,periodoDemo);
  const motivos=[
    "Condición académica · "+periodoDemo.condicion,
    "Sin impedimentos registrados.",
    periodoVisible(PERIODO_MATRICULA)+" - Ciclo "+oferta.ciclo,
    bienestar ? "Encuesta de inicio de ciclo registrada." : "Completa la encuesta de inicio de ciclo.",
  ];
  const fut = !!datos.autorizacion?.expediente && descuentoVigente("fut","",hoy,periodoDemo)>0;
  const hermano=descuentoVigente("hermano",codigo,hoy,periodoDemo)>0;
  const descuento = descuentoVigente(beneficio,codigo,hoy,periodoDemo);
  const habilitado = (etapa!==3 || aceptada) && condiciones.every(x=>x.ok) && (etapa===0 ? (oferta.modalidad!=="Ingresantes" || datos.documentosIngreso?.length===3) : !problema);

  function avanzar() {
    if (!habilitado || creditos > LIMITE_CREDITOS) return;
    if (etapa < 3) {
      actualizar({ ...solicitud, paso: etapa + 1, seleccion, beneficio, codigoHermano: codigo });
      return;
    }
    if (beneficio && !(beneficio==="hermano"?hermano:fut)) {
      setError("El descuento seleccionado dejó de estar disponible.");
      return;
    }
    actualizar({ ...solicitud, declaracionAceptada:aceptada, seleccion, cupon: {
      codigo: "PENDIENTE",
      importe: IMPORTE_MATRICULA - descuento, descuento,
    } });
  }

  return <div className="mc-enroll">
    <div className="enrollment-main">
    <ol className="enrollment-steps" aria-label="Etapas de matrícula">
      {["Requisitos","Unidades didácticas","Pago y beneficios","Confirmación"].map((titulo,i)=>
        <li key={titulo} aria-current={i===etapa?"step":undefined} data-complete={i<etapa}>
          <span>{i<etapa?"✓":i+1}</span>{titulo}
        </li>)}
    </ol>
    {oferta.modalidad==="Ingresantes" && !datos.cupon && <form className="mi-fields" onSubmit={async event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      const files=form.getAll("documentos").filter((v):v is File=>v instanceof File && v.size>0);
      await guardar({accion:"documentosIngreso"},files);
    }}>
      {["Certificado de secundaria","Partida de nacimiento","DNI"].map(nombre=><label key={nombre}>{nombre}
        <input required type="file" name="documentos" accept=".pdf,.jpg,.jpeg,.png"/></label>)}
      <button className="mi-btn" disabled={busy||!oferta.ingresanteId}>Guardar documentos</button>
      {datos.documentosIngreso?.length===3 && <p>Documentación recibida para revisión.</p>}
    </form>}
    <div className="mc-enroll-step">
    <h3>{titulos[etapa]}</h3>
    <div className="mc-enroll-step-body">
    {etapa === 0 && <>
      {["Situación académica", "Situación administrativa", "Periodo de matrícula", "Encuesta de Bienestar Estudiantil"].map((texto, i) => {
        const verificado = condiciones[i].ok;
        return <div className="mc-enroll-check" key={texto}><div><strong>{texto}</strong><p>{verificado || i === 3 ? motivos[i] : (i===1 ? periodoDemo.impedimentos.join(", ") : i===2 ? "Fuera del plazo habilitado" : periodoDemo.condicion)+" · Consulta con "+condiciones[i].area}</p></div><span className={`mc-state-badge mc-state-${verificado ? "ok" : "unsubmitted"}`}>{verificado ? "Verificado" : "Pendiente"}</span></div>;
      })}
      {!bienestar && <Link className="ac-action secondary" href="#bienestar">Ir a encuesta de Bienestar</Link>}
      <p className="mc-hint">El pago se realiza después de generar el cupón. Los descuentos se evalúan en el paso 3.</p>
    </>}
    {etapa === 1 && <>
      {[true,false].filter(previo=>cursos.some(c=>c.previo===previo)).map(previo => <div key={String(previo)}>
        <h5>{previo ? "Cursos desaprobados · Ciclos anteriores" : "Unidades del ciclo "+oferta.ciclo}</h5>
        <div className="mc-enroll-choices">{cursos.filter(c => c.previo === previo).map(c => <label className="mc-enroll-choice" key={c.id}>
          <input type="checkbox" checked={seleccion.includes(c.id)} disabled={!seleccion.includes(c.id) && (!disponibleEnOferta(c,datos.oferta??{...oferta,modalidad:c.previo?"Con repitencia":oferta.modalidad})|| creditos + c.creditos > LIMITE_CREDITOS)}
            onChange={e => setSeleccion(e.target.checked ? [...seleccion, c.id] : seleccion.filter(nombre => nombre !== c.id))} />
          <span>{c.nombre} {c.seccion} {c.adelanto?"· Adelanto":""}<small>{c.horario?.map(h=>h.dia+" "+h.inicio+"–"+h.fin).join(", ")} · {c.vacantes} vacantes {c.previa && " · Requisito "+c.previa}</small></span><span>{c.creditos} cr.</span>
        </label>)}</div>
      </div>)}
      {elegidos.some(c=>c.adelanto) && <label>Motivo de adelanto<textarea required maxLength={1200} value={motivo} onChange={e=>setMotivo(e.target.value)}/></label>}
      {seleccion.filter(id=>!cursos.some(c=>c.id===id)).map(id=>
        <button type="button" className="ac-action secondary" key={id} onClick={()=>setSeleccion(seleccion.filter(x=>x!==id))}>Retirar unidad fuera de oferta · {id}</button>)}
      {problema && <p role="status">{problema}</p>}
      <div className="mc-enroll-total"><strong>Créditos seleccionados</strong><strong>{creditos} / {LIMITE_CREDITOS}</strong></div>
    </>}
    {etapa === 2 && <div className="ac-form">
      <div className="mc-gestion-box">
        <h4>Descuento por situación económica</h4>
        <p>{fut ? "FUT aceptado para el periodo vigente." : "El FUT debe figurar como Aceptado en el historial de trámites."}</p>
        <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={beneficio === "fut"} disabled={!fut} onChange={() => setBeneficio("fut")} /> Descuento por FUT</label>
        {!fut && <Link href="/tramites?tipo=fut_economico#nuevo">Solicitar evaluación</Link>}
        <Link className="ac-action secondary" href="/tramites#historial">Consultar trámites</Link>
      </div>
      <div className="mc-gestion-box">
        <h4>Apoyo por hermano matriculado</h4>
        <label>Código de estudiante del hermano
          <input className="mi-input" maxLength={24} value={codigo} onChange={e=>{
            setCodigo(e.target.value);
            if(beneficio==="hermano")setBeneficio("");
          }}/>
        </label>
        {codigo.trim() && !hermano && <p role="status">{periodoDemo.hermano?"Código sin descuento vigente. Corrígelo o elige otra opción.":"La demo no tiene un padrón de hermanos ni tarifa configurada. Puedes solicitar evaluación a Bienestar."}</p>}
        <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={beneficio==="hermano"} disabled={!hermano} onChange={()=>setBeneficio("hermano")}/> Descuento por hermanos</label>
        <Link href="/tramites?tipo=descuento#nuevo">Solicitar apoyo económico</Link>
      </div>
      <label className="mc-enroll-choice"><input type="radio" name="beneficio" checked={!beneficio} onChange={() => setBeneficio("")} /> Continuar sin descuento</label>
    </div>}
    {etapa === 3 && <>
      <div className="mc-review-info"><div><span>Periodo lectivo</span><strong>{periodoVisible(PERIODO_MATRICULA)}</strong></div><div><span>Ciclo</span><strong>{oferta.ciclo}</strong></div><div><span>Plan de estudios</span><strong>{oferta.plan}</strong></div><div><span>Créditos</span><strong>{creditos} / {LIMITE_CREDITOS}</strong></div></div>
      <div className="mc-review-table-wrap"><table className="mc-review-table"><thead><tr><th>Curso</th><th>Ciclo</th><th>Créditos</th></tr></thead>
        <tbody>{elegidos.map(c => <tr key={c.id}><td>{c.nombre}</td><td>{c.previo ? "Anterior" : c.adelanto ? "Adelanto" : oferta.ciclo}</td><td>{c.creditos}</td></tr>)}</tbody>
      </table></div>
      <div className="mc-gestion-box"><p>Importe regular: {soles(IMPORTE_MATRICULA)}</p><p>Descuento: {soles(descuento)}</p><h4>Total a pagar: {soles(IMPORTE_MATRICULA - descuento)}</h4></div>
      <label className="mc-enroll-choice"><input type="checkbox" checked={aceptada} disabled={busy} onChange={e=>setAceptada(e.target.checked)}/>
        Acepto la declaración jurada de demostración y confirmo que revisé los datos del resumen.
      </label>
      <p>Esta aceptación de prueba carece de validez institucional.</p>
      <p>La matrícula se formaliza después del pago y la validación académica.</p>
    </>}
    {datos.cupon && <div className="mc-gestion-box"><h4>Prematrícula registrada · Pendiente de validación</h4><p><strong>{datos.cupon.codigo}</strong> · {soles(datos.cupon.importe)}</p><Link className="ac-action" href="#seguimiento">Ir a Historial de matrículas</Link></div>}
    </div></div>
    {error && <p role="alert">{error}</p>}
    {etapa < 4 && <div className="ac-row">
      {etapa > 0 && <button className="ac-action secondary" type="button" onClick={() => { setError(""); setAceptada(false); actualizar({ ...datos, paso: etapa - 1 }); }}>Atrás</button>}
      {etapa>0 && <button className="ac-action secondary" type="button" disabled={busy||!!problema} onClick={()=>actualizar({...solicitud,paso:etapa,seleccion,beneficio,codigoHermano:codigo})}>Guardar borrador</button>}
      <button className="ac-action" type="button" disabled={busy || !habilitado} onClick={avanzar}>{etapa === 3 ? "Confirmar matrícula y generar cupón" : "Siguiente"}</button>
    </div>}
    </div>
    <aside className="enrollment-summary">
      <h3>Resumen de selección</h3>
      <dl aria-live="polite">
        <div><dt>Estudiante</dt><dd>{identidad?.nombre??"—"}</dd></div>
        <div><dt>Programa</dt><dd>{identidad?.informacionAcademica?.find(([k])=>k==="Programa de estudios")?.[1]??"—"}</dd></div>
        <div><dt>Tipo</dt><dd>{oferta.modalidad}</dd></div>
        <div><dt>Periodo</dt><dd>{periodoVisible(PERIODO_MATRICULA)}</dd></div>
        <div><dt>Ciclo</dt><dd>{oferta.ciclo}</dd></div>
        <div><dt>Unidades</dt><dd>{elegidos.length}</dd></div>
        <div><dt>Créditos</dt><dd>{creditos} / {LIMITE_CREDITOS}</dd></div>
        <div><dt>Importe</dt><dd>{soles(datos.cupon?.importe??(IMPORTE_MATRICULA-descuento))}</dd></div>
      </dl>
    <div className="mc-gestion-box"><h4>Beneficios y calendario</h4>
      <p>{oferta.modalidad!=="Extemporánea" && <>Periodo regular · {periodoDemo.inicio} al {periodoDemo.fin}. </>}Extemporánea con autorización · {periodoDemo.extraInicio} al {periodoDemo.extraFin}.</p>
      <p>{fut?"Beneficio vigente · "+periodoDemo.beneficio.porcentaje+" % hasta "+periodoDemo.beneficio.vence:"Sin beneficio vigente"}</p>
      <Link className="ac-action secondary" href="/tramites?tipo=Apoyo%20económico#nuevo">Solicitar apoyo económico</Link>
      <Link className="ac-action secondary" href="/tramites?tipo=Matrícula%20extemporánea#nuevo">Matrícula extemporánea</Link>
      <h4>Prematrícula</h4>
      <button type="button" className="ac-action secondary" disabled={!!problema} onClick={()=>descargarDocumento("Ficha de prematrícula",[PERIODO_MATRICULA,"No acredita matrícula oficial",...elegidos.map(x=>x.nombre+" · "+x.creditos+" cr."),"Créditos: "+creditos])}>Descargar ficha de prematrícula</button>
    </div>
    </aside>
  </div>;
}
