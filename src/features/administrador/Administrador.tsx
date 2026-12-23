"use client";
import {useRouter,useSearchParams} from "next/navigation";
import {useState} from "react";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {roles,type RoleId} from "@/config/roles";
import {ASISTENCIA_MINIMA,CREDITOS_MAXIMOS,NOTA_MINIMA} from "@/data/demo/gestion";
import {csv} from "@/lib/gestion";
import {Inicio,PerfilGestion,periodo,type Menu} from "@/features/gestion/Comunes";
import {campo} from "@/features/gestion/Dialogos";
import {descargarTexto} from "@/features/gestion/descargas";
import {Usuarios} from "./Usuarios";

export const menuAdministrador=[
  ["inicio","Inicio","home"],["usuarios","Gestión de usuarios","users"],["permisos","Roles y permisos","shield"],
  ["configuracion","Configuración del sistema","settings"],["auditoria","Seguridad y auditoría","shield"],["respaldos","Respaldos","file"],["perfil","Mi perfil","profile"]
] as const satisfies Menu;

/** Funciones visibles por rol según los menús del HTML definitivo. */
const ACCESOS:Record<RoleId,string>={
  student:"Panel académico, matrícula, trámites y perfil",
  teacher:"Carga académica, horarios y disponibilidad, asistencia, notas, recursos académicos, expedientes y perfil",
  secretary:"Gestión de estudiantes, gestión de matrícula, planes de estudios, registros académicos, trámites y documentos, reportes académicos y perfil",
  cash:"Movimientos de caja, registro de operaciones, consulta de pagos, reportes de caja y perfil",
  well:"Encuestas estudiantiles, información socioeconómica, requisitos de bienestar, reportes y perfil",
  academic:"Programas y planes de estudios, gestión docente, horarios y ambientes, seguimiento académico, admisión, reportes, expedientes y perfil",
  director:"Gestión institucional, seguimiento de matrícula, seguimiento académico, información docente, reportes institucionales, resoluciones y perfil",
  admin:"Gestión de usuarios, roles y permisos, configuración del sistema, seguridad y auditoría, respaldos y perfil"
};

function Permisos(){
  return <Card title="Roles y permisos">
    <Table head={["Rol","Acciones autorizadas","Permisos técnicos del frontend","Portal"]} rows={(Object.keys(roles) as RoleId[]).map(r=>[
      roles[r].label,ACCESOS[r],roles[r].permissions.length?roles[r].permissions.join(", "):"—",roles[r].home??"Pendiente de habilitación"])}/>
    <p className="mi-note">Los permisos se asignan por rol. El administrador técnico no edita calificaciones ni aprueba matrículas. La matriz es de solo lectura: su modificación corresponde al backend NestJS, que validará cada operación.</p>
  </Card>;
}

function Configuracion(){
  const {datos,guardar}=useGestion();
  const [mensaje,setMensaje]=useState(["",""]);
  return <>
    <Card title="Configuración académica">
      <form key={"c"+datos.version} onSubmit={async e=>{
        e.preventDefault();
        const error=await guardar({accion:"configuracion",institucion:campo(new FormData(e.currentTarget),"institucion")});
        setMensaje([error??"Parámetros guardados.",""]);
      }}>
        <div className="mi-fields">
          <label>Institución<input className="mi-input" name="institucion" required maxLength={120} defaultValue={datos.configuracion.institucion}/></label>
          <label>Nota mínima aprobatoria<input className="mi-input gs-readonly" type="number" value={NOTA_MINIMA} readOnly/></label>
          <label>Asistencia mínima (%)<input className="mi-input gs-readonly" type="number" value={ASISTENCIA_MINIMA} readOnly/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Guardar configuración</button><span role="status">{mensaje[0]}</span></div>
      </form>
      <p className="mi-note">Periodo académico {periodo}. Límite de matrícula: {CREDITOS_MAXIMOS} créditos. Nota mínima aprobatoria: {NOTA_MINIMA}. Asistencia mínima: {ASISTENCIA_MINIMA} %. Las reglas académicas son de solo lectura.</p>
    </Card>
    <Card title="Servicios institucionales">
      <form key={"s"+datos.version} onSubmit={async e=>{
        e.preventDefault();
        const url=campo(new FormData(e.currentTarget),"url");
        const error=await guardar({accion:"sigaest",url});
        setMensaje(["",error??"Dirección actualizada."]);
      }}>
        <div className="mi-fields">
          <label className="full">Dirección oficial de SIGAEST<input className="mi-input" name="url" type="url" pattern="https://.*" placeholder="https://" maxLength={300} defaultValue={datos.configuracion.sigaest}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Guardar dirección</button><span role="status">{mensaje[1]}</span></div>
      </form>
      <p className="mi-note">Solo se admite una dirección HTTPS autorizada por TIC, nunca claves ni tokens. En producción el valor provendrá de NEXT_PUBLIC_SIGAEST_URL o de NestJS.</p>
    </Card>
  </>;
}

