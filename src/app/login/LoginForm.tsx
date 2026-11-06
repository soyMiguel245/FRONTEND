
"use client";

import type { FormEvent } from "react";
import styles from "./login.module.css";

export default function LoginForm() {
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // La autenticación se implementará posteriormente.
  }

  return (
    <form onSubmit={enviar} className={styles.tarjeta}>
      {/* Usuario */}
      <label htmlFor="usuario" className={styles.etiqueta}>
        Usuario
      </label>

      <div className={styles.campo}>
        <svg
          className={styles.icono}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
        </svg>

        <input
          id="usuario"
          name="usuario"
          type="text"
          placeholder="Ingrese su usuario"
          autoComplete="username"
          className={styles.input}
        />
      </div>

      {/* Contraseña */}
      <label htmlFor="password" className={styles.etiqueta}>
        Contraseña
      </label>

      <div className={styles.campo}>
        <svg
          className={styles.icono}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>

        <input
          id="password"
          name="password"
          type="password"
          placeholder="Ingrese su contraseña"
          autoComplete="current-password"
          className={styles.input}
        />

        <span className={styles.ojo} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </span>
      </div>

      {/* Recuperar contraseña */}
      <div className={styles.recuperar}>
        <span className={styles.enlace}>
          ⓘ ¿Olvidaste tu contraseña?
        </span>
      </div>

      {/* Iniciar sesión */}
      <button type="submit" className={styles.boton}>
        Iniciar sesión
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
