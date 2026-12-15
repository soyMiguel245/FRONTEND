import Image from "next/image";
import type { ReactNode } from "react";
import styles from "@/app/(auth)/login/login.module.css";
export default function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className={styles.viewport}>
      <section className={styles.photoZone} aria-label="Fotografía institucional">
        <Image className={styles.photo} src="/images/login-instituto-uiux.jpg" alt="Patio y edificaciones del IESTP Pampas – Tayacaja" fill unoptimized sizes="(max-width: 720px) 100vw, 60vw" priority />
      </section>
      <section className={styles.rightZone}>
        <div className={styles.content}>
          <header className={styles.header}>
            <Image className={styles.logo} src="/images/micampus-logo.png" alt="MiCAMPUS" width={1150} height={350} priority />
            <h1 className={styles.appTitle}>Sistema de Matrículas</h1>
            <p className={styles.appSubtitle}>Ingresa con tu cuenta institucional</p>
          </header>
          {children}
          <footer className={styles.footer}>© 2026 MiCAMPUS - IESTP Pampas – Tayacaja</footer>
        </div>
      </section>
    </main>
  );
}
