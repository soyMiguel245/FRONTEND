"use client";
import "./administrador.css";
import {opcionesMenu,menusPermitidos,type RolMenu} from "@/config/menus";
import {normalizar} from "@/lib/texto";
import {cuentaConAcceso} from "@/lib/gestion";
import {useRouter,useSearchParams} from "next/navigation";
import {useState} from "react";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {roles,type RoleId} from "@/config/roles";
import {ASISTENCIA_MINIMA,CREDITOS_MAXIMOS,NOTA_MINIMA} from "@/data/demo/gestion";
import {csv} from "@/lib/gestion";
import {Inicio,PerfilGestion,periodo,useBusqueda,type Menu} from "@/features/gestion/Comunes";
import {campo} from "@/features/gestion/Dialogos";
import {descargarTexto} from "@/features/gestion/descargas";
import {Periodos} from "./Periodos";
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

function EditorMenus(){
  const {datos,guardar,busy}=useGestion();
  const [rol,setRol]=useState<RolMenu>("student");
  const [individual,setIndividual]=useState(false);
  const [busqueda,setBusqueda]=useState("");
  const [persona,setPersona]=useState("");
  const [mensaje,setMensaje]=useState("");
  const coincidencias=datos.cuentas.filter(c=>c.rol!=="admin" && normalizar(c.id+" "+c.nombre).includes(normalizar(busqueda.trim())));
  const cuenta=coincidencias.find(c=>c.id===persona);
  const destino=individual?cuenta?.rol:rol;
  const opciones=destino && destino!=="admin"?opcionesMenu(destino):[];
  const actuales=destino?menusPermitidos(datos.menus,destino,individual?persona:""):null;
  return <Card title="Menús por rol o persona">
    <p className="mi-note">Demostración local. La selección individual prevalece sobre la del rol. Los permisos de operación siguen limitados por el rol.</p>
    <div className="mi-fields">
      <label>Asignar a<select className="mi-input" value={individual?"persona":"rol"} onChange={e=>{setIndividual(e.target.value==="persona");setMensaje("")}}>
        <option value="rol">Rol</option><option value="persona">Persona</option>
      </select></label>
      {individual?<>
        <label>DNI o apellidos<input className="mi-input" type="search" value={busqueda} onChange={e=>{setBusqueda(e.target.value);setPersona("");setMensaje("")}}/></label>
        <label>Cuenta<select className="mi-input" value={persona} onChange={e=>{setPersona(e.target.value);setMensaje("")}}>
          <option value="">Selecciona la cuenta</option>
          {coincidencias.map(c=><option key={c.id} value={c.id}>{c.nombre} · {roles[c.rol].label}</option>)}
        </select></label>
      </>:<label>Rol<select className="mi-input" value={rol} onChange={e=>{setRol(e.target.value as RolMenu);setMensaje("")}}>
        {Object.entries(roles).filter(([id])=>id!=="admin").map(([id,r])=><option key={id} value={id}>{r.label}</option>)}
      </select></label>}
    </div>
    {individual && !coincidencias.length && <p role="status">Sin coincidencias. Verifica los datos o crea la cuenta en Gestión de usuarios.</p>}
    {destino && destino!=="admin" && <form key={[individual,destino,persona,datos.version].join("-")} onSubmit={async e=>{
      e.preventDefault();
      const seleccion=new FormData(e.currentTarget).getAll("menu").map(String);
      if(!seleccion.length){setMensaje("Selecciona al menos un menú.");return}
      const error=await guardar({accion:"menus",rol:destino,persona:individual?persona:undefined,seleccion});
      setMensaje(error??"Menús guardados en la demostración. Recarga el portal destinatario para actualizar la navegación.");
    }}>
      <fieldset className="tic-menus" disabled={busy}><legend>{roles[destino].label}</legend>
        <div className="mi-fields">{opciones.map(m=><label key={m.key}><input type="checkbox" name="menu" value={m.key} defaultChecked={!actuales||actuales.includes(m.key)}/> {m.label}</label>)}</div>
      </fieldset>
      <div className="mi-actions"><button disabled={busy} className="mi-btn">Guardar menús</button>
        {individual && datos.menus?.[destino]?.personas[persona] && <button type="button" className="mi-btn secondary" disabled={busy} onClick={async()=>{
          setMensaje(await guardar({accion:"heredarMenus",persona})??"Se restablecieron los menús del rol.");
        }}>Usar menús del rol</button>}</div>
    </form>}
    <p role="status">{mensaje}</p>
  </Card>
}

