"use client";
import RecoveryEmail from "./RecoveryEmail";
import { useState, type FormEvent } from "react";
import { authApi, limpiarDatosDemo, passwordValid } from "@/lib/auth-client";

export default function ChangePassword() {
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    const confirm = String(data.get("confirm"));
    if (!passwordValid(password)) return setMessage("Usa de 8 a 15 caracteres con mayúscula, minúscula, número y símbolo.");
    if (password !== confirm) return setMessage("Las contraseñas no coinciden.");
    setBusy(true);
    const result = await authApi({action:"changePassword", current:String(data.get("current")),password,confirm});
    form.reset();
    if (result.ok) { limpiarDatosDemo(); return window.location.replace("/contrasena-actualizada"); }
    setBusy(false);
    setMessage(result.error ?? "No se guardó ninguna contraseña.");
  }
  return <><form className="ac-form ac-narrow mi-fields" id="acFormClave" onSubmit={submit}>
    <label>Contraseña actual<input className="mi-input" name="current" autoComplete="current-password" type="password" required/></label>
    <label>Nueva contraseña<input className="mi-input" name="password" autoComplete="new-password" type="password" required/></label>
    <label>Confirmar contraseña<input className="mi-input" name="confirm" autoComplete="new-password" type="password" required/></label>
    <button className="ac-action mi-btn" disabled={busy}>Guardar contraseña</button>
    <p role="status">{message}</p>
  </form><RecoveryEmail/></>;
}
