import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import CursosHorarios from "@/components/estudiante/p2/CursosHorarios";

export default function Page() {
  return <Suspense fallback={<p style={{ padding: 24 }}>Cargando portal...</p>}><PortalServerP1><CursosHorarios/></PortalServerP1></Suspense>;
}
