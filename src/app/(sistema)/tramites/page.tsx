import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import Tramites from "@/components/estudiante/p1/Tramites";

export default function Page() {
  return <Suspense fallback={<p style={{padding:24}}>Cargando portal...</p>}><PortalServerP1><Tramites/></PortalServerP1></Suspense>;
}
