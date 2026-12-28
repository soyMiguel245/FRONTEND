"use client";
import Image from "next/image";
import { PortalPanelTitle } from "./PortalSectionIntro";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { normalizar } from "@/lib/texto";
import { usePortal } from "@/lib/use-portal";
import {useAcademico} from "@/components/layout/AcademicProvider";
import { GRUPOS, opciones, ANCLAS, DESTINOS_BUSQUEDA, RUTAS, SUBMENUS } from "@/config/student-navigation";


const icons = {
  situacion:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <rect height="18" rx="2" width="14" x="5" y="4"> </rect> <path d="M9 4.5h6"> </path> <path d="m9 13 2 2 4-4"> </path> </svg>,
  matricula:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <rect height="19" rx="2" width="14" x="5" y="3"> </rect> <path d="M9 3.5h6M9 9h6M9 13h6M9 17h4"> </path> </svg>,
  plan:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <path d="M12 7v14"> </path> <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3z"> </path> </svg>,
  notas:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <rect height="19" rx="2" width="14" x="5" y="3"> </rect> <path d="M9 3.5h6M9 10h6M9 14h3"> </path> <path d="m14 17 5-5 2 2-5 5-3 1z"> </path> </svg>,
  tramites:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <rect height="19" rx="2" width="14" x="5" y="3"> </rect> <path d="M9 8h6M9 12h6M9 16h4"> </path> </svg>,
  perfil:<svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24"> <circle cx="12" cy="8" r="4"> </circle> <path d="M4 21a8 8 0 0 1 16 0"> </path> </svg>
};

/** Reproducción en React del encabezado y menú del HTML UI/UX original.
 *  Componente compartido por todos los módulos del Portal del Estudiante. */
