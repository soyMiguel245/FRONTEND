"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ACADEMICA, CONTACTO_INICIAL, OPCIONES_CSE, OPCIONES_FAMILIA, OPCIONES_SOSTENIMIENTO,
  OPCIONES_VIVIENDA, PERSONAL, SOCIO_INICIAL,
  type Contacto, type Socio,
} from "@/data/demo/estudiante";
import { passwordValid } from "@/lib/auth-client";

const CONTACTO_KEY = "micampus-perfil-contacto-demo";
const SOCIO_KEY = "micampus-perfil-socio-demo";

function obtenerGuardado<T>(key: string, inicial: T): T {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return inicial;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return inicial;
    return { ...inicial, ...(data as Partial<T>) };
  } catch { return inicial; }
}
function almacenar<T>(key: string, data: T): boolean {
  try { window.sessionStorage.setItem(key, JSON.stringify(data)); return true; } catch { return false; }
}

function Ficha({ titulo, icono, campos }: {
  titulo: string; icono: string; campos: ReadonlyArray<readonly [string, string]>;
}) {
  return <section className="mc-profile-subsection"><h3><span aria-hidden="true" className="mc-profile-sym">{icono}</span>{titulo}</h3>
    <dl className="mc-profile-fields">{campos.map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor || "—"}</dd></div>)}</dl>
  </section>;
}

function Selector({ nombre, valor, opciones, alCambiar }: {
  nombre: string; valor: string; opciones: string[]; alCambiar: (valor: string) => void;
}) {
  return <label>{nombre}<select value={valor} onChange={e => alCambiar(e.target.value)}>
    {opciones.map(opcion => <option key={opcion} value={opcion}>{opcion}</option>)}
  </select></label>;
}

