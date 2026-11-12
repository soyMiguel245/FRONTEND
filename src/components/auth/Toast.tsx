"use client";
import styles from "@/app/(auth)/login/login.module.css";
export default function Toast({ message, kind = "error", onClose }: { message: string; kind?: "error" | "success"; onClose: () => void }) {
  if (!message) return null;
  return <div role="alert" className={`${styles.toast} ${kind === "success" ? styles.toastSuccess : ""}`}>
    <span aria-hidden="true">{kind === "success" ? "✓" : "!"}</span>
    <span>{message}</span>
    <button onClick={onClose} aria-label="Cerrar aviso" type="button">×</button>
  </div>;
}
