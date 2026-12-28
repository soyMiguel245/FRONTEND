/** Error de validación que el adaptador muestra tal cual al usuario. */
export class ErrorGestion extends Error {}
export function exigir(ok:unknown,msg="Revisa los datos enviados."):asserts ok {
  if(!ok) throw new ErrorGestion(msg);
}
