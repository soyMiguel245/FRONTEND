"use client";
import { director } from "@/config/menus";
import HorarioSemanal from "@/components/HorarioSemanal";
import {useRouter,useSearchParams} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import "./direccion-general.css";
import {PROGRAMAS} from "@/data/demo/gestion";
import {CatalogoCurricular,Expedientes,InformacionDocente,Inicio,PerfilGestion,Reportes,SeguimientoAcademico,SeguimientoMatricula,periodo,type Menu} from "@/features/gestion/Comunes";
import {Estado} from "@/features/gestion/Dialogos";

export const menuDireccion=director satisfies Menu;

/** Consulta institucional de solo lectura: Dirección no edita el catálogo ni la programación. */
function Programacion(){
  const {datos}=useGestion();
  const nombre=(id:string)=>datos.cuentas.find(c=>c.id===id)?.nombre??id;
  return <>
    <Card title="Versiones curriculares registradas">
      <Table head={["Programa","Plan","Vigencia","Documento de aprobación","Estado"]} rows={datos.versiones.map(v=>[v.programa,v.plan,v.desde+" – "+v.hasta,v.referencia||"—",<Estado key={v.id} valor={v.estado}/>])}/>
    </Card>
    <Card title="Programación académica publicada">
      <HorarioSemanal clases={datos.horarios.filter(h=>h.estado==="Publicado").map(h=>({
        dia:h.dia,hora:h.inicio+" – "+h.fin,unidad:h.unidad+" · "+h.ciclo,aula:h.ambiente,docente:nombre(h.docenteId),
      }))}/>
      <Table head={["Programa / ciclo","Unidad","Docente","Día / hora","Ambiente"]} rows={datos.horarios.filter(h=>h.estado==="Publicado").map(h=>[h.programa+" / "+h.ciclo,h.unidad,nombre(h.docenteId),`${h.dia} ${h.inicio} - ${h.fin}`,h.ambiente])}/>
    </Card>
  </>;
}

export default function DireccionGeneral(){
  const params=useSearchParams(),router=useRouter();
  const {datos,seguimiento,identidad,usuario}=useGestion();
  const page=menuDireccion.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const go=(vista:string)=>router.push("/direccion-general?"+new URLSearchParams({vista}));
  return <IntegratedShell menu={menuDireccion} page={page} onNavigate={go} role="director" name={identidad.nombre} periodo={periodo}>
    {page==="inicio"&&<Inicio rol="director" menu={menuDireccion} onNavigate={go} kpis={[
      ["Programas",PROGRAMAS.length],["Estudiantes registrados",1+datos.ingresantes.length],
      ["Matrículas registradas",seguimiento.matriculas.filter(m=>m.estado==="Confirmada").length],["Notas publicadas",seguimiento.unidades.filter(u=>u.estado==="Publicado").length]]}>
      <div className="dg-home-context">
        <Card title="Actividad reciente">
          <div className="mi-empty" role="status">
            <strong>Sin actividad reciente</strong>
            <span>Los movimientos de la sesión se mostrarán aquí.</span>
          </div>
        </Card>
        <Card title="Información institucional">
          <dl className="mi-period">
            <div><dt>Institución</dt><dd>IESTP Pampas – Tayacaja</dd></div>
            <div><dt>Cargo activo</dt><dd>Dirección General</dd></div>
            <div><dt>Cuenta</dt><dd>{usuario}</dd></div>
          </dl>
          <div className="mi-actions">
            <button type="button" className="mi-btn secondary" onClick={()=>go("perfil")}>Mi cuenta</button>
          </div>
        </Card>
      </div>
    </Inicio>}
    {page==="institucional"&&<CatalogoCurricular>{()=><Programacion/>}</CatalogoCurricular>}
    {page==="matricula"&&<SeguimientoMatricula/>}
    {page==="seguimiento"&&<SeguimientoAcademico/>}
    {page==="docentes"&&<InformacionDocente/>}
    {page==="reportes"&&<Reportes/>}
    {page==="resoluciones"&&<Expedientes rol="director" titulo="Resoluciones y autorizaciones"/>}
    {page==="perfil"&&<PerfilGestion rol="director"/>}
  </IntegratedShell>;
}
