"use client";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {CICLOS_PERIODO,type Ciclo,type Programa} from "@/data/demo/gestion";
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
  return <>
    <PeriodoAcademico/>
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