import {useState,type ReactNode} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {enPlazo,estados,fechaLocal,notaValida,resumen,type Nota} from "@/lib/academico";
import type {MarcaAsistencia} from "@/lib/contratos";
import type {Unidad} from "@/data/demo/docente";
import {descargarDocumento} from "@/lib/documentos";
import {cumpleAsistencia} from "@/data/demo/academicos";

export function Asistencia({curso,children}:{curso:Unidad;children:ReactNode}){
  const {datos,guardar,busy}=useAcademico();
  const [fecha,setFecha]=useState(fechaLocal);
  const [mensaje,setMensaje]=useState("");
  const lista=datos.sesiones.filter(s=>s.cargaId===curso.id);
  const sesion=lista.find(s=>s.fecha===fecha);
  const cierre=datos.cierres?.[curso.id]??curso.cierre;
  const cerrado=!curso.habilitado || !enPlazo(fechaLocal(),curso.apertura,cierre)
    || ["Publicado","En revisión"].includes(datos.actas[curso.id]?.estado);
  const hasta=fechaLocal()<cierre?fechaLocal():cierre;
  function elegir(dia:string){setFecha(dia);setMensaje("")}
  return <>
    <Card title="Selección de sesión">
      <div className="mi-fields">
        {children}
        <label>Fecha de sesión<input className="mi-input" type="date" min={curso.apertura} max={hasta} form="listaAsistencia" required value={fecha} onChange={e=>elegir(e.target.value)}/></label>
      </div>
    </Card>
    <div className="doc-columns">
    <Card title="Lista de matriculados">
      {cerrado && <p role="status">Asistencia cerrada. Puedes consultar el historial.</p>}
      {!curso.alumnos.length ? <div className="mi-empty">No hay estudiantes matriculados. La lista se actualiza cuando Secretaría confirma las matrículas.</div> :
      <form id="listaAsistencia" onSubmit={async e=>{
        e.preventDefault();setMensaje("");
        const fd=new FormData(e.currentTarget);
        const marcas=Object.fromEntries(curso.alumnos.map(a=>[a.id,fd.get(a.id) as MarcaAsistencia]));
        if(await guardar({accion:"asistencia",fecha,cargaId:curso.id,marcas}))setMensaje("Asistencia guardada en la demostración.");
      }}>
        <fieldset disabled={cerrado || busy}>
        <Table key={fecha} head={["Estudiante","Identificador","Estado"]} rows={curso.alumnos.map(a=>[a.nombre,a.id,
          <select key={a.id} className="mi-input" aria-label={"Asistencia de "+a.nombre} onChange={()=>setMensaje("")} required name={a.id} defaultValue={sesion?.marcas[a.id]??""}>
            <option value="">Seleccionar…</option>{estados.map(x=><option key={x}>{x}</option>)}
          </select>])}/>
        <div className="mi-actions"><button disabled={busy} className="mi-btn">{sesion?"Guardar corrección":"Guardar asistencia"}</button><span role="status">{mensaje}</span></div>
      </fieldset></form>}
    </Card>
    <Card title="Sesión">
      <dl className="mi-period">
        <div><dt>Unidad</dt><dd>{curso.unidad}</dd></div>
        <div><dt>Fecha</dt><dd>{fecha||"—"}</dd></div>
        <div><dt>Matriculados</dt><dd>{curso.alumnos.length}</dd></div>
        <div><dt>Estado</dt><dd>{sesion?"Registrada":"Sin registro"}</dd></div>
      </dl>
    </Card>
    </div>
    <Card title="Historial de asistencia">
      <Table head={["Fecha","Estudiante","Estado","Trazabilidad","Acción"]} rows={lista.flatMap(s=>curso.alumnos.map(a=>[s.fecha,a.nombre,s.marcas[a.id],
        <details key={s.id}><summary>Ver cambios</summary>{s.historial.map((h,i)=><p key={i}>{h.fecha} · {h.texto}</p>)}</details>,
        <button key={a.id} disabled={cerrado} className="mi-btn secondary" onClick={()=>{elegir(s.fecha);window.scrollTo(0,0)}}>Corregir</button>]))}/>
    </Card>
    <Card title="Resumen por unidad">
      <Table head={["Estudiante","Sesiones","Faltas","Justificadas","Asistencia","Inasistencia","Cumplimiento"]} rows={curso.alumnos.map(a=>{
        const r=resumen(lista.map(s=>s.marcas[a.id]));
        return [a.nombre,r.sesiones,r.faltas,r.justificadas,r.sesiones?r.porcentaje.toFixed(1)+" %":"—",r.sesiones?(100-r.porcentaje).toFixed(1)+" %":"—",!r.sesiones?"Sin registro":cumpleAsistencia(r.porcentaje)?"Cumple":"Por debajo del 75 %"];
      })}/>
    </Card>
  </>;
}

