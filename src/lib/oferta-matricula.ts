import type { MatriculaDemo } from "@/data/demo/matricula";
import { LIMITE_CREDITOS } from "@/data/demo/matricula";

export type Modalidad = "Regular" | "Con créditos" | "Con repitencia" | "Ingresantes" | "Extemporánea";
export type OfertaUnidad = {
  id:string; nombre:string; creditos:number; vacantes:number; previa:string;
  previo:boolean; adelanto?:boolean; habilitada?:boolean; seccion?:string;
  horario?:{dia:string; inicio:string; fin:string}[];
};
export type OfertaMatricula = {
  modalidad:Modalidad; ciclo:string; plan:string; unidades:OfertaUnidad[];
  ingresanteId?:string; aprobadas:string[];
};

export function disponibleEnOferta(c:OfertaUnidad,oferta:OfertaMatricula){
  const hora = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  return Number.isSafeInteger(c.vacantes) && Number.isFinite(c.creditos) && c.creditos>0
    && !c.horario?.some(h=>!h.dia.trim() || !hora.test(h.inicio) || !hora.test(h.fin) || h.inicio>=h.fin)
    && c.habilitada!==false && c.vacantes>0 && (!c.previa || oferta.aprobadas.includes(c.previa))
    && (!c.adelanto || oferta.modalidad==="Con créditos")
    && (!c.previo || oferta.modalidad==="Con repitencia");
}

export function revisarSeleccion(m:MatriculaDemo,oferta:OfertaMatricula){
  const {modalidad,unidades}=oferta;
  if(!["Regular","Con créditos","Con repitencia","Ingresantes","Extemporánea"].includes(modalidad))
    return "Modalidad de matrícula desconocida.";
  if(new Set(m.seleccion).size!==m.seleccion.length || new Set(unidades.map(u=>u.id)).size!==unidades.length)
    return "Revisa las unidades repetidas en la selección o la oferta.";
  if(modalidad==="Ingresantes" && (!oferta.ingresanteId?.trim() || oferta.ciclo!=="I" || m.documentosIngreso?.length!==3 || new Set(m.documentosIngreso.map(d=>d.id)).size!==3))
    return "Faltan la inscripción de ingreso o los tres documentos del primer ciclo.";
  if(modalidad==="Extemporánea" && !m.autorizadoExtra)return "Falta autorización extemporánea.";
  const lista=unidades.filter(c=>m.seleccion.includes(c.id));
  if(!lista.length || lista.length!==m.seleccion.length)return "Selecciona unidades disponibles sin repetirlas.";
  if(modalidad==="Con repitencia" && !lista.some(c=>c.previo))return "Selecciona primero una unidad que debes repetir.";
  if(lista.some(c=>c.adelanto) && !m.motivoAdelanto?.trim())return "Indica el motivo del adelanto.";
  if(lista.reduce((n,c)=>n+c.creditos,0)>LIMITE_CREDITOS)return "Se excede el límite de créditos.";
  for(const [i,c] of lista.entries()){
    if(!disponibleEnOferta(c,oferta))return c.nombre+" sin vacante, con requisito pendiente o con datos de oferta inválidos.";
    for(const otra of lista.slice(0,i)){
      if(c.horario?.some(a=>otra.horario?.some(b=>a.dia.trim().toLowerCase()===b.dia.trim().toLowerCase() && a.inicio<b.fin && b.inicio<a.fin)))
        return "Cruce de horario entre "+c.nombre+" y "+otra.nombre+".";
    }
  }
  return "";
}
