"use client";
import {useState, type FormEvent} from "react";
import {authApi} from "@/lib/auth-client";

export default function RecoveryEmail(){
  const [busy,setBusy]=useState(false);
  const [pending,setPending]=useState("");
  const [notice,setNotice]=useState("");
  async function consult(){
    setBusy(true);
    const result=await authApi({action:"email-status"});
    setNotice(result.ok ? result.email || "Sin correo de recuperación." : result.error ?? "No se pudo consultar.");
    setBusy(false);
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget, data=new FormData(form);
    const email=String(data.get("email")).trim();
    setBusy(true);
    const result=await authApi(pending
      ? {action:"email-confirm",code:String(data.get("code"))}
      : {action:"email-start",email,current:String(data.get("current"))});
    setBusy(false);
    form.reset();
    if(!result.ok){setNotice(result.error??"No se pudo verificar el correo.");return;}
    setNotice(pending ? "Correo verificado. Se cerraron las demás sesiones." : "Revisa el correo indicado. El código vence en 10 minutos.");
    setPending(pending ? "" : email);
  }
  return <details>
    <summary>Correo de recuperación</summary>
    <p>Editar los datos de contacto no cambia este correo. Confirma la dirección para usarla al recuperar tu contraseña.</p>
    <form className="ac-form ac-narrow mi-fields" onSubmit={submit}>
      {pending ? <>
        <label>Código para {pending}<input className="mi-input" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required/></label>
        <button type="button" className="mi-btn secondary" disabled={busy} onClick={()=>{setPending("");setNotice("")}}>Volver a solicitar</button>
      </> : <>
        <button type="button" className="mi-btn secondary" disabled={busy} onClick={consult}>Consultar correo registrado</button>
        <label>Nuevo correo de recuperación<input className="mi-input" type="email" name="email" maxLength={150} required/></label>
        <label>Confirma tu contraseña<input className="mi-input" type="password" name="current" autoComplete="current-password" required/></label>
      </>}
      <button className="mi-btn" disabled={busy}>{pending?"Confirmar correo":"Solicitar código"}</button>
      <p role="status">{notice}</p>
    </form>
  </details>;
}
