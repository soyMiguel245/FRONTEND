// DEMOSTRACIÓN LOCAL del plan de estudios. El permiso de cada operación ya se validó en demo-gestion.
import {CATALOGO,periodoGestion,type Ciclo,type Programa} from "@/data/demo/gestion";
import {periodoVisible} from "@/data/demo/escenario";
import {fechaValida} from "./academico";
import {exigir} from "./gestion-error";
import type {DatosGestion} from "./gestion";
import {
  CICLOS_PLAN,CODIGO,COHORTE,RESOLUCION,cicloAnterior,editable,errorUnidad,modulosDeVersion,observacionesPlan,resumenPlan,textoOficial,unidadesDeVersion,
  type OperacionPlan
} from "./plan-estudios";

const uid=()=>crypto.randomUUID().slice(0,8).toUpperCase();
const texto=(v:unknown,max:number,min=1):v is string=>typeof v==="string" && v.trim().length>=min && v.trim().length<=max;
const lista=(v:unknown,max=200):v is string[]=>Array.isArray(v) && v.length<=max && v.every(x=>typeof x==="string");
const mayuscula=(s:string)=>s[0].toUpperCase()+s.slice(1)+".";
const claveUnidad=(programa:string,ciclo:string,unidad:string)=>JSON.stringify([programa,ciclo,unidad]);

export const ACCIONES_PLAN={
  programa:"plan.edit",version:"plan.edit",modulo:"plan.edit",quitarModulo:"plan.edit",unidadPlan:"plan.edit",quitarUnidadPlan:"plan.edit",
  importarMalla:"plan.edit",remitirPlan:"plan.edit",resolverPlan:"plan.approve",equivalencia:"plan.edit",anularEquivalencia:"plan.edit",
  lineamientos:"schedule.edit",revisarHorario:"schedule.publish",convocatoria:"admission.edit"
} satisfies Record<OperacionPlan["accion"],string>;
export const esOperacionPlan=(op:{accion:string}):op is OperacionPlan=>Object.hasOwn(ACCIONES_PLAN,op.accion);

