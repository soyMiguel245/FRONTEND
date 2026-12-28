"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {DialogoFormulario,campo} from "@/features/gestion/Dialogos";
import {modulosDeVersion,nombrePrograma,unidadesDeVersion} from "@/lib/plan-estudios";
import {TablaMalla} from "@/features/unidad-academica/plan/Malla";
import {ResumenCiclos} from "@/features/unidad-academica/plan/Validacion";

/** Revisión y resolución del plan (V-PLA-01). La firma sigue el procedimiento institucional. */
export function RevisionPlan(){
  const {datos,guardar}=useGestion();
  const planes=datos.versiones.filter(v=>v.estado==="En revisión");
  if(!planes.length)return <Card title="Planes por revisar"><div className="mi-empty">Unidad Académica no ha remitido planes para revisión.</div></Card>;
  return planes.map(v=><Card key={v.id} title={`${nombrePrograma(datos,v.programa)} · ${v.plan}`}>
    <p>Vigencia {v.desde} – {v.hasta} · Cohortes {v.cohortes?.join(", ")} · Totales declarados: {v.totales?.horas} horas y {v.totales?.creditos} créditos.</p>
    <div className="mi-actions">
      <DialogoFormulario label="Aprobar plan" primary submit="Aprobar" onSubmit={f=>guardar({accion:"resolverPlan",id:v.id,decision:"aprobar",texto:campo(f,"texto")})}>
        <p className="mi-note">¿Aprobar el plan? Ya no podrá editarse.</p>
        <div className="mi-fields"><label className="full">Referencia de la resolución firmada<input className="mi-input" name="texto" required maxLength={120}/></label></div>
      </DialogoFormulario>
      <DialogoFormulario label="Observar" title="Observar plan" submit="Registrar observación" onSubmit={f=>guardar({accion:"resolverPlan",id:v.id,decision:"observar",texto:campo(f,"texto")})}>
        <div className="mi-fields"><label className="full">Cambios requeridos<textarea name="texto" rows={4} required minLength={10} maxLength={600}/></label></div>
      </DialogoFormulario>
    </div>
    <h3 className="gs-sub">Resumen por ciclo</h3><ResumenCiclos versionId={v.id}/>
    <h3 className="gs-sub">Módulos y competencias</h3>
    <Table head={["N.º","Módulo","Ciclos","Competencias","Perfil de egreso"]} rows={modulosDeVersion(datos,v.id).map(m=>[m.numero,m.nombre,m.ciclos.join(", "),m.competencias,m.perfil])}/>
    <h3 className="gs-sub">Malla curricular</h3><TablaMalla unidades={unidadesDeVersion(datos,v.id)}/>
  </Card>);
}
