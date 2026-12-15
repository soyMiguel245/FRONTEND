import { descargarPDF } from "@/lib/documentos";
import { CATALOGO, DIAS, HORAS, TONOS, type Ciclo } from "@/data/demo/academicos";

type Horario = { ciclo: Ciclo; semana: number[][] };

function lineas(ctx: CanvasRenderingContext2D, texto: string, ancho: number) {
  const resultado: string[] = [];
  let linea = "";
  for (const palabra of texto.split(" ")) {
    const propuesta = linea ? `${linea} ${palabra}` : palabra;
    if (linea && ctx.measureText(propuesta).width > ancho) {
      resultado.push(linea);
      linea = palabra;
    } else {
      linea = propuesta;
    }
  }
  return [...resultado, linea];
}

function dibujarHorario({ ciclo, semana }: Horario) {
  const canvas = document.createElement("canvas");
  canvas.width = 1684;
  canvas.height = 1190;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo dibujar el horario.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#0b2c54";
  ctx.font = "bold 48px Arial";
  ctx.fillText("MiCAMPUS | Horario de clases", 60, 100);
  ctx.font = "30px Arial";
  ctx.fillText(`IESTP Pampas – Tayacaja · Ciclo ${ciclo} · 2026-II · Demostración sin validez oficial`, 60, 150);
  const x = 60, y = 195, horario = 155, ancho = 282, alto = 101, descanso = 42;
  const anchoTotal = horario + ancho * DIAS.length;
  const filaY = (i: number) => y + 53 + alto * i + (i >= 4 ? descanso : 0);

  function celda(texto: string, color: string, izquierda: number, arriba: number, w: number, h: number, fuente = 24) {
    ctx!.fillStyle = color;
    ctx!.fillRect(izquierda, arriba, w, h);
    ctx!.strokeStyle = "#b7c8d6";
    ctx!.strokeRect(izquierda, arriba, w, h);
    ctx!.fillStyle = "#0b2c54";
    ctx!.font = `bold ${fuente}px Arial`;
    ctx!.textAlign = "center";
    ctx!.textBaseline = "middle";
    const renglones = lineas(ctx!, texto, w - 20);
    renglones.forEach((linea, i) => ctx!.fillText(linea, izquierda + w / 2, arriba + h / 2 + (i - (renglones.length - 1) / 2) * (fuente + 3)));
  }

  celda("Hora", "#edf2f7", x, y, horario, 53);
  DIAS.forEach((dia, i) => celda(dia, "#edf2f7", x + horario + i * ancho, y, ancho, 53));
  HORAS.forEach((hora, i) => celda(hora, "#edf2f7", x, filaY(i), horario, alto, 19));
  celda("11:00–11:20", "#edf2f7", x, filaY(4) - descanso, horario, descanso, 19);
  celda("RECESO", "#f4f6f8", x + horario, filaY(4) - descanso, anchoTotal - horario, descanso);
  semana.forEach((dia, columna) => {
    for (let fila = 0; fila < HORAS.length;) {
      const curso = dia[fila];
      let fin = fila + 1;
      while (fin < HORAS.length && fin !== 4 && dia[fin] === curso) fin++;
      celda(CATALOGO["2024"][ciclo][curso], TONOS[curso], x + horario + columna * ancho, filaY(fila), ancho, alto * (fin - fila), 21);
      fila = fin;
    }
  });

  return Uint8Array.from(atob(canvas.toDataURL("image/jpeg", .9).split(",")[1]), letra => letra.charCodeAt(0));
}

export function descargarHorarioPDF(horarios: Horario[]) {
  descargarPDF(horarios.map(dibujarHorario), `MiCAMPUS_Horario_${horarios.length > 1 ? "General_2026-II" : horarios[0].ciclo}.pdf`);
}
