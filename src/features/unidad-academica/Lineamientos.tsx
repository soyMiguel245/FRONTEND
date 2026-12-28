"use client";
import {useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {campo} from "@/features/gestion/Dialogos";
import {periodo} from "@/features/gestion/Comunes";
import {nombrePrograma,unidadesDeVersion} from "@/lib/plan-estudios";
import {Opciones,marcados} from "./plan/Selector";

export function Lineamientos(){
  const {datos,guardar,busy}=useGestion();
  const planes=datos.versiones.filter(v=>v.estado==="Aprobado" && datos.programas.some(p=>p.clave===v.programa && p.estado==="Habilitado"));
  const [elegido,setElegido]=useState("");
  const [mensaje,setMensaje]=useState("");
  const plan=planes.find(v=>v.id===elegido)??planes[0];
  const codigo=(id:string)=>datos.malla.find(u=>u.id===id)?.nombre??id;
  return <>
    <Card title="Lineamientos y fechas de programación">
      {plan?<form onSubmit={async e=>{
        e.preventDefault();
        const form=e.currentTarget,f=new FormData(form);
        const error=await guardar({accion:"lineamientos",programa:plan.programa,versionId:plan.id,texto:campo(f,"texto"),transversales:marcados(f,"transversales"),
          disponibilidad:campo(f,"disponibilidad"),propuesta:campo(f,"propuesta"),aprobacion:campo(f,"aprobacion")});
        setMensaje(error??"Lineamientos comunicados.");
        if(!error)form.reset();
      }}>
        <div className="mi-fields">
          <label>Periodo<input className="mi-input gs-readonly" value={periodo} readOnly/></label>
          <label>Programa y plan<select value={plan.id} onChange={e=>setElegido(e.target.value)}>{planes.map(v=><option key={v.id} value={v.id}>{nombrePrograma(datos,v.programa)} · {v.plan}</option>)}</select></label>
          <label>Límite de disponibilidad docente<input className="mi-input" type="date" name="disponibilidad" required/></label>
          <label>Límite de propuesta<input className="mi-input" type="date" name="propuesta" required/></label>
          <label>Fecha de aprobación<input className="mi-input" type="date" name="aprobacion" required/></label>
          <Opciones key={plan.id} titulo="Unidades transversales (compartidas entre programas)" nombre="transversales" opciones={unidadesDeVersion(datos,plan.id).map(u=>[u.id,u.nombre])} vacio="El plan no tiene unidades registradas."/>
          <label className="full">Indicaciones para Coordinación<textarea name="texto" rows={4} required minLength={10} maxLength={500}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn" disabled={busy}>Comunicar lineamientos</button><span role="status">{mensaje}</span></div>
      </form>:<p className="mi-note">Se necesita un programa habilitado con un plan aprobado.</p>}
    </Card>
    <Card title="Comunicaciones del periodo">
      <Table head={["Comunicado","Programa","Disponibilidad","Propuesta","Aprobación","Indicaciones","Transversales"]} rows={datos.lineamientos.map(l=>[l.comunicado,nombrePrograma(datos,l.programa),l.disponibilidad,l.propuesta,l.aprobacion,l.texto,l.transversales.map(codigo).join(", ")||"—"])}/>
    </Card>
  </>;
}
