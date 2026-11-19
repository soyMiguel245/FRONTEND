import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import PerfilEstudiante from "@/components/estudiante/p3/PerfilEstudiante";

export default function Page() {
  return <Suspense fallback={<p style={{ padding: 24 }}>Cargando portal...</p>}><PortalServerP1><PerfilEstudiante/></PortalServerP1></Suspense>;
}
