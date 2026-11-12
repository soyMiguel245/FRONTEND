"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Toast from "@/components/auth/Toast";
import { authApi, passwordValid, readDraft, recoveryStorageKey } from "@/lib/auth-client";
import styles from "@/app/(auth)/login/login.module.css";
export default function ResetForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const good = passwordValid(password);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSubmitted(true);
    if (!good) { setToast("La contraseña no cumple los requisitos de seguridad."); return; }
    if (password !== confirm) { setToast("Las contraseñas no coinciden."); return; }
    const draft = readDraft();
    if (!draft?.resetToken) { setToast("Antes debes verificar el código de recuperación."); return; }
    setBusy(true);
    const result = await authApi({ action: "recovery-reset", requestId: draft.requestId, resetToken: draft.resetToken, password, confirm });
    setBusy(false);
    if (!result.ok) { setToast(String(result.error ?? "No se pudo actualizar la contraseña.")); return; }
    sessionStorage.removeItem(recoveryStorageKey);
    router.push("/contrasena-actualizada");
  }
  return <><div className={styles.card}><h2 className={styles.cardTitle}>Restablecer contraseña</h2><p className={styles.cardSubtitle}>Crea una contraseña segura y confírmala para terminar.</p>
    <form onSubmit={submit} noValidate>
      <label className={styles.label} htmlFor="new-password">Nueva contraseña</label>
      <div className={styles.field}><input id="new-password" className={`${styles.input} ${styles.codeInput}`} type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Ingrese su nueva contraseña" value={password} onChange={e => setPassword(e.target.value)}/><button className={styles.showText} type="button" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Ocultar" : "Mostrar"}</button></div>
      {submitted && !good && <p className={styles.error}>Debe tener 8 a 15 caracteres, con mayúscula, minúscula, número y símbolo permitido.</p>}
      <label className={styles.label} htmlFor="confirm-password">Confirmar contraseña</label>
      <div className={styles.field}><input id="confirm-password" className={`${styles.input} ${styles.codeInput}`} type={showConfirm ? "text" : "password"} autoComplete="new-password" placeholder="Confirme su contraseña" value={confirm} onChange={e => setConfirm(e.target.value)}/><button className={styles.showText} type="button" onClick={() => setShowConfirm(v => !v)}>{showConfirm ? "Ocultar" : "Mostrar"}</button></div>
      {submitted && password !== confirm && <p className={styles.error}>Las contraseñas no coinciden.</p>}
      <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? "Actualizando…" : "Restablecer contraseña"}</button>
    </form><Link className={styles.backLink} href="/login">Volver al inicio de sesión</Link>
  </div><Toast message={toast} onClose={() => setToast("")}/></>;
}
