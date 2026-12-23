import { CATALOGO } from "./gestion";

// La consulta de Secretaría usa el mismo catálogo que Unidad y Dirección.
export const catalogoAreas: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = CATALOGO;
