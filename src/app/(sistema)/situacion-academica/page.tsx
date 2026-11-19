import { Suspense } from "react";
import PortalServerP1 from "@/components/estudiante/p1/PortalServerP1";
import SituacionAcademica from "@/components/estudiante/p1/SituacionAcademica";

export default function Page() {
  return <Suspense fallback={<p style={{padding:24}}>Cargando portal...</p>}><PortalServerP1><SituacionAcademica/></PortalServerP1></Suspense>;
}
