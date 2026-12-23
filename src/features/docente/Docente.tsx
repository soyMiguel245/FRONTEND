"use client";
import {conRegistros,periodoVisible} from "@/data/demo/escenario";
import {PortalDialog} from "@/components/layout/PortalDialog";
import {useSearchParams,useRouter} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card, Icon, Table} from "@/components/layout/Integrated";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {Avisos,Expediente} from "@/components/Procesos";
import {carga as inicial,docente,periodo} from "@/data/demo/docente";
import {Asistencia,Notas} from "./Registros";
import {Horario,Perfil,Recursos} from "./Servicios";

const menu=[
  ["inicio","Inicio","home"],["carga","Carga académica","book"],
  ["horarios","Horarios y disponibilidad","cal"],["asistencia","Gestión de asistencia","check"],
  ["notas","Gestión de notas","file"],["recursos","Recursos académicos","book"],
  ["expedientes","Expedientes y solicitudes","file"],["perfil","Perfil del docente","profile"]
] as const;
function ListaMatriculados({unidad}:{unidad:typeof inicial[number]}) {
  return <PortalDialog label="Ver estudiantes" title="Estudiantes matriculados">
      <Table head={["Código","Estudiante","Matrícula"]}
        rows={unidad.alumnos.map(a => [a.id, a.nombre, a.matriculaId])}/>
  </PortalDialog>;
}

export default function Docente({username}:{username:string}){
  const params=useSearchParams(),router=useRouter();
  const {datos}=useAcademico();
  const carga = datos.asignaciones ?? inicial;
  const individuales = carga.filter(c => conRegistros || c.alumnos.length || datos.programacion?.cargas.some(a => a.id===c.id || (a.ciclo===c.ciclo && a.unidad===c.unidad && a.programa===c.programa)));
  const page=menu.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const curso=carga.find(c=>c.id===params.get("carga"))??carga[0];
  function go(vista:string,id=curso.id){
    router.push("/docente?"+new URLSearchParams({vista,carga:id}));
  }
  const selector = <label>Unidad didáctica asignada
    <select className="mi-input" value={curso.id} onChange={e=>go(page,e.target.value)}>
      {carga.map(c=><option key={c.id} value={c.id}>{c.unidad}</option>)}
    </select>
  </label>;
  return <IntegratedShell menu={menu} page={page} onNavigate={go} role="teacher" name={docente} periodo={periodoVisible(periodo)}>
    {page==="inicio"&&<>
      <div className="mi-welcome"><h2>Bienvenido a Docente</h2>Gestiona las actividades del periodo {periodoVisible(periodo)} desde tu espacio MiCAMPUS.</div>
      <div className="mi-grid">{[["Unidades asignadas",individuales.length],["Estudiantes matriculados",new Set(carga.flatMap(c=>c.alumnos.map(a=>a.id))).size],["Registros publicados",Object.values(datos.actas).filter(a=>a.estado==="Publicado").length],["Sesiones registradas",datos.sesiones.length]].map(([title,value])=><div key={title} className="mi-kpi"><small>{title}</small><strong>{value}</strong></div>)}</div>
      <Card title="Accesos rápidos"><div className="mi-quick">{menu.slice(1,7).map(([id,label,icon])=><button key={id} onClick={()=>go(id)}><Icon name={icon}/>{label}</button>)}</div></Card>
      <Card title="Información del periodo"><p className="mi-note">Consulta las actividades y registros correspondientes al periodo académico vigente.</p></Card>
      <Avisos rol="teacher"/>
    </>}
    {page==="carga"&&<>
      <Card title="Unidades didácticas asignadas">
        <Table head={["Unidad didáctica","Periodo","Estudiantes","Acceso"]}
          rows={carga.map(c => [c.unidad, periodoVisible(c.periodo), c.alumnos.length, <ListaMatriculados key={c.id} unidad={c}/>])}/>
        <p className="mi-note">Los estudiantes se visualizan una vez que Secretaría registra su matrícula.</p>
      </Card>
      <Card title="Carga académica individual">
        <Table head={["Programa","Ciclo","Periodo","Unidad didáctica","Horas teóricas","Horas prácticas","Total","Matriculados"]}
          rows={individuales.map(c => [c.programa,c.ciclo,c.periodo,c.unidad,c.teoria,c.practica,c.teoria+c.practica,c.alumnos.length])}/>
      </Card>
    </>}
    {page==="horarios"&&<Horario/>}
    {["asistencia","notas"].includes(page) && curso.alumnos.length>0 && selector}
    {["asistencia","notas"].includes(page) && !curso.alumnos.length && <>
      <Card title={page==="notas"?"Registro de calificaciones":"Registro de asistencia por sesión"}>
        {selector}
        <p className="mi-note">{page==="notas"?"No hay estudiantes matriculados en esta unidad didáctica.":"No hay estudiantes matriculados en esta unidad. La relación se habilita tras el registro en Secretaría."}</p>
      </Card>
      {page==="notas" ? <>
        <Card title="Estado del registro"><span className="mi-tag">Sin calificaciones registradas</span></Card>
        <Card title="Calificaciones por estudiante"><div className="mi-empty">No hay registros disponibles.</div></Card>
      </> : <>
        <Card title="Historial de asistencia"><div className="mi-empty">No hay registros disponibles.</div></Card>
        <Card title="Resumen por unidad">
          <Table head={["Unidad didáctica","Sesiones","Faltas","Justificadas","Asistencia","Inasistencia","Cumplimiento"]}
            rows={[[curso.unidad,0,0,0,"—","—","Sin registro"]]}/>
        </Card>
        <Card title="Asistencia por estudiante"><div className="mi-empty">No hay registros disponibles.</div></Card>
        <Card title="Sesiones registradas"><div className="mi-empty">No hay registros disponibles.</div></Card>
      </>}
    </>}
    {page==="asistencia"&&curso.alumnos.length>0&&<Asistencia key={curso.id} curso={curso}/>}
    {page==="notas"&&curso.alumnos.length>0&&<Notas key={curso.id} curso={curso}/>}
    {page==="recursos"&&<Recursos key={curso.id} curso={curso}>{selector}</Recursos>}
    {page==="expedientes"&&<>
      <div className="mi-grid">
        {[["En evaluación","Por atender"],["Observado","Observados"],["Aceptado","Aceptados"],["Rechazado","Rechazados"]].map(([estado,label]) => (
          <div className="mi-kpi" key={estado}><small>{label}</small>
            <strong>{datos.casos.filter(c => c.estado === estado).length}</strong>
          </div>
        ))}
      </div>
      <Card title="Bandeja de expedientes">{!datos.casos.length && <div className="mi-empty">No hay registros disponibles.</div>}{datos.casos.map(c=><Expediente docente caso={c} key={c.id}/>)}</Card></>}
    {page==="perfil"&&<Perfil username={username}/>}
  </IntegratedShell>;
}
