import AcademicProvider from "@/components/layout/AcademicProvider";
import { Suspense } from "react";
import { requirePortal } from "@/lib/portal-session";
import Docente from "@/features/docente/Docente";
import "@/styles/integrado.css";

async function Portal() {
  const session = await requirePortal("teacher");
  return <AcademicProvider><Docente username={session.username}/></AcademicProvider>;
}

export default function Page() {
  return <Suspense fallback={<p role="status">Cargando portal...</p>}><Portal/></Suspense>;
}
