export function descargarDocumento(titulo:string, filas:string[]) {
  const canvas=document.createElement("canvas");
  canvas.width=1684;
  canvas.height=1190;
  const ctx=canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo generar el documento.");
  ctx.font="32px Arial";
  const lineas:string[]=[];
  for(const fila of filas){
    let linea="";
    for(const palabra of fila.split(/(\s+)/)){
      if(ctx.measureText(linea+palabra).width>1544 && linea){
        lineas.push(linea.trimEnd());
        linea="";
      }
      for(const letra of palabra){
        if(ctx.measureText(linea+letra).width>1544){
          lineas.push(linea);
          linea="";
        }
        linea+=letra;
      }
    }
    lineas.push(linea);
  }
  const total=Math.max(1,Math.ceil(lineas.length/13));
  const paginas=Array.from({length:total},(_,pagina)=>{
    ctx.fillStyle="#fff";
    ctx.fillRect(0,0,1684,1190);
    ctx.fillStyle="#064b52";
    ctx.font="bold 48px Arial";
    ctx.fillText("MiCAMPUS | "+titulo,70,110,1544);
    ctx.fillStyle="#18364a";
    ctx.font="32px Arial";
    lineas.slice(pagina*13,pagina*13+13).forEach((fila,i)=>ctx.fillText(fila,70,210+i*65));
    ctx.fillText("IESTP Pampas–Tayacaja · Demostración sin validez oficial",70,1100);
    ctx.fillText((pagina+1)+" / "+total,1450,1100);
    return Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.9).split(",")[1]),x=>x.charCodeAt(0));
  });
  descargarPDF(paginas,titulo+".pdf");
}

export function descargarPDF(imagenes:Uint8Array<ArrayBuffer>[],nombre:string) {
  const encoder = new TextEncoder();
  const bytes = (cadena: string) => encoder.encode(cadena);
  const segmentos: Uint8Array<ArrayBuffer>[] = [bytes("%PDF-1.4\n")];
  const posiciones = [0];
  let offset = segmentos[0].length;
  const paginas = imagenes.map((_, i) => 5 + i * 3);

  function agregarObjeto(id: number, ...contenido: Uint8Array<ArrayBuffer>[]) {
    const partes = [bytes(`${id} 0 obj\n`), ...contenido, bytes("\nendobj\n")];
    posiciones[id] = offset;
    segmentos.push(...partes);
    offset += partes.reduce((total, parte) => total + parte.length, 0);
  }

  agregarObjeto(1, bytes("<< /Type /Catalog /Pages 2 0 R >>"));
  agregarObjeto(2, bytes(`<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map(id => `${id} 0 R`).join(" ")}] >>`));

  imagenes.forEach((imagen, i) => {
    const pagina = paginas[i];

    const dibujo = bytes("q 842 0 0 595 0 0 cm /Horario Do Q\n");
    agregarObjeto(pagina - 2, bytes(`<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imagen.length} >>\nstream\n`), imagen, bytes("\nendstream"));
    agregarObjeto(pagina - 1, bytes(`<< /Length ${dibujo.length} >>\nstream\n`), dibujo, bytes("endstream"));
    agregarObjeto(pagina, bytes(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Horario ${pagina - 2} 0 R >> >> /Contents ${pagina - 1} 0 R >>`));
  });

  const entradas = posiciones.slice(1).map(posicion => `${String(posicion).padStart(10, "0")} 00000 n \n`).join("");
  segmentos.push(bytes(`xref\n0 ${posiciones.length}\n0000000000 65535 f \n${entradas}trailer\n<< /Size ${posiciones.length} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`));

  const url = URL.createObjectURL(new Blob(segmentos, { type: "application/pdf" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}
