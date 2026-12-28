"use client";

import "./admision.css";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Card, Table } from "@/components/layout/Integrated";
import { secciones } from "@/data/demo/admision";
import { fechaLocal } from "@/lib/academico";
import { descargarDocumento } from "@/lib/documentos";

export default function FichaAdmision({ volver }: { volver: () => void }) {
  const [convocatoria, publicar] = useState<import("@/lib/gestion").DatosGestion["admision"]>();
  const [fallo, avisar] = useState(false);
  useEffect(() => {
    const control = new AbortController();
    fetch("/api/demo-gestion?convocatoria=1", {signal:control.signal,cache:"no-store"})
      .then(async r => {
        const valor:unknown = await r.json();
        if (!r.ok || !valor || typeof valor !== "object" ||
          !("fechas" in valor) || typeof valor.fechas !== "string" ||
          !("instrucciones" in valor) || typeof valor.instrucciones !== "string" ||
          !("abierta" in valor) || typeof valor.abierta !== "boolean") throw Error();
        publicar({fechas:valor.fechas,instrucciones:valor.instrucciones,abierta:valor.abierta});
      }).catch(() => {if (!control.signal.aborted) avisar(true)});
    return () => control.abort();
  }, []);
  const [hoy] = useState(fechaLocal);
  const [datos, setDatos] = useState<Record<string,string>>({});
  const [vista, setVista] = useState<"inicio"|"resultados"|"ficha"|"generada">("inicio");
  const [paso, setPaso] = useState(0);
  const pasos = ["Identificación","Programa y modalidad","Procedencia","Revisión"];
  const grupos = [[secciones[1]], [secciones[0],secciones[2]], [secciones[3]], []];
  const nacimiento = datos.birth;
  const edad = nacimiento && nacimiento <= hoy
    ? Number(hoy.slice(0,4)) - Number(nacimiento.slice(0,4)) - Number(hoy.slice(5) < nacimiento.slice(5))
    : null;
  const visible = (key:string) => {
    if (key==="exoneration") return datos.mode==="Exoneración";
    if (key==="disabilityDetail") return datos.disability==="Sí";
    if (key==="parentDni" || key==="parentPhone") return edad!==null && edad<18;
    return true;
  };
  const seccionDatos = secciones.map(({title,fields})=>({
    title, rows:fields.filter(f=>visible(f.key) && datos[f.key]).map(f=>[f.label,datos[f.key]])
  }));
  const titulo="Ficha de inscripción al examen de admisión";
  const aviso="La descarga de la ficha no acredita inscripción ni vacante. Presente el documento impreso en el instituto.";
  const estado=convocatoria ? convocatoria.abierta ? "Convocatoria abierta" : "Convocatoria cerrada" : fallo ? "Sin información" : "Consultando convocatoria…";
  const acciones=["Completar la ficha de postulación","Descargar, imprimir y firmar la ficha","Realizar el pago en caja si corresponde","Presentar documentos y rendir el examen presencial"];
  function mostrar(pagina:typeof vista, indice=0) {
    setPaso(indice);
    setVista(pagina);
    window.scrollTo(0,0);
  }
  function leer(form:HTMLFormElement) {
    const campos=Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,String(v)]));
    const segunda=form.querySelector<HTMLSelectElement>('[name="program2"]');
    segunda?.setCustomValidity(campos.program===campos.program2 ? "Seleccione un programa distinto de la primera opción." : "");
    setDatos(prev=>({...prev,...campos}));
  }
  return <main id="mcPublic">
    <header className="mi-public-top">
      <Image src="/images/logo-micampus-uiux.png" width={1150} height={383} unoptimized alt="MiCAMPUS"/>
      <nav aria-label="Admisión">
        <button onClick={()=>mostrar("inicio")}>Admisión</button>
        <button onClick={()=>mostrar("resultados")}>Resultados</button>
        <button className="mi-btn secondary" onClick={()=>{volver();window.scrollTo(0,0)}}>Acceso institucional</button>
      </nav>
    </header>
    <div className="mi-public-main">
      {fallo && <p role="alert">No se pudo consultar la convocatoria. Vuelve a abrir la ficha.</p>}
      {vista==="inicio" && <>
        <section className="ad-hero">
          <div>
            <span className="mi-tag">{estado}</span>
            <h1>Admisión institucional</h1>
            <p>Inicia tu postulación al IESTP Pampas – Tayacaja. Consulta las fechas, completa la ficha y preséntala en la institución.</p>
            <div className="mi-actions">
              <button className="mi-btn" disabled={!convocatoria?.abierta} onClick={()=>mostrar("ficha")}>Llenar ficha de inscripción</button>
              <button className="mi-btn secondary" onClick={()=>mostrar("resultados")}>Consultar resultados</button>
            </div>
          </div>
          <div className="ad-photo" role="img" aria-label="Campus institucional"/>
        </section>
        <div className="ad-columns ad-start">
          <Card title="Proceso de inscripción"><ol>{acciones.map(a=><li key={a}>{a}</li>)}</ol></Card>
          <Card title="Información de la convocatoria">
            <dl>
              <div><dt>Estado</dt><dd>{estado}</dd></div>
              <div><dt>Fechas</dt><dd>{convocatoria?.fechas || "—"}</dd></div>
              <div><dt>Modalidad</dt><dd>Según convocatoria</dd></div>
            </dl>
            <p>{convocatoria?.instrucciones}</p><p className="mi-note">{aviso}</p>
          </Card>
        </div>
      </>}
      {vista==="resultados" && <>
        <h1>Resultados de admisión</h1>
        <p>Los resultados oficiales se consultan en la página institucional.</p>
        <Card title="Consulta de referencia">
          <p className="mi-note">La evaluación y publicación oficial se realizan fuera de MiCAMPUS.</p>
          <a className="mi-btn" target="_blank" rel="noopener noreferrer" href="https://iestppampastayacaja.edu.pe/">Ir a la página institucional ↗</a>
        </Card>
      </>}
      {vista==="ficha" && <>
        <div className="ad-title">
          <div><h1>Ficha de inscripción</h1><p>{pasos[paso]}</p></div>
          <button onClick={()=>mostrar("inicio")}>← Volver a admisión</button>
        </div>
        <div className="ad-columns">
          <section className="mi-card">
            <ol className="ad-steps">{pasos.map((nombre,i)=><li key={nombre} aria-current={paso===i?"step":undefined} data-ready={i<=paso}>{nombre}</li>)}</ol>
            <form key={paso} autoComplete="off" onInput={e=>leer(e.currentTarget)} onSubmit={e=>{
              e.preventDefault();
              leer(e.currentTarget);
              if(paso===3) mostrar("generada");
              else mostrar("ficha",paso+1);
            }}>
              {paso===3 && seccionDatos.map(({title,rows},i)=><section key={title}>
                <h3>{title}</h3>
                <Table head={["Campo","Información"]} rows={rows}/>
                <button type="button" onClick={()=>mostrar("ficha",grupos.findIndex(grupo=>grupo.includes(secciones[i])))}>Corregir datos</button>
              </section>)}
            {grupos[paso].map(({title,fields})=><section key={title}>
              <div className="mi-fields">
                {fields.filter(f=>visible(f.key)).map(f=><label key={f.key} className={f.full?"full":undefined}>
                  {f.label}
                  {f.options ? <select className="mi-input" name={f.key} required={f.key!=="program2"} defaultValue={datos[f.key]}>
                    {f.options.map(o=><option key={o} value={o}>{o}</option>)}
                  </select> : f.key==="age" ? <input className="mi-input" readOnly name="age" value={edad??""}/> :
                    <input className="mi-input" required name={f.key} type={f.type} defaultValue={datos[f.key]}
                      maxLength={f.key==="receipt"?30:undefined} pattern={f.pattern}
                      min={f.key==="schoolYear"?1900:undefined}
                      max={f.key==="birth"?hoy:f.key==="schoolYear"?hoy.slice(0,4):undefined}/>}
                </label>)}
              </div>
            </section>)}
              <div className="mi-actions">
                {paso>0 && <button className="mi-btn secondary" type="button" onClick={()=>mostrar("ficha",paso-1)}>Anterior</button>}
                <button className="mi-btn" type="submit">{paso===3?"Generar ficha":"Continuar"}</button>
              </div>
            </form>
          </section>
          <Card title="Antes de continuar">
            <p className="mi-note">Utiliza datos ficticios para esta demostración. No se envían datos a la institución.</p>
            <dl>
              <div><dt>Paso</dt><dd>{paso+1} de 4</dd></div>
              <div><dt>Estado</dt><dd>Borrador de ficha</dd></div>
            </dl>
          </Card>
        </div>
      </>}
      {vista==="generada" && <>
        <h1>Ficha de inscripción generada</h1>
        <p>Presenta la ficha y los documentos requeridos en el instituto.</p>
        <div className="ad-columns">
          <Card title="Ficha de postulación">
            <p className="mi-note">{aviso}</p>
            <dl>
              <div><dt>Postulante</dt><dd>{datos.names} {datos.last}</dd></div>
              <div><dt>DNI</dt><dd>{datos.dni}</dd></div>
              <div><dt>Programa</dt><dd>{datos.program}</dd></div>
              <div><dt>Estado</dt><dd>Ficha generada</dd></div>
            </dl>
            <div className="mi-actions">
              <button className="mi-btn" onClick={()=>descargarDocumento(titulo,[
                "IESTP Pampas–Tayacaja · Demostración",aviso,
                ...seccionDatos.flatMap(s=>[s.title,...s.rows.map(row=>row.join(" · "))]),
                "Fotografía ____________________       Firma ____________________"
              ])}>Descargar ficha PDF</button>
              <button className="mi-btn secondary" onClick={()=>mostrar("inicio")}>Volver a admisión</button>
            </div>
          </Card>
          <Card title="Siguientes pasos"><ol>{acciones.slice(1).map(a=><li key={a}>{a}</li>)}</ol></Card>
        </div>
      </>}
    </div>
    <footer>IESTP Pampas – Tayacaja · Admisión institucional</footer>
  </main>;
}