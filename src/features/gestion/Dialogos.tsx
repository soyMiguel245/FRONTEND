"use client";
import {useId,useRef,useState,type FormEvent,type ReactNode} from "react";

type Props={
  label:string;
  title?:string;
  primary?:boolean;
  danger?:boolean;
  disabled?:boolean;
  submit?:string;
  children?:ReactNode;
  /** Devuelve null si la operación se guardó o el mensaje que se mostrará al usuario. */
  onSubmit:(datos:FormData)=>Promise<string|null>|string|null;
};

/** Diálogo modal con formulario. Se cierra solo cuando el servidor confirma la operación. */
export function DialogoFormulario({label,title=label,primary,danger,disabled,submit="Guardar",children,onSubmit}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useId();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function enviar(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    setBusy(true);
    const resultado=await onSubmit(new FormData(form));
    setBusy(false);
    if(resultado)return setError(resultado);
    setError("");
    form.reset();
    dialog.current?.close();
  }
  return <>
    <button type="button" className={"mi-btn"+(danger?" danger":primary?"":" secondary")} disabled={disabled}
      onClick={()=>{setError("");dialog.current?.showModal()}}>{label}</button>
    <dialog className="mi-roster gs-dialog" ref={dialog} aria-labelledby={heading}>
      <h2 id={heading}>{title}</h2>
      <form onSubmit={enviar}>
        {children}
        <p role="alert" className="gs-error">{error}</p>
        <div className="mi-actions gs-dialog-actions">
          <button type="button" className="mi-btn secondary" onClick={()=>dialog.current?.close()}>Cancelar</button>
          <button className={"mi-btn"+(danger?" danger":"")} disabled={busy}>{busy?"Guardando…":submit}</button>
        </div>
      </form>
    </dialog>
  </>;
}

/** Confirmación explícita para acciones sensibles. */
export function Confirmar({label,title,mensaje,submit,danger,disabled,onConfirm}:{label:string;title:string;mensaje:string;submit:string;danger?:boolean;disabled?:boolean;onConfirm:()=>Promise<string|null>}){
  return <DialogoFormulario label={label} title={title} submit={submit} danger={danger} disabled={disabled} onSubmit={onConfirm}>
    <div className="mi-note">{mensaje}</div>
  </DialogoFormulario>;
}

export function Estado({valor}:{valor:string}){
  const tono=/^(Activo|Aceptado|Pagado|Verificado|Registrad[oa]|Publicad[oa]|Completad[oa]|Atendido|Aprobado|Conforme|Cumple)$/.test(valor)?" ok"
    :/Observad|Rechazad|Inactivo|Por debajo/.test(valor)?" bad":/Pendiente|Borrador|En evaluación|Por revisar|En preparación|Sin registro/.test(valor)?" wait":"";
  return <span className={"mi-status"+tono}>{valor}</span>;
}

export const campo=(f:FormData,nombre:string)=>String(f.get(nombre)??"").trim();
export const numero=(f:FormData,nombre:string)=>{
  const v=campo(f,nombre);
  return v===""?NaN:Number(v);
};