"use client";
import {useEffect,useRef,useState} from "react";

/** Orden de carga: primero las funciones, luego el estado y al final los eventos. */
const ARCHIVOS=["01-datos-demo","02-interfaz","03-navegacion","04-acceso-usuarios","05-admision","06-matricula","07-plan-horarios",
  "08-caja","09-evaluacion","10-tramites","11-documentos","12-revision","13-estado","14-eventos"];

declare global { interface Window { MICAMPUS_DATOS?:unknown } }

function cargar(archivo:string){
  return new Promise<void>((listo,falla)=>{
    const script=document.createElement("script");
    script.src=`/micampus/js/${archivo}.js`;
    script.onload=()=>listo();
    script.onerror=()=>falla(Error(archivo));
    document.body.append(script);
  });
}

/** Sistema MiCAMPUS según el HTML Funcional de los diseñadores (12 roles y ficha pública). */
export default function MiCampus(){
  const iniciado=useRef(false);
  const [error,setError]=useState(false);
  useEffect(()=>{
    if(iniciado.current)return;
    iniciado.current=true;
    // El código guarda referencias a esta pantalla. Si se vuelve a abrir, se carga la página completa.
    if(window.MICAMPUS_DATOS)return window.location.reload();
    void (async()=>{
      try{
        const respuesta=await fetch("/micampus/datos.json");
        if(!respuesta.ok)throw Error("datos");
        window.MICAMPUS_DATOS=await respuesta.json();
        for(const archivo of ARCHIVOS)await cargar(archivo);
      }catch{setError(true)}
    })();
  },[]);
  return <>
    <p role="note" className="prototype-notice">Demostración de diseño · Datos ficticios en memoria. No ingreses datos reales.</p>
    {error && <p role="alert">No se pudo cargar MiCAMPUS. Recarga la página.</p>}
    <div id="app" suppressHydrationWarning/>
    <div id="toast" role="status" aria-live="polite" suppressHydrationWarning/>
    <dialog id="modal" suppressHydrationWarning><div id="dialog-content" suppressHydrationWarning/></dialog>
  </>;
}
