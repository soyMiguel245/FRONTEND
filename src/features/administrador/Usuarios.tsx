"use client";
import {useBusqueda} from "@/features/gestion/Comunes";
import {useState} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {roles,type RoleId} from "@/config/roles";
import type {Cuenta} from "@/lib/gestion";
import {Confirmar,DialogoFormulario,Estado,campo} from "@/features/gestion/Dialogos";

const academicos:RoleId[]=["student","teacher"];
const administrativos=(Object.keys(roles) as RoleId[]).filter(r=>!academicos.includes(r));
const esRol=(v:string):v is RoleId=>Object.hasOwn(roles,v);

function Acciones({c,propia,onAviso}:{c:Cuenta;propia:boolean;onAviso:(m:string)=>void}){
  const {guardar}=useGestion();
  const editableRol=!academicos.includes(c.rol) && !propia && c.origen==="directorio";
  return <div className="gs-row-actions">
    <DialogoFormulario label="Editar" title={"Editar usuario "+c.id} onSubmit={f=>{
      const rol=campo(f,"rol");
      return guardar({accion:"editarCuenta",id:c.id,nombre:campo(f,"nombre"),rol:editableRol&&esRol(rol)?rol:undefined});
    }}>
      <div className="mi-fields">
        <label>Nombre<input className="mi-input" name="nombre" required maxLength={120} defaultValue={c.nombre}/></label>
        {editableRol
          ? <label>Rol<select name="rol" defaultValue={c.rol}>{administrativos.map(r=><option key={r} value={r}>{roles[r].label}</option>)}</select></label>
          : <label>Rol<input className="mi-input gs-readonly" value={roles[c.rol].label} readOnly/></label>}
      </div>
      {!editableRol && <p className="mi-muted">El rol de esta cuenta no se modifica desde el directorio: es una cuenta académica, la suya propia o una cuenta enlazada al servicio de autenticación.</p>}
    </DialogoFormulario>
    {c.origen==="semilla" && !propia && c.activo && (["revocar","desbloquear"] as const).map(accion=>{
      const label=accion==="revocar"?"Revocar sesiones":"Desbloquear acceso";
      return <Confirmar key={accion} label={label} title={label} submit={label}
        mensaje={accion==="revocar"?"Cerrar todas las sesiones y recuperaciones de "+c.nombre+"?":"Retirar el bloqueo por intentos de "+c.nombre+"?"}
        onConfirm={()=>guardar({accion,id:c.id})}/>;
    })}
    <Confirmar label={c.activo?"Desactivar":"Activar"} danger={c.activo} disabled={propia} title={(c.activo?"Desactivar":"Activar")+" cuenta "+c.id}
      submit={c.activo?"Desactivar":"Activar"}
      mensaje={c.origen==="directorio"?"Este cambio solo afecta al directorio. El acceso queda pendiente de activación institucional.":c.activo?`La cuenta de ${c.nombre} no podrá iniciar sesión y sus sesiones abiertas se cerrarán.`:`La cuenta de ${c.nombre} podrá volver a iniciar sesión.`}
      onConfirm={async()=>{const e=await guardar({accion:"estadoCuenta",id:c.id,activo:!c.activo});if(!e)onAviso(c.origen==="directorio"?"Directorio actualizado. Sin acceso institucional.":(c.activo?"Cuenta desactivada: ":"Cuenta activada: ")+c.id);return e}}/>
    <Confirmar label="Restablecer" title="Restablecer contraseña" submit="Restablecer"
      mensaje={`Se restablecerá la contraseña inicial de ${c.nombre} y se cerrarán sus sesiones. La contraseña no se muestra en pantalla.`}
      onConfirm={async()=>{const e=await guardar({accion:"restablecer",id:c.id});if(!e)onAviso("");return e}}/>
  </div>;
}

