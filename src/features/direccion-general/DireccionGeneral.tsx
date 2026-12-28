"use client";
import {useRouter,useSearchParams} from "next/navigation";
import IntegratedShell from "@/components/layout/IntegratedShell";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {PROGRAMAS} from "@/data/demo/gestion";
import {Consulta} from "@/features/unidad-academica/plan/Consulta";
import {useSelectorPlan} from "@/features/unidad-academica/plan/Selector";
import {RevisionPlan} from "./RevisionPlan";
import {CatalogoCurricular,Expedientes,InformacionDocente,Inicio,PerfilGestion,Reportes,SeguimientoAcademico,SeguimientoMatricula,periodo,type Menu} from "@/features/gestion/Comunes";
import {Estado} from "@/features/gestion/Dialogos";

export const menuDireccion=[
  ["inicio","Inicio","home"],["institucional","Gestión institucional","book"],["plan","Revisión del plan","check"],["matricula","Seguimiento de matrícula","check"],
  ["seguimiento","Seguimiento académico","chart"],["docentes","Información docente","users"],["reportes","Reportes institucionales","file"],
  ["resoluciones","Resoluciones y autorizaciones","file"],["perfil","Mi perfil","profile"]
] as const satisfies Menu;

/** Consulta institucional de solo lectura: Dirección no edita el catálogo ni la programación. */
function Programacion(){
  const {datos}=useGestion();
  const nombre=(id:string)=>datos.cuentas.find(c=>c.id===id)?.nombre??id;
  return <>
    <Card title="Versiones curriculares registradas">
      <Table head={["Programa","Plan","Vigencia","Documento de aprobación","Estado"]} rows={datos.versiones.map(v=>[v.programa,v.plan,v.desde+" – "+v.hasta,v.referencia||"—",<Estado key={v.id} valor={v.estado}/>])}/>
    </Card>
    <Card title="Programación académica publicada">
      <Table head={["Programa / ciclo","Unidad","Docente","Día / hora","Ambiente"]} rows={datos.horarios.filter(h=>h.estado==="Publicado").map(h=>[h.programa+" / "+h.ciclo,h.unidad,nombre(h.docenteId),`${h.dia} ${h.inicio} - ${h.fin}`,h.ambiente])}/>
    </Card>
  </>;
}

export default function DireccionGeneral(){
  const params=useSearchParams(),router=useRouter();
  const {datos,seguimiento}=useGestion();
  const page=menuDireccion.find(([id])=>id===params.get("vista"))?.[0]??"inicio";
  const plan=useSelectorPlan();
  const go=(vista:string)=>router.push("/direccion-general?"+new URLSearchParams({vista}));
  return <IntegratedShell menu={menuDireccion} page={page} onNavigate={go} role="director" name="DIRECCIÓN GENERAL" periodo={periodo}>
    {page==="inicio"&&<Inicio rol="director" menu={menuDireccion} onNavigate={go} kpis={[
      ["Programas",PROGRAMAS.length],["Estudiantes registrados",1+datos.ingresantes.length],
      ["Matrículas registradas",seguimiento.matriculas.filter(m=>m.estado==="Confirmada").length],["Notas publicadas",seguimiento.unidades.filter(u=>u.estado==="Publicado").length]]}/>}
    {page==="institucional"&&<CatalogoCurricular>{()=><><Consulta s={plan}/><Programacion/></>}</CatalogoCurricular>}
    {page==="plan"&&<RevisionPlan/>}
    {page==="matricula"&&<SeguimientoMatricula/>}
    {page==="seguimiento"&&<SeguimientoAcademico/>}
    {page==="docentes"&&<InformacionDocente/>}
    {page==="reportes"&&<Reportes/>}
    {page==="resoluciones"&&<Expedientes rol="director" titulo="Resoluciones y autorizaciones"/>}
    {page==="perfil"&&<PerfilGestion rol="director"/>}
  </IntegratedShell>;
}