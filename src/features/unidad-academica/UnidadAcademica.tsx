"use client";
import {useRouter,useSearchParams} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {PROGRAMAS} from "@/data/demo/gestion";
import {CatalogoCurricular,Expedientes,Inicio,PerfilGestion,Reportes,SeguimientoAcademico,periodo,type Menu} from "@/features/gestion/Comunes";
import {DialogoFormulario,campo} from "@/features/gestion/Dialogos";
import {DatosCurriculares} from "./Curricular";
import {GestionDocente} from "./Docentes";
import {Programacion} from "./Programacion";
import {Admision} from "./Admision";

export const menuUnidad=[
  ["inicio","Inicio","home"],["planes","Programas y planes de estudios","book"],["docentes","Gestión docente","users"],
  ["horarios","Horarios y ambientes","cal"],["seguimiento","Seguimiento académico","check"],["admision","Admisión","file"],
  ["reportes","Reportes","chart"],["expedientes","Expedientes y solicitudes","file"],["perfil","Mi perfil","profile"]
] as const satisfies Menu;

function Comunicados(){
  const {datos,guardar}=useGestion();
  return <Card title="Comunicados académicos">
    <div className="mi-actions">
      <DialogoFormulario label="Publicar comunicado" title="Publicar comunicado académico" primary submit="Publicar" onSubmit={f=>{
        const destinatarios=campo(f,"destinatarios");
        if(destinatarios!=="Todos"&&destinatarios!=="Estudiantes"&&destinatarios!=="Docentes")return "Seleccione los destinatarios.";
        return guardar({accion:"comunicado",titulo:campo(f,"titulo"),destinatarios,texto:campo(f,"texto")});
      }}>
        <div className="mi-fields">
          <label>Título<input className="mi-input" name="titulo" required maxLength={120}/></label>
          <label>Destinatarios<select name="destinatarios">{["Todos","Estudiantes","Docentes"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label className="full">Comunicado<textarea name="texto" rows={4} required maxLength={1500}/></label>
        </div>
      </DialogoFormulario>
    </div>
    <Table head={["Fecha","Título","Destinatarios"]} rows={datos.comunicados.map(x=>[x.fecha,x.titulo,x.destinatarios])}/>
    <p className="mi-note">La entrega de comunicados a los portales de Estudiante y Docente depende de la integración con NestJS.</p>
  </Card>;
}

export default function UnidadAcademica(){
  const params=useSearchParams(),router=useRouter();
  const {datos}=useGestion();
  const page=menuUnidad.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const go=(vista:string)=>router.push("/unidad-academica?"+new URLSearchParams({vista}));
  return <IntegratedShell menu={menuUnidad} page={page} onNavigate={go} role="academic" name="UNIDAD ACADÉMICA" periodo={periodo}>
    {page==="inicio"&&<Inicio rol="academic" menu={menuUnidad} onNavigate={go} kpis={[
      ["Programas de estudios",PROGRAMAS.length],["Docentes registrados",datos.cuentas.filter(c=>c.rol==="teacher"&&c.activo).length],
      ["Horarios publicados",datos.horarios.filter(h=>h.estado==="Publicado").length],["Observaciones docentes",datos.observaciones.length]]}>
      <Comunicados/>
    </Inicio>}
    {page==="planes"&&<CatalogoCurricular>{f=><DatosCurriculares programa={f.programa} ciclo={f.ciclo} unidades={f.unidades}/>}</CatalogoCurricular>}
    {page==="docentes"&&<GestionDocente/>}
    {page==="horarios"&&<Programacion/>}
    {page==="seguimiento"&&<SeguimientoAcademico/>}
    {page==="admision"&&<Admision/>}
    {page==="reportes"&&<Reportes/>}
    {page==="expedientes"&&<Expedientes rol="academic" titulo="Bandeja de expedientes"/>}
    {page==="perfil"&&<PerfilGestion rol="academic"/>}
  </IntegratedShell>;
}