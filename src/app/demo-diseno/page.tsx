import { notFound } from "next/navigation";
import "@/styles/micampus.css";
import MiCampus from "@/features/micampus/MiCampus";

/** Prototipo visual de los diseñadores, separado del portal autenticado. */
export default function DemoDisenoPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <MiCampus />;
}
