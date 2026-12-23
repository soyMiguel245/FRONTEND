import { Suspense } from "react";
import GestionProvider from "@/components/layout/GestionProvider";
import { requirePortal } from "@/lib/portal-session";
import Administrador from "@/features/administrador/Administrador";
import "@/styles/integrado.css";
import "@/features/gestion/gestion.css";

async function Portal() {
  await requirePortal("admin");
  return <GestionProvider><Administrador/></GestionProvider>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}