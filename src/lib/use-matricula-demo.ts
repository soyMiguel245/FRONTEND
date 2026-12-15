"use client";
import {useAcademico} from "@/components/layout/AcademicProvider";
import type {MatriculaDemo} from "@/data/demo/matricula";

export function useMatriculaDemo(){
  const {datos,guardar}=useAcademico();
  return [datos.matricula,(valor:MatriculaDemo)=>guardar({accion:"matricula",valor})] as const;
}
