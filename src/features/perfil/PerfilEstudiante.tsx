"use client";

import {PortalDialog} from "@/components/layout/PortalDialog";
import PortalSectionIntro from "@/components/layout/PortalSectionIntro";

import { useState, type FormEvent } from "react";
import {
  CONTACTO_INICIAL, OPCIONES_CSE, OPCIONES_FAMILIA, OPCIONES_SOSTENIMIENTO,
  SOCIO_INICIAL,
  OPCIONES_VIVIENDA,
  type Contacto, type Socio,
} from "@/data/demo/estudiante";
import {Documentacion} from "@/components/Procesos";
import ChangePassword from "@/components/auth/ChangePassword";

import {useAcademico} from "@/components/layout/AcademicProvider";
import {Archivo} from "@/components/Procesos";

const CONTACTO_VACIO:Contacto={email:"",telefono:"",direccion:""};
const SOCIO_VACIO:Socio={familia:"",integrantes:"",vivienda:"",servicios:"",sostenimiento:"",cse:"",sisfoh:""};
const CAMPOS_PERSONALES_VACIOS:ReadonlyArray<readonly [string,string]>=[["Nombre completo","No disponible"]];
const CAMPOS_ACADEMICOS_VACIOS:ReadonlyArray<readonly [string,string]>=[["Registro académico","No disponible para esta cuenta de demostración"]];

const iconosPerfil = {
  personal: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  academica: "M2 10l10-5 10 5-10 5-10-5ZM6 12v5c4 2 8 2 12 0v-5",
  contacto: "M3 5h18v14H3z M3 6l9 7 9-7",
  hogar: "m3 11 9-8 9 8 M5 10v11h14V10 M10 21v-6h4v6",
  documento: "M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6",
};

function IconoPerfil({ nombre }: { nombre: keyof typeof iconosPerfil }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={iconosPerfil[nombre]} /></svg>;
}

function Ficha({ titulo, icono, campos }: {
  titulo: string; icono: keyof typeof iconosPerfil; campos: ReadonlyArray<readonly [string, string]>;
}) {
  return <section className="mc-profile-subsection"><h3><span aria-hidden="true" className="mc-profile-sym"><IconoPerfil nombre={icono} /></span>{titulo}</h3>
    <dl className="mc-profile-fields">{campos.map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor || "—"}</dd></div>)}</dl>
  </section>;
}

function Selector({ nombre, valor, opciones, alCambiar }: {
  nombre: string; valor: string; opciones: string[]; alCambiar: (valor: string) => void;
}) {
  return <label>{nombre}<select value={valor} onChange={e => alCambiar(e.target.value)}>
    {!valor&&<option value="">Selecciona una opción</option>}
    {opciones.map(opcion => <option key={opcion} value={opcion}>{opcion}</option>)}
  </select></label>;
}