export default function PortalShell({ children,iniciales }: { children: ReactNode;iniciales:string[]|null }) {
  const router=useRouter(); const pathname=usePathname();
  const {menus,open:mobileOpen,setOpen:setMobileOpen,query:search,setQuery:setSearch,error:logoutError,logout}=usePortal("student",iniciales);
  const {datos}=useAcademico();
  const [collapsed,setCollapsed]=useState(false);
  const nombreEstudiante=datos.identidad?.nombre.trim()||"Estudiante";
  const inicialesEstudiante=nombreEstudiante.split(/\s+/).slice(0,2).map(parte=>parte.charAt(0).toLocaleUpperCase()).join("");

  const active=Object.keys(RUTAS).find(k => RUTAS[k]===pathname) ?? "inicio";
  const [activeSub,setActiveSub]=useState<number>(0);
  const [expanded,setExpanded]=useState<Record<string,boolean>>({[active==="oferta"?"plan":active]:true});
  const query = normalizar(search.trim());
  const searchResults = useMemo(() => DESTINOS_BUSQUEDA
    .filter(item => (menus===null||menus?.includes(item.key)) && normalizar(item.label).includes(query)).slice(0, 7), [query,menus]);

  useEffect(() => {
    function syncLocation() {
      const index = (ANCLAS[active] ?? []).indexOf(window.location.hash.slice(1));
      document.getElementById("acContenido")?.scrollTo({ top: 0 });
      setActiveSub(Math.max(index, 0));
      if(active==="inicio" && index>0)setExpanded(old=>({...old,servicios:true}));
      setExpanded(old => ({ ...old, [active==="oferta"?"plan":active]: true }));
    }
    const timer = window.setTimeout(syncLocation, 0);
    window.addEventListener("hashchange", syncLocation);
    window.addEventListener("popstate", syncLocation);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", syncLocation);
      window.removeEventListener("popstate", syncLocation);
    };
  }, [active]);

  function toggle(group:string) {
    if(collapsed)setCollapsed(false);
    setExpanded(old=>({...old,[group]:!old[group]}));
  }
  function go(group:string,sub=0){
    const path=RUTAS[group];if(!path)return;
    setMobileOpen(false);
    setActiveSub(sub);
    setSearch("");
    setExpanded(old=>({...old,[group]:true}));
    const anchor=(ANCLAS[group]??[])[sub];
    router.push(path + (anchor ? "#" + anchor : ""), { scroll: false });
    if (pathname === path) document.getElementById("acContenido")?.scrollTo({ top: 0 });
  }
  return (
    <section id="academicApp" className={`${collapsed?"ac-collapsed ":""}${mobileOpen?"ac-mobile-open":""}`}>
      <button id="acBackdrop" type="button" className="ac-nav-backdrop" aria-label="Cerrar menú" hidden={!mobileOpen} onClick={()=>setMobileOpen(false)} />
    <header className="ac-top">
      {logoutError && <span role="alert">{logoutError}</span>}
      <button aria-controls="acSidebar" aria-label="Abrir menú académico" className="ac-menu-toggle" id="acMenuToggle" type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen(v => !v)}>
        <svg aria-hidden="true" fill="none" height="21" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="21">
          <path d="M4 7h16M4 12h16M4 17h16">
          </path>
        </svg>
      </button>
      <div className="mc-header-identity">
        <strong>
          Estudiante / <span>{SUBMENUS[active]?.[activeSub]??"Inicio"}</span>
        </strong>
      </div>
      <div className="mc-top-search" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSearch(""); }}>
        <svg aria-hidden="true" className="mc-search-glass" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
          <circle cx="10.8" cy="10.8" r="6.1">
          </circle>
          <path d="m15.5 15.5 5.1 5.1">
          </path>
        </svg>
        <input aria-label="Buscar en MiCAMPUS" autoComplete="off" id="mcSearchTop" placeholder="Buscar en MiCAMPUS" type="search" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Escape") { setSearch(""); e.currentTarget.blur(); } if (e.key === "Enter" && query && searchResults[0]) go(searchResults[0].key, searchResults[0].sub); }} />
        <div className="mc-top-results" id="mcTopResults" hidden={!query}>
          {query && (searchResults.length ? searchResults.map(item => <button type="button" key={item.label} onClick={() => go(item.key, item.sub)}>{item.label}</button>) : <p>No se encontraron opciones.</p>)}
        </div>
      </div>
      <div className="ac-topright">
        <button className="ac-user mc-user-button" id="acPerfilRapido" aria-label="Ir a mi perfil" type="button" onClick={() => go("perfil", 0)}>
          <span className="ac-user-avatar">
            {inicialesEstudiante}
          </span>
          <span>
            <strong id="acNombre" title={nombreEstudiante}>
              {nombreEstudiante}
            </strong><small>Estudiante</small>
          </span>
        </button>
        <button className="ac-action secondary" id="acSalir" type="button" onClick={logout} aria-label="Cerrar sesión">
          <span>
            {"Salir"}
          </span>
          <svg aria-hidden="true" className="mc-logout-icon" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" viewBox="0 0 24 24" width="18">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4">
            </path>
            <path d="m16 17 5-5-5-5">
            </path>
            <path d="M21 12H9">
            </path>
          </svg>
        </button>
      </div>
    </header>
      <div className="ac-shell">
      <nav aria-label="Menú académico" className="ac-side" id="acSidebar">
        <div className="mc-sidebar-brand">
          <Image alt="Logo MiCAMPUS" className="mc-side-logo" src="/images/logo-micampus-uiux.png" width={1150} height={383} priority unoptimized />
          <Image alt="Escudo del IESTP Pampas" className="mc-mini-crest" src="/images/escudo-iestp-uiux.png" title="IESTP Pampas" width={260} height={256} unoptimized />
        </div>
        <div className="ac-side-head">
          <span className="ac-side-head-title">
            {"MENÚ ACADÉMICO"}
          </span>
          <button aria-label="Contraer menú a solo íconos" className="ac-collapse" id="acCollapse" title="Contraer menú" type="button" onClick={() => setCollapsed(v => !v)}>
            <svg aria-hidden="true" fill="none" height="19" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="19">
              <rect height="16" rx="2" width="18" x="3" y="4">
              </rect>
              <path d="M9 4v16">
              </path>
            </svg>
          </button>
          <button aria-label="Cerrar menú" className="ac-drawer-close" id="acDrawerClose" type="button" onClick={() => setMobileOpen(false)}>
            <svg aria-hidden="true" fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="20">
              <path d="M5 5l14 14M19 5L5 19">
              </path>
            </svg>
          </button>
        </div>
        <div className="mc-fixed-inicio" hidden={menus!==null && !menus?.includes("inicio")}>
          <div className="ac-nav-group" data-ac-group="inicio">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="inicio" title="Inicio" type="button" aria-current={active === "inicio" && activeSub===0 ? "page" : undefined} onClick={() => go("inicio", 0)}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="m3 10 9-7 9 7">
                    </path>
                    <path d="M5 9v11h14V9">
                    </path>
                    <path d="M9 20v-7h6v7">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Inicio"}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="ac-menu-items">
          {GRUPOS.filter(([group])=>menus===null || opciones(group).some(i=>menus?.includes(i.key))).map(([group,label])=><div key={group} className="ac-nav-group" data-ac-group={group}>
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target={group} title={label} aria-expanded={!!expanded[group]} aria-current={(active==="oferta"?"plan":active)===group?"page":undefined} onClick={()=>toggle(group)}>
                <span aria-hidden="true" className="ac-nav-icon">{icons[group]}</span><span className="ac-nav-label">{label}</span>
              </button>
              <button className="ac-expand" aria-label={"Mostrar submenús de "+label} aria-controls={"sub-"+group} aria-expanded={!!expanded[group]} onClick={()=>toggle(group)}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
              </button>
            </div>
            <div className="ac-submenu" id={"sub-"+group} hidden={!expanded[group]}>
              {opciones(group).filter(i=>menus===null||menus?.includes(i.key)).map(item=><button key={item.label} className="ac-subnav" data-ac-target={item.key} data-ac-sub={item.sub} aria-current={item.key===active && item.sub===activeSub?"location":undefined} onClick={()=>go(item.key,item.sub)}><span>{item.label}</span></button>)}
            </div>
          </div>)}
          {(menus===null||menus?.includes("inicio")) && <div className="ac-nav-group">
            <div className="ac-nav-main">
              <button type="button" className="ac-nav" aria-controls="sub-servicios" aria-expanded={!!expanded.servicios} onClick={()=>toggle("servicios")}>
                <span aria-hidden="true" className="ac-nav-icon"><svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M3 10v4h4l12 5V5L7 10H3Zm4 4 2 6h3l-2-5M22 10v4"/></svg></span>
                <span className="ac-nav-label">Servicios y comunicados</span>
              </button>
              <button type="button" className="ac-expand" aria-controls="sub-servicios" aria-expanded={!!expanded.servicios} aria-label="Mostrar servicios y comunicados" onClick={()=>toggle("servicios")}>⌄</button>
            </div>
            <div id="sub-servicios" className="ac-submenu" hidden={!expanded.servicios}>
              {SUBMENUS.inicio.slice(1).map((titulo,i)=><button type="button" className="ac-subnav" key={titulo} aria-current={active==="inicio"&&activeSub===i+1?"location":undefined} onClick={()=>go("inicio",i+1)}><span>{titulo}</span></button>)}
            </div>
          </div>}
        </div>
        <div className="ac-side-foot">
          {"IESTP Pampas – Tayacaja"}
        </div>
      </nav>
        <main className="ac-content" id="acContenido" data-panel={(ANCLAS[active] ?? [])[activeSub]} onClick={event => {
          if (!(event.target instanceof Element)) return;
          const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
          const index = link ? (ANCLAS[active] ?? []).indexOf(link.hash.slice(1)) : -1;
          if (index >= 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            setActiveSub(index);
            event.currentTarget.scrollTop = 0;
          }
        }}><PortalPanelTitle.Provider value={SUBMENUS[active]?.[activeSub]}>{menus===undefined?<p role="status">{logoutError||"Cargando accesos…"}</p>:menus===null||menus.includes(active)?children:<p role="alert">Esta vista no está habilitada. Elige una opción del menú.</p>}</PortalPanelTitle.Provider></main>
      </div>
    </section>
  );
}
