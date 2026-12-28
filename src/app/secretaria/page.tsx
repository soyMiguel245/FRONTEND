import { Suspense } from "react";
import { requirePortal } from "@/lib/portal-session";
import Bandeja from "@/features/gestion/Bandeja";
import { menu } from "@/features/secretaria/menu";
import css from "@/features/secretaria/secretaria.module.css";
import "@/styles/integrado.css";

async function Portal() {
  const session = await requirePortal("secretary");
  return (
    <div className={css.portal}>
      <Bandeja role="secretary" name={session.username} menu={menu}/>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}
