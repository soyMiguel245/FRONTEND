"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import Toast from "@/components/auth/Toast";
import { authApi, formatDuration, readDraft, saveDraft, type RecoveryDraft } from "@/lib/auth-client";
import styles from "@/app/(auth)/login/login.module.css";
export default function VerificationForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<RecoveryDraft | null>(null);
  const [now, setNow] = useState(0);
  const [code, setCode] = useState("");
  const [toast, setToast] = useState("");
  const [kind, setKind] = useState<"error" | "success">("success");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const initial = setTimeout(() => {
      const saved = readDraft();
      setDraft(saved);
      if (saved?.devCode) { setKind("success"); setToast("Código generado para la demostración local."); }
      setNow(Date.now());
    }, 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(initial); clearInterval(timer); };
  }, []);
  const wait = draft ? Math.max(0, Math.ceil((draft.nextSendAt - now) / 1000)) : 0;
  const expired = draft ? now > draft.expiresAt : false;
  const limitSeconds = draft && draft.requestsUsed >= 3 ? Math.max(0, Math.ceil(((draft.limitResetAt ?? 0) - now) / 1000)) : 0;
  const alert = (msg: string, type: "error" | "success" = "error") => { setKind(type); setToast(msg); };
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    if (!/^\d{6}$/.test(code)) { alert("Ingresa un código de 6 dígitos."); return; }
    setBusy(true);
    const result = await authApi({ action: "recovery-verify", requestId: draft.requestId, code });
    setBusy(false);
    if (!result.ok) { alert(String(result.error ?? "Código incorrecto.")); return; }
    saveDraft({ ...draft, resetToken: String(result.resetToken), devCode: undefined });
    router.push("/restablecer-contrasena");
  }
  async function resend() {
    if (!draft || wait || limitSeconds || busy) return;
    setBusy(true);
    const result = await authApi({ action: "recovery-resend", requestId: draft.requestId });
    setBusy(false);
    if (!result.ok) { alert(String(result.error ?? "No se pudo reenviar el código.")); if (result.retryAfter) setDraft({ ...draft, nextSendAt: Date.now() + Number(result.retryAfter) * 1000 }); return; }
    const next = { ...draft, expiresAt: Number(result.expiresAt), nextSendAt: Number(result.nextSendAt), requestsUsed: Number(result.requestsUsed), limitResetAt: Number(result.limitResetAt), devCode: typeof result.devCode === "string" ? result.devCode : undefined };
    setDraft(next); saveDraft(next); setCode(""); alert("Código enviado nuevamente.", "success");
  }
  return <><div className={styles.card}><h2 className={styles.cardTitle}>Verificar identidad</h2><p className={styles.cardSubtitle}>Ingresa el código de 6 dígitos enviado a tu correo registrado.</p>
    {!draft ? <><p className={styles.error}>Primero solicita la recuperación de contraseña.</p><Link className={styles.backLink} href="/recuperar-contrasena">Recuperar contraseña</Link></> : <form onSubmit={verify} noValidate>
      <label className={styles.label} htmlFor="verify-code">Código de verificación</label>
      <div className={styles.field}><input id="verify-code" className={`${styles.input} ${styles.codeInput}`} placeholder="Ingrese los 6 dígitos" value={code} maxLength={6} inputMode="numeric" autoComplete="one-time-code" onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}/></div>
      <p className={styles.hint}>El código vence a los 10 minutos y puede utilizarse una sola vez.</p>
      <p className={styles.hint}>Máximo 3 solicitudes por hora.</p>
      {draft.devCode && <p className={styles.devCode}>MODO DEMO — código de prueba: <strong>{draft.devCode}</strong> (sin envío de correo)</p>}
      {expired && <p className={styles.error}>El código venció. Solicita otro.</p>}
      <button className={styles.resendButton} type="button" disabled={!!wait || !!limitSeconds || busy} onClick={() => void resend()}>
        {limitSeconds ? `Reenvío disponible en ${formatDuration(limitSeconds)}` : wait ? `Reenviar código en ${formatDuration(wait)}` : "Reenviar código"}
      </button>
      <button className={styles.primaryButton} type="submit" disabled={busy || expired}>{busy ? "Verificando…" : "Verificar código"}</button>
      <Link className={styles.backLink} href="/login">Volver al inicio de sesión</Link>
    </form>}
  </div><Toast kind={kind} message={toast} onClose={() => setToast("")}/></>;
}
