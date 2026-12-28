"use client";
import {useState,type ReactNode,type ComponentProps} from "react";
import {Card,Icon,Table} from "@/components/layout/Integrated";
import ChangePassword from "@/components/auth/ChangePassword";
import {PortalDialog} from "@/components/layout/PortalDialog";
import {useGestion} from "@/components/layout/GestionProvider";
import {roles,type ActiveRole} from "@/config/roles";
import {CATALOGO,CICLOS,PROGRAMAS,PROGRAMA_INICIAL,periodoGestion,type Ciclo,type Programa} from "@/data/demo/gestion";
import {periodoVisible} from "@/data/demo/escenario";
import {csv,etapaActual,type ExpedienteInstitucional} from "@/lib/gestion";
import {descargarDocumento} from "@/lib/documentos";
import {DialogoFormulario,Estado,campo} from "./Dialogos";
import {normalizar} from "@/lib/texto";
import css from "./consultas.module.css";
import {descargarTexto} from "./descargas";

export type Menu=readonly (readonly [string,string,ComponentProps<typeof Icon>["name"]])[];
export const periodo=periodoVisible(periodoGestion);

export function Inicio({rol,menu,kpis,onNavigate,children}:{rol:ActiveRole;menu:Menu;kpis:[string,string|number][];onNavigate:(id:string)=>void;children?:ReactNode}){
  const {datos,seguimiento}=useGestion();
  const periodoActivo=datos.periodos.find(p=>p.activo);
  const periodoActual=periodoActivo?`${periodoActivo.id} · ${periodoActivo.nombre}`:periodo;
  const accesos=menu.filter(([id])=>!["home","inicio","profile"].includes(id)).slice(0,6);
  const estadoPeriodo=[
    ["Periodo académico",periodoActual],
    ["Versiones curriculares aprobadas",datos.versiones.filter(v=>v.estado==="Aprobado").length],
    ["Horarios publicados",datos.horarios.filter(h=>h.estado==="Publicado").length],
    ["Solicitudes de matrícula consultables",seguimiento.matriculas.length],
    ["Unidades con resultados publicados",seguimiento.unidades.filter(u=>u.estado==="Publicado").length],
  ];
  return <>
    <p className="mi-note">Indicadores y operaciones de demostración local; no constituyen registros institucionales oficiales.</p>
    <div className="mi-grid">{kpis.map(([t,v])=><div key={t} className="mi-kpi"><small>{t}</small><strong>{v}</strong></div>)}</div>
    <div className="mi-work">
      <Card title="Acciones de trabajo"><div className="mi-quick">{accesos.map(([id,label,icon])=><button type="button" key={id} onClick={()=>onNavigate(id)}><Icon name={icon}/><span>{label}</span></button>)}</div></Card>
    <Card title="Estado del periodo"><dl className="mi-period">{estadoPeriodo.map(([campo,valor])=><div key={campo}><dt>{campo}</dt><dd>{valor}</dd></div>)}</dl><p className="mi-note">Resumen derivado de los datos disponibles en la demostración; no sustituye una consulta en los registros institucionales.</p></Card>
    </div>
    {rol==="admin"&&<Card title="Actividad reciente">
      {datos.auditoria.length?datos.auditoria.slice(0,5).map((evento,i)=><div className="mi-activity" key={`${evento.fecha}-${evento.usuario}-${i}`}><strong>{evento.accion}</strong><small>{evento.fecha} · {evento.rol} · {evento.usuario}</small></div>):<div className="mi-empty">No hay actividad registrada en la demostración.</div>}
    </Card>}
    {children}
  </>;
}

export function useBusqueda<T>(items:readonly T[],texto:(item:T)=>string,placeholder="Buscar por nombre o código…"){
  const [consulta,setConsulta]=useState("");
  const termino=normalizar(consulta.trim());
  const resultados=termino ? items.filter(item=>normalizar(texto(item)).includes(termino)) : items;
  const buscador=<div className={css.search}>
    <input type="search" className="mi-input" aria-label={placeholder} placeholder={placeholder} value={consulta} onChange={e=>setConsulta(e.target.value)}/>
    <span role="status" className="mi-tag">{resultados.length} de {items.length}</span>
  </div>;
  return {resultados,buscador};
}

