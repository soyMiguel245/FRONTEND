'use client';

import { useState, FormEvent } from 'react';
import Image from 'next/image';
import styles from './login.module.css';

export default function LoginForm() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!usuario.trim() || !password.trim()) {
      setError('Ingresa tu usuario y contraseña.');
      return;
    }

    // TODO: reemplazar por la lógica de autenticación del Programador 1
    console.log({ usuario, password });
  };

  const hayError = Boolean(error);

  return (
    <section className={styles.formularioZona}>
      <div className={styles.panel}>
        <Image
          className={styles.logo}
          src="/logo.png"
          alt="MiCAMPUS"
          width={310}
          height={90}
          priority
        />

        <h1 className={styles.titulo}>Bienvenido</h1>
        <p className={styles.subtitulo}>Ingresa tus credenciales para continuar</p>

        <form className={styles.tarjeta} onSubmit={handleSubmit} noValidate>
          <label className={styles.etiqueta} htmlFor="usuario">
            Usuario
          </label>
          <div className={`${styles.campo} ${hayError ? styles.campoError : ''}`}>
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
              id="usuario"
              className={styles.input}
              type="text"
              placeholder="Código o correo institucional"
              autoComplete="username"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <label className={styles.etiqueta} htmlFor="password">
            Contraseña
          </label>
          <div className={`${styles.campo} ${hayError ? styles.campoError : ''}`}>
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
              id="password"
              className={styles.input}
              type={mostrar ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className={styles.ojo}
              onClick={() => setMostrar((v) => !v)}
              aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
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
            Ingresar <span aria-hidden="true">→</span>
          </button>

          <p className={styles.aviso}>
            Acceso exclusivo para la comunidad institucional.
          </p>
        </form>

        <p className={styles.pie}>© 2026 MiCAMPUS</p>
      </div>
    </section>
  );
}