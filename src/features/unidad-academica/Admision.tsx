"use client";
import {useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {Estado,campo} from "@/features/gestion/Dialogos";

export function Admision(){
  const {datos,guardar,busy}=useGestion();
  const [mensaje,setMensaje]=useState("");
  const a=datos.admision,c=a.convocatoria;
  return <>
    <Card title="Información de convocatoria">
      <p className="mi-note">El examen, la entrega de documentos y las demás actividades de admisión se realizan presencialmente.</p>
      <form key={JSON.stringify(a)} onSubmit={async e=>{
        e.preventDefault();
        const f=new FormData(e.currentTarget),estado=campo(f,"estado");
        if(estado!=="Cerrada"&&estado!=="Abierta"&&estado!=="Finalizada")return setMensaje("Seleccione el estado de la ficha.");
        const error=await guardar({accion:"convocatoria",nombre:campo(f,"nombre"),estado,inicio:campo(f,"inicio"),fin:campo(f,"fin"),examen:campo(f,"examen"),instrucciones:campo(f,"instrucciones")});
        setMensaje(error??"Convocatoria guardada.");
      }}>
        <div className="mi-fields">
          <label>Convocatoria<input className="mi-input" name="nombre" required maxLength={80} placeholder="Admisión 2027-1" defaultValue={c?.nombre}/></label>
          <label>Estado de la ficha<select name="estado" required defaultValue={c?.estado??""}><option value="" disabled>Seleccionar…</option><option>Cerrada</option><option>Abierta</option><option>Finalizada</option></select></label>
          <label>Inicio de inscripción<input className="mi-input" type="date" name="inicio" required defaultValue={c?.inicio}/></label>
          <label>Fin de inscripción<input className="mi-input" type="date" name="fin" required defaultValue={c?.fin}/></label>
          <label>Fecha de examen<input className="mi-input" type="date" name="examen" required defaultValue={c?.examen}/></label>
          <label className="full">Instrucciones<textarea name="instrucciones" rows={3} required maxLength={1000} defaultValue={a.instrucciones}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn" disabled={busy}>Guardar convocatoria</button><span role="status">{mensaje}</span></div>
      </form>
    </Card>
    <Card title="Lo que se muestra en la ficha pública">
      <p><Estado valor={c?.estado??(a.abierta?"Abierta":"Cerrada")}/></p><p>{a.fechas}</p><p>{a.instrucciones}</p>
    </Card>
    <Card title="Ingresantes registrados presencialmente">
      <Table head={["DNI","Nombre","Programa"]} rows={datos.ingresantes.map(x=>[x.dni,x.nombre,x.programa])}/>
      <p className="mi-note">La ficha de admisión se presenta físicamente en el instituto. El registro de ingresantes corresponde al área autorizada.</p>
    </Card>
  </>;
}
