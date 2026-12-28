"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { roles, rolActivo } from "@/config/roles";
import { authApi, fetchAuthChallenge, limpiarDatosDemo, formatDuration, type Challenge } from "@/lib/auth-client";
import { EyeIcon, LockIcon, ShieldIcon, UserIcon } from "@/components/auth/Icons";
import AuthFrame from "@/components/auth/AuthFrame";
import FichaAdmision from "@/components/auth/FichaAdmision";
import Toast from "@/components/auth/Toast";
import styles from "./login.module.css";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false); // Oculto al entrar, visible desde el tercer fallo
  const [busy, setBusy] = useState(false);
  const [admision, setAdmision] = useState(false);
  const [toast, setToast] = useState("");
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(0);

  const lockSeconds = Math.max(0, Math.ceil((lockedUntil - now) / 1000));

  const refreshChallenge = useCallback(async () => {
    setCaptcha("");
    setChallenge(null);
    try {
      setChallenge(await fetchAuthChallenge());
    } catch (error) {
      setToast(error instanceof Error ? error.message : "No se pudo obtener la verificación de seguridad.");
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      setNow(Date.now());
    }, 0);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearTimeout(initial); clearInterval(timer); };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || lockSeconds > 0) return;

    // El gestor de contraseñas puede rellenar los campos sin emitir onChange.
    const fields = new FormData(event.currentTarget);
    const username = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!username || !password) {
      setToast("Campo obligatorio. Completa usuario y contraseña.");
      return;
    }
    if (showCaptcha && (!captcha.trim() || !challenge)) {
      setToast("Resuelve la verificación de seguridad.");
      return;
    }

    setToast("");
    setBusy(true);
    const result = await authApi({
      action: "login", username, password,
      ...(showCaptcha ? { captcha, challengeId: challenge?.challengeId } : {}),
    });
    setBusy(false);

    if (result.ok) {
      limpiarDatosDemo();
      if(!result.role || !rolActivo(result.role)) return setToast("Rol no habilitado.");
      router.replace(roles[result.role].home);
      router.refresh();
      return;
    }

    const message = String(result.error ?? "No se pudo iniciar sesión.");

    setToast(result.remaining === undefined ? message :
      `${message} ${result.remaining === 1 ? "Queda 1 intento" : `Quedan ${result.remaining} intentos`} antes del bloqueo.`);

    if (result.retryAfter && message.includes("bloqueado")) {
      const until = Date.now() + Number(result.retryAfter) * 1000;
      setNow(Date.now());
      setLockedUntil(until);
      return;
    }

    // La API exige el reto únicamente a partir del tercer intento fallido.
    if (result.requireCaptcha === true) {
      setShowCaptcha(true);
      await refreshChallenge();
    }
  }

  function changeUsername() {
    setLockedUntil(0);
    setToast("");
    // El backend verifica la regla por usuario y la volverá a exigir si corresponde.
    setShowCaptcha(false);
    setCaptcha("");
    setChallenge(null);
  }

  if (admision) return <FichaAdmision volver={() => setAdmision(false)}/>;
  return (
    <AuthFrame>
      <div className={styles.card}>
        {lockSeconds > 0 && (
          <div role="alert" className={styles.lockAlert}>
            <strong>Acceso bloqueado temporalmente durante 15 minutos.</strong>
            <span>Por seguridad, se han alcanzado cinco intentos fallidos.</span>
          </div>
        )}
        <form method="post" onSubmit={submit} noValidate>
          <label className={styles.label} htmlFor="username">Usuario</label>
          <div className={styles.field}>
            <UserIcon className={styles.fieldIcon}/>
            <input id="username" className={styles.input} placeholder="Ingrese su usuario"
              name="username" onChange={changeUsername}
              autoComplete="username" disabled={busy}/>
          </div>

          <label className={styles.label} htmlFor="password">Contraseña</label>
          <div className={styles.field}>
            <LockIcon className={styles.fieldIcon}/>
            <input id="password" className={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Ingrese su contraseña" name="password"
              onChange={() => setToast("")}
              autoComplete="current-password" disabled={lockSeconds > 0 || busy}/>
            <button type="button" className={styles.iconButton}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              onClick={() => setShowPassword(v => !v)}><EyeIcon/></button>
          </div>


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
            <Link href="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
          </div>

          {lockSeconds > 0 ? (
            <div className={styles.lockCountdown}>Intenta nuevamente en<br/>
              <strong>{formatDuration(lockSeconds)}</strong>
            </div>
          ) : (
            <button type="submit" className={styles.primaryButton}
              disabled={busy || (showCaptcha && !challenge)}>
              {busy ? "Validando…" : "Iniciar sesión"}
            </button>
          )}
        </form>
        <div className={styles.admission}>¿Deseas estudiar en nuestro instituto?
          {process.env.NODE_ENV === "development" ?
            <button type="button" onClick={()=>{setShowPassword(false);setAdmision(true);window.scrollTo(0,0)}}>Ficha de admisión</button> :
            <details><summary>Ficha de admisión</summary>La convocatoria está pendiente de integración.</details>}
        </div>
      </div>
      {process.env.NODE_ENV === "development" && <div className={styles.designPreview}>
        <Link href="/demo-diseno" target="_blank" rel="noopener noreferrer">Ver prototipo de diseño (demo)</Link>
      </div>}
      <Toast message={toast} onClose={() => setToast("")}/>
    </AuthFrame>
  );
}
