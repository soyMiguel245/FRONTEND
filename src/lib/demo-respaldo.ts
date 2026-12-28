import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { conRegistros } from "@/data/demo/escenario";
import type { DatosPortal } from "./academico";
import type { DatosGestionDemo } from "./demo-gestion";
import type { Libro } from "./gestion";

const FORMATO = "MiCAMPUS-V9-1";
const CIFRADO = "AES-256-GCM";
const DERIVACION = "scrypt";
const VERSION_INTERNA = 1;
const MAX_ARCHIVO = 5 * 1024 * 1024;
const MAX_ADJUNTOS = 100 * 1024 * 1024;
const MAX_CONTENIDO = 140 * 1024 * 1024;

type ArchivoRespaldo = {
  id: string;
  nombre: string;
  tipo: string;
  contenido: string;
};
type PortalRespaldo = {
  idCuenta: string;
  datos: DatosPortal;
  archivos: ArchivoRespaldo[];
};
type EstadoRespaldo = {
  version: typeof VERSION_INTERNA;
  escenario: "true" | "false";
  generado: string;
  gestion: DatosGestionDemo;
  libro: Libro | null;
  portales: PortalRespaldo[];
};
export type RestauracionDemo = {
  gestion: DatosGestionDemo;
  libro: Libro;
  portales: PortalRespaldo[];
};
type CopiaCifrada = {
  formato: typeof FORMATO;
  cifrado: typeof CIFRADO;
  derivacion: typeof DERIVACION;
  sal: string;
  nonce: string;
  etiqueta: string;
  contenido: string;
  sello: string;
};
type CuentaPortal = { datos: DatosPortal; archivos: Map<string, File> };

declare global {
  var campusCuentas: Map<string, CuentaPortal> | undefined;
  var libroCampus: Libro | undefined;
  var micampusDemoBackupSecret: Buffer | undefined;
}

export class ErrorRespaldo extends Error {}

