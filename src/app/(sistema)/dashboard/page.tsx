import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import Inicio from "@/components/estudiante/p1/Inicio";

export default function Page() {
  return <Suspense fallback={<p style={{padding:24}}>Cargando portal...</p>}><PortalServerP1><Inicio/></PortalServerP1></Suspense>;
}
