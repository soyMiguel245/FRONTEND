"use client";
import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import {MATRICULA_INICIAL} from "@/data/demo/matricula";
import {salirPorSesion} from "@/lib/auth-client";
import type {DatosPortal,Operacion} from "@/lib/academico";

type Portal={datos:DatosPortal;busy:boolean;guardar:(op:Operacion,archivos?:File[])=>Promise<boolean>};
const vacio:DatosPortal={matricula:MATRICULA_INICIAL,version:0,actas:{},sesiones:[],franjas:[],observaciones:[],recursos:[],casos:[],leidos:[],recibos:[]};
const Context=createContext<Portal|null>(null);
export function useAcademico(){
  const valor=useContext(Context);
  if(!valor) throw Error("Falta AcademicProvider");
  return valor;
}
export default function AcademicProvider({children}:{children:ReactNode}){
  const [datos,setDatos]=useState<DatosPortal>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    const abort=new AbortController();
    fetch("/api/demo-academico",{cache:"no-store",signal:abort.signal}).then(async r=>{
      if(r.status===401)return salirPorSesion();
      if(!r.ok)throw Error();
      setDatos(await r.json());
    }).catch(()=>{if(!abort.signal.aborted)setError("No se pudieron consultar los datos de demostración.")});
    return ()=>abort.abort();
  },[]);
  async function guardar(op:Operacion,archivos:File[]=[]){
    if(!datos||busy)return false;
    setBusy(true);setError("");
    try{
      const body=new FormData();
      body.set("version",String(datos.version));body.set("operacion",JSON.stringify(op));
      archivos.forEach(f=>body.append("archivo",f));
      const r=await fetch("/api/demo-academico",{method:"POST",body});
      if(r.status===401){salirPorSesion();return false}
      const json=await r.json();
      if(!r.ok){setError(json.error??"Operación no permitida.");return false}
      setDatos(json);return true;
    }catch{setError("Sin conexión. Vuelve a intentarlo.");return false}
    finally{setBusy(false)}
  }
  return <>
    {error && <div role="alert" className="campus-error">{error} <button onClick={()=>datos?setError(""):location.reload()}>{datos?"Cerrar":"Reintentar"}</button></div>}
    {!datos&&!error&&<p role="status">Cargando portal…</p>}
    <Context.Provider value={{datos:datos??vacio,busy,guardar}}><div className="portal-root" hidden={!datos} key={datos?"ready":"loading"}>{children}</div></Context.Provider>
  </>;
}
