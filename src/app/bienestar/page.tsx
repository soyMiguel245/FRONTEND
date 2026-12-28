import { Suspense } from "react";
import { requirePortal } from "@/lib/portal-session";
import Bandeja from "@/features/gestion/Bandeja";
import { menu } from "@/features/bienestar/menu";
import css from "@/features/bienestar/bienestar.module.css";
import "@/styles/integrado.css";

async function Portal() {
  const session = await requirePortal("well");
  return (
    <div className={css.portal}>
      <Bandeja role="well" name={session.username} menu={menu}/>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}
