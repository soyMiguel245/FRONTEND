"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {Confirmar,DialogoFormulario,campo,numero} from "@/features/gestion/Dialogos";
import {editable,modulosDeVersion,type ModuloFormativo} from "@/lib/plan-estudios";
import type {Ciclo} from "@/data/demo/gestion";
import {AvisoEdicion,Opciones,ciclosOpciones,marcados,type SelectorPlan} from "./Selector";

function Formulario({versionId,m}:{versionId:string;m?:ModuloFormativo}){
  const {guardar}=useGestion();
  return <DialogoFormulario label={m?"Editar":"Registrar módulo"} title={m?"Editar módulo formativo":"Registrar módulo formativo"} primary={!m} onSubmit={f=>
    guardar({accion:"modulo",id:m?.id,versionId,numero:numero(f,"numero"),nombre:campo(f,"nombre"),competencias:campo(f,"competencias"),ciclos:marcados(f,"ciclos") as Ciclo[],perfil:campo(f,"perfil")})}>
    <div className="mi-fields">
      <label>N.º de módulo<input className="mi-input" name="numero" type="number" min={1} max={6} required defaultValue={m?.numero}/></label>
      <label>Nombre del módulo formativo<input className="mi-input" name="nombre" required minLength={5} maxLength={120} defaultValue={m?.nombre}/></label>
      <Opciones titulo="Ciclos que abarca" nombre="ciclos" opciones={ciclosOpciones} marcadas={m?.ciclos}/>
      <label className="full">Competencias<textarea name="competencias" rows={3} required minLength={10} maxLength={300} defaultValue={m?.competencias}/></label>
      <label className="full">Perfil de egreso<textarea name="perfil" rows={3} required maxLength={1000} defaultValue={m?.perfil}/></label>
    </div>
  </DialogoFormulario>;
}

export function Modulos({s:{version,filtro}}:{s:SelectorPlan}){
  const {datos,guardar}=useGestion();
  const activo=editable(version);
  return <Card title="Módulos formativos y competencias">
    {filtro}<AvisoEdicion version={version}/>
    {version && activo && <div className="mi-actions"><Formulario versionId={version.id}/></div>}
    <Table head={["N.º","Módulo","Ciclos","Competencias","Perfil de egreso","Acción"]} rows={version?modulosDeVersion(datos,version.id).map(m=>[m.numero,m.nombre,m.ciclos.join(", "),m.competencias,m.perfil,
      activo?<div key="a" className="gs-row-actions"><Formulario key={JSON.stringify(m)} versionId={version.id} m={m}/>
        <Confirmar label="Quitar" danger title="Quitar módulo" submit="Quitar" mensaje={`Se retirará el módulo ${m.numero}: ${m.nombre}.`} onConfirm={()=>guardar({accion:"quitarModulo",id:m.id})}/></div>:"—"]):[]}/>
  </Card>;
}
