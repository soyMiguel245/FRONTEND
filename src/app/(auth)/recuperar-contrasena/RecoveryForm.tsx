"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CalendarIcon, UserIcon } from "@/components/auth/Icons";
import Toast from "@/components/auth/Toast";
import { authApi, saveDraft } from "@/lib/auth-client";
import styles from "@/app/(auth)/login/login.module.css";
export default function RecoveryForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSubmitted(true);
    if (!username.trim() || !birthDate) { setToast("Campo obligatorio. Completa los campos requeridos."); return; }
    setBusy(true);
    const result = await authApi({ action: "recovery-start", username, birthDate });
    setBusy(false);
    if (!result.ok) { setToast(String(result.error ?? "No se pudo enviar el código.")); return; }
    saveDraft({ requestId: String(result.id), expiresAt: Number(result.expiresAt), nextSendAt: Number(result.nextSendAt), requestsUsed: Number(result.requestsUsed), limitResetAt: Number(result.limitResetAt), devCode: typeof result.devCode === "string" ? result.devCode : undefined });
    router.push("/verificar-identidad");
  }
  return <><div className={styles.card}><h2 className={styles.cardTitle}>Recuperar contraseña</h2><p className={styles.cardSubtitle}>Ingresa tu usuario y fecha de nacimiento para recuperar tu cuenta institucional.</p>
    <form onSubmit={submit} noValidate>
      <label className={styles.label} htmlFor="recovery-user">Usuario</label>
      <div className={styles.field}><UserIcon className={styles.fieldIcon}/><input id="recovery-user" className={styles.input} placeholder="Ingrese su usuario" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" /></div>
      {submitted && !username.trim() && <p className={styles.error}>Ingrese su usuario.</p>}
      <label className={styles.label} htmlFor="birth-date">Fecha de nacimiento</label>
      <div className={styles.field}><CalendarIcon className={styles.fieldIcon}/><input id="birth-date" className={`${styles.input} ${styles.dateInput}`} type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)}/></div>
      {submitted && !birthDate && <p className={styles.error}>Seleccione su fecha de nacimiento.</p>}
      <button className={styles.primaryButton} disabled={busy} type="submit">{busy ? "Enviando…" : "Enviar código"}</button>
    </form><Link className={styles.backLink} href="/login">Volver al inicio de sesión</Link></div>
    <Toast message={toast} onClose={() => setToast("")}/>
  </>;
}