export default function PerfilEstudiante() {
  const [contacto, setContacto] = useState<Contacto>(CONTACTO_INICIAL);
  const [contactoDraft, setContactoDraft] = useState<Contacto>(CONTACTO_INICIAL);
  const [editContacto, setEditContacto] = useState(false);
  const [mensajeContacto, setMensajeContacto] = useState("");
  const [socio, setSocio] = useState<Socio>(SOCIO_INICIAL);
  const [socioDraft, setSocioDraft] = useState<Socio>(SOCIO_INICIAL);
  const [editSocio, setEditSocio] = useState(false);
  const [mensajeSocio, setMensajeSocio] = useState("");
  const [documento, setDocumento] = useState<File | null>(null);
  const [claveActual, setClaveActual] = useState("");
  const [claveNueva, setClaveNueva] = useState("");
  const [claveConfirmar, setClaveConfirmar] = useState("");
  const [mensajeClave, setMensajeClave] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const contactoLeido = obtenerGuardado(CONTACTO_KEY, CONTACTO_INICIAL);
      const socioLeido = obtenerGuardado(SOCIO_KEY, SOCIO_INICIAL);
      setContacto(contactoLeido); setContactoDraft(contactoLeido);
      setSocio(socioLeido); setSocioDraft(socioLeido);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const actualizarContacto = (campo: keyof Contacto, valor: string) => {
    setContactoDraft(v => ({ ...v, [campo]: valor }));
  };
  const actualizarSocio = (campo: keyof Socio, valor: string) => {
    setSocioDraft(v => ({ ...v, [campo]: valor }));
  };

  function guardarContacto(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevo = { email: contactoDraft.email.trim(), telefono: contactoDraft.telefono.trim(), direccion: contactoDraft.direccion.trim() };
    if (!/^\S+@\S+\.\S+$/.test(nuevo.email) || !/^[0-9+()\s-]{7,14}$/.test(nuevo.telefono) || !nuevo.direccion) {
      setMensajeContacto("Revisa el correo, teléfono y dirección antes de guardar."); return;
    }
    setContacto(nuevo); setEditContacto(false);
    setMensajeContacto(almacenar(CONTACTO_KEY, nuevo)
      ? "Datos de contacto actualizados en esta sesión de demostración."
      : "Datos actualizados en pantalla; el navegador no permitió conservarlos.");
  }

  function elegirArchivo(file: File | undefined) {
    if (!file) { setDocumento(null); return; }
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|png|jpe?g)$/i.test(file.name)) {
      setDocumento(null); setMensajeSocio("Selecciona un archivo PDF, JPG o PNG de hasta 5 MB."); return;
    }
    setDocumento(file); setMensajeSocio("");
  }

  function guardarSocio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = Number(socioDraft.integrantes);
    if (!Number.isInteger(n) || n < 1 || n > 30 || !socioDraft.servicios.trim()) {
      setMensajeSocio("Indica entre 1 y 30 integrantes y completa los servicios básicos."); return;
    }
    // Demo: solo se conserva el NOMBRE del documento, nunca se sube el archivo.
    const nuevo = { ...socioDraft, integrantes: String(n), servicios: socioDraft.servicios.trim(), sisfoh: documento?.name ?? socio.sisfoh };
    setSocio(nuevo); setSocioDraft(nuevo); setDocumento(null); setEditSocio(false);
    setMensajeSocio(almacenar(SOCIO_KEY, nuevo)
      ? "Cambios guardados solo en este navegador. La documentación requiere revisión institucional."
      : "Datos mostrados, pero el navegador no permitió conservarlos.");
  }

  function validarClave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!claveActual) { setMensajeClave("Ingresa tu contraseña actual."); return; }
    if (!passwordValid(claveNueva)) {
      setMensajeClave("La nueva contraseña debe tener de 8 a 15 caracteres, mayúscula, minúscula, número y símbolo."); return;
    }
    if (claveNueva !== claveConfirmar) { setMensajeClave("Las contraseñas no coinciden."); return; }
    // La API existente NO implementa cambio autenticado de contraseña. No fingir éxito.
    setClaveActual(""); setClaveNueva(""); setClaveConfirmar("");
    setMensajeClave("Formato validado. El cambio real de contraseña está pendiente de integración con el backend. No se guardó ninguna contraseña.");
  }

  return <section className="ac-section" id="ac-perfil">
    <style>{"#ac-perfil, #ac-perfil * { box-sizing: border-box; }"}</style>
    <div className="mc-section-intro"><h1 className="ac-heading">Datos personales y socioeconómicos</h1>
      <p className="ac-lead">Consulta tu información personal, académica, de contacto y socioeconómica.</p>
    </div>
    <div className="ac-grid ac-grid-2 mc-profile-stack" id="datos" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
      <article className="ac-card mc-profile-main" id="mcPerfilDatos" style={{ minWidth: 0, boxSizing: "border-box" }}>
        <div className="mc-profile-title"><span className="ac-card-brow">FICHA DEL ESTUDIANTE</span>
          <p>Información personal, académica y de contacto del estudiante.</p>
          {!editContacto && <button className="ac-action secondary" id="mc26ContactoEditar" type="button" onClick={() => {
            setContactoDraft(contacto); setEditContacto(true); setMensajeContacto("");
          }}>Editar datos</button>}
        </div>
        <div className="mc-profile-columns">
          <Ficha titulo="Información personal" icono="♙" campos={PERSONAL} />
          <Ficha titulo="Información académica" icono="▤" campos={ACADEMICA} />
          <section className="mc-profile-subsection"><h3><span aria-hidden="true" className="mc-profile-sym">✉</span>Información de contacto</h3>
            {!editContacto ? <dl className="mc-profile-fields" id="mc26ContactoVista">
              {([ ["Correo electrónico", contacto.email], ["Teléfono", contacto.telefono], ["Dirección", contacto.direccion] ] as const).map(([nombre, valor]) =>
                <div key={nombre}><dt>{nombre}</dt><dd>{valor || "—"}</dd></div>)}
            </dl> : <form className="ac-form mc-contact-form" id="acFormContacto" onSubmit={guardarContacto}>
              <label>Correo electrónico<input type="email" autoComplete="email" required maxLength={120} value={contactoDraft.email} onChange={e => actualizarContacto("email", e.target.value)} /></label>
              <label>Teléfono<input type="tel" inputMode="tel" required maxLength={14} value={contactoDraft.telefono} onChange={e => actualizarContacto("telefono", e.target.value)} /></label>
              <label>Dirección<input required maxLength={180} value={contactoDraft.direccion} onChange={e => actualizarContacto("direccion", e.target.value)} /></label>
              <button className="ac-action" type="submit">Guardar cambios</button>
              <button className="ac-action secondary" type="button" onClick={() => { setEditContacto(false); setMensajeContacto(""); }}>Cancelar</button>
            </form>}
            <p className="ac-muted" id="mc26ContactoAviso" role="status">{mensajeContacto}</p>
          </section>
        </div>
      </article>
      <article className="ac-card mc-socio-card" id="mcSocioeconomico" style={{ minWidth: 0, boxSizing: "border-box" }}>
        <div className="mc-socio-title"><div><span className="ac-card-brow">BIENESTAR ESTUDIANTIL</span>
          <h3><span className="mc-profile-sym" aria-hidden="true">⌂</span>Información socioeconómica y familiar</h3>
          <p className="ac-muted">Consulta y actualiza los datos del hogar y los documentos de sustento.</p></div>
          {!editSocio && <button className="ac-action secondary" type="button" onClick={() => {
            setSocioDraft(socio); setEditSocio(true); setMensajeSocio("");
          }}>Editar información</button>}
        </div>
        {!editSocio ? <div id="mcSocioVista">
          <dl className="mc-profile-fields mc-socio-fields">{([
            ["Situación familiar", socio.familia], ["Composición del hogar", `${socio.integrantes} integrantes`],
            ["Situación de vivienda", socio.vivienda], ["Servicios básicos", socio.servicios],
            ["Sostenimiento económico", socio.sostenimiento], ["Clasificación socioeconómica (SISFOH)", socio.cse],
          ] as const).map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>)}</dl>
          <div className="mc-sisfoh-view"><span className="mc-socio-file-icon" aria-hidden="true">▣</span>
            <div><strong>Constancia de clasificación socioeconómica</strong><p>{socio.sisfoh ? `${socio.sisfoh} (documento seleccionado)` : "Sin documento adjunto"}</p></div>
            <span className="mc-pill-neutral">{socio.sisfoh ? "Por revisar" : "Sin presentar"}</span>
          </div>
        </div> : <form className="mc-socio-form" id="mcSocioFormulario" onSubmit={guardarSocio}>
          <Selector nombre="Situación familiar" valor={socioDraft.familia} opciones={OPCIONES_FAMILIA} alCambiar={v => actualizarSocio("familia", v)} />
          <label>Integrantes del hogar<input type="number" min={1} max={30} required value={socioDraft.integrantes} onChange={e => actualizarSocio("integrantes", e.target.value)} /></label>
          <Selector nombre="Tipo de vivienda" valor={socioDraft.vivienda} opciones={OPCIONES_VIVIENDA} alCambiar={v => actualizarSocio("vivienda", v)} />
          <label>Servicios básicos<input maxLength={120} required value={socioDraft.servicios} onChange={e => actualizarSocio("servicios", e.target.value)} /></label>
          <Selector nombre="Sostenimiento económico" valor={socioDraft.sostenimiento} opciones={OPCIONES_SOSTENIMIENTO} alCambiar={v => actualizarSocio("sostenimiento", v)} />
          <Selector nombre="Clasificación socioeconómica declarada" valor={socioDraft.cse} opciones={OPCIONES_CSE} alCambiar={v => actualizarSocio("cse", v)} />
          <div className="mc-sisfoh-upload"><label htmlFor="mcSISFOHArchivo">Adjuntar constancia SISFOH</label>
            <p>Adjunta la constancia de clasificación socioeconómica (PDF, JPG o PNG, hasta 5 MB) para su revisión por Bienestar Estudiantil.</p>
            <input id="mcSISFOHArchivo" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e => elegirArchivo(e.target.files?.[0])} />
            <small>{documento ? `Documento seleccionado: ${documento.name}` : "No se ha seleccionado un documento."}</small>
            <small className="ac-muted">La clasificación es determinada por la autoridad competente; adjuntar una constancia no implica aprobación automática.</small>
          </div>
          <div className="mc-socio-actions"><button className="ac-action" type="submit">Guardar cambios</button>
            <button className="ac-action secondary" type="button" onClick={() => { setEditSocio(false); setDocumento(null); setMensajeSocio(""); }}>Cancelar</button></div>
        </form>}
        <p className="mc-socio-feedback" role="status">{mensajeSocio}</p>
      </article>
    </div>
    <div className="ac-card ac-block mc-profile-password" id="contrasena">
      <span className="ac-card-brow">SEGURIDAD</span><h3>Cambiar contraseña</h3>
      <p>Ingresa tu contraseña actual y establece una nueva contraseña segura.</p>
      <form className="ac-form ac-narrow" id="acFormClave" onSubmit={validarClave}>
        <label>Contraseña actual<input autoComplete="current-password" type="password" required value={claveActual} onChange={e => setClaveActual(e.target.value)}/></label>
        <label>Nueva contraseña<input autoComplete="new-password" type="password" required value={claveNueva} onChange={e => setClaveNueva(e.target.value)}/></label>
        <label>Confirmar nueva contraseña<input autoComplete="new-password" type="password" required value={claveConfirmar} onChange={e => setClaveConfirmar(e.target.value)}/></label>
        <button className="ac-action" type="submit">Cambiar contraseña</button>
      </form>
      <p className="ac-muted" role="status">{mensajeClave || "Demostración: la contraseña no se modificará hasta conectar un servicio autenticado de backend."}</p>
    </div>
  </section>;
}
