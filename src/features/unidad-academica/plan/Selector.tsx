"use client";
import {useState,type ReactNode} from "react";
import {useGestion} from "@/components/layout/GestionProvider";
import {CICLOS_PLAN,nombrePrograma,type VersionCurricular} from "@/lib/plan-estudios";
import {PROGRAMA_INICIAL} from "@/data/demo/gestion";

/** Programa y versión elegidos. Se conservan al pasar de una opción del plan a otra. */
export function useSelectorPlan(){
  const {datos}=useGestion();
  const [programa,setPrograma]=useState<string>(PROGRAMA_INICIAL);
  const [elegida,setElegida]=useState("");
  const versiones=datos.versiones.filter(v=>v.programa===programa);
  const version:VersionCurricular|undefined=versiones.find(v=>v.id===elegida)??versiones.find(v=>v.estado==="En preparación")??versiones[0];
  const filtroPrograma=<label>Programa de estudios<select value={programa} onChange={e=>setPrograma(e.target.value)}>
    {datos.programas.map(p=><option key={p.clave} value={p.clave}>{nombrePrograma(datos,p.clave)}</option>)}</select></label>;
  const filtro=<div className="mi-filter">
    {filtroPrograma}
    <label>Versión del plan<select value={version?.id??""} disabled={!versiones.length} onChange={e=>setElegida(e.target.value)}>
      {!versiones.length && <option value="">Sin versiones registradas</option>}
      {versiones.map(v=><option key={v.id} value={v.id}>{v.plan} · {v.estado}</option>)}</select></label>
  </div>;
  return {programa,version,filtro,filtroPrograma:<div className="mi-filter">{filtroPrograma}</div>};
}
export type SelectorPlan=ReturnType<typeof useSelectorPlan>;

export function Opciones({titulo,nombre,opciones,marcadas=[],vacio}:{titulo:string;nombre:string;opciones:readonly (readonly [string,string])[];marcadas?:readonly string[];vacio?:ReactNode}){
  return <fieldset className="gs-opciones full"><legend>{titulo}</legend>
    {opciones.length?opciones.map(([valor,texto])=><label key={valor}><input type="checkbox" name={nombre} value={valor} defaultChecked={marcadas.includes(valor)}/>{texto}</label>):<span className="mi-muted">{vacio}</span>}
  </fieldset>;
}
export const ciclosOpciones=CICLOS_PLAN.map(c=>[c,"Ciclo "+c] as const);
export const marcados=(f:FormData,nombre:string)=>f.getAll(nombre).map(String);

export function AvisoEdicion({version}:{version?:VersionCurricular}){
  if(!version)return <p className="mi-note">Registre primero una versión del plan para este programa.</p>;
  return <>
    {version.observacion && <p className="mi-note" role="status">Observado por Dirección General: {version.observacion}</p>}
    {version.estado!=="En preparación" && <p className="mi-note">{version.plan} está en estado {version.estado} y no se edita. Un plan aprobado se corrige con una nueva versión.</p>}
  </>;
}