export function useFiltroPrograma(cicloInicial:Ciclo="IV"){
  const [programa,setPrograma]=useState<Programa>(PROGRAMA_INICIAL);
  const [ciclo,setCiclo]=useState<Ciclo>(cicloInicial);
  const filtro=<div className="mi-filter">
    <label>Programa de estudios<select value={programa} onChange={e=>setPrograma(e.target.value as Programa)}>{PROGRAMAS.map(p=><option key={p}>{p}</option>)}</select></label>
    <label>Ciclo<select value={ciclo} onChange={e=>setCiclo(e.target.value as Ciclo)}>{CICLOS.map(c=><option key={c}>{c}</option>)}</select></label>
  </div>;
  return {programa,ciclo,filtro,unidades:CATALOGO[programa][ciclo]};
}

export function CatalogoCurricular({children}:{children?:(f:ReturnType<typeof useFiltroPrograma>)=>ReactNode}){
  const f=useFiltroPrograma();
  const {guardar}=useGestion();
  const {resultados,buscador}=useBusqueda(f.unidades,u=>u,"Buscar unidad didáctica…");
  return <>
    <Card title="Catálogo curricular">
      {f.filtro}
      <p className="mi-note">Unidades didácticas de los periodos 2026-1 y 2026-2.</p>
      {buscador}
      <Table head={["N.º","Unidad didáctica","Ciclo","Programa"]} rows={resultados.map(u=>[f.unidades.indexOf(u)+1,u,f.ciclo,f.programa])}/>
      <div className="mi-actions"><button type="button" className="mi-btn secondary" onClick={async()=>{
        if(await guardar({accion:"exportar",tipo:"reporte"}))return;
        descargarTexto("MiCAMPUS - Catalogo curricular.csv",csv(["N.º","Unidad didáctica","Ciclo","Programa"],f.unidades.map((u,i)=>[i+1,u,f.ciclo,f.programa])));
      }}>Exportar listado</button></div>
    </Card>
    {children?.(f)}
  </>;
}

export function SeguimientoAcademico(){
  const {seguimiento}=useGestion();
  const {resultados,buscador}=useBusqueda(seguimiento.unidades,u=>[u.unidad,u.programa,u.ciclo,u.docente,u.estado].join(" "),"Buscar por unidad, docente o programa…");
  return <Card title="Seguimiento académico">
    {buscador}
    <Table head={["Unidad","Programa / ciclo","Docente","Matriculados","Asistencias registradas","Calificaciones","Estado"]}
      rows={resultados.map(u=>[u.unidad,u.programa+" / "+u.ciclo,u.docente,u.matriculados,u.sesiones,u.nota,<Estado key={u.unidad} valor={u.estado}/>])}/>
    <p className="mi-note">Resumen de consulta construido con los registros demostrativos de Docente. La publicación oficial corresponde a Secretaría Académica.</p>
  </Card>;
}

export function SeguimientoMatricula(){
  const {seguimiento}=useGestion();
  const {resultados,buscador}=useBusqueda(seguimiento.matriculas,m=>[m.estudiante,m.cupon,m.pago,m.estado].join(" "),"Buscar estudiante o cupón…");
  return <Card title="Solicitudes de matrícula">
    {buscador}
    <p className="mi-note">El pago es presencial. La confirmación oficial se realiza por Secretaría según el procedimiento institucional; no existe integración automática con REGISTRA.</p>
    {seguimiento.matriculas.length
      ? <Table head={["Estudiante","Cupón","Importe","Pago","Matrícula"]} rows={resultados.map(m=>[m.estudiante,m.cupon,m.importe,<Estado key="p" valor={m.pago}/>,<Estado key="m" valor={m.estado}/>])}/>
      : <div className="mi-empty">No hay solicitudes de matrícula registradas.</div>}
  </Card>;
}

export function InformacionDocente({children}:{children?:ReactNode}){
  const {seguimiento,datos}=useGestion();
  const doc=seguimiento.docente;
  return <div className={css.columns}><Card title="Padrón docente">
    <Table head={["Docente","Especialidad","Condición laboral","Unidades asignadas","Disponibilidad"]}
      rows={[[datos.docente.nombre,datos.docente.especialidad,datos.docente.condicion,doc.unidades,doc.disponibilidad.length]]}/>
  </Card><Card title="Disponibilidad horaria declarada">
    <Table head={["Día","Desde","Hasta"]} rows={doc.disponibilidad.map(x=>[x.dia,x.inicio,x.fin])}/>
    {children}
  </Card></div>;
}

