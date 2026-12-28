"use client";
import Image from "next/image";
import { type ReactNode, type ComponentProps, useState } from "react";
import {roles,type ActiveRole} from "@/config/roles";
import {agruparMenu} from "@/config/menus";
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

export default function IntegratedShell({menu:catalogo,page,onNavigate,role,name,periodo,children}:Props) {
  const {menus,open,setOpen,query,setQuery,error,logout}=usePortal(role);
  const menu=catalogo.filter(([id])=>menus===null || menus?.includes(id));
  const secciones=agruparMenu(menu,role);
  const [seccionesAbiertas,setSeccionesAbiertas]=useState<Record<string,boolean>>({});
  const [seccionesCerradas,setSeccionesCerradas]=useState<Record<string,string>>({});
  function go(index:string) {
    onNavigate(index);
    setOpen(false);
    setQuery("");
    window.scrollTo(0,0);
  }

  const label = catalogo.find(([id])=>id===page)?.[1];
  const inicio=page==="inicio"||page==="home";
  const titulo=roles[role].label;
  const initials=name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>part.charAt(0).toLocaleUpperCase()).join("")||"MC";
  const matches = menu.map(([,name])=>normalizar(name).includes(normalizar(query.trim())));
  const directos=menu.filter(([id])=>id==="home"||id==="inicio"||id==="profile")
    .filter(item=>!query.trim()||normalizar(item[1]).includes(normalizar(query.trim())));
  const seccionesVisibles=secciones.map(seccion=>({
    ...seccion,
    items:seccion.items.filter(([,itemLabel])=>!query.trim()||normalizar(itemLabel).includes(normalizar(query.trim()))),
  })).filter(seccion=>seccion.items.length>0);
  const coincidencias=directos.length+seccionesVisibles.reduce((total,seccion)=>total+seccion.items.length,0);

  return <div id="mcIntegrated" onKeyDown={e=>{if(e.key==="Escape") setOpen(false)}}>
    <div className={open ? "mi-shell open":"mi-shell"}>
      {open && <button className="mi-shade" aria-label="Cerrar menú" onClick={()=>setOpen(false)}/>}
      <aside className="mi-sidebar" id="menuIntegrado">
        <div className="mi-brand"><Image src="/images/logo-micampus-uiux.png" alt="MiCAMPUS" width={1150} height={383} loading="eager" unoptimized/></div>
        <div className="mi-side-label">MENÚ {titulo.toUpperCase()}</div>
        <nav className="mi-nav-scroll" aria-label={`Navegación de ${titulo}`}>
          {directos.filter(([id])=>id==="home"||id==="inicio").map(([id,itemLabel,icon])=><button type="button" key={id} className={"mi-nav"+(page===id?" active":"")} aria-current={page===id?"page":undefined} onClick={()=>go(id)}><Icon name={icon}/><span>{itemLabel}</span></button>)}
          {seccionesVisibles.map(seccion=>{
            const activa=seccion.items.some(([id])=>id===page);
            const expanded=!!query.trim()||(activa?seccionesCerradas[page]!==seccion.key:seccionesAbiertas[seccion.key]??false);
            const idSubmenu=`mi-subnav-${seccion.key}`;
            return <section className="mi-nav-section" key={seccion.key}>
              <button type="button" className={"mi-nav mi-nav-toggle"+(activa?" active":"")} aria-expanded={expanded} aria-controls={idSubmenu} onClick={()=>{
                if(query.trim())return;
                if(activa)setSeccionesCerradas(actual=>({...actual,[page]:expanded?seccion.key:""}));
                else setSeccionesAbiertas(actual=>({...actual,[seccion.key]:!expanded}));
              }}>
                <Icon name={seccion.items[0][2]}/><span>{seccion.label}</span><span className="mi-chevron" aria-hidden="true"/>
              </button>
              <div className="mi-subnav" id={idSubmenu} hidden={!expanded}>
                {seccion.items.map(([id,itemLabel,icon])=><button type="button" key={id} className={"mi-nav mi-subnav-item"+(page===id?" active":"")} aria-current={page===id?"page":undefined} onClick={()=>go(id)}><Icon name={icon}/><span>{itemLabel}</span></button>)}
              </div>
            </section>;
          })}
          {directos.filter(([id])=>id==="profile").map(([id,itemLabel,icon])=><button type="button" key={id} className={"mi-nav mi-nav-profile"+(page===id?" active":"")} aria-current={page===id?"page":undefined} onClick={()=>go(id)}><Icon name={icon}/><span>{itemLabel}</span></button>)}
          {!coincidencias && <p className="mi-nav-empty">Sin coincidencias</p>}
        </nav>
        <div className="mi-side-footer">IESTP Pampas–Tayacaja<br/>Periodo académico {periodo}</div>
        <button className="mi-nav" onClick={logout}><Icon name="exit"/>Cerrar sesión</button>
        <p role="alert">{error}</p>
      </aside>
      <main className="mi-main">
        <header className="mi-top">
          <button className="mi-btn secondary mi-menu-toggle" aria-label="Abrir menú" aria-expanded={open} aria-controls="menuIntegrado" onClick={()=>setOpen(!open)}><Icon name="menu"/></button>
          <strong>{titulo} / <span>{label}</span></strong>
          <input type="search" className="mi-input mi-search" placeholder="Buscar en MiCAMPUS" aria-label="Buscar en el menú" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter" && matches.includes(true)) go(menu[matches.indexOf(true)][0])}}/>
          <div className="mi-avatar" aria-hidden="true">{initials}</div><div className="mi-account"><b>{name}</b>{titulo}</div>
          <button className="mi-btn secondary mi-exit" onClick={logout}>Salir</button>
        </header>
        <div className="mi-content">
          <div className="mi-head"><div><h1>{inicio ? "¡Hola, "+(name.trim().split(/\s+/)[0]||titulo).toUpperCase()+"!" : label}</h1><p>Panel de {titulo}.</p></div><span className="mi-tag">{periodo}</span></div>
          {menus===undefined?<p role="status">{error||"Cargando accesos…"}</p>:menu.some(([id])=>id===page)?children:<p role="alert">Esta vista no está habilitada. Elige una opción del menú.</p>}
        </div>
      </main>
    </div>
  </div>;
}
