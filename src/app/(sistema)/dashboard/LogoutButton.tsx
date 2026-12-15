"use client";
import { useState } from "react";
import { cerrarSesion } from "@/lib/auth-client";

export default function LogoutButton() {
  const [error,setError] = useState("");
  return <>
    <button type="button" className="ac-action" onClick={async()=>setError(await cerrarSesion())}>Cerrar sesión</button>
    {error && <p role="alert">{error}</p>}
  </>;
}
