import {PortalDialog} from "@/components/layout/PortalDialog";
import HorarioSemanal from "@/components/HorarioSemanal";
import {conRegistros} from "@/data/demo/escenario";
import type {ReactNode} from "react";
import { descargarDocumento } from "@/lib/documentos";
import {useAcademico} from "@/components/layout/AcademicProvider";
import {Archivo,Aula,Documentacion} from "@/components/Procesos";
import type {Unidad} from "@/data/demo/docente";
import { useState } from "react";
import { Card, Table } from "@/components/layout/Integrated";
import ChangePassword from "@/components/auth/ChangePassword";
import { carga, docente, periodo } from "@/data/demo/docente";
import {DOCENTE_DEMO} from "@/data/demo/gestion";

export function Horario() {
  const {datos:{franjas,observaciones:obs,programacion},guardar}=useAcademico();
  const [error,setError] = useState("");
  const horarios = programacion?.horarios ?? [];
  const publicados = [
    ...(conRegistros ? carga.filter(c => !horarios.some(h => h.programa === c.programa && h.ciclo === c.ciclo && h.unidad === c.unidad)) : []),
    ...horarios.map(h => ({...h, hora:h.inicio+" – "+h.fin, aula:h.ambiente})),
  ];
  return <>
    <div className="mi-print"><Card title="Horario semanal">
      <HorarioSemanal clases={publicados}/>
      <div className="mi-actions"><button className="mi-btn secondary" onClick={()=>descargarDocumento("Horario docente "+periodo,publicados.map(c=>[c.dia,c.hora,c.unidad,c.aula].join(" · ")))}>Descargar horario PDF</button></div>
    </Card></div>
    <Card title="Disponibilidad horaria">
      <Table head={["Día","Desde","Hasta","Acción"]} rows={franjas.map(f=>[f.dia,f.inicio,f.fin,<button className="mi-btn danger" key={f.inicio} onClick={()=>guardar({accion:"retirar",id:f.id})}>Retirar</button>])}/>
      <div className="mi-actions">
      <PortalDialog label="Registrar disponibilidad" primary>
      <form onSubmit={async e=>{
        e.preventDefault();
        const fd=new FormData(e.currentTarget);
        const dia=String(fd.get("dia")),inicio=String(fd.get("inicio")),fin=String(fd.get("fin"));
        if (inicio>=fin || franjas.some(x=>dia===x.dia && inicio<x.fin && fin>x.inicio)) return setError("Revisa el intervalo y los cruces de disponibilidad.");
        const form=e.currentTarget;
        if(!await guardar({accion:"disponibilidad",dia,inicio,fin}))return;
        setError("");
        form.reset();
        form.closest("dialog")?.close();
      }}>
        <div className="mi-fields">
          <label>Día<select name="dia">{["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"].map(d=><option key={d}>{d}</option>)}</select></label>
          <label>Desde<input className="mi-input" name="inicio" type="time" required/></label>
          <label>Hasta<input className="mi-input" name="fin" type="time" required/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Registrar disponibilidad</button><span role="alert">{error}</span></div>
      </form>
      </PortalDialog>
      <Observacion/>
      </div>
    </Card>
    <Card title="Mis observaciones">
      <Table head={["Fecha","Observación","Respuesta"]} rows={obs.map(x=>[x.fecha,x.texto,x.respuesta??"En revisión"])}/>
    </Card>
    <Card title="Propuesta de programación">
      <Table head={["Carga","Unidad","Propuesta","Estado"]} rows={publicados.map(c=>[c.id,c.unidad,c.dia+" · "+c.hora,"En revisión"])}/>
      <div className="mi-actions"><Observacion/></div>
    </Card>
  </>;
}

function Observacion() {
  const {guardar}=useAcademico();
  return <PortalDialog label="Enviar observación">
      <form onSubmit={async e=>{
        e.preventDefault();
        const texto=String(new FormData(e.currentTarget).get("texto")).trim();
        const form=e.currentTarget;
        if (texto && await guardar({accion:"observacion",texto})) {form.reset();form.closest("dialog")?.close();}
      }}>
        <label>Solicitud de corrección a Unidad Académica<textarea name="texto" maxLength={1000} required/></label>
        <button className="mi-btn secondary">Enviar observación</button>
      </form>
  </PortalDialog>;
}

