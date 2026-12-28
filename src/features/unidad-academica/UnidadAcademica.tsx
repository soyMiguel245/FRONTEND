"use client";
import {useRouter,useSearchParams} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {CatalogoCurricular,Expedientes,Inicio,PerfilGestion,Reportes,SeguimientoAcademico,periodo,type Menu} from "@/features/gestion/Comunes";
import {DialogoFormulario,campo} from "@/features/gestion/Dialogos";
import {DatosCurriculares} from "./Curricular";
import {GestionDocente} from "./Docentes";
import {Programacion} from "./Programacion";
import {Lineamientos} from "./Lineamientos";
import {useSelectorPlan} from "./plan/Selector";
import {Programas} from "./plan/Programas";
import {Versiones} from "./plan/Versiones";
import {Modulos} from "./plan/Modulos";
import {Malla} from "./plan/Malla";
import {Validacion} from "./plan/Validacion";
import {Consulta} from "./plan/Consulta";
import {Equivalencias} from "./plan/Equivalencias";
import {Admision} from "./Admision";

export const menuUnidad=[
  ["inicio","Inicio","home"],["admision","Admisión","file"],["planes","Plan de estudios","book"],
  ["horarios","Programación académica","cal"],["docentes","Gestión docente","users"],["seguimiento","Seguimiento académico","check"],
  ["reportes","Reportes","chart"],["expedientes","Expedientes y solicitudes","file"],["perfil","Mi perfil","profile"]
] as const satisfies Menu;

/** Segundo nivel del menú (?vista=…&opcion=…), en el orden del HTML MiCAMPUS 4. */
const submenu={
  planes:[["programas","Programas"],["versiones","Versiones del plan"],["modulos","Módulos y competencias"],["malla","Unidades didácticas y EFSRT"],
    ["validacion","Validación del plan"],["consulta","Consulta de planes"],["equivalencias","Equivalencias"],["catalogo","Catálogo vigente"]],
  horarios:[["lineamientos","Lineamientos y fechas"],["propuesta","Propuesta de horario"]]
} as const;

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
  const {datos}=useGestion();
  const page=menuUnidad.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const plan=useSelectorPlan();
  const opciones=page==="planes"||page==="horarios"?submenu[page]:[];
  const opcion=opciones.find(([id])=>id===params.get("opcion"))?.[0]??opciones[0]?.[0];
  const go=(vista:string,sub?:string)=>router.push("/unidad-academica?"+new URLSearchParams(sub?{vista,opcion:sub}:{vista}));
  return <IntegratedShell menu={menuUnidad} page={page} submenu={submenu} sub={opcion} onNavigate={go} role="academic" name="UNIDAD ACADÉMICA" periodo={periodo}>
    {page==="inicio"&&<Inicio rol="academic" menu={menuUnidad} onNavigate={go} kpis={[
      ["Programas habilitados",datos.programas.filter(p=>p.estado==="Habilitado").length],["Docentes registrados",datos.cuentas.filter(c=>c.rol==="teacher"&&c.activo).length],
      ["Horarios publicados",datos.horarios.filter(h=>h.estado==="Publicado").length],["Observaciones docentes",datos.observaciones.length]]}>
      <Comunicados/>
    </Inicio>}
    {opcion==="programas"&&<Programas/>}
    {opcion==="versiones"&&<Versiones s={plan}/>}
    {opcion==="modulos"&&<Modulos s={plan}/>}
    {opcion==="malla"&&<Malla s={plan}/>}
    {opcion==="validacion"&&<Validacion s={plan}/>}
    {opcion==="consulta"&&<Consulta s={plan} importar/>}
    {opcion==="equivalencias"&&<Equivalencias s={plan}/>}
    {opcion==="catalogo"&&<CatalogoCurricular>{f=><DatosCurriculares programa={f.programa} ciclo={f.ciclo} unidades={f.unidades}/>}</CatalogoCurricular>}
    {page==="docentes"&&<GestionDocente/>}
    {opcion==="lineamientos"&&<Lineamientos/>}
    {opcion==="propuesta"&&<Programacion/>}
    {page==="seguimiento"&&<SeguimientoAcademico/>}
    {page==="admision"&&<Admision/>}
    {page==="reportes"&&<Reportes/>}
    {page==="expedientes"&&<Expedientes rol="academic" titulo="Bandeja de expedientes"/>}
    {page==="perfil"&&<PerfilGestion rol="academic"/>}
  </IntegratedShell>;
}