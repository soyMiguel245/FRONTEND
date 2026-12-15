// Ejecutar en la consola de Chrome en cada portal local de demostración.
(async function probarPortal() {
  if (!["localhost","127.0.0.1"].includes(location.hostname)) throw Error("Solo desarrollo local");
  const docente = !!document.querySelector(".mi-shell");
  const selector = docente ? ".mi-sidebar .mi-nav" : ".ac-nav[data-ac-target=inicio],.ac-subnav";
  const enlaces = () => [...document.querySelectorAll(selector)].filter(x=>!x.textContent.includes("Cerrar sesión"));
  const esperar = ms => new Promise(resolve=>setTimeout(resolve,ms));
  const errores = [];
  const registrar = event => errores.push(String(event.message || event.reason));
  addEventListener("error",registrar);
  addEventListener("unhandledrejection",registrar);
  try {
    if (enlaces().length !== (docente?8:16)) throw Error("Menú incompleto");
    const vistas = [];
    for (let i=0;i<enlaces().length;i++) {
      const boton=enlaces()[i];
      const nombre=boton.textContent.trim();
      boton.click();
      await esperar(950);
      const panel=document.querySelector(docente?".mi-content":"#acContenido");
      if (!panel || !panel.innerText.trim()) throw Error("Vista vacía "+nombre);
      if (document.documentElement.scrollWidth>document.documentElement.clientWidth || panel.scrollWidth>panel.clientWidth+1) errores.push("Desborde "+nombre);
      const visibles=q=>[...panel.querySelectorAll(q)].filter(x=>x.offsetWidth && x.getClientRects().length);
      const tarjeta=visibles(".ac-card,.mi-card")[0];
      const estilo=tarjeta && getComputedStyle(tarjeta);
      vistas.push([nombre,visibles("h1,h2,h3,h4").map(x=>x.innerText.trim()).join("|"),
        visibles("table").length,visibles("input,select,textarea").length,panel.scrollWidth-panel.clientWidth,
        estilo?[estilo.paddingTop,estilo.borderRadius,estilo.backgroundColor,Math.round(tarjeta.getBoundingClientRect().width)]:null,
        panel.dataset.panel||"",location.pathname+location.search+location.hash]);
    }
    if (new Set(vistas.map(x=>x[7])).size!==vistas.length) errores.push("Destino repetido");
    if (errores.length) throw Error(errores.join(", "));
    return [innerWidth,vistas];
  } finally {
    removeEventListener("error",registrar);
    removeEventListener("unhandledrejection",registrar);
  }
})()