export function Recursos({curso,children}:{curso:Unidad;children:ReactNode}) {
  const {datos,guardar}=useAcademico();
  const nombreDocente=datos.identidad?.nombre??docente;
  const items=datos.recursos.filter(r=>r.cargaId===curso.id);
  const [error,setError] = useState("");
  return <><div className="doc-columns"><Card title="Información curricular">
    {children}
    <dl className="mi-period">
      <div><dt>Programa</dt><dd>{curso.programa}</dd></div>
      <div><dt>Ciclo</dt><dd>{curso.ciclo}</dd></div>
      <div><dt>Horas</dt><dd>{curso.teoria+curso.practica}</dd></div>
    </dl>
    <p>Consulta la oferta académica del periodo y los recursos institucionales autorizados.</p>
    <button className="mi-btn secondary" onClick={()=>descargarDocumento("Ficha de unidad didáctica",[curso.unidad,curso.programa,periodo,"Ciclo "+curso.ciclo,nombreDocente,curso.teoria+" horas teóricas · "+curso.practica+" horas prácticas"])}>Ficha de unidad PDF</button>
  </Card>
  <Card title="Aula virtual y carpeta técnico-pedagógica">
    {!items.length && <div className="mi-empty">No hay recursos académicos disponibles.</div>}
    <PortalDialog label="Agregar material">
    <p className="mi-note">Utiliza exclusivamente archivos ficticios de demostración.</p>
    <form onSubmit={async e=>{
      e.preventDefault();
      const form=e.currentTarget,fd=new FormData(form);
      const archivo=fd.get("archivo"),titulo=String(fd.get("titulo")).trim();
      if(!titulo||!(archivo instanceof File)||!archivo.size)return setError("Indica título y archivo.");
      if(await guardar({accion:"material",titulo,cargaId:curso.id},[archivo])){form.reset();setError("");form.closest("dialog")?.close()}
    }}>
      <div className="mi-fields"><label>Título<input className="mi-input" name="titulo" required maxLength={100}/></label>
      <label>Material · PDF, PNG o JPG, máximo 5 MB<input className="mi-input" name="archivo" type="file" required accept=".pdf,.jpg,.jpeg,.png"/></label></div>
      <div className="mi-actions"><button className="mi-btn">Agregar material</button><span role="alert">{error}</span></div>
    </form>
    </PortalDialog>
    {items.length>0 && <Table head={["Título","Archivo","Acción"]} rows={items.map(x=>[x.titulo,<Archivo key={x.documento.id} doc={x.documento}/>,<button key="remove" className="mi-btn danger" onClick={()=>guardar({accion:"quitarMaterial",id:x.documento.id})}>Retirar</button>])}/>}
  </Card></div><Aula/></>;
}

export function Perfil({username}:{username:string}) {
  const {datos,guardar}=useAcademico();
  const nombreDocente=datos.identidad?.nombre??docente;
  const [mensaje,setMensaje]=useState("");
  return <>
    <div className="doc-columns"><Card title="Identificación y vínculo institucional">
      <Table head={["Campo","Información"]} rows={[["DNI",username],["Nombres y apellidos",nombreDocente],["Condición laboral","Sin registro"],["Especialidad",username===DOCENTE_DEMO.id?DOCENTE_DEMO.especialidad:"Sin registro"],["Formación académica","Sin registro"]]}/>
      <div className="mi-actions"><PortalDialog label="Solicitar rectificación"><Documentacion docente tipoInicial="Rectificación de datos"/></PortalDialog></div>
    </Card>
    <Card title="Datos de contacto">
      <form onSubmit={async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);if(await guardar({accion:"contacto",correo:String(fd.get("correo")),celular:String(fd.get("celular"))})) setMensaje("Contacto guardado en la demostración.")}}>
        <div className="mi-fields"><label>Correo electrónico<input className="mi-input" type="email" name="correo" defaultValue={datos.contacto?.correo??""} required onChange={()=>setMensaje("")}/></label>
        <label>Celular<input className="mi-input" name="celular" defaultValue={datos.contacto?.celular} type="tel" pattern="9[0-9]{8}" required placeholder="9 dígitos" onChange={()=>setMensaje("")}/></label></div>
        <div className="mi-actions"><button className="mi-btn">Guardar cambios</button><span role="status">{mensaje}</span></div>
      </form>
    </Card>
    </div><div className="doc-columns">
    <Card title="Expediente docente">
      <Table head={["Documento","Estado"]} rows={datos.casos.flatMap(c=>c.documentos.map(d=>[<Archivo key={d.id} doc={d}/>,c.estado]))}/>
      <PortalDialog label="Solicitar actualización documental"><Documentacion docente tipoInicial="Actualización documental"/></PortalDialog>
    </Card>
    <Card title="Seguridad"><PortalDialog label="Cambiar contraseña"><ChangePassword/></PortalDialog></Card>
    </div><Card title="Revisión del expediente"><Table head={["Solicitud","Estado"]} rows={datos.casos.map(c=>[c.tipo,c.estado])}/></Card>
  </>;
}
