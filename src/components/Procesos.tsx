"use client";
import {useState} from "react";
import {useAcademico} from "./layout/AcademicProvider";
import {avisosPortal} from "@/lib/avisos";
import {PERIODO_MATRICULA} from "@/data/demo/matricula";
import {fechaLocal,type Caso,type Adjunto} from "@/lib/academico";
import {descargarDocumento} from "@/lib/documentos";

export function Archivo({doc}:{doc:Adjunto}){
  return <a href={"/api/demo-academico?archivo="+encodeURIComponent(doc.id)} download={doc.nombre}>{doc.nombre}</a>;
}
export function Aula(){
  const url=process.env.NEXT_PUBLIC_SIGAEST_URL;
  return <section className="campus-box"><h2>Aula virtual institucional - SIGAEST</h2>
    {url && URL.canParse(url) && new URL(url).protocol==="https:" ? <a href={url} target="_blank" rel="noopener noreferrer">Ingresar al aula virtual</a>:<p>El acceso al aula virtual no está disponible. Consulte con el área de TIC.</p>}
  </section>
}
export function Avisos({rol}:{rol:"teacher"|"student"}){
  const {datos,guardar,busy}=useAcademico();
  const lista=avisosPortal(datos,rol);
  if (!lista.length) return <section className="mi-card"><h2>Comunicados académicos</h2><div className="mi-empty">No hay registros disponibles.</div></section>;
  return <section className="campus-box"><h2>Comunicados académicos</h2>
    {lista.map(x=><p key={x.id}><time>{x.fecha}</time> · {x.texto} <strong>{datos.leidos.includes(x.id)?"Leído":"Nuevo"}</strong></p>)}
    <button className="campus-btn" disabled={busy||lista.every(a=>datos.leidos.includes(a.id))} onClick={()=>guardar({accion:"lectura",ids:lista.map(a=>a.id)})}>Marcar avisos como leídos</button>
  </section>
}
export function Expediente({caso,docente=false}:{caso:Caso;docente?:boolean}){
  const {guardar,busy}=useAcademico();
  const practica=caso.tipo.includes("EFSRT");
  const responder=docente && caso.area==="Docente" && caso.estado==="En evaluación";
  const corregir=(!docente || caso.area!=="Docente") && caso.estado==="Observado" && !!caso.plazo && caso.plazo>=fechaLocal();
  const filas=[caso.id,caso.tipo,caso.asunto,caso.periodo,caso.detalle,caso.estado+" · "+caso.area,...(caso.plazo?["Plazo de subsanación · "+caso.plazo]:[]),...caso.historial.map(x=>[x.fecha,x.actor,x.texto].join(" · "))];
  return <details className="campus-case"><summary>{caso.asunto} · {caso.estado}</summary>
    <p>{caso.id} · {caso.periodo} · {caso.area}</p><p>{caso.tipo} · {caso.detalle}</p>
    {caso.sesionId && <p>Sesión · {caso.sesionId}</p>}
    {caso.documentos.map(doc=><p key={doc.id}><Archivo doc={doc}/></p>)}
    {caso.entrega && <p>Documento de respuesta · Demostración sin validez oficial · {caso.entrega.fecha} · {caso.entrega.referencia} · <Archivo doc={caso.entrega}/></p>}
    {caso.respuesta && <p>Respuesta · {caso.respuesta}</p>}
    {caso.plazo && <p>{caso.plazo<fechaLocal()?"Plazo vencido":"Subsanar hasta"} · {caso.plazo}</p>}
    <h4>Historial de decisiones</h4>
    {caso.historial.map((x,i)=><p key={i}>{x.fecha} · {x.actor} · {x.texto}</p>)}
    <button className="campus-btn" type="button" onClick={()=>descargarDocumento("Seguimiento de expediente",filas)}>Descargar seguimiento PDF</button>
    {(corregir||responder)&&<form className="campus-form" onSubmit={async e=>{
      e.preventDefault();
      const f=e.currentTarget,fd=new FormData(f),texto=String(fd.get("texto")).trim();
      const ok=corregir?await guardar({accion:"subsanar",id:caso.id,texto},fd.getAll("archivo").filter((x):x is File=>x instanceof File&&x.size>0)):
        await guardar({accion:"resolver",id:caso.id,texto,decision:fd.get("decision")==="Mantener nota"?"Mantener nota":fd.get("decision")==="Observar"?"Observar":"Derivar",horas:Number(fd.get("horas"))});
      if(ok)f.reset();
    }}>
      <label>{corregir?"Corrección realizada":practica?"Evaluación y respuesta":"Respuesta fundamentada"}<textarea name="texto" required maxLength={1200}/></label>
      {corregir?<label>Documentación corregida<input name="archivo" type="file" multiple accept=".pdf,.jpg,.jpeg,.png"/></label>:<>
        {practica&&<label>Horas acreditadas<input type="number" min="1" name="horas"/></label>}
        <label>Decisión<select name="decision"><option>Observar</option><option>Derivar</option>{caso.tipo==="Revisión de calificación" && <option>Mantener nota</option>}</select></label>
      </>}
      <button className="campus-btn" disabled={busy}>{corregir?"Subsanar y reenviar":"Registrar decisión"}</button>
    </form>}
  </details>
}

export function Documentacion({docente=false,tipoInicial}:{docente?:boolean;tipoInicial?:string}){
  const {datos,guardar,busy}=useAcademico();
  const [mensaje,setMensaje]=useState("");
  const tipos=["Rectificación de datos","Actualización documental"];
  return <section className="campus-box"><h3>{docente?"Expediente docente":"Rectificación y actualización documental"}</h3>
    <form className="campus-form" onSubmit={async e=>{
      e.preventDefault();const f=e.currentTarget,fd=new FormData(f),tipo=String(fd.get("tipo"));
      setMensaje("");
      if(await guardar({accion:"solicitud",tipo,asunto:tipo,detalle:String(fd.get("detalle")),periodo:PERIODO_MATRICULA},fd.getAll("archivo").filter((x):x is File=>x instanceof File))){
        f.reset();setMensaje("Solicitud registrada para revisión en la demostración.");
      }
    }}>
      <label>Solicitud<select name="tipo" defaultValue={tipoInicial}>{tipos.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Datos a modificar o documento a actualizar<textarea name="detalle" required maxLength={1200}/></label>
      <label>Sustento ficticio · PDF, JPG o PNG<input name="archivo" type="file" accept=".pdf,.png,.jpg,.jpeg" required/></label>
      <button className="campus-btn" disabled={busy}>Enviar solicitud</button><p role="status">{mensaje}</p>
    </form>
    {datos.casos.filter(c=>tipos.includes(c.tipo)).map(c=><Expediente key={c.id} caso={c} docente={docente}/>)}
  </section>
}
