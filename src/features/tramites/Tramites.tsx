"use client";
import {periodoVisible} from "@/data/demo/escenario";

import {normalizar} from "@/lib/texto";
import {Expediente} from "@/components/Procesos";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {fechaLocal} from "@/lib/academico";
import {restriccionExtra} from "@/data/demo/periodo";
import PortalSectionIntro from "@/components/layout/PortalSectionIntro";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { IMPORTE_MATRICULA, PERIODO_MATRICULA } from "@/data/demo/matricula";
import {faltasEstudiante,nombreTramite,restriccionApoyo} from "@/lib/tramites";
import { catalogoTramites, ASUNTO_FUT_ECONOMICO, TRAMITES_INICIALES, NOMBRES_TRAMITE, statusClass } from "@/data/demo/tramites";

function tipoDeTramite(nombre: string) {
  return Object.keys(NOMBRES_TRAMITE).find(key => NOMBRES_TRAMITE[key] === nombre) ?? nombre;
}

// PortalShell sincroniza el panel visible a través del evento nativo hashchange.
function mostrarHistorial() {
  window.location.hash = "historial";
}

export default function Tramites(){
  const {datos,guardar,busy}=useAcademico();
  const params=useSearchParams();
  const ausencias=faltasEstudiante(datos).filter(a=>a.estado==="Ausente" && !datos.casos.some(c=>c.sesionId===a.id && c.estado!=="Rechazado"));
  const [sesion,setSesion]=useState(params.get("sesion")??"");
  const falta=ausencias.find(a=>a.id===sesion);
  const tipos=["consulta","revision","justificacion"];
  const tipoInicial=tipoDeTramite(params.get("tipo") ?? "");
  const inicial=Object.hasOwn(NOMBRES_TRAMITE,tipoInicial)||tipoInicial==="fut_economico"||catalogoTramites.some(x=>x.nombre===tipoInicial) ? tipoInicial : "";
  const asuntoInicial=inicial ? [NOMBRES_TRAMITE[inicial]??inicial,params.get("unidad")].filter(Boolean).join(" · ").slice(0,90) : "";
  const registros=TRAMITES_INICIALES;
  const [filtro,setFiltro]=useState("all");
  const [consulta,setConsulta]=useState("");
  const [busqueda,setBusqueda]=useState("");
  const catalogo=catalogoTramites.filter(t=>normalizar([t.nombre,t.req,t.ruta[0]].join(" ")).includes(normalizar(consulta.trim())));
  const expedientes=datos.casos.filter(x=>filtro==="all"||x.periodo===filtro);
  const coincidencias=expedientes.filter(x=>normalizar([x.id,x.tipo,x.area,x.asunto,x.estado].join(" ")).includes(normalizar(busqueda.trim())));
  const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
  const [tipoElegido,setTipoElegido] = useState(inicial);
  const futEconomico = tipoElegido==="fut_economico";
  const nombre=nombreTramite(tipoElegido);
  const servicio=catalogoTramites.find(x=>x.nombre===nombre);
  const apoyo=servicio?.nombre==="Apoyo económico";
  const extra=servicio?.nombre==="Matrícula extemporánea";
  const avisoExtra=apoyo?restriccionApoyo(datos.matricula,fechaLocal()):extra?restriccionExtra(datos.matricula,fechaLocal()):"";
  const [mensaje,setMensaje]=useState("");

  const visibles=useMemo(()=>registros.filter(r=>(filtro==="all" || r.periodo===filtro) && normalizar([r.expediente,r.asunto,r.area,r.estado,NOMBRES_TRAMITE[r.tipo]??r.tipo].join(" ")).includes(normalizar(busqueda.trim()))).sort((a,b)=>{
    const key=(s:string)=>s.split("/").reverse().map(x=>x.padStart(2,"0")).join("");
    return key(b.fecha).localeCompare(key(a.fecha));
  }),[registros,filtro,busqueda]);
  async function handleSubmit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget; const fd=new FormData(form);
    const tipo=futEconomico ? "fut" : tipoElegido;
    const periodo=apoyo || extra ? PERIODO_MATRICULA : tipo==="justificacion" ? falta?.periodo??"" : String(fd.get("Periodo")??"");
    const asunto=futEconomico ? ASUNTO_FUT_ECONOMICO : String(fd.get("Asunto")??"").trim();
    const detalle=String(fd.get("Detalle")??"").trim();
    if(!tipo||!periodo||!asunto||!detalle){setMensaje("Completa los campos obligatorios del trámite.");return;}
    if(apoyo && selectedFiles.length<2){setMensaje("Adjunta el DNI y el sustento en archivos separados.");return;}
    if(selectedFiles.length>3||selectedFiles.some(f=>f.size>5*1024*1024||!(/\.(pdf|jpe?g|png)$/i.test(f.name)))){
      setMensaje("Adjunta hasta 3 archivos PDF, JPG o PNG de 5 MB como máximo cada uno.");return;
    }
    const sesionId=tipo==="justificacion" ? String(fd.get("sesionId") ?? "") : undefined;
    if(tipo==="justificacion" && !sesionId){setMensaje("Selecciona la sesión de inasistencia.");return;}
    if(!await guardar({accion:"solicitud",tipo,periodo,asunto,detalle:apoyo?String(fd.get("apoyo"))+" · "+detalle:detalle,sesionId},selectedFiles))return;
    setBusqueda("");setFiltro(periodo);setSelectedFiles([]);form.reset();setTipoElegido(inicial);
    setMensaje("Expediente registrado en demostración.");
    mostrarHistorial();
  }
  function cambiarTipo(tipo:string){
    if (tipo===tipoElegido) return;
    setSelectedFiles([]);
    setMensaje("");
    setTipoElegido(tipo);
  }
  function seleccionarTramite(nombre:string){
    cambiarTipo(tipoDeTramite(nombre));
    document.getElementById("trTipo")?.scrollIntoView({behavior:"smooth",block:"center"});
    document.getElementById("trTipo")?.focus({preventScroll:true});
  }
  return (
    <section className="ac-section" id="ac-tramites">
      <PortalSectionIntro title="Mis trámites" description="Organiza tus solicitudes y consulta las condiciones de presentación ante el instituto." />
      <div className="ac-grid ac-grid-2" id="nuevo">
        <article className="ac-card">
          <span className="ac-card-brow">
            {"NUEVA SOLICITUD"}
          </span>
          <h3>
            {"Nuevo trámite"}
          </h3>
          <p>
            {"Registra tus solicitudes académicas y consulta sus movimientos en el historial."}
          </p>
          <form className="ac-form" id="acFormTramite" onSubmit={handleSubmit}>
            <div className="mc-fut">
              <strong>
                {"Información del trámite"}
              </strong>
              <p>
                {"Selecciona el trámite. Para pedir una evaluación de descuento de matrícula, elige Apoyo económico o el FUT de descuento, explica el motivo y adjunta los documentos correspondientes."}
              </p>
            </div>
            <label>
              {"Tipo de trámite"}
              <select id="trTipo" value={tipoElegido} required name="Tipo" onChange={e => cambiarTipo(e.target.value)}>
                <option value="">
                  {"Selecciona el trámite"}
                </option>
                {tipos.map(tipo=><option key={tipo} value={tipo}>{NOMBRES_TRAMITE[tipo]}</option>)}
                <option value="solicitud">
                  {"Solicitud académica general"}
                </option>
                <option value="fut">
                  {"Formato Único de Trámite (FUT)"}
                </option>
                <option value="fut_economico">FUT · Descuento por situación económica</option>
                <option value="descuento">
                  {"Solicitud de evaluación de descuento de matrícula"}
                </option>
                <option value="reincorporacion">
                  {"Solicitud de reincorporación"}
                </option>
                <optgroup label="Catálogo de trámites y servicios">
                  {catalogoTramites.filter(x=>!Object.values(NOMBRES_TRAMITE).includes(x.nombre)).map(x=><option key={x.nombre}>{x.nombre}</option>)}
                </optgroup>
                <option value="otro">
                  {"Otro trámite académico"}
                </option>
              </select>
            </label>
            {servicio?.nombre==="Retiro voluntario" && <div className="mc-fut">
              <p>Si necesitas interrumpir tus estudios temporalmente, puedes solicitar una reserva o una licencia en lugar del retiro.</p>
              {["Reserva de matrícula","Licencia de estudios"].map(tipo=><button key={tipo} className="ac-action secondary" type="button" onClick={()=>seleccionarTramite(tipo)}>{tipo}</button>)}
            </div>}
            {servicio && <div className="mc-fut" role="status">
              <strong>Requisitos · {servicio.nombre}</strong><p>{servicio.req}</p>
              <p>Áreas responsables · {servicio.ruta.join(" → ")}</p>
            </div>}
            <label>
              {"Ciclo académico"}
              <select key={tipoElegido+sesion} id="trPeriodo" name="Periodo" defaultValue={tipoElegido==="justificacion" ? falta?.periodo??PERIODO_MATRICULA : apoyo || extra ? PERIODO_MATRICULA : params.get("periodo") ?? PERIODO_MATRICULA} disabled={apoyo||extra||tipoElegido==="justificacion"}>
                <option value="2025-I">
                  {"Ciclo I"}
                </option>
                <option value="2025-II">
                  {"Ciclo II"}
                </option>
                <option value="2026-I">
                  {"Ciclo III"}
                </option>
                <option value="2026-II">
                  {"Ciclo IV"}
                </option>
                <option value="2027-I">
                  {"Ciclo V"}
                </option>
                <option value="2027-II">
                  {"Ciclo VI"}
                </option>
              </select>
            </label>
            <label>
              {"Asunto"}
              <input key={tipoElegido} defaultValue={futEconomico ? ASUNTO_FUT_ECONOMICO : tipoElegido===inicial ? asuntoInicial : servicio?.nombre ?? ""} readOnly={futEconomico} id="trAsunto" maxLength={90} placeholder="Asunto de tu solicitud" required name="Asunto" />
            </label>
            <label>
              {servicio?.campo ?? "Motivo de la solicitud"}
              <textarea key={tipoElegido} id="trDetalle" maxLength={apoyo?1160:1200} placeholder="Describe el motivo de tu solicitud" required rows={5} name="Detalle">
              </textarea>
            </label>
            {tipoElegido==="justificacion"&&<label>Sesión de inasistencia<select name="sesionId" value={falta?.id??""} onChange={e=>setSesion(e.target.value)} required><option value="">{ausencias.length?"Seleccionar falta":"Sin faltas pendientes"}</option>{ausencias.map(a=><option key={a.id} value={a.id}>{a.fecha} · {a.unidad} · {a.periodo}</option>)}</select></label>}
            <label className="mc-file-label">
              {servicio?.adjunto || tipoElegido==="justificacion" ? "Adjuntar documentos obligatorios" : "Adjuntar documentos"}
              <span className="mc-hint">
                {"PDF, JPG o PNG · Hasta 5 MB por archivo"}
              </span>
              <input accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" key={tipoElegido} id="trArchivos" required={futEconomico||servicio?.adjunto||tipoElegido==="justificacion"} multiple type="file" name="Archivos" onChange={e => setSelectedFiles(Array.from(e.target.files ?? []))} />
              <small className="mc-hint" id="mcFileInfo">
                {selectedFiles.length ? selectedFiles.map(f => f.name).join(" · ") : "Puedes adjuntar hasta 3 archivos."}
              </small>
            </label>
            <p className="ac-muted">
              {"Bienestar Estudiantil evalúa las solicitudes de apoyo económico."}
            </p>
            {apoyo && <>
              <p>Importe regular S/ {IMPORTE_MATRICULA.toFixed(2)} · Adjunta tu DNI y el sustento del motivo elegido.</p>
              <Link href="/matricula">Volver a Mi matrícula</Link>
              <label>Tipo de apoyo<select key={tipoElegido} name="apoyo" required defaultValue={futEconomico?"Situación económica":""}>
                <option value="">Selecciona el motivo</option>
                <option>Situación económica</option><option>Hermano matriculado</option><option>Otro</option>
              </select></label>
            </>}
            {avisoExtra && <p role="status">{avisoExtra}</p>}
            <button className="ac-action" disabled={busy||!!avisoExtra} type="submit">
              {"Guardar trámite"}
            </button>
          </form>
          <section className="mc-tramite-catalog" aria-labelledby="mcTramiteCatalogTitle">
            <h3 id="mcTramiteCatalogTitle">Catálogo de trámites y servicios</h3>
            <p>Seleccione un trámite para consultar sus requisitos y registrar la solicitud. Los derechos y plazos se verifican según el procedimiento institucional.</p>
            <input className="mi-input" id="trCatalogSearch" aria-label="Buscar trámite o servicio" type="search" value={consulta} onChange={e=>setConsulta(e.target.value)} placeholder="Buscar trámite o servicio"/>
            {!catalogo.length && <p role="status">No se encontraron trámites.</p>}
            <div className="mc-tramite-catalog-grid">
              {catalogo.map(tramite=><article className="mc-tramite-catalog-item" key={tramite.nombre}>
                <strong>{tramite.nombre}</strong>
                <small>{tramite.req}</small>
                <span>Área inicial: {tramite.ruta[0]}</span>
                <button className="ac-action secondary" type="button" onClick={()=>seleccionarTramite(tramite.nombre)}>Solicitar</button>
              </article>)}
            </div>
          </section>
    {mensaje && <p role="status" className="ac-muted">{mensaje}</p>}
        </article>
      </div>
      <div className="ac-card ac-block" id="historial">
        <div className="request-metrics">
          <div>Solicitudes<strong>{expedientes.length}</strong><small>Expedientes</small></div>
          <div>En atención<strong>{expedientes.filter(x=>!["Cerrado","Rechazado","Observado","Aceptado"].includes(x.estado)).length}</strong><small>En trámite</small></div>
          <div>Observadas<strong>{expedientes.filter(x=>x.estado==="Observado").length}</strong><small>Subsanación</small></div>
        </div>
        <div className="ac-row"><h3>Expedientes</h3><Link className="ac-action" href="#nuevo">Nueva solicitud</Link></div>
        <div className="mc-history-tools">
          <input className="mi-input" id="trSearch" type="search" aria-label="Buscar expediente" placeholder="Buscar expediente" value={busqueda} onChange={e=>setBusqueda(e.target.value)}/>
          <label htmlFor="trFiltroPeriodo">
            {"Ciclo académico"}
          </label>
          <select id="trFiltroPeriodo" value={filtro} onChange={e => setFiltro(e.target.value)}>
            <option value="all">
              {"Todos los ciclos"}
            </option>
            <option value="2025-I">
              {"Ciclo I"}
            </option>
            <option value="2025-II">
              {"Ciclo II"}
            </option>
            <option value="2026-I">
              {"Ciclo III"}
            </option>
            <option value="2026-II">
              {"Ciclo IV"}
            </option>
            <option value="2027-I">
              {"Ciclo V"}
            </option>
            <option value="2027-II">
              {"Ciclo VI"}
            </option>
          </select>
        </div>
        <div className="ac-table-wrap">
          <table className="ac-table">
            <thead>
              <tr>
                <th>
                  {"Periodo"}
                </th>
                <th>
                  {"Fecha"}
                </th>
                <th>
                  {"Trámite"}
                </th>
                <th>
                  {"Asunto"}
                </th>
                <th>
                  {"Estado"}
                </th>
              </tr>
            </thead>
            <tbody id="trTabla">
              {visibles.length === 0 ? <tr><td colSpan={5} className="ac-center">No hay trámites para este periodo.</td></tr> : visibles.map((r,i) => <tr key={`${r.periodo}-${r.fecha}-${i}`}><td>{periodoVisible(r.periodo)}</td><td>{r.fecha}</td><td>{NOMBRES_TRAMITE[r.tipo] ?? r.tipo}</td><td><details><summary>{r.asunto}</summary>
              {r.expediente && <p>Expediente de demostración · {r.expediente}</p>}
              {r.area && <p>Área responsable · {r.area}</p>}
              <p>{r.detalle}</p>
              {r.archivos?.length ? <p>Adjuntos de demostración · {r.archivos.join(", ")}</p> : null}
              {r.observacion && <p>Observación · {r.observacion}</p>}
              <p>Respuesta institucional · {r.respuesta ?? "Sin respuesta registrada"}</p>
            </details></td><td><span className={`mc-state-badge mc-state-${statusClass(r.estado)}`}>{r.estado}</span>{r.tipo === "descuento" && r.estado === "Aceptado" && <small className="mc-verified-note">Verificado</small>}</td></tr>)}
            </tbody>
          </table>
        </div>
        <h3>Seguimiento de expedientes</h3>
        {coincidencias.length ? coincidencias.map(c=><Expediente caso={c} key={c.id}/>) : <p className="mi-empty">No hay expedientes para esta consulta.</p>}
      </div>
    </section>
  );
}
