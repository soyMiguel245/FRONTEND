"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {PortalDialog} from "@/components/layout/PortalDialog";
import {DialogoFormulario,Estado,campo} from "@/features/gestion/Dialogos";
import type {ProgramaRegistrado} from "@/lib/plan-estudios";

function Formulario({p}:{p?:ProgramaRegistrado}){
  const {guardar}=useGestion();
  return <DialogoFormulario label={p?"Editar":"Registrar programa"} title={p?"Editar programa de estudios":"Registrar programa de estudios"} primary={!p} onSubmit={f=>
    guardar({accion:"programa",clave:p?.clave,codigo:campo(f,"codigo").toUpperCase(),nombre:campo(f,"nombre"),resolucion:campo(f,"resolucion"),estado:campo(f,"estado")==="Habilitado"?"Habilitado":"No habilitado"})}>
    <div className="mi-fields">
      <label>Código del programa<input className="mi-input" name="codigo" required maxLength={15} defaultValue={p?.codigo}/></label>
      <label>Estado<select name="estado" defaultValue={p?.estado}><option>Habilitado</option><option>No habilitado</option></select></label>
      <label className="full">Denominación oficial<input className="mi-input" name="nombre" required minLength={5} maxLength={120} defaultValue={p?.nombre}/></label>
      <label className="full">Resolución de autorización<input className="mi-input" name="resolucion" required maxLength={40} defaultValue={p?.resolucion}/></label>
    </div>
    <p className="mi-muted">Si cambia la denominación, la anterior se conserva con su fecha.</p>
  </DialogoFormulario>;
}

export function Programas(){
  const {programas}=useGestion().datos;
  return <Card title="Programas de estudios">
    <div className="mi-actions"><Formulario/></div>
    <Table head={["Código","Denominación oficial","Resolución","Estado","Acción"]} rows={programas.map(p=>[p.codigo,p.nombre,p.resolucion||"Por registrar",<Estado key="e" valor={p.estado}/>,
      <div key="a" className="gs-row-actions"><Formulario key={p.codigo+p.nombre+p.resolucion+p.estado} p={p}/>
        {p.anteriores.length>0 && <PortalDialog label="Denominaciones anteriores"><Table head={["Denominación","Vigente hasta"]} rows={p.anteriores.map(a=>[a.nombre,a.hasta])}/></PortalDialog>}</div>])}/>
    <p className="mi-note">Un programa no se elimina: pasa a No habilitado. No se puede deshabilitar mientras haya una convocatoria abierta.</p>
  </Card>;
}
