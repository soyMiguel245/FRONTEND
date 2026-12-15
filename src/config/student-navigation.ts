export const RUTAS: Record<string, string> = {
  inicio: "/dashboard", situacion: "/situacion-academica",
  matricula: "/matricula", oferta: "/cursos-horarios",
  plan: "/plan-estudios", notas: "/notas-historial",
  tramites: "/tramites", perfil: "/perfil",
};
export const ANCLAS: Record<string, string[]> = {
  situacion:["informacion","requisitos"],
  tramites:["nuevo","historial"],
  matricula:["proceso","pagos","bienestar","seguimiento"],
  oferta:["unidades","horarios"],
  plan:["itinerario","unidades"],
  notas:["boleta","historial"],
  perfil:["datos","contrasena"],
};
export const BUSQUEDA = [
  {key:"inicio",label:"Inicio"},{key:"situacion",label:"Situación académica"},
  {key:"matricula",label:"Mi matrícula"},{key:"oferta",label:"Cursos y horarios"},
  {key:"plan",label:"Plan de estudios"},{key:"notas",label:"Notas e historial académico"},
  {key:"tramites",label:"Mis trámites"},{key:"perfil",label:"Perfil del estudiante"},
];

export const SUBMENUS: Record<string, string[]> = {
  situacion: ["Información académica", "Estado de requisitos"],
  matricula: ["Realizar matrícula", "Consulta de pagos", "Encuesta de Bienestar", "Historial de matrículas"],
  oferta: ["Buscar unidades didácticas", "Horarios y docentes"],
  plan: ["Plan de estudios", "Cursos"],
  notas: ["Boleta de notas", "Historial académico"],
  tramites: ["Nuevo trámite", "Historial de trámites"],
  perfil: ["Datos personales y socioeconómicos", "Cambiar contraseña"],
};

export const DESTINOS_BUSQUEDA = [
  ...BUSQUEDA.map(item => ({ ...item, sub: 0 })),
  ...Object.entries(SUBMENUS).flatMap(([key, opciones]) => opciones.map((label, sub) => ({ key, sub, label }))),
];

export const GRUPOS = [
  ["situacion","Situación académica"],
  ["matricula","Mi matrícula"],
  ["plan","Formación académica"],
  ["notas","Notas e historial académico"],
  ["tramites","Mis trámites"],
  ["perfil","Perfil del estudiante"]
] as const;
export function opciones(grupo:string) {
  const items=SUBMENUS[grupo].map((label,sub)=>({label,sub,key:grupo}));
  if(grupo==="plan") items.push({key:"oferta",sub:1,label:"Horarios y docentes"});
  return items;
}

export const DESCRIPCIONES: Record<string, string> = {
  "Información académica": "Consulta tu información y situación académica registrada.",
  "Estado de requisitos": "Revisa las condiciones académicas y administrativas para matricularte.",
  "Realizar matrícula": "Selecciona tus cursos, revisa los créditos y presenta tu solicitud de matrícula.",
  "Consulta de pagos": "Consulta la información de pagos vinculada al proceso de matrícula.",
  "Encuesta de Bienestar": "Revisa la encuesta institucional de Bienestar Estudiantil.",
  "Historial de matrículas": "Consulta el historial de tus matrículas.",
  "Plan de estudios": "Consulta la estructura curricular del plan de estudios por ciclos.",
  "Cursos": "Consulta la condición de cada curso.",
  "Horarios y docentes": "Consulta el horario general y los horarios de ciclos anteriores.",
  "Boleta de notas": "Consulta las boletas de los ciclos culminados.",
  "Historial académico": "Revisa tu historial de periodos académicos.",
  "Nuevo trámite": "Completa el FUT o una solicitud académica en un único formulario.",
  "Historial de trámites": "Consulta los trámites registrados de los ciclos I al IV.",
  "Datos personales y socioeconómicos": "Consulta tu información personal, académica, de contacto y socioeconómica.",
  "Cambiar contraseña": "Gestiona el cambio de contraseña de tu cuenta."
};
