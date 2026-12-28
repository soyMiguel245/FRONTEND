import {fechaValida} from "./academico";
import type {Fila, Libro} from "./gestion-areas";

export type Jornada = {
  id:string;
  fondo:number;
  eventos:string[];
  contado?:number;
  deposito?:{operacion:string; archivo:NonNullable<Fila["archivos"]>[number]; estado:"Depositada"|"Diferencia pendiente"|"Conciliada"};
};

const soles=(n:number)=>"S/ "+(n/100).toFixed(2);

function resumen(libro:Libro,j:Jornada){
  const conceptos=new Map<string,number>();
  let total=0;
  for(const m of libro.movimientos){
    if(m.jornada!==j.id || (m.anulado && !m.anulado.devolucion)) continue;
    const valor=m.tipo==="Ingreso"?m.centimos:-m.centimos;
    total+=valor;
    conceptos.set(m.concepto,(conceptos.get(m.concepto)??0)+valor);
  }
  return {total,detalle:[...conceptos].map(([k,v])=>k+" "+soles(v)).join(" · ")};
}

export function filasCaja(libro:Libro):Fila[]{
  return (libro.jornadas??[]).map(j=>{
    const {total,detalle}=resumen(libro,j);
    const d=j.deposito;
    return {
      id:j.id,vista:"movements",titulo:"Jornada de caja",
      detalle:["Fondo "+soles(j.fondo),detalle,"Recaudación "+soles(total),"Efectivo esperado "+soles(total+j.fondo),...j.eventos].filter(Boolean).join(" · "),
      estado:d?.estado??(j.contado===undefined?"Abierta":"Cerrada"),
      archivos:d?[d.archivo]:[],
      acciones:j.contado===undefined?["Cerrar caja"]:!d?["Registrar depósito"]:
        d.estado==="Conciliada"?[]:d.estado==="Depositada"?["Informar diferencia","Conciliar"]:["Conciliar"]
    };
  });
}

export function gestionarCaja(libro:Libro,form:FormData,fecha:string,usuario:string,archivo?:NonNullable<Fila["archivos"]>[number]){
  const campo=(k:string)=>String(form.get(k)??"").trim();
  const accion=campo("accion");
  const importe=campo("importe");
  const monto=Math.round(Number(importe)*100);
  if(["Abrir caja","Cerrar caja","Registrar depósito"].includes(accion) && !/^\d{1,9}([.]\d{1,2})?$/.test(importe)) throw Error("Importe inválido.");
  const registro=[accion,new Date().toISOString(),usuario,campo("referencia")].join(" · ");
  const jornadas=libro.jornadas??[];
  if(accion==="Abrir caja"){
    if(jornadas.some(j=>j.contado===undefined)) throw Error("Cierra primero la jornada abierta.");
    libro.jornadas=[{id:"J-"+(jornadas.length+1),fondo:monto,eventos:[registro]},...jornadas];
  }else{
    const j=jornadas.find(x=>x.id===campo("id"));
    if(!j || !filasCaja(libro).some(f=>f.id===j.id && f.acciones.includes(accion))) throw Error("Jornada no disponible.");
    const {total}=resumen(libro,j);
    if(accion==="Cerrar caja"){
      const diferencia=monto-total-j.fondo;
      if(diferencia && !campo("referencia")) throw Error("Diferencia "+soles(diferencia)+". Revisa los recibos o indica el motivo.");
      j.contado=monto;
      j.eventos.push(registro+" · Contado "+soles(monto)+" · Diferencia "+soles(diferencia));
    }else if(accion==="Registrar depósito"){
      const operacion=campo("operacion").toUpperCase();
      if(!archivo || !operacion || operacion.length>80 || !monto || !fechaValida(campo("fecha")) || campo("fecha")>fecha) throw Error("Revisa el voucher, operación, fecha e importe.");
      if(jornadas.some(x=>x.deposito?.operacion===operacion)) throw Error("Operación duplicada.");
      const ids=[j.id,...form.getAll("jornadas").map(String)];
      const lote=jornadas.filter(x=>ids.includes(x.id) && x.contado!==undefined && !x.deposito);
      if(lote.length!==ids.length)throw Error("Verifica las jornadas seleccionadas.");
      const esperado=lote.reduce((s,x)=>s+resumen(libro,x).total,0);
      if(monto!==esperado && !campo("referencia")) throw Error("Diferencia "+soles(monto-esperado)+". Corrige el importe o indica el motivo.");
      for(const jornada of lote){
        jornada.deposito={operacion,archivo,estado:"Depositada"};
        jornada.eventos.push([registro,operacion,ids.join(", "),campo("fecha"),soles(monto),"Diferencia "+soles(monto-esperado)].join(" · "));
      }
    }else if(j.deposito){
      if(!campo("referencia")) throw Error("Indica la diferencia, el cotejo o cómo se resolvió.");
      for(const otra of jornadas){
        if(otra.deposito?.operacion!==j.deposito.operacion)continue;
        otra.deposito.estado=accion==="Conciliar"?"Conciliada":"Diferencia pendiente";
        otra.eventos.push(registro);
      }
    }
  }
  libro.version++;
}
