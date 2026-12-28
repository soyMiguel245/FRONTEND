import Image from "next/image";
import type { ReactNode } from "react";
import styles from "@/app/(auth)/login/login.module.css";
export default function AuthFrame({ children, title = "Sistema de Matrículas", subtitle = "Ingresa con tu cuenta institucional" }: { children: ReactNode; title?: string; subtitle?: string }) {
  return (
    <main className={styles.viewport}>
      <section className={styles.photoZone} aria-label="Fotografía institucional">
        <Image className={styles.photo} src="/images/login-instituto-uiux.jpg" alt="Patio y edificaciones del IESTP Pampas – Tayacaja" fill unoptimized sizes="(max-width: 570px) 1px, (max-width: 900px) 45vw, 55vw" priority />
      </section>
      <section className={styles.rightZone}>
        <div className={styles.content}>
          <header className={styles.header}>
            <Image className={styles.logo} src="/images/micampus-logo.png" alt="MiCAMPUS" width={1150} height={350} priority />
            <h1 className={styles.appTitle}>{title}</h1>
            <p className={styles.appSubtitle}>{subtitle}</p>
          </header>
          {children}
          <footer className={styles.footer}>© 2026 MiCAMPUS · IESTP Pampas – Tayacaja</footer>
        </div>
      </section>
    </main>
  );
}