function Permisos(){
  const {buscador,resultados}=useBusqueda(Object.keys(roles) as RoleId[],r=>roles[r].label+" "+ACCESOS[r],"Buscar por rol o permiso…");
  return <Card title="Permisos por rol">
    {buscador}
    <Table head={["Rol","Acciones autorizadas","Permisos técnicos del frontend","Portal"]} rows={resultados.map(r=>[
      roles[r].label,ACCESOS[r],roles[r].permissions.length?roles[r].permissions.join(", "):"—",roles[r].home??"Pendiente de habilitación"])}/>
    <p className="mi-note">Los permisos se asignan por rol. El administrador técnico no edita calificaciones ni aprueba matrículas. La matriz es de solo lectura: su modificación corresponde al backend NestJS, que validará cada operación.</p>
  </Card>;
}

function Configuracion(){
  const {datos,guardar}=useGestion();
  const [mensaje,setMensaje]=useState(["",""]);
  return <>
    <div className="tic-columns"><Card title="Datos institucionales">
      <form key={"c"+datos.version} onSubmit={async e=>{
        e.preventDefault();
        const error=await guardar({accion:"configuracion",institucion:campo(new FormData(e.currentTarget),"institucion")});
        setMensaje([error??"Parámetros guardados.",""]);
      }}>
        <div className="mi-fields">
          <label className="full">Institución<input className="mi-input" name="institucion" required maxLength={120} defaultValue={datos.configuracion.institucion}/></label>
        </div>
        <div className="mi-actions"><button className="mi-btn">Guardar configuración</button><span role="status">{mensaje[0]}</span></div>
      </form>
    </Card><Card title="Parámetros académicos">
      <dl className="mi-period">
        <div><dt>Periodo académico</dt><dd>{periodo}</dd></div>
        <div><dt>Máximo de créditos</dt><dd>{CREDITOS_MAXIMOS}</dd></div>
        <div><dt>Nota mínima aprobatoria</dt><dd>{NOTA_MINIMA}</dd></div>
        <div><dt>Asistencia mínima</dt><dd>{ASISTENCIA_MINIMA} %</dd></div>
      </dl>
      <p className="mi-note">Las reglas académicas son de solo lectura.</p>
    </Card></div>
    <Periodos/>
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
  const {buscador,resultados}=useBusqueda(datos.auditoria,x=>[x.fecha,x.usuario,x.rol,x.accion].join(" "),"Buscar por fecha, usuario, rol o acción…");
  return <Card title="Registro de actividad">
    {buscador}
    <Table head={head} rows={resultados.map(x=>[x.fecha,x.usuario,x.rol,x.accion])}/>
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
  const {guardar,busy,datos}=useGestion();
  const [copia,seleccionar]=useState<File>();
  const [procesando,procesar]=useState(false);
  const [institucion,preparar]=useState("");
  const [aviso,setAviso]=useState("");
  return <div className="tic-backups"><Card title="Copia integral">
    <p className="mi-note">La copia integral cifrada incluye gestión, permisos, caja, portales y adjuntos. Recuperarla reemplaza los datos actuales y cierra otras sesiones. No incluye credenciales. Sin clave de respaldo configurada solo se recupera durante este proceso de desarrollo.</p>
    <div className="mi-actions">
      <button className="mi-btn" disabled={busy||procesando} onClick={async()=>{
        procesar(true);
        try{
          const error=await guardar({accion:"exportar",tipo:"respaldo"});
          if(error)return setAviso(error);
          const r=await fetch("/api/demo-gestion?respaldo=integral",{cache:"no-store"});
          if(!r.ok)throw Error();
          descargarTexto("MiCAMPUS-V9-integral.json",await r.text(),"application/json");
          setAviso("Copia integral generada.");
        }catch{setAviso("No se pudo generar la copia integral.")}
        finally{procesar(false)}
      }}>Exportar copia integral</button>
      <label>Copia integral demo<input type="file" className="mi-input" accept=".json" disabled={busy||procesando} onChange={e=>seleccionar(e.target.files?.[0])}/></label>
      {copia && <button className="mi-btn secondary" disabled={busy||procesando} onClick={async()=>{
        if(!window.confirm("¿Reemplazar los registros demo actuales por la copia "+copia.name+"?"))return;
        procesar(true);
        try{
          if(copia.size>200*1024*1024)throw Error();
          const contenido:unknown=JSON.parse(await copia.text());
          const r=await fetch("/api/demo-gestion?respaldo=integral",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({version:datos.version,copia:contenido})});
          if(r.status===409)return setAviso("Los datos cambiaron. Recarga antes de recuperar.");
          if(!r.ok)throw Error();
          window.location.reload();
        }catch{setAviso("Recuperación no confirmada. Revisa conexión, clave y archivo integral de hasta 200 MB.")}
        finally{procesar(false)}
      }}>Recuperar copia integral</button>}
    </div>
    </Card><Card title="Exportación de datos">
    <p className="mi-note">La exportación parcial conserva los registros disponibles. No incluye contraseñas, sesiones ni adjuntos originales. No sustituye un respaldo integral.</p>
    <div className="mi-actions">
      <button type="button" className="mi-btn" disabled={busy||procesando} onClick={async()=>{
        procesar(true);
        try{
          const error=await guardar({accion:"exportar",tipo:"respaldo"});
          if(error)return setAviso(error);
          const r=await fetch("/api/demo-gestion?respaldo=1",{cache:"no-store"});
          if(!r.ok)throw Error();
          descargarTexto("MiCAMPUS - Exportacion de datos.json",await r.text(),"application/json");
          setAviso("");
        }catch{setAviso("No se pudo generar la copia. Vuelve a intentarlo.")}
        finally{procesar(false)}
      }}>Exportar copia JSON</button>
      <label>Recuperar nombre institucional desde una copia demo
        <input className="mi-input" type="file" accept=".json" disabled={busy} onChange={async e=>{
          preparar("");setAviso("");
          const campo=e.currentTarget;
          const archivo=campo.files?.[0];
          if(!archivo)return;
          try{
            if(archivo.size>5242880)throw Error();
            const copia:unknown=JSON.parse(await archivo.text());
            if(campo.files?.[0]!==archivo)return;
            if(!copia || typeof copia!=="object" || !("generado" in copia) || typeof copia.generado!=="string" ||
              !Number.isFinite(Date.parse(copia.generado)) || !("configuracion" in copia))throw Error();
            const config=copia.configuracion;
            if(!config || typeof config!=="object" || !("institucion" in config) || typeof config.institucion!=="string" ||
              !config.institucion.trim() || config.institucion.length>120)throw Error();
            preparar(config.institucion.trim());
          }catch{setAviso("Copia inválida. Selecciona un JSON de MiCAMPUS de hasta 5 MB.")}
        }}/>
      </label>
      {institucion && <button type="button" className="mi-btn secondary" disabled={busy} onClick={async()=>{
        const error=await guardar({accion:"configuracion",institucion});
        setAviso(error??"Nombre institucional recuperado en la demo.");
        if(!error)preparar("");
      }}>Confirmar recuperación del nombre · {institucion}</button>}
    </div>
  </Card>
  <p role="alert">{aviso}</p></div>;
}

export default function Administrador(){
  const params=useSearchParams(),router=useRouter();
  const {datos,identidad}=useGestion();
  const page=menuAdministrador.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const go=(vista:string)=>router.push("/administrador?"+new URLSearchParams({vista}));
  return <IntegratedShell menu={menuAdministrador} page={page} onNavigate={go} role="admin" name={identidad.nombre} periodo={periodo}>
    {page==="inicio"&&<Inicio rol="admin" menu={menuAdministrador} onNavigate={go} kpis={[
      ["Cuentas registradas",datos.cuentas.length],["Cuentas activas",datos.cuentas.filter(cuentaConAcceso).length],
      ["Roles disponibles",Object.keys(roles).length],["Eventos de auditoría",datos.auditoria.length]]}/>}
    {page==="usuarios"&&<Usuarios/>}
    {page==="permisos"&&<><EditorMenus/><Permisos/></>}
    {page==="configuracion"&&<Configuracion/>}
    {page==="auditoria"&&<Auditoria/>}
    {page==="respaldos"&&<Respaldos/>}
    {page==="perfil"&&<PerfilGestion rol="admin"/>}
  </IntegratedShell>;
}