function Auditoria(){
  const {datos,guardar}=useGestion();
  const [aviso,setAviso]=useState("");
  const head=["Fecha","Usuario","Rol","Acción"];
  return <Card title="Registro de actividad">
    <Table head={head} rows={datos.auditoria.map(x=>[x.fecha,x.usuario,x.rol,x.accion])}/>
    <div className="mi-actions">
      <button type="button" className="mi-btn secondary" disabled={!datos.auditoria.length} onClick={async()=>{
        const filas=datos.auditoria.map(x=>[x.fecha,x.usuario,x.rol,x.accion]);
        const error=await guardar({accion:"exportar",tipo:"auditoria"});
        if(error)return setAviso(error);
        setAviso("");descargarTexto("MiCAMPUS - Auditoria.csv",csv(head,filas));
      }}>Exportar auditoría</button>
      <span role="alert">{aviso}</span>
    </div>
    <p className="mi-note">Registra las operaciones de gestión institucional realizadas en esta demostración (últimos 250 eventos). La trazabilidad inmutable corresponde a NestJS.</p>
  </Card>;
}

function Respaldos(){
  const {guardar}=useGestion();
  const [aviso,setAviso]=useState("");
  return <Card title="Exportación de datos">
    <p className="mi-note">Exporta los registros disponibles. No incluye contraseñas, sesiones ni adjuntos originales. No sustituye un respaldo integral.</p>
    <div className="mi-actions">
      <button type="button" className="mi-btn" onClick={async()=>{
        const error=await guardar({accion:"exportar",tipo:"respaldo"});
        if(error)return setAviso(error);
        try{
          const r=await fetch("/api/demo-gestion?respaldo=1",{cache:"no-store"});
          if(!r.ok)throw Error();
          descargarTexto("MiCAMPUS - Exportacion de datos.json",await r.text(),"application/json");
          setAviso("");
        }catch{setAviso("No se pudo generar la copia. Vuelve a intentarlo.")}
      }}>Exportar copia JSON</button>
      <span role="alert">{aviso}</span>
    </div>
  </Card>;
}

export default function Administrador(){
  const params=useSearchParams(),router=useRouter();
  const {datos}=useGestion();
  const page=menuAdministrador.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const go=(vista:string)=>router.push("/administrador?"+new URLSearchParams({vista}));
  return <IntegratedShell menu={menuAdministrador} page={page} onNavigate={go} role="admin" name="ADMINISTRACIÓN TIC" periodo={periodo}>
    {page==="inicio"&&<Inicio rol="admin" menu={menuAdministrador} onNavigate={go} kpis={[
      ["Cuentas registradas",datos.cuentas.length],["Cuentas activas",datos.cuentas.filter(c=>c.activo).length],
      ["Roles disponibles",Object.keys(roles).length],["Eventos de auditoría",datos.auditoria.length]]}/>}
    {page==="usuarios"&&<Usuarios/>}
    {page==="permisos"&&<Permisos/>}
    {page==="configuracion"&&<Configuracion/>}
    {page==="auditoria"&&<Auditoria/>}
    {page==="respaldos"&&<Respaldos/>}
    {page==="perfil"&&<PerfilGestion rol="admin"/>}
  </IntegratedShell>;
}