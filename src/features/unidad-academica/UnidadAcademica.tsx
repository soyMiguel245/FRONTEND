"use client";
import { academic } from "@/config/menus";
import {cuentaConAcceso} from "@/lib/gestion";
import {useRouter,useSearchParams} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import "./unidad-academica.css";
import {PROGRAMAS} from "@/data/demo/gestion";
import {CatalogoCurricular,Expedientes,Inicio,PerfilGestion,Reportes,SeguimientoAcademico,periodo,type Menu} from "@/features/gestion/Comunes";
import {DialogoFormulario,campo} from "@/features/gestion/Dialogos";
import {DatosCurriculares} from "./Curricular";
import {GestionDocente} from "./Docentes";
import {Programacion} from "./Programacion";
import {Admision} from "./Admision";

export const menuUnidad=academic satisfies Menu;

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
    <p className="mi-note">Los destinatarios verán el comunicado al actualizar su portal.</p>
  </Card>;
}

export default function UnidadAcademica(){
  const params=useSearchParams(),router=useRouter();
  const {datos,identidad,usuario}=useGestion();
  const page=menuUnidad.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const go=(vista:string)=>router.push("/unidad-academica?"+new URLSearchParams({vista}));
  const actividadReciente=[
    ...datos.observaciones.map(x=>({id:"observacion-"+x.id,fecha:x.fecha,titulo:"Observación docente"})),
    ...datos.comunicados.map(x=>({id:"comunicado-"+x.id,fecha:x.fecha,titulo:"Comunicado académico"})),
  ].sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,4);
  return <IntegratedShell menu={menuUnidad} page={page} onNavigate={go} role="academic" name={identidad.nombre} periodo={periodo}>
    {page==="inicio"&&<Inicio rol="academic" menu={menuUnidad} onNavigate={go} kpis={[
      ["Programas de estudios",PROGRAMAS.length],["Docentes registrados",datos.cuentas.filter(c=>c.rol==="teacher"&&cuentaConAcceso(c)).length],
      ["Horarios publicados",datos.horarios.filter(h=>h.estado==="Publicado").length],["Observaciones docentes",datos.observaciones.length]]}>
      <div className="ua-home-context">
        <Card title="Actividad reciente">
          {actividadReciente.length
            ? <ul className="ua-home-activity">{actividadReciente.map(x=><li key={x.id}>
                <strong>{x.titulo}</strong><span>{x.fecha}</span>
              </li>)}</ul>
            : <div className="mi-empty" role="status">
                <strong>Sin actividad reciente</strong>
                <span>Los movimientos de la sesión se mostrarán aquí.</span>
              </div>}
        </Card>
        <Card title="Información institucional">
          <dl className="mi-period">
            <div><dt>Institución</dt><dd>IESTP Pampas – Tayacaja</dd></div>
            <div><dt>Cargo activo</dt><dd>Unidad Académica</dd></div>
            <div><dt>Cuenta</dt><dd>{usuario}</dd></div>
          </dl>
          <div className="mi-actions">
            <button type="button" className="mi-btn secondary" onClick={()=>go("perfil")}>Mi cuenta</button>
          </div>
        </Card>
        <Comunicados/>
      </div>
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