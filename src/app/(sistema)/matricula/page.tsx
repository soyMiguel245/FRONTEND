import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import MatriculaSeguimiento from "@/components/estudiante/p3/MatriculaSeguimiento";

export default function Page() {
  return <Suspense fallback={<p style={{ padding: 24 }}>Cargando portal...</p>}><PortalServerP1><MatriculaSeguimiento/></PortalServerP1></Suspense>;
}
