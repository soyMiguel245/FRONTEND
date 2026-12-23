import {conRegistros} from "@/data/demo/escenario";
import {OPCIONES_FAMILIA,OPCIONES_VIVIENDA,OPCIONES_SOSTENIMIENTO,OPCIONES_CSE} from "@/data/demo/estudiante";
import {carga,periodo} from "@/data/demo/docente";
import {ausencias,periodoAplicable,descuentoVigente,requisitos,seleccionValida} from "@/data/demo/periodo";
import {IMPORTE_MATRICULA,MATRICULA_INICIAL,ENCUESTAS} from "@/data/demo/matricula";
import {catalogoTramites,NOMBRES_TRAMITE,PERIODOS} from "@/data/demo/tramites";
import {disponible,enPlazo,estados,fechaValida,notaValida,type Adjunto,type Caso,type DatosPortal,type Operacion} from "./academico";
import {permitted,type ActiveRole} from "@/config/roles";

const permisos:Record<Operacion["accion"],string>={
  personal:"student.profile.edit",hogar:"student.profile.edit",matricula:"enroll.request",asistencia:"attendance.edit",notas:"grade.draft",disponibilidad:"schedule.propose",retirar:"schedule.propose",
  observacion:"schedule.propose",material:"resource.edit",quitarMaterial:"resource.edit",contacto:"teacher.contact.edit",
  lectura:"profile.edit",solicitud:"case.create",subsanar:"case.correct",resolver:"case.respond",recibo:"payment.submit"
};
function exigir(ok:unknown,msg="Revisa los datos enviados."):asserts ok {
  if(!ok) throw new Error(msg);
}
const texto=(v:unknown,max=1200)=>typeof v==="string" && !!v.trim() && v.length<=max;
const id=()=>crypto.randomUUID();
export function inicial(rol:ActiveRole):DatosPortal {
  const docente=rol==="teacher";
  const casos:Caso[]=!conRegistros ? [] : docente ? [
    {id:"EXP-D01",tipo:"Revisión de calificación",asunto:"Revisar UE II",detalle:"Ana Pérez · Desarrollo de aplicaciones · Revisión de rúbrica",area:"Docente",estado:"En evaluación",periodo,documentos:[],historial:[]},
    {id:"EXP-D02",tipo:"Prácticas preprofesionales (EFSRT)",asunto:"Acreditación de prácticas",detalle:"Luis Ramos · Informe derivado por Unidad Académica",area:"Docente",estado:"En evaluación",periodo,documentos:[],historial:[]}
  ] : [{id:"EXP-E01",tipo:"Rectificación de datos",asunto:"Corrección de identificación",detalle:"Solicitud de ejemplo",estado:"Observado",area:"Secretaría Académica",periodo,plazo:"2026-12-31",respuesta:"Adjunta el sustento corregido.",documentos:[],historial:[{fecha:"2026-11-07",actor:"Secretaría",texto:"Observado por falta de sustento"}]}];
  return {matricula:structuredClone(MATRICULA_INICIAL),version:0,casos,franjas:[],sesiones:[],recursos:[],recibos:[],observaciones:[],leidos:[],
    actas:docente && conRegistros?{"CA-26B-BD":{estado:"Publicado",referencia:"ACTA-DEMO-02",notas:{"EST-03":{ue1:"15",ue2:"16",final:"17"}},historial:[]}}:{}};
}

