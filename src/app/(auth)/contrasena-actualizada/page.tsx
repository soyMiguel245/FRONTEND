import UpdatedNotice from "./UpdatedNotice";
import Link from "next/link";
import AuthFrame from "@/components/auth/AuthFrame";
import styles from "@/app/(auth)/login/login.module.css";
export default function UpdatedPage() { return <AuthFrame><div className={styles.card}><h2 className={styles.cardTitle}>Contraseña actualizada</h2><p className={styles.cardSubtitle}>Tu contraseña se ha cambiado correctamente. Ya puedes iniciar sesión.</p><Link className={styles.primaryLink} href="/login">Volver al inicio de sesión</Link></div><UpdatedNotice/></AuthFrame>; }
