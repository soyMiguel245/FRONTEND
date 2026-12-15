// La referencia inicia sin matrículas docentes. Las pruebas de escritura usan el escenario poblado.
export const conRegistros = process.env.NEXT_PUBLIC_DEMO_CON_REGISTROS === "1";

export function periodoVisible(periodo: string) {
  return periodo.replace(/-II$/, "-2").replace(/-I$/, "-1");
}
