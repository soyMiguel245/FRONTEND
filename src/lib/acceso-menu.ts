import {menusPermitidos,type ReglasMenu} from "@/config/menus";
import type {RoleId} from "@/config/roles";
import type {Operacion} from "./academico";
import type {OperacionGestion} from "./gestion";

export function admiteMenu(menus:string[]|null,vista:string){
  return menus===null || menus.includes(vista)
    || (vista==="workflows" && menus.includes("requests"))
    || (vista==="movements" && menus.includes("operations"));
}

export function accesoAcademico(menus:string[]|null,rol:RoleId,accion:Operacion["accion"]){
  const expediente=rol==="student"?"tramites":"expedientes";
  const mapa:Record<Operacion["accion"],string>={
    documentosIngreso:"matricula",corregirMatricula:"matricula",matricula:"matricula",recibo:"matricula",
    asistencia:"asistencia",notas:"notas",material:"recursos",quitarMaterial:"recursos",
    disponibilidad:"horarios",retirar:"horarios",observacion:"horarios",contacto:"perfil",
    hogar:"perfil",personal:"perfil",lectura:"inicio",solicitud:expediente,subsanar:expediente,resolver:expediente,
  };
  return admiteMenu(menus,mapa[accion]);
}

export function accesoGestion(reglas:ReglasMenu|undefined,rol:RoleId,usuario:string,accion:OperacionGestion["accion"]){
  const accesos=menusPermitidos(reglas,rol,usuario);
  if(!accesos) return true;
  const mapa:Partial<Record<OperacionGestion["accion"],string>>={
    version:"planes",unidad:"planes",carga:"docentes",quitarCarga:"docentes",
    horario:"horarios",quitarHorario:"horarios",publicarHorarios:"horarios",
    responderObservacion:"docentes",revisarDocumento:"docentes",revisarRectificacion:"docentes",
    admision:"admision",comunicado:"inicio",perfil:"perfil",exportar:"reportes",
    atender:rol==="director"?"resoluciones":"expedientes"
  };
  return accesos.includes(mapa[accion]??"");
}
