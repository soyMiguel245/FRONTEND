import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import PlanEstudios from "@/components/estudiante/p2/PlanEstudios";

export default function Page() {
  return <Suspense fallback={<p style={{ padding: 24 }}>Cargando portal...</p>}><PortalServerP1><PlanEstudios/></PortalServerP1></Suspense>;
}
