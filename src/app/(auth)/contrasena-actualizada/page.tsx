import UpdatedNotice from "./UpdatedNotice";
import Link from "next/link";
import AuthFrame from "@/components/auth/AuthFrame";
import styles from "@/app/(auth)/login/login.module.css";
export default function UpdatedPage() { return <AuthFrame title="Contraseña actualizada" subtitle="Tu contraseña se ha cambiado correctamente. Ya puedes iniciar sesión."><div className={styles.card}><Link className={styles.primaryLink} href="/login">Volver al inicio de sesión</Link></div><UpdatedNotice/></AuthFrame>; }
