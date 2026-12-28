import { useEffect, useId, useRef, type ReactNode } from "react";
import { Card, Icon, Table, type IconName } from "@/components/layout/Integrated";
import type { Fila, Resultado } from "@/lib/gestion";
import { descargarDocumento } from "@/lib/documentos";
import css from "./gestion.module.css";

export function Ventana({titulo, cerrar, children, ocupado=false}:{
  titulo:string; cerrar:()=>void; children:ReactNode; ocupado?:boolean;
}) {
  const ventana=useRef<HTMLDialogElement>(null);
  const encabezado=useId();
  useEffect(()=>{
    const dialogo=ventana.current;
    dialogo?.showModal();
    return ()=>dialogo?.close();
  },[]);
  return <dialog ref={ventana} aria-labelledby={encabezado} className={css.modal}
    onCancel={e=>{e.preventDefault();if(!ocupado)cerrar()}}>
    <header><h2 id={encabezado}>{titulo}</h2>
      <button type="button" disabled={ocupado} aria-label="Cerrar" onClick={cerrar}>×</button>
    </header>
    <div>{children}</div>
  </dialog>;
}

export function EstadoArea({valor}:{valor:string}){
  const tono=/rechaz|error|anula|diferencia|vencid|no procede/i.test(valor) ? "error"
    : /pendient|observ|enviad|proceso|borrador|revisión|evaluación|solicit/i.test(valor) ? "wait"
    : /aprob|registrad|activo|confirmad|pagado|publicad|habilitad|entregad|vigente|complet|verific|cumple|acreditad|conforme|revisad|matriculado/i.test(valor) ? "ok" : "neutral";
  return <span className={css.chip} data-tone={tono}>{valor}</span>;
}

type Medida=[string,string|number,string,IconName];
export function IndicadoresArea({vista,datos}:{vista:string;datos:Resultado}) {
  const filas=datos.filas.filter(f=>f.vista===vista);
  const cantidad=(patron:RegExp)=>filas.filter(f=>patron.test(f.estado)).length;
  const medidas:Medida[]=vista==="enroll"?[
    ["Por revisar",cantidad(/^(Enviada|Pendiente|Conforme)$/),"Solicitudes","file"],
    ["Observadas",cantidad(/^Observada/),"Subsanación","shield"],
    ["Aprobadas",cantidad(/^Confirmada/),"Confirmadas","check"],
  ]:vista==="workflows"?[
    ["Solicitudes",filas.length,"Expedientes","file"],
    ["En atención",cantidad(/^En evaluación/),"En trámite","cal"],
    ["Observadas",cantidad(/^Observado/),"Subsanación","shield"],
  ]:vista==="payments"?[
    ["Por cobrar",cantidad(/^Pendiente$/),"Obligaciones","file"],
    ["Ingresos","S/ "+(datos.ingresos??0).toFixed(2),"Movimientos de caja","wallet"],
    ["Recibos",datos.filas.filter(f=>f.vista==="movements" && f.titulo==="Ingreso").length,"Ingresos registrados","check"],
  ]:[];
  if(!medidas.length)return null;
  return <div className={css.metrics}>{medidas.map(([titulo,valor,nota,icono])=>
    <section key={titulo} className="mi-kpi">
      <div><Icon name={icono}/>{titulo}</div>
      <strong>{valor}</strong><small>{nota}</small>
    </section>
  )}</div>;
}

export function CajaDia({datos,nombre,abrir}:{datos:Resultado;nombre:string;abrir:(accion:string,id:string)=>void}){
  const movimientos=datos.filas.filter(f=>f.vista==="movements");
  const jornada=movimientos.find(f=>f.estado==="Abierta");
  const registros=movimientos.filter(f=>["Ingreso","Egreso"].includes(f.titulo));
  return <div className={css.pair}>
    <Card title="Caja del día">
      <dl className="mi-period">
        <div><dt>Estado</dt><dd><EstadoArea valor={jornada?"Abierta":"Cerrada"}/></dd></div>
        <div><dt>Responsable</dt><dd>{nombre}</dd></div>
        <div><dt>Movimientos</dt><dd>{registros.length}</dd></div>
        <div><dt>Saldo de movimientos</dt><dd>S/ {(datos.saldo??0).toFixed(2)}</dd></div>
      </dl>
      <div className={css.foot}>
        {!jornada ? <button className="mi-btn" onClick={()=>abrir("Abrir caja","")}>Abrir caja</button>
          : jornada.acciones.includes("Cerrar caja") && <button className="mi-btn" onClick={()=>abrir("Cerrar caja",jornada.id)}>Cerrar caja</button>}
      </div>
    </Card>
    <Card title="Movimientos recientes">
      <Table head={["Recibo","Concepto","Detalle"]} rows={registros.slice(-5).reverse().map(f=>[f.id,f.titulo,f.detalle])}/>
    </Card>
  </div>;
}

export function DetalleArea({fila,url,abrir,cerrar}:{fila:Fila;url:string;abrir:(accion:string,id:string)=>void;cerrar:()=>void}){
  const titulo=fila.vista==="enroll"?"Revisión de "+fila.id:fila.titulo;
  return <Ventana titulo={titulo} cerrar={cerrar}>
    <dl className="mi-period">
      <div><dt>Código</dt><dd>{fila.id}</dd></div>
      <div><dt>Estado</dt><dd><EstadoArea valor={fila.estado}/></dd></div>
      {fila.periodo && <div><dt>Periodo</dt><dd>{fila.periodo}</dd></div>}
    </dl>
    <p className={css.description}>{fila.detalle}</p>
    {fila.archivos?.map(a=><p key={a.id}><a href={url+"&archivo="+encodeURIComponent(a.id)}>{a.nombre}</a></p>)}
    <div className={css.foot}>
      <button className="mi-btn secondary" onClick={cerrar}>Cerrar</button>
      {["students","records"].includes(fila.vista) &&
        <button className="mi-btn secondary" onClick={()=>descargarDocumento(
          fila.vista==="records"?"Acta de demostración":"Expediente de demostración",
          [fila.id,fila.titulo,fila.detalle,fila.estado]
        )}>Descargar PDF</button>}
      {fila.acciones.map(a=><button key={a} className="mi-btn" onClick={()=>abrir(a,fila.id)}>{a}</button>)}
    </div>
  </Ventana>;
}
