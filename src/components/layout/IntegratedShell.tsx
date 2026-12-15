"use client";
import Image from "next/image";
import { type ReactNode, type ComponentProps } from "react";
import {roles,type ActiveRole} from "@/config/roles";
import { Icon } from "./Integrated";
import { usePortal } from "@/lib/use-portal";
import { normalizar } from "@/lib/texto";

type Props = {
  menu: readonly (readonly [string,string,ComponentProps<typeof Icon>["name"]])[];
  page:string;
  onNavigate:(id:string)=>void;
  role:ActiveRole;
  name:string;
  periodo:string;
  children:ReactNode;
};

export default function IntegratedShell({menu,page,onNavigate,role,name,periodo,children}:Props) {
  const {open,setOpen,query,setQuery,error,logout}=usePortal(role);
  function go(index:string) {
    onNavigate(index);
    setOpen(false);
    setQuery("");
    window.scrollTo(0,0);
  }

  const label = menu.find(([id])=>id===page)?.[1];
  const titulo=roles[role].label;
  const matches = menu.map(([,name])=>normalizar(name).includes(normalizar(query.trim())));

  return <div id="mcIntegrated" onKeyDown={e=>{if(e.key==="Escape") setOpen(false)}}>
    <div className={open ? "mi-shell open":"mi-shell"}>
      {open && <button className="mi-shade" aria-label="Cerrar menú" onClick={()=>setOpen(false)}/>}
      <aside className="mi-sidebar" id="menuIntegrado">
        <div className="mi-brand"><Image src="/images/logo-micampus-uiux.png" alt="MiCAMPUS" width={1150} height={383} loading="eager" unoptimized/></div>
        <div className="mi-side-label">MENÚ {titulo.toUpperCase()}</div>
        {menu.map(([id,name,icon],i)=>matches[i] && <button key={id} className={"mi-nav"+(page===id?" active":"")} aria-current={page===id?"page":undefined} onClick={()=>go(id)}><Icon name={icon}/>{name}</button>)}
        {!matches.includes(true) && <p>Sin coincidencias</p>}
        <div className="mi-side-footer">IESTP Pampas–Tayacaja<br/>Periodo académico {periodo}</div>
        <button className="mi-nav" onClick={logout}><Icon name="exit"/>Cerrar sesión</button>
        <p role="alert">{error}</p>
      </aside>
      <main className="mi-main">
        <header className="mi-top">
          <button className="mi-btn secondary mi-menu-toggle" aria-label="Abrir menú" aria-expanded={open} aria-controls="menuIntegrado" onClick={()=>setOpen(!open)}><Icon name="menu"/></button>
          <strong>Tu espacio <span>MiCAMPUS</span></strong>
          <input type="search" className="mi-input mi-search" placeholder="Buscar en MiCAMPUS" aria-label="Buscar en el menú" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter" && matches.includes(true)) go(menu[matches.indexOf(true)][0])}}/>
          <div className="mi-avatar">{titulo.slice(0,2).toUpperCase()}</div><div className="mi-account"><b>{name}</b>{titulo}</div>
        </header>
        <div className="mi-content">
          <div className="mi-crumb">Inicio / {label}</div>
          <div className="mi-head"><div><h1>{label}</h1><p>Panel de {titulo} | IESTP Pampas–Tayacaja</p></div><span className="mi-tag">{periodo}</span></div>
          {children}
        </div>
      </main>
    </div>
  </div>;
}
