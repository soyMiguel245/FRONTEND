"use client";
import {useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {useBusqueda} from "@/features/gestion/Comunes";
import {campo} from "@/features/gestion/Dialogos";

export function Admision(){
  const {datos,guardar}=useGestion();
  const [mensaje,setMensaje]=useState("");
  const a=datos.admision;
  const {resultados,buscador}=useBusqueda(datos.ingresantes,i=>[i.dni,i.nombre,i.programa].join(" "),"Buscar por DNI, nombre o programa…");
  return <>
    <Card title="Información de convocatoria">
      <p className="mi-note">El examen, la entrega de documentos y las demás actividades de admisión se realizan presencialmente.</p>
      <form key={datos.version} onSubmit={async e=>{
        e.preventDefault();
        const f=new FormData(e.currentTarget);
        const error=await guardar({accion:"admision",fechas:campo(f,"fechas"),instrucciones:campo(f,"instrucciones"),abierta:campo(f,"abierta")==="si"});
        setMensaje(error??"Información actualizada.");
      }}>
        <div className="mi-fields">
          <label>Fechas / convocatoria<input className="mi-input" name="fechas" required maxLength={200} defaultValue={a.fechas}/></label>
          <label>Disponibilidad de la ficha<select name="abierta" defaultValue={a.abierta?"si":"no"}><option value="si">Disponible</option><option value="no">No disponible</option></select></label>
          <label className="full">Instrucciones<textarea name="instrucciones" rows={3} required maxLength={1000} defaultValue={a.instrucciones}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Guardar información</button><span role="status">{mensaje}</span></div>
      </form>
      <p className="mi-note">Las fechas e instrucciones se muestran en la ficha pública de admisión.</p>
    </Card>
    <Card title="Ingresantes registrados presencialmente">
      {buscador}
      <Table head={["DNI","Nombre","Programa"]} rows={resultados.map(x=>[x.dni,x.nombre,x.programa])}/>
      <p className="mi-note">La ficha de admisión se presenta físicamente en el instituto. El registro de ingresantes corresponde al área autorizada.</p>
    </Card>
  </>;
}