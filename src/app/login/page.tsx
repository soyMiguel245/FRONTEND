
import Image from "next/image";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={styles.viewport}>
      <div className={styles.marco}>

        {/* Fotografía del instituto */}
        <section className={styles.fotoZona}>
          <Image
            src="/images/login-instituto.png"
            alt="Instalaciones del IESTP Pampas"
            width={993}
            height={931}
            priority
            className={styles.foto}
          />
        </section>

        {/* Panel derecho */}
        <section className={styles.formularioZona}>
          <div className={styles.panel}>

            {/* Logo MiCAMPUS */}
            <Image
              src="/images/micampus-logo.png"
              alt="MiCAMPUS"
              width={310}
              height={100}
              priority
              style={{
                width: "300px",
                maxWidth: "100%",
                height: "auto",
              }}
              className={styles.logo}
            />

            <h1 className={styles.titulo}>
              Sistema de Matrículas
            </h1>

            <p className={styles.subtitulo}>
              Ingresa con tu cuenta institucional
            </p>

            <LoginForm />

            <footer className={styles.pie}>
              © 2026 MiCAMPUS - IESTP Pampas - Tayacaja
            </footer>

          </div>
        </section>

      </div>
    </main>
  );
}