function registro(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numeroEntero(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function validarGestion(value: unknown): value is DatosGestionDemo {
  if (!registro(value) || !numeroEntero(value.version)) return false;
  const listas = [
    "periodos", "cuentas", "horarios", "cargas", "versiones", "observaciones",
    "rectificaciones", "ingresantes", "comunicados", "expedientes", "auditoria",
  ];
  if (listas.some((key) => !Array.isArray(value[key]))) return false;
  return registro(value.unidades) &&
    registro(value.revision) &&
    registro(value.admision) &&
    typeof value.admision.fechas === "string" &&
    typeof value.admision.instrucciones === "string" &&
    typeof value.admision.abierta === "boolean" &&
    registro(value.configuracion) &&
    typeof value.configuracion.institucion === "string" &&
    typeof value.configuracion.sigaest === "string" &&
    registro(value.perfiles) &&
    registro(value.docente) &&
    Array.isArray(value.docente.documentos);
}

function validarPortal(value: unknown): value is DatosPortal {
  return registro(value) &&
    numeroEntero(value.version) &&
    registro(value.matricula) &&
    registro(value.actas) &&
    Array.isArray(value.sesiones) &&
    Array.isArray(value.franjas) &&
    Array.isArray(value.observaciones) &&
    Array.isArray(value.recursos) &&
    Array.isArray(value.casos) &&
    Array.isArray(value.leidos) &&
    Array.isArray(value.recibos);
}

function validarLibro(value: unknown): value is Libro {
  if (!registro(value) || !numeroEntero(value.version) || !Array.isArray(value.movimientos)) return false;
  return ["jornadas", "exoneraciones", "pagosTramite", "ingresantes", "registros", "acuses"]
    .every((key) => value[key] === undefined || Array.isArray(value[key])) &&
    (value.perfiles === undefined || registro(value.perfiles));
}

function validarArbol(value: unknown, activos = new WeakSet<object>()) {
  if (value === null || value === undefined || typeof value === "string" || typeof value === "boolean") return;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new ErrorRespaldo("El respaldo contiene un número inválido.");
    return;
  }
  if (typeof value !== "object") throw new ErrorRespaldo("El respaldo contiene datos no serializables.");
  if (activos.has(value)) throw new ErrorRespaldo("El respaldo contiene una referencia circular.");
  activos.add(value);
  if (Array.isArray(value)) {
    for (const item of value) validarArbol(item, activos);
  } else {
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
      throw new ErrorRespaldo("El respaldo contiene una estructura no permitida.");
    for (const [key, item] of Object.entries(value)) {
      const nombre = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (/^(?:password|passwd|passphrase|secret|otp|token|authorization|cookie|micampussession|authsessions?|session(?:s|id)?|clave|credencial)/.test(nombre) ||
        /token$/.test(nombre))
        throw new ErrorRespaldo("El respaldo no puede contener credenciales ni sesiones.");
      validarArbol(item, activos);
    }
  }
  activos.delete(value);
}

function claveMaestra() {
  const configurada = process.env.MICAMPUS_BACKUP_KEY;
  if (configurada?.trim()) {
    if (configurada.length < 32)
      throw new ErrorRespaldo("MICAMPUS_BACKUP_KEY debe tener al menos 32 caracteres.");
    return Buffer.from(configurada, "utf8");
  }
  // Sin clave persistente, las copias solo se recuperan mientras viva este proceso.
  return globalThis.micampusDemoBackupSecret ??= randomBytes(32);
}

function derivarClave(sal: Buffer, maestra: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(maestra, sal, 64, { N: 16_384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

function selloPara(copia: Omit<CopiaCifrada, "sello">, clave: Buffer) {
  const hmac = createHmac("sha256", clave.subarray(32));
  for (const campo of [copia.formato, copia.cifrado, copia.derivacion, copia.sal, copia.nonce, copia.etiqueta, copia.contenido]) {
    hmac.update(campo);
    hmac.update("\0");
  }
  return hmac.digest().subarray(0, 16).toString("hex");
}

function decodificarBase64(value: unknown, longitud?: number) {
  if (typeof value !== "string" || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value))
    throw new ErrorRespaldo("El respaldo tiene un formato inválido.");
  const bytes = Buffer.from(value, "base64");
  if (bytes.toString("base64") !== value || (longitud !== undefined && bytes.length !== longitud))
    throw new ErrorRespaldo("El respaldo tiene un formato inválido.");
  return bytes;
}

async function capturar(gestion: DatosGestionDemo): Promise<EstadoRespaldo> {
  if (!validarGestion(gestion)) throw new ErrorRespaldo("Los datos de gestión no tienen una estructura válida.");
  const escenario: EstadoRespaldo["escenario"] = conRegistros ? "true" : "false";
  const portales: PortalRespaldo[] = [];
  let bytesAdjuntos = 0;
  for (const [clave, cuenta] of globalThis.campusCuentas ?? []) {
    if (!clave.endsWith(":" + escenario)) continue;
    if (!/^(?:student|teacher):[^:]{1,120}:(?:true|false)$/.test(clave) ||
      !validarPortal(cuenta.datos) || !(cuenta.archivos instanceof Map))
      throw new ErrorRespaldo("Un portal demo no tiene una estructura válida.");
    const archivos: ArchivoRespaldo[] = [];
    for (const [id, archivo] of cuenta.archivos) {
      if (!(archivo instanceof File) || !id || id.length > 120 || !archivo.size ||
        archivo.size > MAX_ARCHIVO || archivo.name.length > 160 || archivo.type.length > 120)
        throw new ErrorRespaldo("Un adjunto del portal no es válido.");
      bytesAdjuntos += archivo.size;
      if (bytesAdjuntos > MAX_ADJUNTOS) throw new ErrorRespaldo("Los adjuntos exceden el límite del respaldo integral.");
      archivos.push({
        id,
        nombre: archivo.name,
        tipo: archivo.type,
        contenido: Buffer.from(await archivo.arrayBuffer()).toString("base64"),
      });
    }
    portales.push({ idCuenta: clave, datos: structuredClone(cuenta.datos), archivos });
  }
  const libro = globalThis.libroCampus ? structuredClone(globalThis.libroCampus) : null;
  if (libro && !validarLibro(libro)) throw new ErrorRespaldo("El libro de Caja no tiene una estructura válida.");
  const estado: EstadoRespaldo = {
    version: VERSION_INTERNA,
    escenario,
    generado: new Date().toISOString(),
    gestion: structuredClone(gestion),
    libro,
    portales,
  };
  validarArbol(estado);
  return estado;
}

function validarEstado(value: unknown): value is EstadoRespaldo {
  if (!registro(value) || value.version !== VERSION_INTERNA ||
    (value.escenario !== "true" && value.escenario !== "false") ||
    typeof value.generado !== "string" || !Number.isFinite(Date.parse(value.generado)) ||
    !validarGestion(value.gestion) ||
    !(value.libro === null || validarLibro(value.libro)) ||
    !Array.isArray(value.portales)) return false;
  const claves = new Set<string>();
  for (const portal of value.portales) {
    if (!registro(portal) || typeof portal.idCuenta !== "string" ||
      !new RegExp("^(?:student|teacher):[^:]{1,120}:" + value.escenario + "$").test(portal.idCuenta) ||
      claves.has(portal.idCuenta) || !validarPortal(portal.datos) || !Array.isArray(portal.archivos)) return false;
    claves.add(portal.idCuenta);
    let bytes = 0;
    const ids = new Set<string>();
    for (const archivo of portal.archivos) {
      if (!registro(archivo) || typeof archivo.id !== "string" || !archivo.id || archivo.id.length > 120 ||
        ids.has(archivo.id) || typeof archivo.nombre !== "string" || !archivo.nombre || archivo.nombre.length > 160 ||
        typeof archivo.tipo !== "string" || archivo.tipo.length > 120 || typeof archivo.contenido !== "string") return false;
      ids.add(archivo.id);
      try {
        const contenido = decodificarBase64(archivo.contenido);
        if (!contenido.length || contenido.length > MAX_ARCHIVO) return false;
        bytes += contenido.length;
        if (bytes > MAX_ADJUNTOS) return false;
      } catch {
        return false;
      }
    }
  }
  try {
    validarArbol(value);
  } catch {
    return false;
  }
  return true;
}

export async function exportarDemo(gestion: DatosGestionDemo): Promise<CopiaCifrada> {
  const estado = await capturar(gestion);
  const contenidoPlano = Buffer.from(JSON.stringify(estado), "utf8");
  if (contenidoPlano.length > MAX_CONTENIDO)
    throw new ErrorRespaldo("La copia integral excede el límite de tamaño.");
  const sal = randomBytes(16);
  const nonce = randomBytes(12);
  const clave = await derivarClave(sal, claveMaestra());
  const cifrador = createCipheriv("aes-256-gcm", clave.subarray(0, 32), nonce);
  cifrador.setAAD(Buffer.from(FORMATO, "utf8"));
  const contenidoCifrado = Buffer.concat([cifrador.update(contenidoPlano), cifrador.final()]);
  const copia: Omit<CopiaCifrada, "sello"> = {
    formato: FORMATO,
    cifrado: CIFRADO,
    derivacion: DERIVACION,
    sal: sal.toString("base64"),
    nonce: nonce.toString("base64"),
    etiqueta: cifrador.getAuthTag().toString("base64"),
    contenido: contenidoCifrado.toString("base64"),
  };
  return { ...copia, sello: selloPara(copia, clave) };
}

export async function recuperarDemo(
  copia: unknown,
  actual: DatosGestionDemo,
  usuario: string,
): Promise<RestauracionDemo> {
  if (!validarGestion(actual) || !usuario.trim() || usuario.length > 120)
    throw new ErrorRespaldo("La solicitud de recuperación no es válida.");
  const estadoActual = await capturar(actual);
  if (!registro(copia) || copia.formato !== FORMATO || copia.cifrado !== CIFRADO ||
    copia.derivacion !== DERIVACION || typeof copia.sello !== "string" || !/^[a-f0-9]{32}$/.test(copia.sello))
    throw new ErrorRespaldo("La copia integral tiene una versión o estructura no compatible.");
  const sal = decodificarBase64(copia.sal, 16);
  if (typeof copia.sal !== "string" || typeof copia.nonce !== "string" ||
    typeof copia.etiqueta !== "string" || typeof copia.contenido !== "string")
    throw new ErrorRespaldo("La copia integral tiene un formato inválido.");
  const nonce = decodificarBase64(copia.nonce, 12);
  const etiqueta = decodificarBase64(copia.etiqueta, 16);
  const contenido = decodificarBase64(copia.contenido);
  if (!contenido.length || contenido.length > MAX_CONTENIDO)
    throw new ErrorRespaldo("La copia integral excede el límite de tamaño.");
  const clave = await derivarClave(sal, claveMaestra());
  const campos: Omit<CopiaCifrada, "sello"> = {
    formato: FORMATO,
    cifrado: CIFRADO,
    derivacion: DERIVACION,
    sal: copia.sal,
    nonce: copia.nonce,
    etiqueta: copia.etiqueta,
    contenido: copia.contenido,
  };
  const sello = Buffer.from(copia.sello, "hex");
  const esperado = Buffer.from(selloPara(campos, clave), "hex");
  if (!timingSafeEqual(sello, esperado)) throw new ErrorRespaldo("La firma de integridad no coincide.");
  const descifrador = createDecipheriv("aes-256-gcm", clave.subarray(0, 32), nonce);
  descifrador.setAAD(Buffer.from(FORMATO, "utf8"));
  descifrador.setAuthTag(etiqueta);
  const contenidoPlano = Buffer.concat([descifrador.update(contenido), descifrador.final()]);
  let estadoDesconocido: unknown;
  try {
    estadoDesconocido = JSON.parse(contenidoPlano.toString("utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) throw new ErrorRespaldo("El contenido de la copia no es JSON válido.");
    throw error;
  }
  if (!validarEstado(estadoDesconocido) || estadoDesconocido.escenario !== estadoActual.escenario)
    throw new ErrorRespaldo("La copia no corresponde a este escenario o no tiene una estructura válida.");

  const gestion = structuredClone(estadoDesconocido.gestion);
  const libro = estadoDesconocido.libro
    ? structuredClone(estadoDesconocido.libro)
    : { version: estadoActual.libro?.version ?? 0, movimientos: [] };
  const siguiente = (version: number) => {
    if (version >= Number.MAX_SAFE_INTEGER) throw new ErrorRespaldo("No se puede incrementar la versión de los datos.");
    return version + 1;
  };
  gestion.version = siguiente(Math.max(actual.version, gestion.version));
  libro.version = siguiente(Math.max(estadoActual.libro?.version ?? 0, libro.version));
  for (const portal of estadoDesconocido.portales) {
    const previa = estadoActual.portales.find((actualPortal) => actualPortal.idCuenta === portal.idCuenta);
    portal.datos.version = siguiente(Math.max(portal.datos.version, previa?.datos.version ?? 0));
  }
  gestion.auditoria.unshift({
    fecha: new Date().toISOString().slice(0, 10),
    usuario,
    rol: "Administrador/TIC",
    accion: "Recuperó respaldo integral V9",
  });
  gestion.auditoria = gestion.auditoria.slice(0, 250);
  return { gestion, libro, portales: estadoDesconocido.portales };
}
