import { Suspense, type ReactNode } from "react";
import ProtectedStudentPortal from "@/components/layout/ProtectedStudentPortal";
import styles from "@/components/layout/portal-loading.module.css";
import "@/styles/portal.css";

export default function StudentAreaLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={<div className={styles.loading} role="status">Cargando portal...</div>}>
      <ProtectedStudentPortal>{children}</ProtectedStudentPortal>
    </Suspense>
  );
}