const campos={ue1:"UE I",ue2:"UE II",final:"Nota final"} as const;
const claves=Object.keys(campos) as (keyof Nota)[];
export function Notas({curso}:{curso:Unidad}){
  const {datos,guardar,busy}=useAcademico();
  const acta=datos.actas[curso.id];
  const [valores,setValores]=useState<Record<string,Nota>>(()=>Object.fromEntries(curso.alumnos.map(a=>[a.id,acta?.notas[a.id]??{ue1:"",ue2:"",final:""}])));
  const [mensaje,setMensaje]=useState("");
  const cierre=datos.cierres?.[curso.id]??curso.cierre;
  const editable=curso.alumnos.length>0&&curso.habilitado&&enPlazo(fechaLocal(),curso.apertura,cierre)&&(!acta||["Borrador","Observado"].includes(acta.estado));
  const pendientes=curso.alumnos.flatMap(a=>{
    const faltan=claves.filter(k=>!notaValida(valores[a.id]?.[k]??"",true)).map(k=>campos[k]);
    return faltan.length?[a.nombre+" · "+faltan.join(", ")]:[];
  });
  const completa=!pendientes.length;
  return <>
    <div className="doc-columns"><Card title="Calificaciones por unidad de evaluación">
      <p className="mi-note">{editable?"Registro habilitado":"Solo consulta"} · {curso.apertura} al {cierre} · Escala de 0 a 20 · Nota mínima aprobatoria 13</p>
      {acta?.observacion&&<p role="alert">{acta.observacion}</p>}
      <form onSubmit={async e=>{
        e.preventDefault();
        const cerrar=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="cerrar";
        if(!editable||cerrar&&!completa)return;
        setMensaje("");
        if(await guardar({accion:"notas",cargaId:curso.id,notas:valores,cerrar}))setMensaje(cerrar?"Registro cerrado. Pendiente de confirmación de Secretaría.":"Borrador guardado.");
      }}>
        {!curso.alumnos.length?<div className="mi-empty">No hay estudiantes matriculados en esta unidad didáctica.</div>:<Table head={["Estudiante",...Object.values(campos),"Resultado"]} rows={curso.alumnos.map(a=>[a.nombre,...claves.map(k=>
          <input key={k} aria-label={a.nombre+" · "+campos[k]} className="mi-input" type="number" min="0" max="20" step="0.01" disabled={!editable||busy} aria-invalid={!notaValida(valores[a.id][k],false)} value={valores[a.id][k]} onChange={e=>{
            setValores({...valores,[a.id]:{...valores[a.id],[k]:e.target.value}});setMensaje("");
          }}/>),valores[a.id].final===""?"Pendiente":Number(valores[a.id].final)>=13?"Aprobado":"Desaprobado"])}/>}
        {editable && !completa && <details><summary>Evaluaciones pendientes o inválidas ({pendientes.length} {pendientes.length===1?"estudiante":"estudiantes"})</summary><ul>{pendientes.map((p,i)=><li key={i}>{p}</li>)}</ul></details>}
        {editable&&<div className="mi-actions"><button className="mi-btn secondary" disabled={busy}>Guardar borrador</button><button className="mi-btn" disabled={!completa||busy} value="cerrar">Cerrar registro y enviar a revisión</button></div>}
      </form><p role="status">{mensaje}</p>
    </Card>
    <Card title="Control académico">
      <dl className="mi-period">
        <div><dt>Periodo</dt><dd>{curso.periodo}</dd></div>
        <div><dt>Unidad</dt><dd>{curso.unidad}</dd></div>
        <div><dt>Fecha de cierre</dt><dd>{cierre}</dd></div>
        <div><dt>Matriculados</dt><dd>{curso.alumnos.length}</dd></div>
        <div><dt>Nota aprobatoria</dt><dd>13</dd></div>
      </dl>
      <span className="mi-tag">{acta?.estado??"Sin calificaciones registradas"}</span>
      {acta&&<><p>Acta · {acta.referencia??"Sin confirmación institucional"}</p>
        {acta.historial.map((h,i)=><p key={i}>{h.fecha} · {h.texto}</p>)}
        <button className="mi-btn secondary" onClick={()=>descargarDocumento("Registro de calificaciones",[curso.unidad,acta.referencia??acta.estado,"Estudiante · UE I · UE II · Nota final",...curso.alumnos.map(a=>[a.nombre,...claves.map(k=>acta.notas[a.id]?.[k]||"—")].join(" · "))])}>Consultar registro PDF</button></>}
    </Card></div>
  </>;
}