export function Usuarios(){
  const {datos,usuario,guardar,aviso}=useGestion();
  const [mensaje,setMensaje]=useState("");
  const {buscador,resultados:visibles}=useBusqueda(datos.cuentas,c=>[c.id,c.nombre,roles[c.rol].label].join(" "),"Buscar por DNI, nombre o cargo…");
  const pendientes=datos.ingresantes.filter(i=>!datos.cuentas.some(c=>c.id===i.dni));
  const cuentasAcademicas=datos.cuentas.filter(c=>academicos.includes(c.rol));
  return <>
    <div className="tic-register">
        <DialogoFormulario label="Registrar persona" title="Nueva cuenta administrativa" primary submit="Crear cuenta" onSubmit={async f=>{
          const rol=campo(f,"rol");
          if(!esRol(rol)||academicos.includes(rol))return "Seleccione un rol administrativo.";
          const e=await guardar({accion:"cuenta",id:campo(f,"dni"),nombre:campo(f,"nombre"),rol});
          if(!e)setMensaje("Cuenta registrada en el directorio. El acceso de inicio de sesión requiere el servicio de autenticación de NestJS.");
          return e;
        }}>
          <div className="mi-fields">
            <label>DNI<input className="mi-input" name="dni" required pattern="[0-9]{8}" maxLength={8} inputMode="numeric"/></label>
            <label>Nombres y apellidos<input className="mi-input" name="nombre" required maxLength={120}/></label>
            <label className="full">Rol<select name="rol">{administrativos.map(r=><option key={r} value={r}>{roles[r].label}</option>)}</select></label>
          </div>
        </DialogoFormulario>
        <span role="status" className="gs-feedback">{[mensaje,aviso].filter(Boolean).join(" ")}</span>
      </div>
    <Card title="Personas registradas">
      {buscador}
      <Table head={["Identificador","Nombre","Cargo","Estado","Acciones"]} rows={visibles.map(c=>[c.id,c.nombre,roles[c.rol].label,<Estado key="e" valor={!c.activo?"Inactivo":c.origen==="directorio"?"Pendiente de activación":"Activo"}/>,
        <Acciones key={c.id} c={c} propia={c.id===usuario} onAviso={setMensaje}/>])}/>
      <p className="mi-note">Las cuentas semilla de Estudiante, Docente, Unidad Académica, Dirección General y Administrador/TIC están enlazadas al adaptador de autenticación demo: desactivarlas impide el inicio de sesión. Ninguna contraseña se guarda en el navegador ni se muestra.</p>
    </Card>
    <Card title="Padrón de ingresantes de Secretaría">
      <Table head={["DNI","Nombre","Programa","Correo institucional"]} rows={pendientes.map(i=>[i.dni,i.nombre,i.programa,i.correo||"Falta correo"])}/>
      <p className="mi-note">Los registros quedan pendientes de activación. La demo no genera credenciales ni envía correos.</p>
      <button className="mi-btn" disabled={!pendientes.length || pendientes.some(i=>!i.correo)}
        onClick={async()=>setMensaje(await guardar({accion:"padron"})??"Padrón registrado en el directorio.")}>
        Registrar padrón ({pendientes.length})
      </button>
    </Card>
    <Card title="Cuentas académicas individuales">
      <div className="mi-actions">
        <DialogoFormulario label="Habilitar cuenta académica" title="Habilitar cuenta académica" primary submit="Habilitar" onSubmit={async f=>{
          const rol=campo(f,"rol");
          if(rol!=="student"&&rol!=="teacher")return "Seleccione Estudiante o Docente.";
          const e=await guardar({accion:"cuenta",id:campo(f,"dni"),nombre:campo(f,"nombre"),rol});
          if(!e)setMensaje("Cuenta académica registrada. Pendiente de activación institucional.");
          return e;
        }}>
          <div className="mi-fields">
            <label>DNI<input className="mi-input" name="dni" required pattern="[0-9]{8}" maxLength={8} inputMode="numeric"/></label>
            <label>Nombres y apellidos<input className="mi-input" name="nombre" required maxLength={120}/></label>
            <label className="full">Rol<select name="rol"><option value="student">Estudiante</option><option value="teacher">Docente</option></select></label>
          </div>
          <p className="mi-muted">Un estudiante debe estar registrado previamente como ingresante por Secretaría Académica.</p>
        </DialogoFormulario>
      </div>
      <Table head={["DNI","Nombre","Rol","Estado"]} rows={cuentasAcademicas.map(c=>[c.id,c.nombre,roles[c.rol].label,<Estado key="e" valor={!c.activo?"Inactivo":c.origen==="directorio"?"Pendiente de activación":"Activo"}/>])}/>
    </Card>
  </>;
}