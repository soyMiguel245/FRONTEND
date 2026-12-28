"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import {salirPorSesion} from "@/lib/auth-client";
import type {DatosGestionDemo} from "@/lib/demo-gestion";
import type {OperacionGestion,Seguimiento} from "@/lib/gestion";

type Respuesta={datos:DatosGestionDemo;seguimiento:Seguimiento;usuario:string;identidad:{nombre:string;documento:string};perfil:{correo:string;telefono:string};aviso?:string};
type Contexto=Respuesta & {busy:boolean;guardar:(op:OperacionGestion)=>Promise<string|null>};
const Context=createContext<Contexto|null>(null);

export function useGestion(){
  const valor=useContext(Context);
  if(!valor)throw Error("Falta GestionProvider");
  return valor;
}

function esRespuesta(v:unknown):v is Respuesta {
  if(!v || typeof v!=="object")return false;
  const r=v as Record<string,unknown>;
  const d=r.datos as Record<string,unknown>|undefined;
  const identidad=r.identidad as Record<string,unknown>|undefined;
  return !!d && typeof d.version==="number" && Array.isArray(d.cuentas) && Array.isArray(d.expedientes) && Array.isArray(d.auditoria)
    && !!r.seguimiento && typeof r.usuario==="string" && !!r.perfil
    && !!identidad && typeof identidad.nombre==="string" && typeof identidad.documento==="string";
}

/** Adaptador cliente del registro institucional demostrativo. Devuelve null al guardar o el mensaje de error. */
export default function GestionProvider({children}:{children:ReactNode}){
  const [estado,setEstado]=useState<Respuesta>();
  const [busy,setBusy]=useState(false);
  const [conflicto,setConflicto]=useState(false);
  const [error,setError]=useState("");
  const [intento,setIntento]=useState(0);
  useEffect(()=>{
    const abort=new AbortController();
    fetch("/api/demo-gestion",{cache:"no-store",signal:abort.signal}).then(async r=>{
      if(r.status===401)return salirPorSesion();
      const valor:unknown=await r.json();
      if(!r.ok || !esRespuesta(valor))throw Error();
      setEstado(valor);setError("");
    }).catch(()=>{if(!abort.signal.aborted)setError("No se pudieron consultar los datos de demostración.")});
    return ()=>abort.abort();
  },[intento]);
  async function guardar(op:OperacionGestion){
    if(conflicto)return "Actualiza los datos antes de continuar.";
    if(!estado||busy)return "Espere a que finalice la operación anterior.";
    setBusy(true);
    try{
      const r=await fetch("/api/demo-gestion",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({version:estado.datos.version,operacion:op})});
      if(r.status===401){salirPorSesion();return "Sesión vencida."}
      const valor:unknown=await r.json();
      if(r.status===409)setConflicto(true);
      if(!r.ok){
        const mensaje=valor && typeof valor==="object" && "error" in valor && typeof valor.error==="string"?valor.error:"Operación no permitida.";
        return mensaje;
      }
      if(!esRespuesta(valor))return "El servidor devolvió una respuesta inválida.";
      setEstado(valor);
      return null;
    }catch{return "Sin conexión. Vuelve a intentarlo."}
    finally{setBusy(false)}
  }
  if(!estado)return error
    ? <div role="alert" className="campus-error">{error} <button onClick={()=>{setError("");setIntento(n=>n+1)}}>Reintentar</button></div>
    : <p role="status">Cargando portal…</p>;
  return <Context.Provider value={{...estado,busy:busy||conflicto,guardar}}>
    {conflicto && <div className="campus-error" role="alert">Los datos cambiaron. Copia tus cambios antes de recargar. <button type="button" onClick={()=>location.reload()}>Recargar datos</button></div>}
    {error && <div role="alert" className="campus-error">{error}</div>}
    {children}
  </Context.Provider>;
}