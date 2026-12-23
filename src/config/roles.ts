export const roles = {
  student: {label:"Estudiante", home:"/dashboard", permissions:["enroll.request","payment.submit","case.create","case.correct","grade.read","profile.edit","student.profile.edit"]},
  teacher: {label:"Docente", home:"/docente", permissions:["case.create","case.correct","grade.draft","grade.close","attendance.edit","case.respond","schedule.propose","resource.edit","profile.edit","teacher.contact.edit"]},
  secretary: {label:"Secretaría Académica",home:"/secretaria",permissions:["case.review","grade.publish","enroll.confirm"]},
  cash: {label:"Caja / Tesorería",home:"/caja",permissions:["case.review","payment.verify"]},
  well: {label:"Bienestar Estudiantil",home:"/bienestar",permissions:["case.review","survey.review"]},
  academic: {label:"Unidad Académica",home:"/unidad-academica",permissions:["plan.edit","load.assign","schedule.edit","schedule.publish","teacher.review","admission.edit","announcement.publish","case.attend","report.read","profile.edit"]},
  director: {label:"Dirección General",home:"/direccion-general",permissions:["case.attend","case.resolve","report.read","profile.edit"]},
  admin: {label:"Administrador / TIC",home:"/administrador",permissions:["account.manage","settings.edit","audit.read","backup.export","profile.edit"]}
} as const;
export type RoleId=keyof typeof roles;
export type ActiveRole = {[R in RoleId]: typeof roles[R]["home"] extends string ? R : never}[RoleId];
export function permitted(role:RoleId,action:string) {
  return roles[role].permissions.some(permission=>permission===action);
}
export function rolActivo(valor:string):valor is ActiveRole {
  return Object.hasOwn(roles,valor) && roles[valor as RoleId].home!==null;
}