export const RUTAS: Record<string, string> = {
  inicio: "/dashboard", situacion: "/situacion-academica",
  matricula: "/matricula", oferta: "/cursos-horarios",
  plan: "/plan-estudios", notas: "/notas-historial",
  tramites: "/tramites", perfil: "/perfil",
};
export const ANCLAS: Record<string, string[]> = {
  inicio:["","servicios","comunicados"],
  situacion:["informacion","requisitos"],
  tramites:["nuevo","historial"],
  matricula:["proceso","pagos","bienestar","seguimiento"],
  oferta:["unidades","horarios"],
  plan:["itinerario","unidades"],
  notas:["boleta","historial","asistencia"],
  perfil:["datos","contrasena"],
};
export const BUSQUEDA = [
  {key:"inicio",label:"Inicio"},{key:"situacion",label:"Situación académica"},
  {key:"matricula",label:"Mi matrícula"},{key:"oferta",label:"Cursos y horarios"},
  {key:"plan",label:"Plan de estudios"},{key:"notas",label:"Notas e historial académico"},
  {key:"tramites",label:"Mis trámites"},{key:"perfil",label:"Perfil del estudiante"},
];

export const SUBMENUS: Record<string, string[]> = {
  inicio:["Inicio","Servicios institucionales","Comunicados académicos"],
  situacion: ["Información académica", "Estado de requisitos"],
  matricula: ["Realizar matrícula", "Consulta de pagos", "Encuesta de Bienestar", "Historial de matrículas"],
  oferta: ["Buscar unidades didácticas", "Horarios y docentes"],
  plan: ["Plan de estudios", "Cursos"],
  notas: ["Boleta de notas", "Historial académico","Asistencia y alertas"],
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
  if(grupo==="plan") items.push({key:"oferta",sub:0,label:"Buscar unidades didácticas"},{key:"oferta",sub:1,label:"Horarios y docentes"});
  return items;
}

export const DESCRIPCIONES: Record<string, string> = {
  "Información académica": "Consulta tu trayectoria académica, créditos y unidades didácticas por periodo.",
  "Estado de requisitos": "Verifica las condiciones para realizar tu matrícula.",
  "Realizar matrícula": "Selecciona tus cursos, revisa los créditos y presenta tu solicitud de matrícula.",
  "Consulta de pagos": "Consulta las obligaciones y los pagos presenciales registrados.",
  "Encuesta de Bienestar": "Revisa la encuesta institucional de Bienestar Estudiantil.",
  "Historial de matrículas": "Consulta tus fichas de matrícula y su registro oficial.",
  "Plan de estudios": "Consulta la estructura curricular del plan de estudios por ciclos.",
  "Cursos": "Consulta la condición de cada curso.",
  "Horarios y docentes": "Consulta el horario general y los horarios de ciclos anteriores.",
  "Asistencia y alertas":"Consulta tus sesiones, faltas y justificaciones por unidad didáctica.",
  "Boleta de notas": "Consulta las boletas de los ciclos culminados.",
  "Historial académico": "Revisa tu historial de periodos académicos.",
  "Nuevo trámite": "Completa el FUT o una solicitud académica en un único formulario.",
  "Historial de trámites": "Consulta el seguimiento de las solicitudes registradas.",
  "Datos personales y socioeconómicos": "Consulta tu información personal, académica, de contacto y socioeconómica.",
  "Cambiar contraseña": "Gestiona el cambio de contraseña de tu cuenta."
};
