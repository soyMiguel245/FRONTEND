import {BUSQUEDA} from "./student-navigation";
import type {RoleId} from "./roles";
import type {IconName} from "../components/layout/Integrated";
export const secretary = [
  [
    "home",
    "Inicio",
    "home"
  ],
  [
    "students",
    "Gestión de estudiantes",
    "users"
  ],
  [
    "enroll",
    "Gestión de matrícula",
    "check"
  ],
  [
    "plans",
    "Planes de estudios",
    "book"
  ],
  [
    "records",
    "Registros académicos",
    "file"
  ],
  [
    "requests",
    "Trámites y documentos",
    "file"
  ],
  [
    "reports",
    "Reportes académicos",
    "chart"
  ],
  [
    "workflows",
    "Expedientes y solicitudes",
    "file"
  ],
  [
    "registry",
    "Seguimiento de REGISTRA",
    "file"
  ],
  [
    "profile",
    "Mi perfil",
    "profile"
  ]
] as const;

export const cash = [
  [
    "home",
    "Inicio",
    "home"
  ],
  [
    "movements",
    "Movimientos de caja",
    "wallet"
  ],
  [
    "operations",
    "Registro de operaciones",
    "file"
  ],
  [
    "payments",
    "Consulta de pagos",
    "check"
  ],
  [
    "reports",
    "Reportes de caja",
    "chart"
  ],
  [
    "workflows",
    "Expedientes y solicitudes",
    "file"
  ],
  [
    "profile",
    "Mi perfil",
    "profile"
  ]
] as const;

export const well = [
  [
    "home",
    "Inicio",
    "home"
  ],
  [
    "surveys",
    "Encuestas estudiantiles",
    "check"
  ],
  [
    "socio",
    "Información socioeconómica",
    "users"
  ],
  [
    "requirements",
    "Requisitos de bienestar",
    "file"
  ],
  [
    "reports",
    "Reportes",
    "chart"
  ],
  [
    "workflows",
    "Apoyo económico y consultas",
    "file"
  ],
  [
    "profile",
    "Mi perfil",
    "profile"
  ]
] as const;

export const teacher=[
  ["inicio","Inicio","home"],["carga","Carga académica","book"],
  ["horarios","Horarios y disponibilidad","cal"],["asistencia","Gestión de asistencia","check"],
  ["notas","Gestión de notas","file"],["recursos","Recursos académicos","book"],
  ["expedientes","Expedientes y solicitudes","file"],["perfil","Perfil del docente","profile"]
] as const;
export const academic=[
  ["inicio","Inicio","home"],["planes","Programas y planes de estudios","book"],["docentes","Gestión docente","users"],
  ["horarios","Horarios y ambientes","cal"],["seguimiento","Seguimiento académico","check"],["admision","Admisión","file"],
  ["reportes","Reportes","chart"],["expedientes","Expedientes y solicitudes","file"],["perfil","Mi perfil","profile"]
] as const;
export const director=[
  ["inicio","Inicio","home"],["institucional","Gestión institucional","book"],["matricula","Seguimiento de matrícula","check"],
  ["seguimiento","Seguimiento académico","chart"],["docentes","Información docente","users"],["reportes","Reportes institucionales","file"],
  ["resoluciones","Resoluciones y autorizaciones","file"],["perfil","Mi perfil","profile"]
] as const;

export type MenuNavItem = readonly [string,string,IconName];
export type MenuNavSection = {key:string;label:string;items:MenuNavItem[]};

const SECCIONES_NAVEGACION:Partial<Record<RoleId,readonly {key:string;label:string;items:readonly string[]}[]>>={
  teacher:[
    {key:"teaching",label:"Mi docencia",items:["carga","recursos"]},
    {key:"schedule",label:"Cursos y horarios",items:["horarios"]},
    {key:"evaluation",label:"Evaluación y asistencia",items:["asistencia","notas"]},
    {key:"cases",label:"Expedientes y trámites",items:["expedientes"]},
  ],
  academic:[
    {key:"planning",label:"Programación académica",items:["planes","docentes","horarios"]},
    {key:"admission",label:"Admisión",items:["admision"]},
    {key:"monitoring",label:"Seguimiento académico",items:["seguimiento","reportes","expedientes"]},
  ],
  director:[
    {key:"institution",label:"Gestión institucional",items:["institucional","docentes"]},
    {key:"monitoring",label:"Matrícula y seguimiento",items:["matricula","seguimiento"]},
    {key:"decisions",label:"Reportes y resoluciones",items:["reportes","resoluciones"]},
  ],
  secretary:[
    {key:"students",label:"Admisión y estudiantes",items:["students"]},
    {key:"academic",label:"Gestión académica",items:["plans","records"]},
    {key:"enrollment",label:"Matrículas y registro oficial",items:["enroll","registry"]},
    {key:"cases",label:"Trámites y reportes",items:["requests","workflows","reports"]},
  ],
  cash:[
    {key:"cash",label:"Caja y tesorería",items:["movements","operations","payments"]},
    {key:"cases",label:"Expedientes y reportes",items:["workflows","reports"]},
  ],
  well:[
    {key:"wellbeing",label:"Bienestar estudiantil",items:["surveys","socio","requirements"]},
    {key:"cases",label:"Apoyos y expedientes",items:["workflows","reports"]},
  ],
  admin:[
    {key:"access",label:"Usuarios y accesos",items:["usuarios","permisos"]},
    {key:"settings",label:"Configuración",items:["configuracion"]},
    {key:"security",label:"Seguridad y continuidad",items:["auditoria","respaldos"]},
  ],
};

export function agruparMenu(menu:readonly MenuNavItem[],rol:RoleId):MenuNavSection[] {
  const disponibles=new Map(menu.map(item=>[item[0],item]));
  const usados=new Set<string>();
  const secciones=(SECCIONES_NAVEGACION[rol]??[]).flatMap(seccion=>{
    const items=seccion.items.flatMap(key=>{
      const item=disponibles.get(key);
      if(!item)return [];
      usados.add(key);
      return [item];
    });
    return items.length?[{key:seccion.key,label:seccion.label,items}]:[];
  });
  const otros=menu.filter(([key])=>!usados.has(key)&&key!=="home"&&key!=="inicio"&&key!=="profile");
  return otros.length?[...secciones,{key:"other",label:"Otras opciones",items:otros}]:secciones;
}

export type RolMenu=Exclude<RoleId,"admin">;
export type ReglasMenu=Partial<Record<RolMenu,{rol?:string[];personas:Record<string,string[]>}>>;

export function opcionesMenu(rol:RolMenu){
  if(rol==="student") return BUSQUEDA;
  return {teacher,academic,director,secretary,cash,well}[rol].map(([key,label])=>({key,label}));
}

export function menusPermitidos(reglas:ReglasMenu|undefined,rol:RoleId,dni:string){
  if(rol==="admin") return null;
  const configuracion=reglas?.[rol];
  return configuracion?.personas[dni]??configuracion?.rol??null;
}
