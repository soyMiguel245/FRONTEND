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
import {descargarTexto} from "./descargas";

export type Menu=readonly (readonly [string,string,ComponentProps<typeof Icon>["name"]])[];
export const periodo=periodoVisible(periodoGestion);

export function Inicio({rol,menu,kpis,onNavigate,children}:{rol:ActiveRole;menu:Menu;kpis:[string,string|number][];onNavigate:(id:string)=>void;children?:ReactNode}){
  return <>
    <div className="mi-welcome"><h2>Bienvenido a {roles[rol].label}</h2><p className="mi-muted">Gestiona las actividades del periodo {periodo} desde tu espacio MiCAMPUS.</p></div>
    <div className="mi-grid">{kpis.map(([t,v])=><div key={t} className="mi-kpi"><small>{t}</small><strong>{v}</strong></div>)}</div>
    <Card title="Accesos rápidos"><div className="mi-quick">{menu.slice(1,7).map(([id,label,icon])=><button type="button" key={id} onClick={()=>onNavigate(id)}><Icon name={icon}/><span>{label}</span></button>)}</div></Card>
    <Card title="Información del periodo"><p className="mi-note">Consulta las actividades y registros correspondientes al periodo académico vigente.</p></Card>
    {children}
  </>;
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
  return <>
    <Card title="Catálogo curricular">
      {f.filtro}
      <p className="mi-note">Unidades didácticas de los periodos 2026-1 y 2026-2.</p>
      <Table head={["N.º","Unidad didáctica","Ciclo","Programa"]} rows={f.unidades.map((u,i)=>[i+1,u,f.ciclo,f.programa])}/>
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
  return <Card title="Seguimiento académico">
    <Table head={["Unidad","Programa / ciclo","Docente","Matriculados","Asistencias registradas","Calificaciones","Estado"]}
      rows={seguimiento.unidades.map(u=>[u.unidad,u.programa+" / "+u.ciclo,u.docente,u.matriculados,u.sesiones,u.nota,<Estado key={u.unidad} valor={u.estado}/>])}/>
    <p className="mi-note">Resumen de consulta construido con los registros demostrativos de Docente. La publicación oficial corresponde a Secretaría Académica.</p>
  </Card>;
}

export function SeguimientoMatricula(){
  const {seguimiento}=useGestion();
  return <Card title="Solicitudes de matrícula">
    <p className="mi-note">El pago es presencial. La confirmación oficial se realiza por Secretaría según el procedimiento institucional; no existe integración automática con REGISTRA.</p>
    {seguimiento.matriculas.length
      ? <Table head={["Estudiante","Cupón","Importe","Pago","Matrícula"]} rows={seguimiento.matriculas.map(m=>[m.estudiante,m.cupon,m.importe,<Estado key="p" valor={m.pago}/>,<Estado key="m" valor={m.estado}/>])}/>
      : <div className="mi-empty">No hay solicitudes de matrícula registradas.</div>}
  </Card>;
}

export function InformacionDocente({children}:{children?:ReactNode}){
  const {seguimiento,datos}=useGestion();
  const doc=seguimiento.docente;
  return <Card title="Padrón docente">
    <Table head={["Docente","Especialidad","Condición laboral","Unidades asignadas","Disponibilidad"]}
      rows={[[datos.docente.nombre,datos.docente.especialidad,datos.docente.condicion,doc.unidades,doc.disponibilidad.length]]}/>
    <h3 className="gs-sub">Disponibilidad horaria declarada</h3>
    <Table head={["Día","Desde","Hasta"]} rows={doc.disponibilidad.map(x=>[x.dia,x.inicio,x.fin])}/>
    {children}
  </Card>;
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
  return <Card title={titulo}>
    <Table head={head} rows={filas}/>
    <div className="mi-actions">
      <button type="button" className="mi-btn secondary" onClick={()=>exportar(()=>descargarTexto("MiCAMPUS - Reporte academico.csv",csv(head,filas)))}>Exportar reporte CSV</button>
      <button type="button" className="mi-btn secondary" onClick={()=>exportar(()=>descargarDocumento("Reporte académico",[`Periodo: ${periodo}`,...filas.map(([p,m,n])=>`${p}: ${m} matrículas registradas · ${n} actas publicadas`),"Reporte de consulta. No constituye una certificación oficial."]))}>Reporte PDF</button>
      <span role="alert">{aviso}</span>
    </div>
    <p className="mi-note">Indicadores calculados a partir de los registros disponibles en la demostración. Los programas sin registros muestran cero.</p>
  </Card>;
}

