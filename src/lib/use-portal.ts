"use client";
import {useEffect,useState} from "react";
import {cerrarSesion, salirPorSesion} from "./auth-client";
import {usePathname} from "next/navigation";
import type {ActiveRole} from "@/config/roles";

export function usePortal(role:ActiveRole,iniciales?:string[]|null) {
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [error,setError]=useState("");
  const [menus,setMenus]=useState<string[]|null|undefined>(iniciales);
  const path=usePathname();
  useEffect(()=>{
    let mounted=true;
    let timeout:number;
    const check=async()=>{
      try {
        const r=await fetch("/api/demo-auth?session=1",{cache:"no-store"});
        if(!mounted)return;
        if(r.status===401)return salirPorSesion();
        if(!r.ok)throw Error();
        const data=await r.json();
        if(!mounted)return;
        if(data.role!==role)return salirPorSesion();
        if(data.menus!==null && (!Array.isArray(data.menus) || !data.menus.every((x:unknown)=>typeof x==="string"))) throw Error();
        setMenus(data.menus);
        clearTimeout(timeout);
        timeout=window.setTimeout(check,Math.max(data.remaining,250));
        setError("");
      } catch {if(mounted){setError("No se pudo verificar la sesión. Comprueba tu conexión.");clearTimeout(timeout);timeout=window.setTimeout(check,15000)}}
    };
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false)};
    void check();
    window.addEventListener("focus",check);
    window.addEventListener("pageshow",check);
    window.addEventListener("keydown",escape);
    return ()=>{mounted=false;clearTimeout(timeout);window.removeEventListener("focus",check);window.removeEventListener("pageshow",check);window.removeEventListener("keydown",escape)};
  },[path,role]);
  return {menus,open,setOpen,query,setQuery,error,logout:async()=>setError(await cerrarSesion())};
}