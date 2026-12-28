"use client";
import {cuentaConAcceso} from "@/lib/gestion";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {InformacionDocente,useFiltroPrograma,useBusqueda} from "@/features/gestion/Comunes";
import {Confirmar,DialogoFormulario,Estado,campo,numero} from "@/features/gestion/Dialogos";

function Observaciones(){
  const {datos,guardar}=useGestion();
  const {resultados,buscador}=useBusqueda(datos.observaciones,o=>[o.fecha,o.texto,o.respuesta].join(" "),"Buscar observación…");
  return <Card title="Observaciones docentes">
    {buscador}
    <Table head={["Fecha","Detalle","Respuesta","Acción"]} rows={resultados.map(o=>[o.fecha,o.texto,o.respuesta??"Pendiente",
      <DialogoFormulario key={o.id} label="Responder" title="Responder observación" onSubmit={f=>guardar({accion:"responderObservacion",id:o.id,respuesta:campo(f,"respuesta")})}>
        <p>{o.texto}</p>
        <div className="mi-fields"><label className="full">Respuesta<textarea name="respuesta" rows={3} required maxLength={600} defaultValue={o.respuesta??""}/></label></div>
      </DialogoFormulario>])}/>
  </Card>;
}

function RevisionDocumental(){
  const {datos,guardar}=useGestion();
  const docs=datos.docente.documentos;
  return <Card title="Revisión documental">
    <Table head={["Documento","Estado","Observación"]} rows={docs.map(d=>[d,<Estado key={d} valor={datos.revision[d]?.estado??"Por revisar"}/>,datos.revision[d]?.motivo??"—"])}/>
    <div className="mi-actions">
      <DialogoFormulario label="Registrar revisión" title="Revisión de expediente docente" disabled={!docs.length} onSubmit={f=>{
        const estado=campo(f,"estado");
        if(estado!=="Conforme"&&estado!=="Observado")return "Seleccione el estado.";
        return guardar({accion:"revisarDocumento",documento:campo(f,"documento"),estado,motivo:campo(f,"motivo")});
      }}>
        <div className="mi-fields">
          <label>Documento<select name="documento">{docs.map(d=><option key={d}>{d}</option>)}</select></label>
          <label>Estado<select name="estado"><option>Conforme</option><option>Observado</option></select></label>
          <label className="full">Resultado de revisión<textarea name="motivo" rows={3} required maxLength={600}/></label>
        </div>
      </DialogoFormulario>
    </div>
  </Card>;
}

function Rectificaciones(){
  const {datos,guardar}=useGestion();
  return <Card title="Solicitudes de rectificación docente">
    <Table head={["Fecha","Campo","Solicitud","Estado","Acción"]} rows={datos.rectificaciones.map(r=>[r.fecha,r.campo,r.valor,<Estado key="e" valor={r.estado}/>,
      <DialogoFormulario key={r.id} label="Revisar" title="Revisar solicitud de rectificación" disabled={r.estado!=="Pendiente"} submit="Registrar decisión" onSubmit={f=>{
        const estado=campo(f,"estado");
        if(estado!=="Aprobado"&&estado!=="Observado"&&estado!=="Rechazado")return "Seleccione la decisión.";
        return guardar({accion:"revisarRectificacion",id:r.id,estado,respuesta:campo(f,"respuesta")});
      }}>
        <div className="mi-note">{r.campo}: {r.valor}</div>
        <div className="mi-fields">
          <label>Decisión<select name="estado">{["Aprobado","Observado","Rechazado"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="full">Sustento de la decisión<textarea name="respuesta" rows={3} required maxLength={600}/></label>
        </div>
      </DialogoFormulario>])}/>
  </Card>;
}

function CargaHoraria(){
  const {datos,guardar}=useGestion();
  const f=useFiltroPrograma();
  const docentes=datos.cuentas.filter(c=>c.rol==="teacher"&&cuentaConAcceso(c));
  const nombre=(id:string)=>datos.cuentas.find(c=>c.id===id)?.nombre??id;
  return <Card title="Asignaciones y carga horaria">
    {f.filtro}
    <div className="mi-actions">
      <DialogoFormulario label="Registrar asignación" title="Asignación docente" primary disabled={!docentes.length||!f.unidades.length} onSubmit={d=>
        guardar({accion:"carga",programa:f.programa,ciclo:f.ciclo,unidad:campo(d,"unidad"),docenteId:campo(d,"docente"),teoria:numero(d,"teoria"),practica:numero(d,"practica")})}>
        <div className="mi-note">{f.programa} · Ciclo {f.ciclo}. Cambie el programa o ciclo en el filtro de la sección.</div>
        <div className="mi-fields">
          <label>Docente<select name="docente">{docentes.map(x=><option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>
          <label>Unidad didáctica<select name="unidad">{f.unidades.map(u=><option key={u}>{u}</option>)}</select></label>
          <label>Horas teóricas<input className="mi-input" name="teoria" type="number" min={0} max={60} step={1} required/></label>
          <label>Horas prácticas<input className="mi-input" name="practica" type="number" min={0} max={60} step={1} required/></label>
        </div>
      </DialogoFormulario>
    </div>
    <Table head={["Docente","Programa","Ciclo","Unidad","Teoría","Práctica","Total","Acción"]} rows={datos.cargas.map(c=>[nombre(c.docenteId),c.programa,c.ciclo,c.unidad,c.teoria,c.practica,c.teoria+c.practica,
      <Confirmar key={c.id} label="Retirar" danger title="Retirar asignación" submit="Retirar" mensaje={`Se retirará la asignación de ${c.unidad} a ${nombre(c.docenteId)}.`} onConfirm={()=>guardar({accion:"quitarCarga",id:c.id})}/>])}/>
  </Card>;
}

export function GestionDocente(){
  return <>
    <InformacionDocente/>
    <Observaciones/>
    <RevisionDocumental/>
    <Rectificaciones/>
    <CargaHoraria/>
  </>;
}