function DetalleExpediente({x}:{x:ExpedienteInstitucional}){
  return <PortalDialog label="Ver detalle" title={x.tipo}>
    <Table head={["Dato","Información"]} rows={[["Expediente",x.id],[x.docente?"Docente":"Estudiante",x.estudiante],["Estado",<Estado key="e" valor={x.estado}/>],["Solicitud",x.asunto],["Motivo",x.motivo],["Respuesta",x.respuesta??"Pendiente"],["Plazo de subsanación",x.plazo??"—"]]}/>
    {x.documentos?.map(a => <p key={a.id}><a href={"/api/demo-gestion?archivo="+encodeURIComponent(a.id)} download>{a.nombre}</a></p>)}
    {x.decisiones.length>0 && <><h3 className="gs-sub">Decisiones y referencias</h3>
      <Table head={["Área","Fecha","Respuesta","Referencia"]} rows={x.decisiones.map(d=>[roles[d.rol].label,d.fecha,d.respuesta,d.referencia??"—"])}/></>}
  </PortalDialog>;
}

function Atender({x,rol}:{x:ExpedienteInstitucional;rol:ActiveRole}){
  const {guardar}=useGestion();
  const ultima=x.etapa>=x.ruta.length-1;
  const referencia=rol==="director"?"Referencia de resolución autorizada":x.tipo==="Titulación"&&rol==="academic"?"Resultado de evaluación y referencia del acta":"";
  return <DialogoFormulario label="Atender" title={"Atender "+x.id} primary submit="Registrar decisión" onSubmit={f=>{
    const decision=campo(f,"decision");
    if(decision!=="aceptar"&&decision!=="observar"&&decision!=="rechazar")return "Seleccione una decisión.";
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
  const kpis:[string,number][]=[
    ["Por atender",lista.filter(x=>x.estado==="En evaluación"&&etapaActual(x)===rol).length],
    ["Observados",lista.filter(x=>x.estado==="Observado").length],
    ["Aceptados",lista.filter(x=>x.estado==="Aceptado").length],
    ["Rechazados",lista.filter(x=>x.estado==="Rechazado").length]];
  return <>
    <div className="mi-grid">{kpis.map(([t,v])=><div className="mi-kpi" key={t}><small>{t}</small><strong>{v}</strong></div>)}</div>
    <Card title={titulo}>
      <Table head={["Expediente","Trámite","Fecha","Estado","Área responsable","Acción"]} rows={lista.map(x=>{
        const area=etapaActual(x);
        return [x.id,x.tipo,x.fecha,<Estado key="e" valor={x.estado}/>,area?roles[area].label:"—",
          <div key="a" className="gs-row-actions"><DetalleExpediente x={x}/>{x.estado==="En evaluación"&&area===rol&&<Atender x={x} rol={rol}/>}</div>];
      })}/>
      <p className="mi-note">Las solicitudes aparecen al llegar a la etapa asignada a esta área.</p>
    </Card>
  </>;
}

export function PerfilGestion({rol}:{rol:ActiveRole}){
  const {usuario,perfil,datos,guardar}=useGestion();
  const [mensaje,setMensaje]=useState("");
  const nombre=datos.cuentas.find(c=>c.id===usuario)?.nombre??roles[rol].label.toUpperCase();
  return <>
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
    <Card title="Seguridad"><div className="mi-actions"><PortalDialog label="Cambiar contraseña"><ChangePassword/></PortalDialog></div></Card>
  </>;
}