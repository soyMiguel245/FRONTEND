"use client";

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
  const [vista, setVista] = useState(false);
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
  function cambiarVista(valor:boolean) {
    setVista(valor);
    window.scrollTo(0,0);
  }
  return <main id="mcPublic">
    <div className="mi-public-top">
      <Image src="/images/logo-micampus-uiux.png" width={1150} height={383} unoptimized alt="MiCAMPUS"/>
      <button className="mi-btn secondary" onClick={()=>{volver();window.scrollTo(0,0)}}>Volver al inicio</button>
    </div>
    <div className="mi-public-main">
      {fallo && <p role="alert">No se pudo consultar la convocatoria. Vuelve a abrir la ficha.</p>}
      {convocatoria && <Card title={convocatoria.abierta ? "Convocatoria de admisión" : "Convocatoria cerrada"}>
        <p>{convocatoria.fechas}</p><p>{convocatoria.instrucciones}</p>
      </Card>}
      {vista ? <>
        <h1>Vista previa de la ficha de inscripción</h1>
        {seccionDatos.map(({title,rows})=><Card title={title} key={title}>
          <Table head={["Campo","Información"]} rows={rows}/>
        </Card>)}
        <Card title="Presentación de la ficha">
          <p className="mi-note">Imprima la ficha, adjunte su fotografía y firme el documento antes de presentarlo en el instituto. La ficha no acredita inscripción ni vacante.</p>
          <div className="mi-actions">
            <button className="mi-btn secondary" onClick={()=>cambiarVista(false)}>Corregir datos</button>
            <button className="mi-btn" onClick={()=>descargarDocumento(titulo,[
              "IESTP Pampas–Tayacaja · Demostración",aviso,
              ...seccionDatos.flatMap(s=>[s.title,...s.rows.map(row=>row.join(" · "))]),
              "Fotografía ____________________       Firma ____________________"
            ])}>Descargar ficha PDF</button>
          </div>
        </Card>
      </> : <>
        <div className="mi-welcome"><h1>{titulo}</h1><p className="mi-muted">IESTP Pampas–Tayacaja</p></div>
        <Card title="Información de admisión">
          <p>Fechas de admisión pendientes de publicación</p>
          <p className="mi-note">Presentar la ficha impresa y continuar el proceso presencial.</p>
          <p className="mi-note">{aviso}</p>
        </Card>
        <Card title="Ficha de inscripción">
          <form autoComplete="off" onInput={e=>{
            const form=e.currentTarget;
            const valores = new FormData(form);
            const segunda = form.querySelector<HTMLSelectElement>('[name="program2"]');
            segunda?.setCustomValidity(valores.get("program")===valores.get("program2") ? "Seleccione un programa distinto de la primera opción." : "");
            setDatos(Object.fromEntries(Array.from(valores,([k,v])=>[k,String(v)])));
          }} onSubmit={e=>{
            e.preventDefault();
            setDatos(Object.fromEntries(Array.from(new FormData(e.currentTarget),([k,v])=>[k,String(v)])));
            cambiarVista(true);
          }}>
            {secciones.map(({title,fields})=><section key={title}>
              <h3>{title}</h3>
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
            <div className="mi-actions"><button className="mi-btn">Revisar ficha</button></div>
          </form>
        </Card>
      </>}
    </div>
  </main>;
}