export function Reportes({titulo="Resumen del periodo"}:{titulo?:string}){
  const {seguimiento,guardar}=useGestion();
  const [aviso,setAviso]=useState("");
  const filas=PROGRAMAS.map(p=>{
    const unidades=seguimiento.unidades.filter(u=>u.programa===p);
    return [p,p===PROGRAMA_INICIAL?seguimiento.matriculas.filter(m=>m.estado==="Confirmada").length:0,unidades.filter(u=>u.estado==="Publicado").length] as [string,number,number];
  });
  const head=["Programa","Matrículas registradas","Notas publicadas"];
  async function exportar(fn:()=>void){
    const error=await guardar({accion:"exportar",tipo:"reporte"});
    if(error)return setAviso(error);
    setAviso("");fn();
  }
  return <div className={css.columns}><Card title={titulo}>
    <Table head={head} rows={filas}/>
    <p className="mi-note">Indicadores calculados a partir de los registros disponibles en la demostración. Los programas sin registros muestran cero.</p>
  </Card><Card title="Exportar reporte">
    <dl className="mi-period">
      <div><dt>Periodo</dt><dd>{periodo}</dd></div>
      <div><dt>Programas</dt><dd>{filas.length}</dd></div>
      <div><dt>Matrículas registradas</dt><dd>{filas.reduce((n,f)=>n+f[1],0)}</dd></div>
      <div><dt>Notas publicadas</dt><dd>{filas.reduce((n,f)=>n+f[2],0)}</dd></div>
    </dl>
    <div className="mi-actions">
      <button type="button" className="mi-btn secondary" onClick={()=>exportar(()=>descargarTexto("MiCAMPUS - Reporte academico.csv",csv(head,filas)))}>Exportar reporte CSV</button>
      <button type="button" className="mi-btn secondary" onClick={()=>exportar(()=>descargarDocumento("Reporte académico",[`Periodo: ${periodo}`,...filas.map(([p,m,n])=>`${p}: ${m} matrículas registradas · ${n} actas publicadas`),"Reporte de consulta. No constituye una certificación oficial."]))}>Reporte PDF</button>
      <span role="alert">{aviso}</span>
    </div>
  </Card></div>;
}

function DetalleExpediente({x}:{x:ExpedienteInstitucional}){
  return <PortalDialog label="Ver detalle" title={x.tipo}>
    <Table head={["Dato","Información"]} rows={[["Expediente",x.id],[x.docente?"Docente":"Estudiante",x.estudiante],["Estado",<Estado key="e" valor={x.estado}/>],["Solicitud",x.asunto],["Motivo",x.motivo],["Respuesta",x.respuesta??"Pendiente"],["Plazo de subsanación",x.plazo??"—"]]}/>
    {x.documentos?.map(a => <p key={a.id}><a href={"/api/demo-gestion?archivo="+encodeURIComponent(a.id)} download>{a.nombre}</a></p>)}
    {x.decisiones.length>0 && <><h3 className="gs-sub">Decisiones y referencias</h3>
      <Table head={["Área","Fecha","Decisión","Plazo","Respuesta","Referencia"]} rows={x.decisiones.map(d=>[roles[d.rol].label,d.fecha,d.decision??"—",d.plazo??"—",d.respuesta,d.referencia??"—"])}/></>}
  </PortalDialog>;
}

function Atender({x,rol}:{x:ExpedienteInstitucional;rol:ActiveRole}){
  const {guardar}=useGestion();
  const ultima=x.etapa>=x.ruta.length-1;
  const referencia=rol==="director"?"Referencia de resolución autorizada":x.tipo==="Titulación"&&rol==="academic"?"Resultado de evaluación y referencia del acta":"";
  return <DialogoFormulario label="Atender" title={"Atender "+x.id} primary submit="Registrar decisión" onSubmit={f=>{
    const decision=campo(f,"decision");
    if(decision!=="aceptar"&&decision!=="observar"&&decision!=="rechazar")return "Seleccione una decisión.";
    if(rol==="director"&&decision==="aceptar"&&!campo(f,"referencia").trim())return "Indica la referencia de la autorización institucional.";
    return guardar({accion:"atender",id:x.id,decision,respuesta:campo(f,"respuesta"),plazo:campo(f,"plazo")||undefined,referencia:campo(f,"referencia")||undefined});
  }}>
    <div className="mi-note">{x.tipo} | {x.asunto}</div>
    <p>{x.motivo}</p>
    <div className="mi-fields">
      <label>Decisión<select name="decision" required><option value="aceptar">{ultima?"Aceptar solicitud":"Dar conformidad y derivar"}</option><option value="observar">Observar</option><option value="rechazar">Rechazar</option></select></label>
      <label>Plazo de subsanación (si se observa)<input className="mi-input" type="date" name="plazo"/></label>
      <label className="full">Respuesta sustentada / motivo<textarea name="respuesta" rows={3} required maxLength={1000}/></label>
      {referencia && <label className="full">{referencia}<input className="mi-input" name="referencia" maxLength={120}/></label>}
    </div>
  </DialogoFormulario>;
}

