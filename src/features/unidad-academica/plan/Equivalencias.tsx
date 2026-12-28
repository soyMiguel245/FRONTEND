"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {DialogoFormulario,Estado,campo} from "@/features/gestion/Dialogos";
import {casosPorRevisar,unidadesDeVersion} from "@/lib/plan-estudios";
import {fechaLocal} from "@/lib/academico";
import type {SelectorPlan} from "./Selector";

export function Equivalencias({s:{programa,filtroPrograma}}:{s:SelectorPlan}){
  const {datos,guardar}=useGestion();
  const versiones=datos.versiones.filter(v=>v.programa===programa).sort((a,b)=>a.desde-b.desde);
  const conMalla=versiones.filter(v=>datos.malla.some(u=>u.versionId===v.id));
  const nombre=(id:string)=>{
    const u=datos.malla.find(x=>x.id===id);
    return u?`${u.codigo} · ${u.nombre} (${datos.versiones.find(v=>v.id===u.versionId)?.plan})`:id;
  };
  const opciones=(lista:typeof versiones)=>lista.map(v=><optgroup key={v.id} label={v.plan}>{unidadesDeVersion(datos,v.id).map(u=><option key={u.id} value={u.id}>{u.codigo} · {u.nombre}</option>)}</optgroup>);
  const pendientes=casosPorRevisar(datos,programa);
  return <>
    <Card title="Equivalencias entre versiones del plan">
      {filtroPrograma}
      <div className="mi-actions">
        <DialogoFormulario label="Registrar equivalencia" primary disabled={conMalla.length<2} onSubmit={f=>{
          const archivo=f.get("documento");
          if(!(archivo instanceof File) || !archivo.name)return "Adjunta el documento de aprobación.";
          if(!/\.(pdf|jpe?g|png)$/i.test(archivo.name) || archivo.size>5*1024*1024)return "Formato o tamaño no permitido.";
          return guardar({accion:"equivalencia",anteriorId:campo(f,"anterior"),equivalenteId:campo(f,"equivalente"),documento:archivo.name.slice(-120),fecha:campo(f,"fecha")});
        }}>
          <div className="mi-fields">
            <label className="full">UD del plan anterior<select name="anterior" required defaultValue=""><option value="" disabled>Seleccionar…</option>{opciones(conMalla.slice(0,-1))}</select></label>
            <label className="full">UD equivalente<select name="equivalente" required defaultValue=""><option value="" disabled>Seleccionar…</option>{opciones(conMalla.slice(1))}</select></label>
            <label>Documento de sustento<input className="mi-input" name="documento" type="file" required accept=".pdf,.jpg,.jpeg,.png"/></label>
            <label>Fecha de aprobación<input className="mi-input" name="fecha" type="date" required max={fechaLocal()}/></label>
          </div>
          <p className="mi-muted">La demostración guarda solo el nombre del archivo. El documento se almacenará en NestJS.</p>
        </DialogoFormulario>
        {conMalla.length<2 && <span className="mi-muted">Se necesitan dos versiones con unidades didácticas.</span>}
      </div>
      <Table head={["UD del plan anterior","UD equivalente","Sustento","Fecha","Estado","Acción"]} rows={datos.equivalencias.filter(e=>e.programa===programa).map(e=>[
        nombre(e.anteriorId),nombre(e.equivalenteId),e.documento,e.fecha,<div key="e"><Estado valor={e.anulada?"Anulada":"Vigente"}/>{e.anulada && <p className="mi-muted">{e.anulada}</p>}</div>,
        e.anulada?"—":<DialogoFormulario key={e.id} label="Anular" danger title="Anular equivalencia" submit="Anular" onSubmit={f=>guardar({accion:"anularEquivalencia",id:e.id,motivo:campo(f,"motivo")})}>
          <div className="mi-fields"><label className="full">Motivo<textarea name="motivo" rows={3} required minLength={10} maxLength={300}/></label></div>
        </DialogoFormulario>])}/>
    </Card>
    <Card title="Casos por revisar">
      <p className="mi-note">Unidades de planes anteriores que ya no figuran en la versión más reciente y no tienen equivalencia.</p>
      <Table head={["Código","Unidad didáctica","Plan","Ciclo"]} rows={pendientes.map(u=>[u.codigo,u.nombre,datos.versiones.find(v=>v.id===u.versionId)?.plan,u.ciclo])}/>
    </Card>
  </>;
}
