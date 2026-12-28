"use client";
import {cuentaConAcceso} from "@/lib/gestion";
import HorarioSemanal from "@/components/HorarioSemanal";
import {Card,Table} from "@/components/layout/Integrated";
import {useGestion} from "@/components/layout/GestionProvider";
import {CICLOS_PERIODO,DIAS} from "@/data/demo/gestion";
import {useFiltroPrograma,periodo} from "@/features/gestion/Comunes";
import {Confirmar,DialogoFormulario,Estado,campo} from "@/features/gestion/Dialogos";

export function Programacion(){
  const {datos,guardar}=useGestion();
  const f=useFiltroPrograma();
  const docentes=datos.cuentas.filter(c=>c.rol==="teacher"&&cuentaConAcceso(c));
  const borradores=datos.horarios.filter(h=>h.estado==="Borrador");
  const cicloHabilitado=CICLOS_PERIODO.includes(f.ciclo);
  const nombre=(id:string)=>datos.cuentas.find(c=>c.id===id)?.nombre??id;
  return <><Card title="Horario semanal">
    {f.filtro}
    <HorarioSemanal clases={datos.horarios.filter(h=>h.programa===f.programa&&h.ciclo===f.ciclo).map(h=>({
      dia:h.dia,hora:h.inicio+" – "+h.fin,unidad:h.unidad,aula:h.ambiente,docente:nombre(h.docenteId),estado:h.estado,
    }))}/>
    </Card><Card title="Unidades y distribución">
    <p className="mi-note">Se valida el cruce de horario por docente, ambiente o grupo. En el periodo {periodo} solo se programan los ciclos II, IV y VI.</p>
    <p className="mi-note">La publicación refleja el estado de esta demostración; no registra ni remite automáticamente el horario a REGISTRA.</p>
    <div className="mi-actions">
      <DialogoFormulario label="Nueva asignación" title="Nueva asignación de horario" primary disabled={!cicloHabilitado||!docentes.length} onSubmit={d=>{
        const inicio=campo(d,"inicio"),fin=campo(d,"fin");
        if(inicio>=fin)return "Verifica la hora final.";
        return guardar({accion:"horario",programa:f.programa,ciclo:f.ciclo,unidad:campo(d,"unidad"),docenteId:campo(d,"docente"),dia:campo(d,"dia"),inicio,fin,ambiente:campo(d,"ambiente")});
      }}>
        <div className="mi-note">{f.programa} · Ciclo {f.ciclo}</div>
        <div className="mi-fields">
          <label>Unidad didáctica<select name="unidad">{f.unidades.map(u=><option key={u}>{u}</option>)}</select></label>
          <label>Docente<select name="docente">{docentes.map(x=><option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>
          <label>Día<select name="dia">{DIAS.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Aula / laboratorio<input className="mi-input" name="ambiente" required maxLength={60}/></label>
          <label>Hora inicial<input className="mi-input" name="inicio" type="time" required/></label>
          <label>Hora final<input className="mi-input" name="fin" type="time" required/></label>
        </div>
      </DialogoFormulario>
      <Confirmar label="Publicar programación" title="Publicar programación" submit="Publicar" disabled={!borradores.length}
        mensaje={`Se publicarán ${borradores.length} asignaciones en la demostración. Los docentes podrán consultarlas; esto no acredita su registro oficial en REGISTRA y no podrán retirarse desde esta vista.`}
        onConfirm={()=>guardar({accion:"publicarHorarios"})}/>
    </div>
    {!cicloHabilitado && <p className="mi-note">El ciclo {f.ciclo} no se oferta en {periodo}. Seleccione un ciclo par para registrar asignaciones.</p>}
    <Table head={["Programa / ciclo","Unidad","Docente","Día / hora","Ambiente","Estado"]} rows={datos.horarios.map(h=>[
      h.programa+" / "+h.ciclo,h.unidad,nombre(h.docenteId),`${h.dia} ${h.inicio} - ${h.fin}`,h.ambiente,
      <div key={h.id} className="gs-row-actions"><Estado valor={h.estado}/>{h.estado==="Borrador"&&<Confirmar label="Quitar" danger title="Quitar asignación" submit="Quitar" mensaje={`Se retirará ${h.unidad} (${h.dia} ${h.inicio} - ${h.fin}).`} onConfirm={()=>guardar({accion:"quitarHorario",id:h.id})}/>}</div>])}/>
  </Card></>;
}