export function Expedientes({rol,titulo}:{rol:ActiveRole;titulo:string}){
  const {datos}=useGestion();
  const lista=datos.expedientes;
  const {resultados,buscador}=useBusqueda(lista,x=>[x.id,x.tipo,x.estudiante,x.estado,x.asunto].join(" "),"Buscar por expediente, trámite o solicitante…");
  const kpis:[string,number][]=[
    ["Por atender",lista.filter(x=>x.estado==="En evaluación"&&etapaActual(x)===rol).length],
    ["Observados",lista.filter(x=>x.estado==="Observado").length],
    ["Aceptados",lista.filter(x=>x.estado==="Aceptado").length],
    ["Rechazados",lista.filter(x=>x.estado==="Rechazado").length]];
  return <>
    <div className="mi-grid">{kpis.map(([t,v])=><div className="mi-kpi" key={t}><small>{t}</small><strong>{v}</strong></div>)}</div>
    <Card title={titulo}>
      <p className="mi-note">Las acciones se guardan en la demostración local; no emiten ni sustituyen una resolución institucional oficial.</p>
      {buscador}
      <Table head={["Expediente","Trámite","Solicitante","Fecha","Estado","Área responsable","Acción"]} rows={resultados.map(x=>{
        const area=etapaActual(x);
        return [x.id,x.tipo,x.estudiante,x.fecha,<Estado key="e" valor={x.estado}/>,area?roles[area].label:"—",
          <div key="a" className="gs-row-actions"><DetalleExpediente x={x}/>{x.estado==="En evaluación"&&area===rol&&<Atender x={x} rol={rol}/>}</div>];
      })}/>
      <p className="mi-note">Las solicitudes aparecen al llegar a la etapa asignada a esta área.</p>
    </Card>
  </>;
}

export function PerfilGestion({rol}:{rol:ActiveRole}){
  const {usuario,identidad,perfil,datos,guardar}=useGestion();
  const [mensaje,setMensaje]=useState("");
  const nombre=identidad.nombre||datos.cuentas.find(c=>c.id===usuario)?.nombre||roles[rol].label.toUpperCase();
  return <div className={css.columns}>
    <Card title="Datos personales">
      <form onSubmit={async e=>{
        e.preventDefault();
        const f=new FormData(e.currentTarget);
        const error=await guardar({accion:"perfil",correo:campo(f,"correo"),telefono:campo(f,"telefono")});
        setMensaje(error??"Cambios guardados en la demostración.");
      }}>
        <div className="mi-fields">
          <label>Nombre de usuario<input className="mi-input" value={nombre} readOnly/></label>
          <label>Usuario (DNI)<input className="mi-input" value={usuario} readOnly/></label>
          <label>Correo electrónico<input className="mi-input" type="email" name="correo" maxLength={150} defaultValue={perfil.correo} onChange={()=>setMensaje("")}/></label>
          <label>Teléfono<input className="mi-input" type="tel" name="telefono" pattern="9[0-9]{8}" placeholder="9 dígitos" defaultValue={perfil.telefono} onChange={()=>setMensaje("")}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Guardar cambios</button><span role="status">{mensaje}</span></div>
      </form>
    </Card>
    <Card title="Seguridad"><dl className="mi-period"><div><dt>Usuario</dt><dd>{usuario}</dd></div><div><dt>Rol</dt><dd>{roles[rol].label}</dd></div></dl><div className="mi-actions"><PortalDialog label="Cambiar contraseña"><ChangePassword/></PortalDialog></div></Card>
  </div>;
}
