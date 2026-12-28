"use client";
import "./docente.css";
import {useState} from "react";
import { teacher } from "@/config/menus";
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

const menu=teacher;
function ListaMatriculados({unidad}:{unidad:typeof inicial[number]}) {
  return <PortalDialog label="Ver estudiantes" title="Estudiantes matriculados">
      <Table head={["Código","Estudiante","Matrícula"]}
        rows={unidad.alumnos.map(a => [a.id, a.nombre, a.matriculaId])}/>
  </PortalDialog>;
}

export default function Docente({username}:{username:string}){
  const params=useSearchParams(),router=useRouter();
  const {datos}=useAcademico();
  const nombreDocente=datos.identidad?.nombre??docente;
  const carga = datos.asignaciones ?? inicial;
  const individuales = carga.filter(c => conRegistros || c.alumnos.length || datos.programacion?.cargas.some(a => a.id===c.id || (a.ciclo===c.ciclo && a.unidad===c.unidad && a.programa===c.programa)));
  const [busqueda,buscar]=useState("");
  const page=menu.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const curso=carga.find(c=>c.id===params.get("carga"))??carga[0];
  const casos=datos.casos.filter(c=>(c.id+" "+c.tipo+" "+c.estado).toLowerCase().includes(busqueda.trim().toLowerCase()));
  const actividadReciente=[...datos.sesiones].sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,4);
  function go(vista:string,id=curso.id){
    router.push("/docente?"+new URLSearchParams({vista,carga:id}));
  }
  const selector = <label>Unidad didáctica
    <select className="mi-input" value={curso.id} onChange={e=>go(page,e.target.value)}>
      {carga.map(c=><option key={c.id} value={c.id}>{c.unidad}</option>)}
    </select>
  </label>;
  return <IntegratedShell menu={menu} page={page} onNavigate={go} role="teacher" name={nombreDocente} periodo={periodoVisible(periodo)}>
    {page==="inicio"&&<>
      <div className="mi-grid">{[["Unidades asignadas",individuales.length],["Estudiantes matriculados",new Set(carga.flatMap(c=>c.alumnos.map(a=>a.id))).size],["Registros publicados",Object.values(datos.actas).filter(a=>a.estado==="Publicado").length],["Sesiones registradas",datos.sesiones.length]].map(([title,value])=><div key={title} className="mi-kpi"><small>{title}</small><strong>{value}</strong></div>)}</div>
      <div className="mi-work">
      <Card title="Acciones de trabajo"><div className="mi-quick">{menu.slice(1,7).map(([id,label,icon])=><button key={id} onClick={()=>go(id)}><Icon name={icon}/>{label}</button>)}</div></Card>
      <Card title="Estado del periodo"><dl className="mi-period"><div><dt>Periodo</dt><dd>{periodoVisible(periodo)}</dd></div><div><dt>Unidades asignadas</dt><dd>{individuales.length}</dd></div><div><dt>Sesiones registradas</dt><dd>{datos.sesiones.length}</dd></div></dl></Card>
      </div>
      <Avisos rol="teacher"/>
      <div className="doc-home-context">
        <Card title="Actividad académica">
          {actividadReciente.length
            ? <ul className="doc-home-activity">{actividadReciente.map(s=><li key={s.id}>
                <strong>Asistencia registrada</strong>
                <span>{s.fecha} · {carga.find(c=>c.id===s.cargaId)?.unidad??"Unidad didáctica"}</span>
              </li>)}</ul>
            : <div className="mi-empty" role="status">
                <strong>Sin actividad reciente</strong>
                <span>Los movimientos de la sesión se mostrarán aquí.</span>
              </div>}
        </Card>
        <Card title="Información institucional">
          <dl className="mi-period">
            <div><dt>Institución</dt><dd>IESTP Pampas – Tayacaja</dd></div>
            <div><dt>Cargo activo</dt><dd>Docente</dd></div>
            <div><dt>Cuenta</dt><dd>{username}</dd></div>
          </dl>
          <div className="mi-actions">
            <button type="button" className="mi-btn secondary" onClick={()=>go("perfil")}>Mi cuenta</button>
          </div>
        </Card>
      </div>
    </>}
    {page==="carga"&&<>
      <Card title="Unidades didácticas">
        <Table head={["Código","Unidad didáctica","Ciclo","Horas","Periodo","Estudiantes","Acción"]}
          rows={carga.map(c => [c.unidadId,c.unidad,c.ciclo,c.teoria+c.practica,periodoVisible(c.periodo), c.alumnos.length, <ListaMatriculados key={c.id} unidad={c}/>])}/>
        <p className="mi-note">Los estudiantes se visualizan una vez que Secretaría registra su matrícula.</p>
      </Card>
      <Card title="Carga académica individual">
        <Table head={["Programa","Ciclo","Periodo","Unidad didáctica","Horas teóricas","Horas prácticas","Total","Matriculados"]}
          rows={individuales.map(c => [c.programa,c.ciclo,c.periodo,c.unidad,c.teoria,c.practica,c.teoria+c.practica,c.alumnos.length])}/>
      </Card>
    </>}
    {page==="horarios"&&<Horario/>}
    {page==="asistencia"&&<Asistencia key={curso.id} curso={curso}>{selector}</Asistencia>}
    {page==="notas"&&<>
      <Card title="Unidad didáctica"><div className="mi-fields">{selector}</div></Card>
      <Notas key={curso.id} curso={curso}/>
    </>}
    {page==="recursos"&&<Recursos key={curso.id} curso={curso}>{selector}</Recursos>}
    {page==="expedientes"&&<>
      <div className="mi-grid">
        {[["En evaluación","Por atender"],["Observado","Observados"],["Aceptado","Aceptados"],["Rechazado","Rechazados"]].map(([estado,label]) => (
          <div className="mi-kpi" key={estado}><small>{label}</small>
            <strong>{datos.casos.filter(c => c.estado === estado).length}</strong>
          </div>
        ))}
      </div>
      <Card title="Bandeja de expedientes">
        <input className="mi-input" type="search" aria-label="Buscar expedientes" placeholder="Buscar por expediente o trámite…" value={busqueda} onChange={e=>buscar(e.target.value)}/>
        {!casos.length && <div className="mi-empty">No hay registros disponibles.</div>}{casos.map(c=><Expediente docente caso={c} key={c.id}/>)}</Card></>}
    {page==="perfil"&&<Perfil username={username}/>}
  </IntegratedShell>;
}
