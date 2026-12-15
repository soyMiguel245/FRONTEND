"use client";

import { useId, useRef, type ReactNode } from "react";

export function PortalDialog({label, title = label, children, primary = false}: {
  label: string;
  title?: string;
  children: ReactNode;
  primary?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  return <>
    <button type="button" className={primary ? "mi-btn" : "mi-btn secondary"}
      onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog className="mi-roster" ref={dialog} aria-labelledby={heading}>
      <h2 id={heading}>{title}</h2>
      {children}
      <form method="dialog" className="mi-actions"><button className="mi-btn secondary">Cerrar</button></form>
    </dialog>
  </>;
}
