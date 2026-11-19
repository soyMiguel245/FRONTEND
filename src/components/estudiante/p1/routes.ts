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
