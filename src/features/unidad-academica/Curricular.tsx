"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {CICLOS_PERIODO,PROGRAMAS,type Ciclo,type Programa} from "@/data/demo/gestion";
import {periodoDemo} from "@/data/demo/periodo";
import {periodo} from "@/features/gestion/Comunes";
import {claveUnidad} from "@/lib/gestion";
import {DialogoFormulario,Estado,campo,numero} from "@/features/gestion/Dialogos";

/** Consulta del periodo vigente. El calendario de matrícula lo administra Secretaría Académica (HTML definitivo). */
export function PeriodoAcademico(){
  const calendario = useGestion().datos.calendario ?? periodoDemo;
  return <Card title="Periodo académico vigente">
    <Table head={["Periodo","Inicio","Fin","Ciclos ofertados","Matrícula extemporánea","Estado"]}
      rows={[[periodo,calendario.inicio,calendario.fin,CICLOS_PERIODO.join(", "),calendario.extraInicio+" a "+calendario.extraFin+" (requiere autorización)",<Estado key="e" valor={periodoDemo.condicion}/>]]}/>
    <p className="mi-note">Consulta de solo lectura. La apertura y el cierre de periodos y el calendario de matrícula corresponden a Secretaría Académica.</p>
  </Card>;
}

export function DatosCurriculares({programa,ciclo,unidades}:{programa:Programa;ciclo:Ciclo;unidades:readonly string[]}){
  const {datos,guardar}=useGestion();
  const versiones=datos.versiones.filter(v=>v.programa===programa);
  return <>
    <PeriodoAcademico/>
    <Card title="Versiones curriculares registradas">
      <div className="mi-actions">
        <DialogoFormulario label="Registrar versión" title="Registrar versión curricular" primary onSubmit={f=>{
          const estado=campo(f,"estado");
          if(estado!=="En preparación"&&estado!=="Aprobado")return "Seleccione el estado.";
          return guardar({accion:"version",programa:campo(f,"programa"),plan:campo(f,"plan"),desde:numero(f,"desde"),hasta:numero(f,"hasta"),referencia:campo(f,"referencia"),estado});
        }}>
          <div className="mi-fields">
            <label>Programa<select name="programa" defaultValue={programa}>{PROGRAMAS.map(p=><option key={p}>{p}</option>)}</select></label>
            <label>Denominación del plan<input className="mi-input" name="plan" required maxLength={60}/></label>
            <label>Año de inicio<input className="mi-input" name="desde" type="number" min={1900} max={2100} required/></label>
            <label>Año de término<input className="mi-input" name="hasta" type="number" min={1900} max={2100} required/></label>
            <label>Documento de aprobación<input className="mi-input" name="referencia" maxLength={120}/></label>
            <label>Estado<select name="estado">{["En preparación","Aprobado"].map(x=><option key={x}>{x}</option>)}</select></label>
          </div>
          <p className="mi-muted">Un plan aprobado exige la referencia del documento de aprobación.</p>
        </DialogoFormulario>
      </div>
      <Table head={["Programa","Plan","Vigencia","Documento de aprobación","Estado"]}
        rows={versiones.map(v=>[v.programa,v.plan,v.desde+" – "+v.hasta,v.referencia||"—",<Estado key={v.id} valor={v.estado}/>])}/>
    </Card>
    <Card title="Datos curriculares de las unidades didácticas">
      <div className="mi-actions">
        <DialogoFormulario label="Registrar datos curriculares" title="Registrar datos de unidad didáctica" primary disabled={!unidades.length} onSubmit={f=>
          guardar({accion:"unidad",programa,ciclo,unidad:campo(f,"unidad"),codigo:campo(f,"codigo"),teoria:numero(f,"teoria"),practica:numero(f,"practica"),creditos:numero(f,"creditos")})}>
          <div className="mi-note">{programa} · Ciclo {ciclo}</div>
          <div className="mi-fields">
            <label className="full">Unidad didáctica<select name="unidad">{unidades.map(u=><option key={u}>{u}</option>)}</select></label>
            <label>Código institucional<input className="mi-input" name="codigo" required maxLength={20}/></label>
            <label>Créditos<input className="mi-input" name="creditos" type="number" min={0.5} max={24} step={0.5} required/></label>
            <label>Horas teóricas<input className="mi-input" name="teoria" type="number" min={0} max={60} step={1} required/></label>
            <label>Horas prácticas<input className="mi-input" name="practica" type="number" min={0} max={60} step={1} required/></label>
          </div>
        </DialogoFormulario>
      </div>
      <Table head={["Unidad","Código","Horas teóricas","Horas prácticas","Créditos"]} rows={unidades.map(u=>{
        const d=datos.unidades[claveUnidad(programa,ciclo,u)];
        return [u,d?.codigo??"—",d?.teoria??"—",d?.practica??"—",d?.creditos??"—"];
      })}/>
    </Card>
  </>;
}