export const roles = {
  student: {label:"Estudiante", home:"/dashboard", permissions:["enroll.request","payment.submit","case.create","case.correct","grade.read","profile.edit","student.profile.edit"]},
  teacher: {label:"Docente", home:"/docente", permissions:["case.create","case.correct","grade.draft","grade.close","attendance.edit","case.respond","schedule.propose","resource.edit","profile.edit","teacher.contact.edit"]},
  secretary: {label:"Secretaría Académica",home:"/secretaria",permissions:["case.review","grade.publish","enroll.confirm"]},
  cash: {label:"Caja / Tesorería",home:"/caja",permissions:["case.review","payment.verify"]},
  well: {label:"Bienestar Estudiantil",home:"/bienestar",permissions:["case.review","survey.review"]},
  academic: {label:"Unidad Académica",home:null,permissions:[]},
  director: {label:"Dirección General",home:null,permissions:[]},
  admin: {label:"Administrador / TIC",home:null,permissions:[]}
} as const;
export type RoleId=keyof typeof roles;
export type ActiveRole = {[R in RoleId]: typeof roles[R]["home"] extends string ? R : never}[RoleId];
export function permitted(role:RoleId,action:string) {
  return roles[role].permissions.some(permission=>permission===action);
}
