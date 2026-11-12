"use client";
import { useState } from "react";
import Toast from "@/components/auth/Toast";
export default function UpdatedNotice() {
  const [show, setShow] = useState(true);
  return show ? <Toast message="Tu contraseña se ha cambiado correctamente." kind="success" onClose={() => setShow(false)} /> : null;
}
