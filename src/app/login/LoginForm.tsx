"use client";

import { useState, FormEvent } from "react";
import styles from "./login.module.css";

export default function LoginForm() {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [error, setError] = useState("");

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!usuario.trim() || !password.trim()) {
      setError("Ingresa tu usuario y contraseña.");
      return;
    }

    // Pendiente: conexión real con el backend
  };

  const claseCampo = `${styles.campo} ${error ? styles.campoError : ""}`;

  return (
    <form className={styles.tarjeta} onSubmit={enviar} noValidate>
      <label className={styles.etiqueta} htmlFor="usuario">
        Usuario
      </label>
      <div className={claseCampo}>
        <svg
          className={styles.icono}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
        </svg>
        <input
          className={styles.input}
          id="usuario"
          name="usuario"
          type="text"
          placeholder="Ingresa tu usuario"
          autoComplete="username"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
        />
      </div>

      <label className={styles.etiqueta} htmlFor="password">
        Contraseña
      </label>
      <div className={claseCampo}>
        <svg
          className={styles.icono}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <input
          className={styles.input}
          id="password"
          name="password"
          type={mostrar ? "text" : "password"}
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          className={styles.ojo}
          onClick={() => setMostrar((v) => !v)}
          aria-label={mostrar ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.recuperar}>
        <button type="button" className={styles.enlace}>
          ¿Olvidaste tu contraseña?
        </button>
      </div>

      <button type="submit" className={styles.boton}>
        Iniciar sesión <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}