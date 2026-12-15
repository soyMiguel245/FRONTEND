"use client";

import { DESCRIPCIONES } from "@/config/student-navigation";
import { createContext, useContext } from "react";

export const PortalPanelTitle = createContext<string | undefined>(undefined);

export default function PortalSectionIntro({ title, description }: { title: string; description: string }) {
  const panelTitle = useContext(PortalPanelTitle);
  return <div className="mc-section-intro">
    <h1 className="ac-heading">{panelTitle ?? title}</h1>
    <p className="ac-lead">{DESCRIPCIONES[panelTitle ?? title] ?? description}</p>
  </div>;
}