/** Aplica la operación y devuelve el texto que se guarda en la auditoría. */
export function aplicarPlan(d:DatosGestion,usuario:string,op:OperacionPlan,hoy:string):string {
  const plan=(id:string)=>{
    const v=d.versiones.find(x=>x.id===id);
    exigir(v,"Versión del plan inexistente.");
    return v;
  };
  const planEditable=(id:string)=>{
    const v=plan(id);
    exigir(editable(v),"Solo se edita un plan En preparación.");
    return v;
  };
  switch(op.accion){
    case "programa":{
      exigir(typeof op.codigo==="string" && CODIGO.test(op.codigo),"El código solo admite letras mayúsculas, números y guion, máximo 15 caracteres.");
      exigir(textoOficial(op.nombre,5,120),"La denominación debe tener de 5 a 120 caracteres y solo letras, números y los signos . , ; : ( ) -");
      exigir(typeof op.resolucion==="string" && RESOLUCION.test(op.resolucion.trim()) && op.resolucion.trim(),"La resolución solo admite letras, números, guion y barra, máximo 40 caracteres.");
      exigir(["Habilitado","No habilitado"].includes(op.estado),"Seleccione el estado.");
      const nombre=op.nombre.trim(),resolucion=op.resolucion.trim();
      const otros=d.programas.filter(p=>p.clave!==op.clave);
      exigir(!otros.some(p=>p.codigo===op.codigo),"Ya existe un programa con ese código.");
      exigir(!otros.some(p=>[p.nombre,p.clave].some(n=>n.toLowerCase()===nombre.toLowerCase())),"Ya existe un programa con esa denominación.");
      if(op.clave===undefined){
        d.programas.push({clave:nombre,codigo:op.codigo,nombre,resolucion,estado:op.estado,anteriores:[]});
        return "Registró programa "+op.codigo;
      }
      const p=d.programas.find(x=>x.clave===op.clave);
      exigir(p,"Programa inexistente.");
      exigir(!(p.estado==="Habilitado" && op.estado==="No habilitado" && d.admision.abierta),"El programa tiene una convocatoria vigente.");
      if(p.nombre!==nombre)p.anteriores.unshift({nombre:p.nombre,hasta:hoy});
      Object.assign(p,{codigo:op.codigo,nombre,resolucion,estado:op.estado});
      return "Actualizó programa "+op.codigo;
    }
    case "version":{
      exigir(d.programas.some(p=>p.clave===op.programa),"Seleccione un programa registrado.");
      exigir(texto(op.plan,30),"El nombre de la versión es obligatorio, máximo 30 caracteres.");
      const anio=(v:unknown)=>typeof v==="number" && Number.isInteger(v) && v>=1900 && v<=2100;
      exigir(anio(op.desde) && anio(op.hasta) && op.desde<=op.hasta,"Verifique la vigencia: \"hasta\" no puede ser menor que \"desde\".");
      exigir(["En preparación","Aprobado","Histórico"].includes(op.estado) && typeof op.referencia==="string" && op.referencia.length<=120);
      exigir(op.estado==="En preparación" || op.referencia.trim(),"Un plan aprobado o histórico requiere documento de aprobación.");
      const cohortes=op.cohortes??[];
      exigir(lista(cohortes,20) && cohortes.every(c=>COHORTE.test(c)) && new Set(cohortes).size===cohortes.length,"Escriba las cohortes como 2026-1, sin repetir.");
      const otros=d.versiones.filter(v=>v.programa===op.programa && v.id!==op.id);
      exigir(!otros.some(v=>v.plan.toLowerCase()===op.plan.trim().toLowerCase()),"Ya existe esa versión.");
      for(const c of cohortes){
        const otro=otros.find(v=>v.cohortes?.includes(c));
        exigir(!otro,`La cohorte ${c} ya está ligada al ${otro?.plan}.`);
      }
      const datos={plan:op.plan.trim(),desde:op.desde,hasta:op.hasta,referencia:op.referencia.trim(),cohortes:[...cohortes].sort()};
      if(op.id!==undefined){
        const v=planEditable(op.id);
        exigir(v.programa===op.programa && op.estado==="En preparación","El plan se aprueba remitiéndolo a Dirección General.");
        Object.assign(v,datos);
        return "Actualizó versión curricular "+datos.plan;
      }
      exigir(op.estado!=="En preparación" || !otros.some(v=>["En preparación","En revisión"].includes(v.estado)),"El programa ya tiene una versión En preparación o En revisión.");
      d.versiones.push({id:uid(),programa:op.programa,estado:op.estado,...datos});
      return "Registró versión curricular "+datos.plan;
    }
    case "modulo":{
      planEditable(op.versionId);
      exigir(Number.isInteger(op.numero) && op.numero>=1 && op.numero<=6,"El número de módulo va de 1 a 6.");
      exigir(textoOficial(op.nombre,5,120),"El nombre debe tener de 5 a 120 caracteres permitidos.");
      exigir(textoOficial(op.competencias,10,300),"Las competencias deben tener de 10 a 300 caracteres permitidos.");
      exigir(texto(op.perfil,1000),"El perfil de egreso es obligatorio, máximo 1000 caracteres.");
      exigir(lista(op.ciclos,6) && op.ciclos.length && op.ciclos.every(c=>CICLOS_PLAN.includes(c)),"Seleccione los ciclos del módulo.");
      exigir(!modulosDeVersion(d,op.versionId).some(m=>m.numero===op.numero && m.id!==op.id),"Ese número ya existe en este plan.");
      const datos={numero:op.numero,nombre:op.nombre.trim(),competencias:op.competencias.trim(),perfil:op.perfil.trim(),ciclos:CICLOS_PLAN.filter(c=>op.ciclos.includes(c))};
      if(op.id===undefined)d.modulos.push({id:uid(),versionId:op.versionId,...datos});
      else{
        const m=d.modulos.find(x=>x.id===op.id && x.versionId===op.versionId);
        exigir(m,"Módulo inexistente.");
        exigir(d.malla.every(u=>u.moduloId!==m.id || datos.ciclos.includes(u.ciclo)),"El módulo tiene unidades en un ciclo que intenta quitar.");
        Object.assign(m,datos);
      }
      return "Guardó módulo formativo "+op.numero;
    }
    case "quitarModulo":{
      const m=d.modulos.find(x=>x.id===op.id);
      exigir(m,"Módulo inexistente.");
      planEditable(m.versionId);
      exigir(!d.malla.some(u=>u.moduloId===m.id),"Primero mueve o elimina sus unidades didácticas.");
      d.modulos=d.modulos.filter(x=>x.id!==m.id);
      return "Retiró módulo formativo "+m.numero;
    }
    case "unidadPlan":{
      planEditable(op.versionId);
      const error=errorUnidad(op);
      if(error)exigir(false,mayuscula(error));
      const modulo=d.modulos.find(m=>m.id===op.moduloId && m.versionId===op.versionId);
      exigir(modulo?.ciclos.includes(op.ciclo),"El módulo no abarca ese ciclo.");
      const otras=unidadesDeVersion(d,op.versionId).filter(u=>u.id!==op.id);
      exigir(!otras.some(u=>u.codigo===op.codigo),"Ya existe una UD con ese código.");
      exigir(lista(op.prerrequisitos) && op.prerrequisitos.every(id=>otras.some(u=>u.id===id)),"El prerrequisito debe ser una unidad del mismo plan.");
      exigir(op.prerrequisitos.every(id=>otras.some(u=>u.id===id && cicloAnterior(u.ciclo,op.ciclo))),"El prerrequisito debe ser de un ciclo anterior.");
      const datos={moduloId:op.moduloId,codigo:op.codigo,nombre:op.nombre.trim(),ciclo:op.ciclo,tipo:op.tipo,teoria:op.teoria,practica:op.practica,creditos:op.creditos,prerrequisitos:[...new Set(op.prerrequisitos)]};
      if(op.id===undefined)d.malla.push({id:uid(),versionId:op.versionId,...datos});
      else{
        const u=d.malla.find(x=>x.id===op.id && x.versionId===op.versionId);
        exigir(u,"Unidad didáctica inexistente.");
        exigir(otras.every(x=>!x.prerrequisitos.includes(u.id) || cicloAnterior(op.ciclo,x.ciclo)),"La unidad es prerrequisito de otra del mismo ciclo o de uno anterior.");
        Object.assign(u,datos);
      }
      return "Guardó unidad didáctica "+op.codigo;
    }
    case "quitarUnidadPlan":{
      const u=d.malla.find(x=>x.id===op.id);
      exigir(u,"Unidad didáctica inexistente.");
      planEditable(u.versionId);
      exigir(!d.malla.some(x=>x.prerrequisitos.includes(u.id)),"La unidad es prerrequisito de otra.");
      exigir(!d.equivalencias.some(e=>e.anteriorId===u.id || e.equivalenteId===u.id),"La unidad tiene una equivalencia registrada.");
      d.malla=d.malla.filter(x=>x.id!==u.id);
      return "Retiró unidad didáctica "+u.codigo;
    }
    case "importarMalla":{
      const v=planEditable(op.versionId);
      exigir(Array.isArray(op.filas) && op.filas.length>0 && op.filas.length<=120,"El archivo debe tener entre 1 y 120 unidades.");
      const modulos=modulosDeVersion(d,v.id);
      const codigos=new Set(unidadesDeVersion(d,v.id).map(u=>u.codigo));
      for(const f of op.filas){
        exigir(f && typeof f==="object");
        const error=errorUnidad(f);
        exigir(!error,`${f.codigo}: ${error}.`);
        const m=modulos.find(x=>x.numero===f.modulo);
        exigir(m && m.ciclos.includes(f.ciclo),`${f.codigo}: registre antes el módulo ${f.modulo} con el ciclo ${f.ciclo}.`);
        exigir(!codigos.has(f.codigo),`${f.codigo}: ya existe una UD con ese código.`);
        codigos.add(f.codigo);
        d.malla.push({id:uid(),versionId:v.id,moduloId:m.id,codigo:f.codigo,nombre:f.nombre.trim(),ciclo:f.ciclo,tipo:f.tipo,teoria:f.teoria,practica:f.practica,creditos:f.creditos,prerrequisitos:[]});
      }
      return `Importó ${op.filas.length} unidades en ${v.plan}`;
    }
    case "remitirPlan":{
      const v=planEditable(op.id);
      exigir(!observacionesPlan(d,v.id).length,"El plan todavía tiene observaciones por corregir.");
      exigir(v.cohortes?.length,"Registre las cohortes que siguen el plan.");
      const {total}=resumenPlan(unidadesDeVersion(d,v.id));
      exigir(total.horas===op.horas && total.creditos===op.creditos,"Los totales no coinciden con la resolución.");
      v.estado="En revisión";v.totales={horas:op.horas,creditos:op.creditos};delete v.observacion;
      return "Remitió a Dirección General "+v.plan;
    }
    case "resolverPlan":{
      const v=plan(op.id);
      exigir(v.estado==="En revisión","El plan no está en revisión.");
      exigir(["aprobar","observar"].includes(op.decision));
      if(op.decision==="observar"){
        exigir(texto(op.texto,600,10),"Describa los cambios requeridos (10 a 600 caracteres).");
        v.estado="En preparación";v.observacion=op.texto.trim();
        return "Observó el plan "+v.plan;
      }
      exigir(texto(op.texto,120),"Indique la referencia de la resolución.");
      v.estado="Aprobado";v.referencia=op.texto.trim();
      v.aprobacion={usuario,fecha:new Date().toLocaleString("es-PE",{timeZone:"America/Lima",dateStyle:"short",timeStyle:"short"})};
      // Secretaría lee código, horas y créditos del catálogo vigente.
      const catalogo=CATALOGO[v.programa as Programa] as Record<Ciclo,readonly string[]>|undefined;
      for(const u of unidadesDeVersion(d,v.id)){
        const enCatalogo=catalogo?.[u.ciclo].find(x=>x.toLowerCase()===u.nombre.toLowerCase());
        if(enCatalogo)d.unidades[claveUnidad(v.programa,u.ciclo,enCatalogo)]={codigo:u.codigo,teoria:u.teoria,practica:u.practica,creditos:u.creditos};
      }
      return "Aprobó el plan "+v.plan;
    }
    case "equivalencia":{
      const a=d.malla.find(u=>u.id===op.anteriorId),b=d.malla.find(u=>u.id===op.equivalenteId);
      exigir(a && b,"Seleccione las dos unidades didácticas.");
      const va=plan(a.versionId),vb=plan(b.versionId);
      exigir(va.programa===vb.programa && va.id!==vb.id,"Las unidades deben ser de planes distintos del mismo programa.");
      exigir(va.desde<vb.desde,"La primera unidad debe ser del plan anterior.");
      exigir(texto(op.documento,120),"Adjunta el documento de aprobación.");
      exigir(fechaValida(op.fecha) && op.fecha<=hoy,"La fecha de aprobación no puede ser posterior a hoy.");
      exigir(!d.equivalencias.some(e=>!e.anulada && e.anteriorId===a.id),"Esta UD ya tiene una equivalencia.");
      d.equivalencias.push({id:uid(),programa:va.programa,anteriorId:a.id,equivalenteId:b.id,documento:op.documento.trim(),fecha:op.fecha});
      return `Registró equivalencia ${a.codigo} → ${b.codigo}`;
    }
    case "anularEquivalencia":{
      const e=d.equivalencias.find(x=>x.id===op.id);
      exigir(e && !e.anulada,"La equivalencia no está vigente.");
      exigir(texto(op.motivo,300,10),"Indique el motivo (10 a 300 caracteres).");
      e.anulada=op.motivo.trim();
      return "Anuló equivalencia "+e.id;
    }
    case "lineamientos":{
      const v=plan(op.versionId);
      exigir(v.programa===op.programa && v.estado==="Aprobado","Seleccione un plan aprobado.");
      exigir(d.programas.some(p=>p.clave===op.programa && p.estado==="Habilitado"),"El programa no está habilitado.");
      exigir(textoOficial(op.texto,10,500),"Los lineamientos deben tener de 10 a 500 caracteres permitidos.");
      exigir([op.disponibilidad,op.propuesta,op.aprobacion].every(fechaValida),"Las tres fechas son obligatorias.");
      exigir(op.disponibilidad<op.propuesta,"La fecha de propuesta debe ser posterior a la de disponibilidad.");
      exigir(op.propuesta<op.aprobacion,"La fecha de aprobación debe ser posterior a la de propuesta.");
      exigir(lista(op.transversales) && op.transversales.every(id=>d.malla.some(u=>u.id===id && u.versionId===v.id)),"Las unidades transversales deben ser del plan elegido.");
      d.lineamientos.unshift({id:uid(),programa:op.programa,versionId:v.id,periodo:periodoVisible(periodoGestion),texto:op.texto.trim(),transversales:[...new Set(op.transversales)],
        disponibilidad:op.disponibilidad,propuesta:op.propuesta,aprobacion:op.aprobacion,comunicado:hoy});
      return "Comunicó lineamientos de programación";
    }
    case "revisarHorario":{
      const borradores=d.horarios.filter(h=>h.estado==="Borrador");
      exigir(borradores.length,"No hay una propuesta de horario por revisar.");
      exigir(["Conforme","Observada"].includes(op.resultado),"Seleccione el resultado.");
      exigir(typeof op.observaciones==="string" && op.observaciones.length<=300,"Las observaciones admiten hasta 300 caracteres.");
      exigir(op.resultado==="Conforme" || texto(op.observaciones,300,10),"Escriba las observaciones (10 a 300 caracteres).");
      d.revisionesHorario.unshift({version:(d.revisionesHorario[0]?.version??0)+1,resultado:op.resultado,observaciones:op.observaciones.trim(),fecha:hoy,usuario,
        detalle:borradores.map(h=>`${h.programa} / ${h.ciclo} · ${h.unidad} · ${h.dia} ${h.inicio} - ${h.fin} · ${h.ambiente}`)});
      d.horarioConforme=op.resultado==="Conforme";
      return op.resultado==="Conforme"?"Dio conformidad al horario":"Observó la propuesta de horario";
    }
    case "convocatoria":{
      exigir(texto(op.nombre,80) && texto(op.instrucciones,1000),"Complete la convocatoria y las instrucciones.");
      exigir(["Cerrada","Abierta","Finalizada"].includes(op.estado),"Seleccione el estado de la ficha.");
      exigir([op.inicio,op.fin,op.examen].every(fechaValida) && op.inicio<=op.fin && op.fin<=op.examen,"Las fechas deben seguir el orden: inicio, fin de inscripción y examen.");
      const dia=(f:string)=>f.split("-").reverse().join("/");
      d.admision={
        // La ficha pública del login lee estos tres campos.
        fechas:`${op.nombre.trim()} · Inscripción del ${dia(op.inicio)} al ${dia(op.fin)} · Examen: ${dia(op.examen)}`,
        instrucciones:op.instrucciones.trim(),abierta:op.estado==="Abierta",
        convocatoria:{nombre:op.nombre.trim(),estado:op.estado,inicio:op.inicio,fin:op.fin,examen:op.examen}
      };
      return "Actualizó convocatoria de admisión";
    }
  }
}
