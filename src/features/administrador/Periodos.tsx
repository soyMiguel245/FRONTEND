"use client";
import {useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {camposPeriodo,validarPeriodo,type FechasPeriodo} from "@/lib/periodos";
import {campo} from "@/features/gestion/Dialogos";

const fechas=Object.keys(camposPeriodo) as (keyof FechasPeriodo)[];

export function Periodos(){
  const {datos,guardar,busy}=useGestion();
  const lista=datos.periodos??[];
  const [editar,setEditar]=useState<string>();
  const [mensaje,setMensaje]=useState("");
  const seleccionado=lista.find(p=>p.id===editar);
  function abrir(id?:string){setMensaje("");setEditar(id)}
  return <Card title="Periodos académicos">
    <p className="mi-note">La activación local requiere una oferta del mismo periodo. Revisa las fechas y días sin clases antes de activar.</p>
    <div className="tic-register"><span className="mi-tag">{lista.length} periodos</span><button type="button" className="mi-btn" disabled={busy} onClick={()=>abrir("")}>Nuevo periodo</button></div>
    {editar!==undefined && <form className="tic-calendar" key={editar} onSubmit={async e=>{
      e.preventDefault();
      const f=new FormData(e.currentTarget);
      const valores=Object.fromEntries(fechas.map(k=>[k,campo(f,k)])) as FechasPeriodo;
      const valor={...valores,nombre:campo(f,"nombre"),sinClases:campo(f,"sinClases").split(/[\s,]+/).filter(Boolean)};
      const error=validarPeriodo(valor,lista,seleccionado?.id)||await guardar({accion:"periodo",id:seleccionado?.id,valor});
      if(!error)setEditar(undefined);
      setMensaje(error||"Calendario guardado para revisión.");
    }}>
      <h3>{seleccionado?"Corregir periodo":"Nuevo periodo"}</h3>
      <div className="mi-fields">
        <label className="full">Nombre del periodo<input className="mi-input" name="nombre" defaultValue={seleccionado?.nombre} required maxLength={60}/></label>
        {fechas.map(k=><label key={k}>{camposPeriodo[k]}<input className="mi-input" type="date" name={k} defaultValue={seleccionado?.[k]} required/></label>)}
        <label className="full">Feriados y días sin clases (AAAA-MM-DD, separados por comas)<textarea className="mi-input" name="sinClases" defaultValue={seleccionado?.sinClases.join(", ")}/></label>
      </div>
      <div className="mi-actions"><button className="mi-btn" disabled={busy}>Guardar calendario</button>
        <button className="mi-btn secondary" type="button" disabled={busy} onClick={()=>{setEditar(undefined);setMensaje("")}}>Cancelar</button></div>
    </form>}
    <p role="status">{mensaje}</p>
    <Table head={["Periodo","Calendario","Estado","Acciones"]} rows={lista.map(p=>[
      p.nombre,<details key={p.id}><summary>Revisar fechas</summary>
        {fechas.map(k=><p key={k}>{camposPeriodo[k]} · {p[k]}</p>)}
        <p>Días sin clases · {p.sinClases.join(", ")||"Sin registros"}</p>
      </details>,<span key="estado" className="mi-tag">{p.activo?"Activo":"En revisión"}</span>,p.activo?"—":<div key={p.id} className="mi-actions">
        <button className="mi-btn secondary" disabled={busy} onClick={()=>abrir(p.id)}>Corregir</button>
        <button className="mi-btn" disabled={busy||editar!==undefined} onClick={async()=>{
          setMensaje(await guardar({accion:"activarPeriodo",id:p.id})??"Periodo activado en la demostración.");
        }}>Activar periodo</button>
      </div>
    ])}/>
  </Card>;
}
