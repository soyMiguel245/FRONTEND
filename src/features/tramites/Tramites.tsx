"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { leerTramites, guardarTramites, NOMBRES_TRAMITE, statusClass, type TramiteDemo } from "@/data/demo/tramites";

/** La UI es original, los borradores se guardan únicamente en el navegador. */
export default function Tramites(){
  const [registros,setRegistros]=useState<TramiteDemo[]>([]);
  const [filtro,setFiltro]=useState("all");
  const [selectedFiles,setSelectedFiles]=useState<File[]>([]);
  const [mensaje,setMensaje]=useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setRegistros(leerTramites()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const visibles=useMemo(()=>registros.filter(r=>filtro==="all" || r.periodo===filtro).sort((a,b)=>{
    const key=(s:string)=>s.split("/").reverse().map(x=>x.padStart(2,"0")).join("");
    return key(b.fecha).localeCompare(key(a.fecha));
  }),[registros,filtro]);
  function handleSubmit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget; const fd=new FormData(form);
    const tipo=String(fd.get("Tipo")??"");
    const periodo=String(fd.get("Periodo")??"2025-II");
    const asunto=String(fd.get("Asunto")??"").trim();
    const detalle=String(fd.get("Detalle")??"").trim();
    if(!tipo||!periodo||!asunto||!detalle){setMensaje("Completa los campos obligatorios del trámite.");return;}
    if(selectedFiles.length>3||selectedFiles.some(f=>f.size>5*1024*1024||!(/\.(pdf|jpe?g|png)$/i.test(f.name)))){
      setMensaje("Adjunta hasta 3 archivos PDF, JPG o PNG de 5 MB como máximo cada uno.");return;
    }
    const nuevo:TramiteDemo={tipo,periodo,asunto,detalle,archivos:selectedFiles.map(f=>f.name),fecha:new Date().toLocaleDateString("es-PE"),estado:"En evaluación"};
    const prev=registros.slice(4); // registros iniciales del HTML, sin duplicarlos en storage
    const ok=guardarTramites([...prev,nuevo]);
    setRegistros([...registros,nuevo]);
    setFiltro(periodo);setSelectedFiles([]);form.reset();
    setMensaje(ok?"Trámite guardado en este navegador (demostración). No se envió al instituto.":"Trámite guardado solo durante esta sesión. No se envió al instituto.");
    document.getElementById("historial")?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  return (
    <section className="ac-section" id="ac-tramites">
      <div className="mc-section-intro">
        <h1 className="ac-heading">
          {"Mis trámites"}
        </h1>
        <p className="ac-lead">
          {"Organiza tus solicitudes y consulta las condiciones de presentación ante el instituto."}
        </p>
        <div className="mc-subtitle">
        </div>
      </div>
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
                {"Selecciona el tipo de solicitud, incluido el Formato Único de Trámite (FUT), indica el periodo lectivo y adjunta los documentos correspondientes."}
              </p>
            </div>
            <label>
              {"Tipo de trámite"}
              <select id="trTipo" required name="Tipo">
                <option value="">
                  {"Selecciona el trámite"}
                </option>
                <option value="solicitud">
                  {"Solicitud académica general"}
                </option>
                <option value="fut">
                  {"Formato Único de Trámite (FUT)"}
                </option>
                <option value="descuento">
                  {"Solicitud de evaluación de descuento de matrícula"}
                </option>
                <option value="reincorporacion">
                  {"Solicitud de reincorporación"}
                </option>
                <option value="otro">
                  {"Otro trámite académico"}
                </option>
              </select>
            </label>
            <label>
              {"Periodo lectivo"}
              <select id="trPeriodo" name="Periodo" defaultValue="2025-II">
                <option value="2025-I">
                  {"Ciclo I · 2025-I"}
                </option>
                <option value="2025-II">
                  {"Ciclo II · 2025-II"}
                </option>
                <option value="2026-I">
                  {"Ciclo III · 2026-I"}
                </option>
                <option value="2026-II">
                  {"Ciclo IV · 2026-II"}
                </option>
                <option value="2027-I">
                  {"Ciclo V · 2027-I"}
                </option>
                <option value="2027-II">
                  {"Ciclo VI · 2027-II"}
                </option>
              </select>
            </label>
            <label>
              {"Asunto"}
              <input id="trAsunto" maxLength={90} placeholder="Asunto de tu solicitud" required name="Asunto" />
            </label>
            <label>
              {"Motivo de la solicitud"}
              <textarea id="trDetalle" maxLength={1200} placeholder="Describe el motivo de tu solicitud" required rows={5} name="Detalle">
              </textarea>
            </label>
            <label className="mc-file-label">
              {"Adjuntar documentos"}
              <span className="mc-hint">
                {"PDF, JPG o PNG · Hasta 5 MB por archivo"}
              </span>
              <input accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" id="trArchivos" multiple type="file" name="Archivos" onChange={e => setSelectedFiles(Array.from(e.target.files ?? []))} />
              <small className="mc-hint" id="mcFileInfo">
                {selectedFiles.length ? selectedFiles.map(f => f.name).join(" · ") : "Puedes adjuntar hasta 3 archivos."}
              </small>
            </label>
            <p className="ac-muted">
              {"Las solicitudes de descuento están sujetas a evaluación y aprobación de la Dirección."}
            </p>
            <button className="ac-action" type="submit">
              {"Guardar trámite"}
            </button>
          </form>
    {mensaje && <p role="status" className="ac-muted">{mensaje}</p>}
        </article>
      </div>
      <div className="ac-card ac-block" id="historial">
        <div className="ac-row">
          <h3>
            {"Historial de trámites"}
          </h3>
        </div>
        <div className="mc-history-tools">
          <label htmlFor="trFiltroPeriodo">
            {"Periodo lectivo"}
          </label>
          <select id="trFiltroPeriodo" value={filtro} onChange={e => setFiltro(e.target.value)}>
            <option value="all">
              {"Todos los periodos"}
            </option>
            <option value="2025-I">
              {"Ciclo I · 2025-I"}
            </option>
            <option value="2025-II">
              {"Ciclo II · 2025-II"}
            </option>
            <option value="2026-I">
              {"Ciclo III · 2026-I"}
            </option>
            <option value="2026-II">
              {"Ciclo IV · 2026-II"}
            </option>
            <option value="2027-I">
              {"Ciclo V · 2027-I"}
            </option>
            <option value="2027-II">
              {"Ciclo VI · 2027-II"}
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
              {visibles.length === 0 ? <tr><td colSpan={5} className="ac-center">No hay trámites para este periodo.</td></tr> : visibles.map((r,i) => <tr key={`${r.periodo}-${r.fecha}-${i}`}><td>{r.periodo}</td><td>{r.fecha}</td><td>{NOMBRES_TRAMITE[r.tipo] ?? r.tipo}</td><td>{r.asunto}</td><td><span className={`mc-state-badge mc-state-${statusClass(r.estado)}`}>{r.estado}</span>{r.tipo === "descuento" && r.estado === "Aceptado" && <small className="mc-verified-note">Verificado</small>}</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
