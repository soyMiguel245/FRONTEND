import { Suspense } from "react";
import GestionProvider from "@/components/layout/GestionProvider";
import { requirePortal } from "@/lib/portal-session";
import UnidadAcademica from "@/features/unidad-academica/UnidadAcademica";
import "@/styles/integrado.css";
import "@/features/gestion/gestion.css";

async function Portal() {
  await requirePortal("academic");
  return <GestionProvider><UnidadAcademica/></GestionProvider>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}