export default function PerfilEstudiante() {
  const {datos,guardar}=useAcademico();
  const esCuentaSemilla=datos.identidad?.documento==="12345678";
  const contacto=datos.personal??(esCuentaSemilla?CONTACTO_INICIAL:CONTACTO_VACIO);
  const [contactoDraft, setContactoDraft] = useState<Contacto>(CONTACTO_VACIO);
  const [editContacto, setEditContacto] = useState(false);
  const [mensajeContacto, setMensajeContacto] = useState("");
  const socio=datos.hogar??(esCuentaSemilla?SOCIO_INICIAL:SOCIO_VACIO);
  const [socioDraft, setSocioDraft] = useState<Socio>(SOCIO_VACIO);
  const [editSocio, setEditSocio] = useState(false);
  const [mensajeSocio, setMensajeSocio] = useState("");
  const [documento, setDocumento] = useState<File | null>(null);
  const camposPersonales=datos.identidad?.informacionPersonal??(datos.identidad
    ? [["Nombre completo",datos.identidad.nombre],...(datos.identidad.documento?[["Documento",datos.identidad.documento] as const]:[])]
    : CAMPOS_PERSONALES_VACIOS);
  const camposAcademicos=datos.identidad?.informacionAcademica??CAMPOS_ACADEMICOS_VACIOS;

  const actualizarContacto = (campo: keyof Contacto, valor: string) => {
    setContactoDraft(v => ({ ...v, [campo]: valor }));
  };
  const actualizarSocio = (campo: keyof Socio, valor: string) => {
    setSocioDraft(v => ({ ...v, [campo]: valor }));
  };

  async function guardarContacto(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nuevo = { email: contactoDraft.email.trim(), telefono: contactoDraft.telefono.trim(), direccion: contactoDraft.direccion.trim() };
    if (!/^\S+@\S+\.\S+$/.test(nuevo.email) || !/^[0-9+()\s-]{7,14}$/.test(nuevo.telefono) || !nuevo.direccion) {
      setMensajeContacto("Revisa el correo, teléfono y dirección antes de guardar."); return;
    }
    if(!await guardar({accion:"personal",valor:nuevo}))return;
    setEditContacto(false);setMensajeContacto("Datos de contacto guardados en demostración.");
  }

  function elegirArchivo(file: File | undefined) {
    if (!file) { setDocumento(null); return; }
    if (file.size > 5 * 1024 * 1024 || !/\.(pdf|png|jpe?g)$/i.test(file.name)) {
      setDocumento(null); setMensajeSocio("Selecciona un archivo PDF, JPG o PNG de hasta 5 MB."); return;
    }
    setDocumento(file); setMensajeSocio("");
  }

  async function guardarSocio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = Number(socioDraft.integrantes);
    if (!Number.isInteger(n) || n < 1 || n > 30 || !socioDraft.servicios.trim()) {
      setMensajeSocio("Indica entre 1 y 30 integrantes y completa los servicios básicos."); return;
    }

    const nuevo = { ...socioDraft, integrantes: String(n), servicios: socioDraft.servicios.trim(), sisfoh: documento?.name ?? socio.sisfoh };
    if(!await guardar({accion:"hogar",valor:nuevo},documento?[documento]:[]))return;
    setSocioDraft(nuevo); setDocumento(null); setEditSocio(false);
    setMensajeSocio("Datos de demostración guardados. La clasificación declarada requiere revisión.");
  }



  return <section className="ac-section" id="ac-perfil">
    <PortalSectionIntro title="Perfil del estudiante" description="Consulta tu información personal, académica, de contacto y socioeconómica." />
    <div className="ac-grid ac-grid-2 mc-profile-stack" id="datos">
      <article className="ac-card mc-profile-main" id="mcPerfilDatos">
        <div className="mc-profile-title"><span className="ac-card-brow">Datos personales</span>
          <p>Información vinculada a tu cuenta.</p>
          {!editContacto && <button className="ac-action secondary" id="mc26ContactoEditar" type="button" onClick={() => {
            setContactoDraft(contacto); setEditContacto(true); setMensajeContacto("");
          }}>Editar datos</button>}
        </div>
        <div className="mc-profile-columns">
          <Ficha titulo="Información personal" icono="personal" campos={camposPersonales} />
          <aside className="profile-binding"><h2>Vinculación</h2><p>Cargo actual · Estudiante</p><Ficha titulo="Información académica" icono="academica" campos={camposAcademicos} /></aside>
          <section className="mc-profile-subsection"><h3><span aria-hidden="true" className="mc-profile-sym"><IconoPerfil nombre="contacto" /></span>Información de contacto</h3>
            {!editContacto ? <dl className="mc-profile-fields" id="mc26ContactoVista">
              {([ ["Correo electrónico", contacto.email], ["Teléfono", contacto.telefono], ["Dirección", contacto.direccion] ] as const).map(([nombre, valor]) =>
                <div key={nombre}><dt>{nombre}</dt><dd>{valor || "—"}</dd></div>)}
            </dl> : <form className="ac-form mc-contact-form" id="acFormContacto" onSubmit={guardarContacto}>
              <label>Correo electrónico<input type="email" autoComplete="email" required maxLength={120} value={contactoDraft.email} onChange={e => actualizarContacto("email", e.target.value)} /></label>
              <label>Teléfono<input type="tel" inputMode="tel" required maxLength={14} value={contactoDraft.telefono} onChange={e => actualizarContacto("telefono", e.target.value)} /></label>
              <label>Dirección<input required maxLength={180} value={contactoDraft.direccion} onChange={e => actualizarContacto("direccion", e.target.value)} /></label>
              <button className="ac-action" type="submit">Guardar datos permitidos</button>
              <button className="ac-action secondary" type="button" onClick={() => { setEditContacto(false); setMensajeContacto(""); }}>Cancelar</button>
            </form>}
            <p className="ac-muted" id="mc26ContactoAviso" role="status">{mensajeContacto}</p>
          </section>
        </div>
      </article>
      <article className="ac-card mc-socio-card" id="mcSocioeconomico">
        <div className="mc-socio-title"><div><span className="ac-card-brow">BIENESTAR ESTUDIANTIL</span>
          <h3><span className="mc-profile-sym" aria-hidden="true"><IconoPerfil nombre="hogar" /></span>Información socioeconómica y familiar</h3>
          <p className="ac-muted">Demostración local. Usa únicamente datos y documentos ficticios.</p></div>
          {!editSocio && <button className="ac-action secondary" type="button" onClick={() => {
            setSocioDraft(socio); setEditSocio(true); setMensajeSocio("");
          }}>Editar información</button>}
        </div>
        {!editSocio ? <div id="mcSocioVista">
          <dl className="mc-profile-fields mc-socio-fields">{([
            ["Situación familiar", socio.familia||"Sin datos registrados"], ["Composición del hogar", socio.integrantes?`${socio.integrantes} integrantes`:"Sin datos registrados"],
            ["Situación de vivienda", socio.vivienda||"Sin datos registrados"], ["Servicios básicos", socio.servicios||"Sin datos registrados"],
            ["Sostenimiento económico", socio.sostenimiento||"Sin datos registrados"], ["Clasificación socioeconómica (SISFOH)", socio.cse||"Sin datos registrados"],
          ] as const).map(([nombre, valor]) => <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>)}</dl>
          <div className="mc-sisfoh-view"><span className="mc-socio-file-icon" aria-hidden="true"><IconoPerfil nombre="documento" /></span>
            <div><strong>Constancia de clasificación socioeconómica</strong>{datos.sustento&&<Archivo doc={datos.sustento}/>}<p>{socio.sisfoh ? `${socio.sisfoh} (documento seleccionado)` : "Sin documento adjunto"}</p></div>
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
          <div className="mc-socio-actions"><button className="ac-action" type="submit">Guardar datos permitidos</button>
            <button className="ac-action secondary" type="button" onClick={() => { setEditSocio(false); setDocumento(null); setMensajeSocio(""); }}>Cancelar</button></div>
        </form>}
        <p className="mc-socio-feedback" role="status">{mensajeSocio}</p>
      </article>
    </div>
    <div className="campus-personal"><PortalDialog label="Rectificación y actualización documental"><Documentacion/></PortalDialog></div>
    <div className="ac-card ac-block mc-profile-password" id="contrasena" aria-label="Cambiar contraseña">
      <h2>Seguridad de la cuenta</h2>
      <p>Ingresa tu contraseña actual y establece una nueva contraseña segura.</p>
      <ChangePassword/>
    </div>
  </section>;
}
