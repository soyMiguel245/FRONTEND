"use client";
import {useId,useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {Confirmar,DialogoFormulario,campo,numero} from "@/features/gestion/Dialogos";
import {CATALOGO,type Ciclo,type Programa} from "@/data/demo/gestion";
import {TIPOS_UNIDAD,cicloAnterior,editable,modulosDeVersion,unidadesDeVersion,type TipoUnidad,type UnidadPlan,type VersionCurricular} from "@/lib/plan-estudios";
import {AvisoEdicion,Opciones,marcados,type SelectorPlan} from "./Selector";

function Formulario({version,u}:{version:VersionCurricular;u?:UnidadPlan}){
  const {datos,guardar}=useGestion();
  const sugerencias=useId();
  const modulos=modulosDeVersion(datos,version.id);
  const [lugar,setLugar]=useState(u?u.moduloId+"|"+u.ciclo:"");
  const [tipo,setTipo]=useState<TipoUnidad>(u?.tipo??"Específica");
  const elegido=lugar||(modulos[0]?modulos[0].id+"|"+modulos[0].ciclos[0]:"|I");
  const [moduloId,ciclo]=elegido.split("|") as [string,Ciclo];
  const anteriores=unidadesDeVersion(datos,version.id).filter(x=>x.id!==u?.id && cicloAnterior(x.ciclo,ciclo));
  return <DialogoFormulario label={u?"Editar":"Añadir unidad"} title={u?"Editar unidad didáctica":"Añadir unidad didáctica o EFSRT"} primary={!u} disabled={!modulos.length} onSubmit={f=>
    guardar({accion:"unidadPlan",id:u?.id,versionId:version.id,moduloId,ciclo,tipo,codigo:campo(f,"codigo").toUpperCase(),nombre:campo(f,"nombre"),
      teoria:tipo==="EFSRT"?0:numero(f,"teoria"),practica:numero(f,"practica"),creditos:numero(f,"creditos"),prerrequisitos:marcados(f,"prerrequisitos")})}>
    <div className="mi-fields">
      <label>Código de UD<input className="mi-input" name="codigo" required maxLength={15} defaultValue={u?.codigo}/></label>
      <label>Tipo<select value={tipo} onChange={e=>setTipo(e.target.value as TipoUnidad)}>{TIPOS_UNIDAD.map(t=><option key={t}>{t}</option>)}</select></label>
      <label className="full">Módulo y ciclo<select value={elegido} onChange={e=>setLugar(e.target.value)}>
        {modulos.flatMap(m=>m.ciclos.map(c=><option key={m.id+c} value={m.id+"|"+c}>Módulo {m.numero} · {m.nombre} · Ciclo {c}</option>))}</select></label>
      <label className="full">Denominación oficial<input className="mi-input" name="nombre" required maxLength={120} list={sugerencias} defaultValue={u?.nombre}/></label>
      <datalist id={sugerencias}>{(CATALOGO[version.programa as Programa]?.[ciclo]??[]).map(x=><option key={x} value={x}/>)}</datalist>
      {tipo==="EFSRT"?<label>Horas teóricas<input className="mi-input gs-readonly" value={0} readOnly/></label>
        :<label>Horas teóricas<input className="mi-input" name="teoria" type="number" min={0} max={400} step={1} required defaultValue={u?.teoria}/></label>}
      <label>Horas prácticas<input className="mi-input" name="practica" type="number" min={0} max={400} step={1} required defaultValue={u?.practica}/></label>
      <label>Créditos<input className="mi-input" name="creditos" type="number" min={1} max={20} step={1} required defaultValue={u?.creditos}/></label>
      <Opciones key={ciclo} titulo="Prerrequisitos (solo si constan en el plan)" nombre="prerrequisitos" opciones={anteriores.map(x=>[x.id,`${x.codigo} · ${x.nombre}`])} marcadas={u?.prerrequisitos} vacio="No hay unidades en ciclos anteriores."/>
    </div>
  </DialogoFormulario>;
}

/** Tabla de la malla. Se reutiliza en consulta, validación y en Dirección General. */
export function TablaMalla({unidades,accion}:{unidades:UnidadPlan[];accion?:(u:UnidadPlan)=>React.ReactNode}){
  const {datos}=useGestion();
  const codigo=(id:string)=>datos.malla.find(x=>x.id===id)?.codigo??id;
  return <Table head={["Código","Unidad didáctica","Ciclo","Módulo","Tipo","Horas T / P","Créditos","Prerrequisitos",...(accion?["Acción"]:[])]} rows={unidades.map(u=>[
    u.codigo,u.nombre,u.ciclo,datos.modulos.find(m=>m.id===u.moduloId)?.numero??"—",u.tipo,`${u.teoria} / ${u.practica}`,u.creditos,u.prerrequisitos.map(codigo).join(", ")||"—",...(accion?[accion(u)]:[])])}/>;
}

export function Malla({s:{version,filtro}}:{s:SelectorPlan}){
  const {datos,guardar}=useGestion();
  const activo=editable(version);
  return <Card title="Malla curricular">
    {filtro}<AvisoEdicion version={version}/>
    {version && activo && <div className="mi-actions"><Formulario version={version}/>
      {!modulosDeVersion(datos,version.id).length && <span className="mi-muted">Registre primero un módulo formativo.</span>}</div>}
    <TablaMalla unidades={version?unidadesDeVersion(datos,version.id):[]} accion={version && activo?u=><div className="gs-row-actions"><Formulario key={JSON.stringify(u)} version={version} u={u}/>
      <Confirmar label="Quitar" danger title="Quitar unidad didáctica" submit="Quitar" mensaje={`Se retirará ${u.codigo} · ${u.nombre}.`} onConfirm={()=>guardar({accion:"quitarUnidadPlan",id:u.id})}/></div>:undefined}/>
  </Card>;
}