export function aplicar(d:DatosPortal,rol:ActiveRole,op:Operacion,docs:Adjunto[],hoy:string,asignaciones=carga){
  exigir(op && Object.hasOwn(permisos,op.accion) && permitted(rol,permisos[op.accion]),"Operación no permitida.");
  const cambio=(texto:string)=>({fecha:hoy,actor:rol==="teacher"?"Docente":"Estudiante",texto});
  const curso="cargaId" in op ? asignaciones.find(c=>c.id===op.cargaId) : undefined;
  if(docs.length) exigir(["hogar","solicitud","subsanar","recibo","material"].includes(op.accion));
  switch(op.accion){
    case "asistencia": {
      exigir(curso && curso.alumnos.length && fechaValida(op.fecha) && op.fecha<=hoy && op.fecha>=curso.apertura && op.fecha<=curso.cierre);
      exigir(op.marcas && Object.keys(op.marcas).length===curso.alumnos.length && curso.alumnos.every(a=>estados.includes(op.marcas[a.id])));
      const previa=d.sesiones.find(s=>s.fecha===op.fecha && s.cargaId===op.cargaId);
      if(previa){
        previa.historial.push(cambio("Corrección · "+JSON.stringify(previa.marcas)+" → "+JSON.stringify(op.marcas)));
        previa.marcas=op.marcas;
      }else d.sesiones.unshift({id:id(),fecha:op.fecha,cargaId:op.cargaId,marcas:op.marcas,historial:[cambio("Registro inicial")]});
      break;
    }
    case "notas": {
      const anterior=d.actas[op.cargaId];
      exigir(curso?.habilitado && curso.alumnos.length && enPlazo(hoy,curso.apertura,d.cierres?.[curso.id]??curso.cierre) && (!anterior || ["Borrador","Observado"].includes(anterior.estado)),"Registro cerrado o fuera de plazo.");
      exigir(typeof op.cerrar==="boolean" && permitted(rol,op.cerrar?"grade.close":"grade.draft"));
      exigir(op.notas && Object.keys(op.notas).length===curso.alumnos.length && curso.alumnos.every(a=>{
        const fila=op.notas[a.id];
        return fila && Object.keys(fila).length===3 && [fila.ue1,fila.ue2,fila.final].every(v=>notaValida(v,op.cerrar));
      }),"Completa las notas requeridas entre 0 y 20.");
      d.actas[op.cargaId]={estado:op.cerrar?"En revisión":"Borrador",notas:op.notas,observacion:op.cerrar?undefined:anterior?.observacion,historial:[...anterior?.historial??[],cambio(op.cerrar?"Registro cerrado y enviado a Secretaría":"Borrador guardado")]};
      break;
    }
    case "disponibilidad":
      exigir(disponible(op,d.franjas),"Intervalo inválido o superpuesto.");
      d.franjas.push({id:id(),dia:op.dia,inicio:op.inicio,fin:op.fin});break;
    case "retirar":d.franjas=d.franjas.filter(x=>x.id!==op.id);break;
    case "observacion":
      exigir(texto(op.texto));d.observaciones.unshift({id:id(),fecha:hoy,texto:op.texto});break;
    case "personal":{
      const {email,telefono,direccion}=op.valor;
      exigir(rol==="student" && texto(email,150) && /^\S+@\S+\.\S+$/.test(email) && /^[0-9+()\s-]{7,14}$/.test(telefono) && typeof telefono==="string" && texto(direccion,250));
      d.personal={email,telefono,direccion};break;
    }
    case "hogar":{
      const {familia,integrantes,vivienda,servicios,sostenimiento,cse}=op.valor;
      exigir(rol==="student" && docs.length<=1 && texto(integrantes,2) && /^([1-9]|[12]\d|30)$/.test(integrantes) && texto(servicios,300));
      exigir(OPCIONES_FAMILIA.includes(familia) && OPCIONES_VIVIENDA.includes(vivienda) && OPCIONES_SOSTENIMIENTO.includes(sostenimiento) && OPCIONES_CSE.includes(cse));
      if(docs.length)d.sustento=docs[0];
      d.hogar={familia,integrantes,vivienda,servicios,sostenimiento,cse,sisfoh:d.sustento?.nombre??""};break;
    }
    case "contacto":
      exigir(rol==="teacher" && texto(op.correo,150) && /^\S+@\S+\.\S+$/.test(op.correo) && /^9\d{8}$/.test(op.celular));
      d.contacto={correo:op.correo,celular:op.celular};break;
    case "material":
      exigir(curso && texto(op.titulo,100) && docs.length===1);
      d.recursos.push({cargaId:curso.id,titulo:op.titulo,documento:docs[0]});break;
    case "quitarMaterial":d.recursos=d.recursos.filter(x=>x.documento.id!==op.id);break;
    case "lectura":exigir(Array.isArray(op.ids)&&op.ids.every(x=>texto(x,20)));d.leidos=[...new Set([...d.leidos,...op.ids])];break;
    case "solicitud": {
      exigir(texto(op.asunto,100)&&texto(op.detalle)&&texto(op.tipo,100)&&PERIODOS.some(p=>p===op.periodo));
      const tipo=Object.hasOwn(NOMBRES_TRAMITE,op.tipo)?NOMBRES_TRAMITE[op.tipo]:op.tipo;
      const def=catalogoTramites.find(x=>x.nombre===tipo);
      const perfil=["Rectificación de datos","Actualización documental"].includes(tipo);
      exigir(rol==="teacher"?perfil:perfil||def||Object.hasOwn(NOMBRES_TRAMITE,op.tipo));
      if(op.asunto==="Descuento por situación económica" || def?.adjunto || tipo==="Actualización documental" || op.tipo==="justificacion") exigir(docs.length,"Adjunta el sustento requerido.");
      if(tipo===NOMBRES_TRAMITE.justificacion)exigir(op.tipo==="justificacion");
      if(op.tipo==="justificacion")exigir(ausencias.some(a=>a.id===op.sesionId && a.periodo===op.periodo && a.estado==="Ausente")&&!d.casos.some(c=>c.sesionId===op.sesionId && c.estado!=="Rechazado"),"Falta inexistente o ya presentada.");
      const area=rol==="teacher"?"Unidad Académica":op.tipo==="revision"?"Docente":op.tipo==="justificacion"?"Unidad Académica":def?.ruta[0]??"Secretaría Académica";
      d.casos.unshift({id:"EXP-"+id(),tipo,asunto:op.asunto,detalle:op.detalle,periodo:op.periodo,area,estado:"En evaluación",sesionId:op.tipo==="justificacion"?op.sesionId:undefined,documentos:docs,historial:[cambio("Solicitud registrada · "+area)]});break;
    }
    case "subsanar": {
      const caso=d.casos.find(c=>c.id===op.id);
      exigir((rol==="student" || caso?.area!=="Docente") && caso?.estado==="Observado" && caso.plazo && caso.plazo>=hoy && texto(op.texto),"El plazo venció o el expediente no está observado.");
      if(caso.tipo==="Actualización documental" || catalogoTramites.find(x=>x.nombre===caso.tipo)?.adjunto)exigir(docs.length,"Adjunta la documentación corregida.");
      if(caso.respuesta&&!caso.historial.some(h=>h.texto.includes(caso.respuesta??"")))caso.historial.push({fecha:hoy,actor:caso.area,texto:caso.respuesta});
      caso.documentos.push(...docs);caso.estado="En evaluación";caso.historial.push(cambio("Subsanación · "+op.texto));delete caso.plazo;delete caso.respuesta;break;
    }
    case "resolver":{
      const caso=d.casos.find(c=>c.id===op.id);
      exigir(caso?.area==="Docente" && caso.estado==="En evaluación" && texto(op.texto) && ["Observar","Derivar"].includes(op.decision));
      const practica=caso.tipo.includes("EFSRT");
      if(practica && op.decision==="Derivar") exigir(typeof op.horas==="number" && Number.isFinite(op.horas) && op.horas>0,"Indica horas acreditadas y evaluación.");
      caso.respuesta=op.texto+(practica&&op.horas?" · "+op.horas+" horas":"");
      if(op.decision==="Observar"){
        caso.estado="Observado";caso.plazo=new Date(Date.parse(hoy)+7*86400000).toISOString().slice(0,10);
      }else{caso.estado="Derivado";caso.area=practica?"Secretaría Académica":"Unidad Académica"}
      caso.historial.push(cambio(caso.estado+" · "+caso.respuesta));break;
    }
    case "matricula":{
      const m=op.valor,prev=d.matricula;
      exigir(m && m.encuestas && Array.isArray(m.seleccion));
      for(const {id} of ENCUESTAS){
        const respuestas=m.encuestas[id];
        if(respuestas && !prev.encuestas[id]){
          exigir(Array.isArray(respuestas) && respuestas.length===3 && respuestas.every(v=>v==="Sí"||v==="No"));
          prev.encuestas[id]=respuestas;
        }
      }
      if(prev.cupon)break;
      const paso=m.paso??0;
      exigir(Number.isInteger(paso)&&paso>=0&&paso<=3&&Math.abs(paso-(prev.paso??0))<=1);
      if(paso>0 || m.cupon)exigir(requisitos(hoy,!!prev.encuestas.bienestar,periodoAplicable(prev)).every(x=>x.ok),"Revisa requisitos y calendario.");
      if(paso>=2 || m.cupon)exigir(seleccionValida(m.seleccion),"Selección no habilitada.");
      const beneficio=m.beneficio??"",codigo=m.codigoHermano??"";
      exigir(["","fut","hermano"].includes(beneficio)&&typeof codigo==="string"&&codigo.length<=24);
      Object.assign(prev,{paso,seleccion:m.seleccion,beneficio,codigoHermano:codigo});
      if(m.cupon){
        const descuento=descuentoVigente(beneficio,codigo,hoy,periodoAplicable(prev));
        exigir(paso===3 && (!beneficio || descuento>0),"Beneficio fuera de vigencia.");
        prev.cupon={codigo:"MAT-20262-"+id().slice(0,8).toUpperCase(),descuento,importe:IMPORTE_MATRICULA-descuento};
      }
      break;
    }
    case "recibo":{
      exigir(!d.recibos.some(r=>r.verificacion),"El pago ya fue acreditado.");
      const cupon=d.matricula.cupon;
      exigir(cupon && op.cupon===cupon.codigo,"Cupón no encontrado.");
      exigir(!d.recibos.some(r=>r.operacion===op.operacion && r.fecha===op.fecha && r.importe===op.importe && r.documento.nombre===docs[0]?.nombre),"Ya presentaste este comprobante.");
      exigir(texto(op.operacion,30)&&/^MAT-[\w-]+$/.test(op.cupon)&&fechaValida(op.fecha)&&op.fecha<=hoy&&docs.length===1&&op.importe===cupon.importe,"Verifica operación, fecha, archivo e importe del cupón.");
      d.recibos.unshift({id:id(),cupon:op.cupon,operacion:op.operacion,fecha:op.fecha,importe:op.importe,documento:docs[0]});break;
    }
  }
  d.version++;
}
