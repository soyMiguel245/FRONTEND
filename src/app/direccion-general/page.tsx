import { Suspense } from "react";
import GestionProvider from "@/components/layout/GestionProvider";
import { requirePortal } from "@/lib/portal-session";
import DireccionGeneral from "@/features/direccion-general/DireccionGeneral";
import "@/styles/integrado.css";
import "@/features/gestion/gestion.css";

async function Portal() {
  await requirePortal("director");
  return <GestionProvider><DireccionGeneral/></GestionProvider>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}