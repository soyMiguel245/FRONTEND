/** Descarga local generada en el navegador. No envía datos a servicios externos. */
export function descargarTexto(nombre:string,contenido:string,tipo="text/csv;charset=utf-8"){
  const url=URL.createObjectURL(new Blob([contenido],{type:tipo}));
  const a=document.createElement("a");
  a.href=url;
  a.download=nombre;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}