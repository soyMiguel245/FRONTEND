"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, formatDuration } from "@/lib/auth-client";
import { EyeIcon, LockIcon, ShieldIcon, UserIcon } from "@/components/auth/Icons";
import Toast from "@/components/auth/Toast";
import styles from "./login.module.css";

type Challenge = { challengeId: string; question: string };

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false); // Oculto al entrar, visible tras un fallo
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(0);

  const lockSeconds = Math.max(0, Math.ceil((lockedUntil - now) / 1000));

  const refreshChallenge = useCallback(async () => {
    setCaptcha("");
    setChallenge(null);
    try {
      const response = await fetch("/api/demo-auth", { cache: "no-store" });
      if (!response.ok) throw new Error();
      setChallenge((await response.json()) as Challenge);
    } catch {
      setToast("No se pudo obtener la verificación de seguridad.");
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      setNow(Date.now());
      const saved = Number(sessionStorage.getItem("micampus_demo_lock_until") || 0);
      if (saved > Date.now()) setLockedUntil(saved);
    }, 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(initial); clearInterval(timer); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || lockSeconds > 0) return;

    if (!username.trim() || !password) {
      const message = "Ingresa tu usuario y contraseña.";
      setError(message);
      setToast("Campo obligatorio. Completa usuario y contraseña.");
      return;
    }
    if (showCaptcha && (!captcha.trim() || !challenge)) {
      setError("Resuelve la verificación de seguridad.");
      return;
    }

    setError("");
    setBusy(true);
    const result = await authApi({
      action: "login", username: username.trim(), password,
      ...(showCaptcha ? { captcha, challengeId: challenge?.challengeId } : {}),
    });
    setBusy(false);

    if (result.ok) {
      sessionStorage.removeItem("micampus_demo_lock_until");
      router.push("/dashboard");
      router.refresh();
      return;
    }

    const message = String(result.error ?? "No se pudo iniciar sesión.");
    setError(message);
    setToast(message);

    if (result.retryAfter && message.includes("bloqueado")) {
      const until = Date.now() + Number(result.retryAfter) * 1000;
      setNow(Date.now());
      setLockedUntil(until);
      sessionStorage.setItem("micampus_demo_lock_until", String(until));
      return;
    }

    // La API exige el reto únicamente a partir del primer intento fallido.
    if (result.requireCaptcha === true) {
      setShowCaptcha(true);
      await refreshChallenge();
    }
  }

  function changeUsername(value: string) {
    setUsername(value);
    setError("");
    // El backend verifica la regla por usuario y la volverá a exigir si corresponde.
    setShowCaptcha(false);
    setCaptcha("");
    setChallenge(null);
  }

  return (
    <>
      <div className={styles.card}>
        {lockSeconds > 0 && (
          <div role="alert" className={styles.lockAlert}>
            <strong>Acceso bloqueado temporalmente durante 15 minutos.</strong>
            <span>Por seguridad, se han alcanzado cinco intentos fallidos.</span>
          </div>
        )}
        <form onSubmit={submit} noValidate>
          <label className={styles.label} htmlFor="username">Usuario</label>
          <div className={styles.field}>
            <UserIcon className={styles.fieldIcon}/>
            <input id="username" className={styles.input} placeholder="Ingrese su usuario"
              value={username} onChange={e => changeUsername(e.target.value)}
              autoComplete="username" disabled={lockSeconds > 0 || busy}/>
          </div>

          <label className={styles.label} htmlFor="password">Contraseña</label>
          <div className={styles.field}>
            <LockIcon className={styles.fieldIcon}/>
            <input id="password" className={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Ingrese su contraseña" value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password" disabled={lockSeconds > 0 || busy}/>
            <button type="button" className={styles.iconButton}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              onClick={() => setShowPassword(v => !v)}><EyeIcon/></button>
          </div>

          {error && lockSeconds === 0 && <p role="alert" className={styles.error}>ⓘ {error}</p>}

          {showCaptcha && lockSeconds === 0 && (
            <>
              <label className={styles.label} htmlFor="captcha">Verificación de seguridad</label>
              <div className={styles.captchaField}>
                <ShieldIcon/>
                <span>Resuelve para continuar:<br/><strong>{challenge?.question ?? "Cargando…"}</strong></span>
                <input id="captcha" aria-label="Respuesta de seguridad" inputMode="numeric"
                  value={captcha}
                  onChange={e => setCaptcha(e.target.value.replace(/[^\d]/g, "").slice(0, 3))}/>
                <button className={styles.iconButton} type="button"
                  aria-label="Cambiar verificación" onClick={() => void refreshChallenge()}>↻</button>
              </div>
            </>
          )}

          <div className={styles.linkRow}>
            <Link href="/recuperar-contrasena">ⓘ ¿Olvidaste tu contraseña?</Link>
          </div>

          {lockSeconds > 0 ? (
            <div className={styles.lockCountdown}>Intenta nuevamente en<br/>
              <strong>{formatDuration(lockSeconds)}</strong>
            </div>
          ) : (
            <button type="submit" className={styles.primaryButton}
              disabled={busy || (showCaptcha && !challenge)}>
              {busy ? "Validando…" : "Iniciar sesión   →"}
            </button>
          )}
        </form>
      </div>
      <Toast message={toast} onClose={() => setToast("")}/>
    </>
  );
}
