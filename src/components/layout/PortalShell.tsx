"use client";
import Image from "next/image";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/lib/auth-client";
import { ANCLAS, BUSQUEDA, RUTAS } from "@/config/student-navigation";


/** Reproducción en React del encabezado y menú del HTML UI/UX original.
 *  Componente compartido por todos los módulos del Portal del Estudiante. */
export default function PortalShell({ children }: { children: ReactNode }) {
  const router=useRouter(); const pathname=usePathname();
  const [mobileOpen,setMobileOpen]=useState(false);
  const [collapsed,setCollapsed]=useState(false);
  const [search,setSearch]=useState("");
  const active=Object.keys(RUTAS).find(k => RUTAS[k]===pathname) ?? "inicio";
  const [activeSub,setActiveSub]=useState<number>(0);
  const [expanded,setExpanded]=useState<Record<string,boolean>>({[active]:true});
  const searchResults=useMemo(()=>BUSQUEDA.filter(x=>x.label.toLowerCase().includes(search.trim().toLowerCase())).slice(0,6),[search]);

  function toggle(group:string) {
    if(collapsed)setCollapsed(false);
    setExpanded(old=>({...old,[group]:!old[group]}));
  }
  function go(group:string,sub=0){
    const path=RUTAS[group];if(!path)return;
    setMobileOpen(false);
    setActiveSub(sub);
    setExpanded(old=>({...old,[group]:true}));
    const anchor=(ANCLAS[group]??[])[sub];
    router.push(path+(anchor?`#${anchor}`:""));
    if(pathname===path && anchor) document.getElementById(anchor)?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function logout(){try{await authApi({action:"logout"});}finally{router.replace("/login");router.refresh();}}
  useEffect(()=>{function escapeKey(e:KeyboardEvent){if(e.key==="Escape")setMobileOpen(false);}
    window.addEventListener("keydown",escapeKey);return()=>window.removeEventListener("keydown",escapeKey);
  },[]);

  return (
    <section id="academicApp" className={`${collapsed?"ac-collapsed ":""}${mobileOpen?"ac-mobile-open":""}`}>
      <button id="acBackdrop" type="button" className="ac-nav-backdrop" aria-label="Cerrar menú" hidden={!mobileOpen} onClick={()=>setMobileOpen(false)} />
    <header className="ac-top">
      <button aria-controls="acSidebar" aria-label="Abrir menú académico" className="ac-menu-toggle" id="acMenuToggle" type="button" aria-expanded={mobileOpen} onClick={() => setMobileOpen(v => !v)}>
        <svg aria-hidden="true" fill="none" height="21" stroke="currentColor" strokeLinecap="round" strokeWidth="2" viewBox="0 0 24 24" width="21">
          <path d="M4 7h16M4 12h16M4 17h16">
          </path>
        </svg>
      </button>
      <div className="mc-header-identity">
        <strong>
          {"Tu espacio"}
          <span>
            {"MiCAMPUS"}
          </span>
        </strong>
      </div>
      <div className="mc-top-search">
        <svg aria-hidden="true" className="mc-search-glass" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
          <circle cx="10.8" cy="10.8" r="6.1">
          </circle>
          <path d="m15.5 15.5 5.1 5.1">
          </path>
        </svg>
        <input aria-label="Buscar en MiCAMPUS" autoComplete="off" id="mcSearchTop" placeholder="Buscar en MiCAMPUS" type="search" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && searchResults[0]) go(searchResults[0].key, 0); }} />
        <div className="mc-top-results" id="mcTopResults" hidden={!search || searchResults.length === 0}>
          {search && searchResults.map(item => <button type="button" key={item.key} onClick={() => { go(item.key,0); setSearch(""); }}>{item.label}</button>)}
        </div>
      </div>
      <div className="ac-topright">
        <button className="ac-user mc-user-button" id="acPerfilRapido" title="Ir a mi perfil" type="button" onClick={() => go("perfil", 0)}>
          <span className="ac-user-avatar">
            {"VQ"}
          </span>
          <span>
            <strong id="acNombre" title="VALERIA QUISPE HUAMÁN">
              {"VALERIA QUISPE HUAMÁN"}
            </strong>
          </span>
        </button>
        <button className="ac-action secondary" id="acSalir" type="button" onClick={() => void logout()}>
          <span>
            {"Cerrar sesión"}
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
          <Image alt="Logo MiCAMPUS" className="mc-side-logo" src="/images/logo-micampus-uiux.png" width={2048} height={682} priority unoptimized />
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
        <div className="mc-fixed-inicio">
          <div className="ac-nav-group" data-ac-group="inicio">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="inicio" title="Inicio" type="button" aria-current={active === "inicio" ? "page" : undefined} onClick={() => go("inicio", 0)}>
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
          <div className="ac-nav-group" data-ac-group="situacion">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="situacion" title="Situación académica" type="button" aria-current={active === "situacion" ? "page" : undefined} onClick={() => toggle("situacion")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <rect height="18" rx="2" width="14" x="5" y="4">
                    </rect>
                    <path d="M9 4.5h6">
                    </path>
                    <path d="m9 13 2 2 4-4">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Situación académica"}
                </span>
              </button>
              <button aria-controls="sub-situacion" aria-label="Mostrar submenús de Situación académica" className="ac-expand" data-expand="situacion" title="Mostrar submenús de Situación académica" type="button" aria-expanded={Boolean(expanded["situacion"])} onClick={() => toggle("situacion")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["situacion"]} id="sub-situacion">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="situacion" type="button" onClick={() => go("situacion", 0)} aria-current={active === "situacion" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Información académica"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="situacion" type="button" onClick={() => go("situacion", 1)} aria-current={active === "situacion" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Estado de requisitos"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="matricula">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="matricula" title="Mi matrícula" type="button" aria-current={active === "matricula" ? "page" : undefined} onClick={() => toggle("matricula")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <rect height="19" rx="2" width="14" x="5" y="3">
                    </rect>
                    <path d="M9 3.5h6M9 9h6M9 13h6M9 17h4">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Mi matrícula"}
                </span>
              </button>
              <button aria-controls="sub-matricula" aria-label="Mostrar submenús de Mi matrícula" className="ac-expand" data-expand="matricula" title="Mostrar submenús de Mi matrícula" type="button" aria-expanded={Boolean(expanded["matricula"])} onClick={() => toggle("matricula")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["matricula"]} id="sub-matricula">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="matricula" type="button" onClick={() => go("matricula", 0)} aria-current={active === "matricula" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Proceso de matrícula"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="matricula" type="button" onClick={() => go("matricula", 1)} aria-current={active === "matricula" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Consulta de pagos"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="2" data-ac-target="matricula" type="button" onClick={() => go("matricula", 2)} aria-current={active === "matricula" && 2 === activeSub ? "location" : undefined}>
                <span>
                  {"Encuesta de Bienestar"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="3" data-ac-target="matricula" type="button" onClick={() => go("matricula", 3)} aria-current={active === "matricula" && 3 === activeSub ? "location" : undefined}>
                <span>
                  {"Seguimiento de matrícula"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="oferta">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="oferta" title="Cursos y horarios" type="button" aria-current={active === "oferta" ? "page" : undefined} onClick={() => toggle("oferta")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <rect height="16" rx="2" width="18" x="3" y="5">
                    </rect>
                    <path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Cursos y horarios"}
                </span>
              </button>
              <button aria-controls="sub-oferta" aria-label="Mostrar submenús de Cursos y horarios" className="ac-expand" data-expand="oferta" title="Mostrar submenús de Cursos y horarios" type="button" aria-expanded={Boolean(expanded["oferta"])} onClick={() => toggle("oferta")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["oferta"]} id="sub-oferta">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="oferta" type="button" onClick={() => go("oferta", 0)} aria-current={active === "oferta" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Buscar unidades didácticas"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="oferta" type="button" onClick={() => go("oferta", 1)} aria-current={active === "oferta" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Horarios, docentes y vacantes"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="plan">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="plan" title="Plan de estudios" type="button" aria-current={active === "plan" ? "page" : undefined} onClick={() => toggle("plan")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M12 7v14">
                    </path>
                    <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3z">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Plan de estudios"}
                </span>
              </button>
              <button aria-controls="sub-plan" aria-label="Mostrar submenús de Plan de estudios" className="ac-expand" data-expand="plan" title="Mostrar submenús de Plan de estudios" type="button" aria-expanded={Boolean(expanded["plan"])} onClick={() => toggle("plan")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["plan"]} id="sub-plan">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="plan" type="button" onClick={() => go("plan", 0)} aria-current={active === "plan" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Itinerario curricular"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="plan" type="button" onClick={() => go("plan", 1)} aria-current={active === "plan" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Unidades didácticas"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="notas">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="notas" title="Notas e historial académico" type="button" aria-current={active === "notas" ? "page" : undefined} onClick={() => toggle("notas")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <rect height="19" rx="2" width="14" x="5" y="3">
                    </rect>
                    <path d="M9 3.5h6M9 10h6M9 14h3">
                    </path>
                    <path d="m14 17 5-5 2 2-5 5-3 1z">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Notas e historial académico"}
                </span>
              </button>
              <button aria-controls="sub-notas" aria-label="Mostrar submenús de Notas e historial académico" className="ac-expand" data-expand="notas" title="Mostrar submenús de Notas e historial académico" type="button" aria-expanded={Boolean(expanded["notas"])} onClick={() => toggle("notas")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["notas"]} id="sub-notas">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="notas" type="button" onClick={() => go("notas", 0)} aria-current={active === "notas" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Boleta de notas"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="notas" type="button" onClick={() => go("notas", 1)} aria-current={active === "notas" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Historial académico"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="tramites">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="tramites" title="Mis trámites" type="button" aria-current={active === "tramites" ? "page" : undefined} onClick={() => toggle("tramites")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <rect height="19" rx="2" width="14" x="5" y="3">
                    </rect>
                    <path d="M9 8h6M9 12h6M9 16h4">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Mis trámites"}
                </span>
              </button>
              <button aria-controls="sub-tramites" aria-label="Mostrar submenús de Mis trámites" className="ac-expand" data-expand="tramites" title="Mostrar submenús de Mis trámites" type="button" aria-expanded={Boolean(expanded["tramites"])} onClick={() => toggle("tramites")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["tramites"]} id="sub-tramites">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="tramites" type="button" onClick={() => go("tramites", 0)} aria-current={active === "tramites" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Nuevo trámite"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="tramites" type="button" onClick={() => go("tramites", 1)} aria-current={active === "tramites" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Historial de trámites"}
                </span>
              </button>
            </div>
          </div>
          <div className="ac-nav-group" data-ac-group="perfil">
            <div className="ac-nav-main">
              <button className="ac-nav" data-ac-target="perfil" title="Mi perfil" type="button" aria-current={active === "perfil" ? "page" : undefined} onClick={() => toggle("perfil")}>
                <span aria-hidden="true" className="ac-nav-icon">
                  <svg fill="none" focusable="false" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <circle cx="12" cy="8" r="4">
                    </circle>
                    <path d="M4 21a8 8 0 0 1 16 0">
                    </path>
                  </svg>
                </span>
                <span className="ac-nav-label">
                  {"Perfil del estudiante"}
                </span>
              </button>
              <button aria-controls="sub-perfil" aria-label="Mostrar submenús de Mi perfil" className="ac-expand" data-expand="perfil" title="Mostrar submenús de Mi perfil" type="button" aria-expanded={Boolean(expanded["perfil"])} onClick={() => toggle("perfil")}>
                <svg aria-hidden="true" fill="none" height="17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="17">
                  <path d="m6 9 6 6 6-6">
                  </path>
                </svg>
              </button>
            </div>
            <div className="ac-submenu" hidden={!expanded["perfil"]} id="sub-perfil">
              <button className="ac-subnav" data-ac-sub="0" data-ac-target="perfil" title="Datos personales y socioeconómicos" type="button" onClick={() => go("perfil", 0)} aria-current={active === "perfil" && 0 === activeSub ? "location" : undefined}>
                <span>
                  {"Datos personales y socioeconómicos"}
                </span>
              </button>
              <button className="ac-subnav" data-ac-sub="1" data-ac-target="perfil" type="button" onClick={() => go("perfil", 1)} aria-current={active === "perfil" && 1 === activeSub ? "location" : undefined}>
                <span>
                  {"Cambiar contraseña"}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="ac-side-foot">
          {"IESTP Pampas – Tayacaja"}
        </div>
      </nav>
        <main className="ac-content" id="acContenido">{children}</main>
      </div>
    </section>
  );
}
