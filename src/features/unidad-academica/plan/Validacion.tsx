"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {DialogoFormulario,Estado,numero} from "@/features/gestion/Dialogos";
import {editable,observacionesPlan,resumenPlan,unidadesDeVersion} from "@/lib/plan-estudios";
import {AvisoEdicion,type SelectorPlan} from "./Selector";

export function ResumenCiclos({versionId}:{versionId:string}){
  const {ciclos,total}=resumenPlan(unidadesDeVersion(useGestion().datos,versionId));
  return <Table head={["Ciclo","Unidades","Horas","Créditos"]} rows={[...ciclos.map(c=>[c.ciclo,c.unidades,c.horas,c.creditos]),
    ["Total del plan",total.unidades,total.horas,total.creditos].map(x=><strong key="t">{x}</strong>)]}/>;
}

export function Validacion({s:{version,filtro}}:{s:SelectorPlan}){
  const {datos,guardar}=useGestion();
  const observaciones=version?observacionesPlan(datos,version.id):[];
  if(version && !version.cohortes?.length)observaciones.push("Falta registrar las cohortes que siguen el plan.");
  return <>
    <Card title="Validación del plan">
      {filtro}<AvisoEdicion version={version}/>
      {version && <>
        <p>Estado: <Estado valor={version.estado}/>{version.aprobacion && ` · Aprobado por ${version.aprobacion.usuario} el ${version.aprobacion.fecha}`}</p>
        {editable(version) && <h3 className="gs-sub">Observaciones encontradas</h3>}
        {editable(version) && (observaciones.length?<ul className="gs-list">{observaciones.map(o=><li key={o}>{o}</li>)}</ul>:<p className="gs-feedback">Sin observaciones. Códigos, unidades, módulos y ciclos son consistentes.</p>)}
        {editable(version) && <div className="mi-actions">
          <DialogoFormulario label="Remitir a Dirección" title={"Remitir "+version.plan+" a Dirección General"} submit="Remitir" primary disabled={observaciones.length>0}
            onSubmit={f=>guardar({accion:"remitirPlan",id:version.id,horas:numero(f,"horas"),creditos:numero(f,"creditos")})}>
            <p className="mi-note">Mientras esté en revisión, el plan no podrá editarse. Escriba los totales que figuran en el documento del plan para compararlos con la malla.</p>
            <div className="mi-fields">
              <label>Total de horas<input className="mi-input" name="horas" type="number" min={1} required/></label>
              <label>Total de créditos<input className="mi-input" name="creditos" type="number" min={1} required/></label>
            </div>
          </DialogoFormulario>
        </div>}
      </>}
    </Card>
    {version && <Card title="Resumen por ciclo"><ResumenCiclos versionId={version.id}/></Card>}
  </>;
}
