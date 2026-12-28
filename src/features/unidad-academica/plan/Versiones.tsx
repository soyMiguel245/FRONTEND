"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {DialogoFormulario,Estado,campo,numero} from "@/features/gestion/Dialogos";
import {editable,nombrePrograma,type VersionCurricular} from "@/lib/plan-estudios";
import type {SelectorPlan} from "./Selector";

function Formulario({programa,v}:{programa:string;v?:VersionCurricular}){
  const {datos,guardar}=useGestion();
  return <DialogoFormulario label={v?"Editar":"Registrar versión"} title={v?"Editar "+v.plan:"Registrar versión del plan"} primary={!v} onSubmit={f=>{
    const estado=v?"En preparación":campo(f,"estado");
    if(estado!=="En preparación"&&estado!=="Aprobado"&&estado!=="Histórico")return "Seleccione el estado.";
    return guardar({accion:"version",id:v?.id,programa,plan:campo(f,"plan"),desde:numero(f,"desde"),hasta:numero(f,"hasta"),referencia:campo(f,"referencia"),estado,
      cohortes:campo(f,"cohortes").split(/[\s,;]+/).filter(Boolean)});
  }}>
    <div className="mi-note">{nombrePrograma(datos,programa)}</div>
    <div className="mi-fields">
      <label>Nombre de la versión<input className="mi-input" name="plan" required maxLength={30} placeholder="Plan 2026" defaultValue={v?.plan}/></label>
      {!v && <label>Estado<select name="estado"><option>En preparación</option><option>Aprobado</option><option>Histórico</option></select></label>}
      <label>Vigente desde (año)<input className="mi-input" name="desde" type="number" min={1900} max={2100} required defaultValue={v?.desde}/></label>
      <label>Vigente hasta (año)<input className="mi-input" name="hasta" type="number" min={1900} max={2100} required defaultValue={v?.hasta}/></label>
      <label className="full">Cohortes que lo siguen<input className="mi-input" name="cohortes" placeholder="2026-1, 2026-2" defaultValue={v?.cohortes?.join(", ")}/></label>
      <label className="full">Documento de aprobación<input className="mi-input" name="referencia" maxLength={120} defaultValue={v?.referencia}/></label>
    </div>
    <p className="mi-muted">Use Aprobado o Histórico solo para planes que ya tienen resolución. Un plan nuevo se registra En preparación.</p>
  </DialogoFormulario>;
}

export function Versiones({s}:{s:SelectorPlan}){
  const {datos}=useGestion();
  return <Card title="Versiones del plan de estudios">
    {s.filtroPrograma}
    <div className="mi-actions"><Formulario programa={s.programa}/></div>
    <Table head={["Versión","Vigencia","Cohortes","Documento de aprobación","Estado","Acción"]} rows={datos.versiones.filter(v=>v.programa===s.programa).map(v=>[
      v.plan,v.desde+" – "+v.hasta,v.cohortes?.join(", ")||"—",v.referencia||"—",<Estado key="e" valor={v.estado}/>,
      editable(v)?<Formulario key={JSON.stringify(v)} programa={s.programa} v={v}/>:"Bloqueado"])}/>
    <p className="mi-note">Cada programa tiene una sola versión En preparación a la vez. Cada cohorte queda ligada a un solo plan.</p>
  </Card>;
}
