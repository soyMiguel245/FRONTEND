"use client";
import {useState,type ChangeEvent} from "react";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {descargarTexto} from "@/features/gestion/descargas";
import {descargarDocumento} from "@/lib/documentos";
import {csv} from "@/lib/gestion";
import {normalizar} from "@/lib/texto";
import {COLUMNAS_IMPORTACION,editable,leerPlantilla,nombrePrograma,unidadesDeVersion,type VersionCurricular} from "@/lib/plan-estudios";
import {TablaMalla} from "./Malla";
import type {SelectorPlan} from "./Selector";

async function leerArchivo(archivo:File){
  const bytes=await archivo.arrayBuffer();
  // Excel en Windows suele guardar los CSV en ANSI, no en UTF-8.
  try{return new TextDecoder("utf-8",{fatal:true}).decode(bytes)}catch{return new TextDecoder("windows-1252").decode(bytes)}
}

function Importar({version}:{version:VersionCurricular}){
  const {guardar,busy}=useGestion();
  const [lectura,setLectura]=useState<ReturnType<typeof leerPlantilla>>();
  const [mensaje,setMensaje]=useState("");
  async function elegir(e:ChangeEvent<HTMLInputElement>){
    const archivo=e.target.files?.[0];
    setMensaje("");setLectura(undefined);
    if(!archivo)return;
    if(!/\.csv$/i.test(archivo.name) || archivo.size>5*1024*1024)return setMensaje("Formato o tamaño no permitido.");
    setLectura(leerPlantilla(await leerArchivo(archivo)));
  }
  return <Card title={"Importar unidades en "+version.plan}>
    <p className="mi-note">Use la plantilla CSV. Los módulos deben estar registrados antes. Las unidades importadas quedan En preparación.</p>
    <div className="mi-actions">
      <button type="button" className="mi-btn secondary" onClick={()=>descargarTexto("MiCAMPUS - Plantilla de malla.csv",csv(COLUMNAS_IMPORTACION,[]))}>Descargar plantilla</button>
      <label>Archivo CSV <input type="file" accept=".csv,text/csv" onChange={elegir}/></label>
    </div>
    {lectura && <>
      {lectura.errores.length>0 && <ul className="gs-list" role="alert">{lectura.errores.map(x=><li key={x}>{x}</li>)}</ul>}
      {lectura.filas.length>0 && <Table head={COLUMNAS_IMPORTACION} rows={lectura.filas.map(f=>[f.codigo,f.nombre,f.modulo,f.ciclo,f.tipo,f.teoria,f.practica,f.creditos])}/>}
      <div className="mi-actions"><button type="button" className="mi-btn" disabled={busy||!lectura.filas.length||lectura.errores.length>0} onClick={async()=>{
        const error=await guardar({accion:"importarMalla",versionId:version.id,filas:lectura.filas});
        setMensaje(error??`Se importaron ${lectura.filas.length} unidades.`);
        if(!error)setLectura(undefined);
      }}>Importar {lectura.filas.length} unidades</button></div>
    </>}
    <p role="status">{mensaje}</p>
  </Card>;
}

export function Consulta({s:{programa,version,filtro},importar=false}:{s:SelectorPlan;importar?:boolean}){
  const {datos,guardar}=useGestion();
  const [busqueda,setBusqueda]=useState("");
  const [aviso,setAviso]=useState("");
  const todas=version?unidadesDeVersion(datos,version.id):[];
  const unidades=todas.filter(u=>normalizar(u.codigo+" "+u.nombre).includes(normalizar(busqueda.trim())));
  async function exportar(descarga:(titulo:string,datosPlan:string[])=>void){
    if(!version)return;
    const error=await guardar({accion:"exportar",tipo:"reporte"});
    setAviso(error??"");
    if(!error)descarga("Plan de estudios - "+version.plan,[nombrePrograma(datos,programa),`${version.plan} · Estado: ${version.estado}`,"Generado: "+new Date().toLocaleDateString("es-PE")]);
  }
  return <>
    <Card title="Consulta de planes">
      {filtro}
      <div className="mi-actions">
        <input type="search" className="mi-input" aria-label="Buscar unidad didáctica" placeholder="Buscar unidad didáctica" maxLength={60} value={busqueda} onChange={e=>setBusqueda(e.target.value)}/>
        <button type="button" className="mi-btn secondary" disabled={!todas.length} onClick={()=>exportar((titulo,cabecera)=>{
          // Las tres primeras filas identifican el plan. Después va la malla con las columnas de la plantilla.
          const modulo=(id:string)=>datos.modulos.find(m=>m.id===id)?.numero??"";
          descargarTexto(titulo+".csv",csv(cabecera,[COLUMNAS_IMPORTACION,...todas.map(u=>[u.codigo,u.nombre,modulo(u.moduloId),u.ciclo,u.tipo,u.teoria,u.practica,u.creditos])]));
        })}>Exportar CSV</button>
        <button type="button" className="mi-btn secondary" disabled={!todas.length} onClick={()=>exportar((titulo,cabecera)=>
          descargarDocumento(titulo,[...cabecera,...todas.map(u=>`${u.ciclo} · ${u.codigo} · ${u.nombre} · ${u.teoria+u.practica} h · ${u.creditos} créditos`)]))}>Exportar PDF</button>
        <span role="alert">{aviso}</span>
      </div>
      <TablaMalla unidades={unidades}/>
    </Card>
    {importar && version && (editable(version)?<Importar key={version.id} version={version}/>:<p className="mi-note">Para importar unidades elija una versión En preparación.</p>)}
  </>;
}
