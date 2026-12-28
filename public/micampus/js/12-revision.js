/* MiCAMPUS 4 · Galería de diseño y flujos. Solo se usa si REVIEW es true. */
function reviewToolbar() {
  return (
    '<div class="review-toolbar"><strong>MiCAMPUS · Diseño y revisión</strong><div class="actions">' +
    [
      ['gallery', 'Galería'],
      ['flow', 'Flujos'],
      ['sources', 'Fuentes y decisiones'],
    ]
      .map(([a, t]) => btn(t, 'review-page', { cls: reviewPage === a ? 'current' : '', data: { page: a } }))
      .join('') +
    (reviewPage === 'preview'
      ? btn(standalone ? 'Mostrar ficha' : 'Solo interfaz', 'preview-standalone', { cls: '' })
      : '') +
    btn('Entrar al sistema', 'review-exit') +
    '</div></div>'
  );
}

function thumb(v) {
  let type =
    v.kind === 'login' ||
    vIsLogin(v.id) ||
    ['RF-ACC-004', 'RF-ACC-005', 'RF-ACC-006', 'RF-ACC-009', 'P00-UI01'].includes(v.id)
      ? 'login'
      : /dashboard|summary|requirements|limited|gradeswait/.test(v.kind)
        ? 'dash'
        : /schedule|grades|attendance|courses/.test(v.kind)
          ? 'table'
          : 'form';
  return (
    '<div class="thumb ' +
    (type === 'login' ? 'thumb-login' : '') +
    '" aria-hidden="true"><div class="thumbside"><span></span><span></span><span></span><span></span><span></span></div><div class="thumbbody"><div class="thumbhead"></div>' +
    (type === 'dash'
      ? '<div class="thumbrow"><i></i><i></i><i></i></div><div class="thumbrow"><i class="wide"></i><i></i></div><div class="thumbrow"><i></i></div>'
      : type === 'table'
        ? '<div class="thumbrow"><i></i><i></i></div><div class="mini-table"></div>'
        : '<div class="thumbnailform"></div><div class="thumbnailform"></div><div class="thumbrow"><i class="wide"></i><i style="background:var(--wine)"></i></div>') +
    '</div></div>'
  );
}

function galleryReview() {
  const mods = [...new Set(ACTIVE.map((v) => v.module))].sort();
  const items = ACTIVE.filter(
    (v) =>
      (reviewRole === 'Todos' || v.roles.includes(reviewRole)) &&
      (reviewModule === 'Todos' || v.module === reviewModule) &&
      normalize(v.id + ' ' + v.title + ' ' + v.module + ' ' + v.roles.join(' ')).includes(normalize(reviewSearch)),
  );
  return (
    '<main class="review-main">' +
    title(
      'Galería de funciones y pantallas',
      'Cada ficha identifica una función, un paso o una vista. Los pasos de una misma tarea comparten pantalla.',
      tag(items.length + ' / ' + ACTIVE.length + ' fichas', 'neutral'),
    ) +
    '<div class="filters"><input id="review-search" type="search" value="' +
    E(reviewSearch) +
    '" placeholder="Buscar pantalla o requerimiento…" aria-label="Buscar vista"><select id="review-role" aria-label="Filtrar por actor"><option>Todos</option>' +
    DATA.roles.map((r) => '<option ' + (reviewRole === r ? 'selected' : '') + '>' + E(r) + '</option>').join('') +
    '</select><select id="review-module" aria-label="Filtrar por módulo"><option>Todos</option>' +
    mods.map((m) => '<option ' + (reviewModule === m ? 'selected' : '') + '>' + E(m) + '</option>').join('') +
    '</select>' +
    btn('Limpiar', 'review-clear', { cls: 'small' }) +
    '</div><div class="gallery">' +
    items
      .map(
        (v) =>
          '<button class="gallery-card" data-action="review-preview" data-id="' +
          v.id +
          '">' +
          thumb(v) +
          '<div class="meta"><small>' +
          E(v.id) +
          '</small><strong>' +
          E(v.title) +
          '</strong><small>' +
          E(
            v.roles.length > 3 ? v.roles.length + ' cargos autorizados' : v.roles.map((r) => roleShort[r]).join(' · '),
          ) +
          '</small></div></button>',
      )
      .join('') +
    '</div>' +
    (!items.length ? empty('No hay vistas con estos filtros') : '') +
    '</main>'
  );
}

function reviewStates(v) {
  return reviewSet(v);
}

function setupPreview(id, r, st = 'Normal') {
  if (!reviewSet(V[id]).includes(st)) st = 'Normal';
  db = makeDB(false);
  previewId = id;
  previewActor = r;
  previewState = st;
  reviewPage = 'preview';
  reviewing = true;
  role = r;
  viewId = id;
  screen = 'view';
  opened = {};
  filter = '';
  prev = [];
  matIds = [];
  matInitialized = false;
  matStep = 0;
  stateTab = '';
  selectedCourse = null;
  recFilter = '';
  showDemo = false;
  loginErr = '';
  setupStep = 0;
  const a = db.accounts.find((a) => a.roles.includes(r));
  userId = a?.id || null;
  loginName = '';
  appDraft = {
    dni: '99000110',
    names: 'Daniel',
    ap1: 'Rivas',
    ap2: 'Soto',
    program: db.programs[0],
    mode: 'Ordinaria',
    born: '2005-01-01',
    school: 'Institución de ejemplo',
    id: 'ASP-20262-001',
  };
  publicStep = 0;
  if (r === EST && /^V2-MAT-01|V2-MAT-05/.test(id)) userId = '99000102';
  if (/SEC-002|MAT|EST-010|EST-011/.test(id)) {
    const sid = role === EST ? userId : '99000101';
    let s = sOf(sid);
    if (!s) s = sOf('99000101');
    if (st === 'Periodo cerrado') db.period.matricula = 'Finalizada';
    if (st === 'Requisitos incompletos') {
      s.academic = false;
      s.docs = false;
    }
    if (
      ['Solicitud enviada', 'Observada', 'Matrícula aprobada', 'Registro oficial'].includes(st) ||
      /SEC-002|MAT-09|MAT-10|MAT-11|MAT-007|MAT-008|MAT-009|MAT-010|MAT-011|CAJ-003/.test(id)
    ) {
      const state =
        st === 'Observada' || id === 'V-MAT-11'
          ? 'Observada'
          : st === 'Matrícula aprobada'
            ? 'Aprobada'
            : st === 'Registro oficial'
              ? 'Registrada en REGISTRA'
              : 'Enviada';
      db.enrollments.push({
        id: 'MAT-20262-002',
        student: s.id,
        period: db.period.id,
        state,
        type: s.kind === 'primera' ? 'Ingresante' : 'Continuidad',
        courses: candidateCourses(s).map((c) => c.id),
        section: 'A',
        payment: enrolled({ state }) ? 'Pagado' : 'Pendiente',
        amount: 180,
        receipt: enrolled({ state }) ? '0002' : '',
        observation: state === 'Observada' ? 'Verifica el documento de sustento y vuelve a enviar la solicitud.' : '',
        created: 'Demo',
      });
    }
  }
  if (/NOT|EST-007|DOC-009|SEC-005/.test(id)) {
    selectedCourse = 'UD-401';
    if (r === EST && st === 'Notas publicadas') userId = '99000103';
    if (st !== 'Normal' && st !== 'Vacío') {
      db.period.clases = 'En desarrollo';
      db.period.matricula = 'Finalizada';
      db.period.notas = 'Habilitado';
    }
    if (['Acta remitida', 'Acta validada', 'Notas publicadas'].includes(st)) {
      let k = db.period.id + '|UD-401';
      db.grades[k] = { 99000103: { u1: 15, u2: 17, w1: 50 } };
      db.acts[k] = { state: st === 'Acta remitida' ? 'Remitida' : st === 'Acta validada' ? 'Validada' : 'Publicada' };
      if (st === 'Notas publicadas') db.official.Actas = { state: 'Cargado' };
    }
  }
  if (/ASI|EST-008/.test(id) && ['Asistencia registrada', 'Registro habilitado'].includes(st)) {
    db.period.clases = 'En desarrollo';
    db.period.matricula = 'Finalizada';
    if (st === 'Asistencia registrada') db.attendance[db.period.id + '|UD-401|' + today()] = { 99000103: 'Asistió' };
    selectedCourse = 'UD-401';
    if (role === EST) userId = '99000103';
  }
  if (/CAJ/.test(id)) {
    if (st === 'Caja cerrada') db.cashOpen = false;
    if (st === 'Pago pendiente')
      db.enrollments.push({
        id: 'MAT-20262-002',
        student: '99000101',
        period: db.period.id,
        state: 'Enviada',
        type: 'Continuidad',
        courses: ['UD-301', 'UD-401'],
        payment: 'Pendiente',
        amount: 180,
      });
  }
  if (/SEC-00[347]|TRA|EXP|BIE|CON|SUB|RES|REV|TIT/.test(id) && st !== 'Vacío') {
    let rid = focusCase(id) || (DATA.caseRoutes[id] ? id : 'V-TRA-16');
    let route = DATA.caseRoutes[rid][1].slice();
    if (role !== EST && !route.includes(role)) {
      rid = Object.keys(DATA.caseRoutes).find((k) => DATA.caseRoutes[k][1].includes(role)) || rid;
      route = DATA.caseRoutes[rid][1].slice();
    }
    db.requests.push({
      id: 'EXP-20262-001',
      student: '99000101',
      view: rid,
      title: V[rid].title.replace('Solicitar · ', ''),
      state:
        st === 'Observada'
          ? 'Observado'
          : st === 'Aprobada'
            ? 'Cerrado'
            : st === 'Rechazada'
              ? 'Rechazado'
              : 'En evaluación',
      owner: role === EST ? route[0] : role,
      route,
      step: 0,
      requiresPay: DATA.caseRoutes[rid][2],
      amount: 30,
      data: {},
      payment: 'Pendiente',
      history: [{ action: 'Solicitud registrada', role: 'Estudiante', date: 'Demo', detail: 'Expediente de muestra' }],
    });
  }
  if (st === 'Convocatoria cerrada') db.period.admission = 'Cerrada';
  if (st === 'Vacío') {
    db.records = {};
    if (/NOT|ASI|EST-007|EST-008/.test(id)) db.enrollments = [];
    if (/EXP|TRA|BIE/.test(id)) db.requests = [];
    if (/USU/.test(id)) db.accounts = db.accounts.filter((a) => a.id === userId);
  }
  if (st === 'Validación') loginErr = 'Revisa los campos obligatorios.';
  if (/^P00-UI/.test(id)) {
    role = TIC;
    userId = '99000001';
    db = makeDB(true);
    db.accounts[0].temporary = false;
    screen = id === 'P00-UI01' ? 'temporary' : 'setup';
    setupStep = id === 'P00-UI03' ? 1 : 0;
  } else if (vIsLogin(id)) {
    screen = 'login';
    loginErr =
      st === 'Campos vacíos' || id === 'V2-LOGIN-EMPTY'
        ? 'Completa el usuario y la contraseña.'
        : st === 'Credenciales incorrectas' || st === 'Cuenta deshabilitada' || id === 'V2-LOGIN-ERR'
          ? 'No fue posible iniciar sesión. Verifica tus credenciales.'
          : '';
    loginName = st === 'Normal' ? '' : a?.id || '';
  } else if (id === 'RF-ACC-005') {
    screen = 'recover';
    recoveryStage = st === 'Normal' ? 1 : 2;
    recoveryUser = a?.id || '';
    loginErr = st === 'Código incorrecto' ? 'Código incorrecto o vencido. Intenta nuevamente.' : '';
  } else if (id === 'RF-ACC-006') {
    screen = 'resetpass';
    recoveryUser = a?.id || '';
  } else if (id === 'RF-ACC-004') screen = 'temporary';
  else if (id === 'RF-ACC-009') {
    screen = 'roles';
    roleAccount = db.accounts.find((x) => x.roles.length > 1);
  } else if (r === PUB) {
    screen =
      id === 'RF-ADM-001'
        ? 'public'
        : id === 'V-ADM-12'
          ? 'public-results'
          : id === 'RF-ADM-006' || id === 'V-ADM-08'
            ? 'public-done'
            : 'public-view';
    if (
      ['V-ADM-02', 'V-ADM-03', 'V-ADM-01', 'V-ADM-05', 'V-ADM-04', 'V-ADM-06', 'V-ADM-07', 'RF-ADM-005'].includes(id)
    ) {
      publicStep = admGroups.findIndex((g) => g[1].includes(id));
      screen = 'public-form';
    }
  }
  seedReview(id, st);
  render();
  window.scrollTo(0, 0);
}

function vIsLogin(id) {
  return ['RF-ACC-001', 'RF-ACC-002', 'RF-ACC-003', 'V2-LOGIN-ERR', 'V2-LOGIN-EMPTY'].includes(id);
}

function reviewViewHtml() {
  if (
    screen === 'login' ||
    screen === 'recover' ||
    screen === 'resetpass' ||
    screen === 'temporary' ||
    screen === 'roles'
  )
    return loginContent(screen);
  if (screen === 'setup') return setupScreen();
  if (screen === 'public') return publicHome();
  if (screen === 'public-form') return publicForm();
  if (screen === 'public-done') return publicDone();
  if (screen === 'public-results') return publicResults();
  if (screen === 'public-view') {
    let v = V[previewId];
    return publicShell(
      title(v.title, 'Ficha pública de admisión') +
        '<div class="grid12">' +
        panel(
          'Datos de la ficha',
          methodFields(v, {}, true) +
            '<div class="formfoot">' +
            btn('Continuar', 'public-start', { cls: 'primary' }) +
            '</div>',
          's8',
        ) +
        panel('Inscripción', notice('Presenta la ficha y los documentos en la institución.'), 's4') +
        '</div>',
    );
  }
  return shell(workBody());
}

function citeDecision(id) {
  let d = DATA.decisions.find((x) => x[0] === id);
  return d ? d[0] + ' · ' + d[1] : id;
}

function reviewAside() {
  const v = V[previewId];
  let pids = [...(pidForView[v.id] || [])];
  let states = reviewStates(v);
  return (
    '<aside class="review-aside"><h2>Ficha de diseño</h2><div class="actions">' +
    reviewNav() +
    '</div><dl><dt>Identificador</dt><dd><b>' +
    E(v.id) +
    '</b></dd><dt>Función o vista</dt><dd>' +
    E(v.title) +
    '</dd><dt>Operador</dt><dd><select id="preview-role" aria-label="Seleccionar operador">' +
    v.roles.map((r) => '<option ' + (r === previewActor ? 'selected' : '') + '>' + E(r) + '</option>').join('') +
    '</select></dd><dt>Estado de ejemplo</dt><dd><select id="preview-state" aria-label="Seleccionar estado">' +
    states.map((s) => '<option ' + (s === previewState ? 'selected' : '') + '>' + E(s) + '</option>').join('') +
    '</select></dd><dt>Fuente documental</dt><dd>' +
    E(v.source) +
    '</dd><dt>Clasificación</dt><dd>' +
    E(v.status || 'Ficha funcional') +
    '</dd><dt>Procesos que utilizan la vista</dt><dd>' +
    pids.map((p) => btn(p, 'review-goto-flow', { cls: 'small', data: { pid: p } })).join(' ') +
    '</dd></dl><details open><summary>Contenido y acciones</summary>' +
    v.fields
      .map(
        (f) =>
          '<p style="margin-top:7px"><b>' +
          E(f.label) +
          '</b><br><small>' +
          E(f.type + ' · ' + f.format) +
          '</small></p>',
      )
      .join('') +
    '<p style="margin-top:9px"><b>Acciones:</b> ' +
    E(v.actions.join(' · ') || 'Consulta') +
    '</p></details>' +
    adopted(v.id) +
    '<details><summary>Reglas documentales originales</summary><ul>' +
    [...v.rules, ...v.checks, ...v.observations]
      .filter((x) => !/por confirmar|falta confirmar|no establecido/i.test(x))
      .map((x) => '<li>' + E(x) + '</li>')
      .join('') +
    '</ul><p>Las decisiones S01–S10 documentan el tratamiento adoptado para el prototipo; no constituyen una aprobación institucional externa.</p></details><div class="section">' +
    btn('Copiar ficha para Stitch', 'copy-spec', { cls: 'primary full', icon: 'file' }) +
    '</div><p class="tiny muted" style="margin-top:10px">Vista reutilizable; selecciona Solo interfaz para revisar el diseño sin esta ficha. Cambios de vista aislados de la simulación.</p></aside>'
  );
}

function previewReview() {
  return standalone
    ? reviewViewHtml() +
        '<button style="position:fixed;right:14px;bottom:14px;z-index:50" class="btn primary small" data-action="preview-standalone">Volver a ficha de revisión</button>'
    : '<div class="review-detail"><div class="review-preview">' +
        reviewViewHtml() +
        '</div>' +
        reviewAside() +
        '</div>';
}

function flowReview() {
  let p = PROC[reviewPid] || PROC.G01,
    n = p.nodes.find((x) => x.id === reviewNid) || p.nodes[0],
    edges = p.edges.filter((e) => e.src === n.id);
  const left =
    '<div class="panel flow-list"><div class="flow-group">Inicialización y recorrido principal</div>' +
    [P00, ...DATA.guides]
      .map(
        (x) =>
          '<button data-action="review-goto-flow" data-pid="' +
          x.id +
          '" class="' +
          (x.id === p.id ? 'current' : '') +
          '">' +
          E(x.id + ' · ' + x.title) +
          '</button>',
      )
      .join('') +
    DATA.groups
      .map(
        (g) =>
          '<div class="flow-group">' +
          E(g) +
          '</div>' +
          DATA.processes
            .filter((x) => x.group === g)
            .map(
              (x) =>
                '<button data-action="review-goto-flow" data-pid="' +
                x.id +
                '" class="' +
                (x.id === p.id ? 'current' : '') +
                '">' +
                E(x.id + ' · ' + x.title) +
                '</button>',
            )
            .join(''),
      )
      .join('') +
    '<div class="section">' +
    btn('Mapa general', 'review-map', { cls: 'small full' }) +
    '</div></div>';
  let center =
    title(p.title, 'Proceso ' + p.id + ' · ' + p.nodes.length + ' pasos del análisis.') +
    '<section class="panel"><div class="flow-step-h"><span class="flow-index">' +
    E(p.nodes.indexOf(n) + 1) +
    '</span><div><small>' +
    E(n.id) +
    ' · ' +
    E(n.operator || n.role) +
    '</small><h2>' +
    E(n.action) +
    '</h2></div></div><div class="section">' +
    tag(
      n.type === 'screen'
        ? 'Pantalla operada'
        : n.type === 'external'
          ? 'Actividad externa'
          : n.type === 'decision'
            ? 'Decisión'
            : 'Evento del proceso',
      'neutral',
    ) +
    '</div>' +
    (n.view && V[n.view] && !['context', 'reference'].includes(V[n.view].catalog)
      ? '<div class="section">' +
        btn('Ver pantalla · ' + labelOf(n.view), 'review-preview', {
          cls: 'primary',
          data: { id: n.view, actor: n.operator || n.role },
        }) +
        '</div>'
      : notice('Esta actividad pertenece al flujo institucional; no se representa como pantalla independiente.')) +
    '<div class="flow-edges">' +
    edges
      .map((e) => {
        let m = p.nodes.find((x) => x.id === e.dest);
        return btn((e.label ? e.label + ' · ' : '') + (m?.action || e.dest), 'review-flow-next', {
          cls: 'secondary',
          data: { nid: e.dest },
          icon: 'arrow',
        });
      })
      .join('') +
    (n.links || [])
      .map((l) =>
        btn(l.label || PROC[l.pid]?.title, 'review-goto-flow', {
          cls: 'primary',
          data: { pid: l.pid, nid: l.nid || '' },
          icon: 'arrow',
        }),
      )
      .join('') +
    (p.id === 'G07' && n.type === 'end'
      ? btn('Volver a preparación del siguiente periodo', 'review-goto-flow', { cls: 'primary', data: { pid: 'G02' } })
      : '') +
    '</div><div class="formfoot">' +
    btn('Anterior', 'review-flow-back', { icon: 'left', disabled: !reviewTrail.length }) +
    btn('Reiniciar recorrido', 'review-goto-flow', { data: { pid: p.id } }) +
    '</div></section><section class="panel section"><h3>Pasos y bifurcaciones</h3><div class="flow-node-list">' +
    p.nodes
      .map(
        (x) =>
          '<button class="' +
          (x.id === n.id ? 'current' : '') +
          '" data-action="review-flow-next" data-nid="' +
          x.id +
          '"><b>' +
          E(x.id) +
          '</b><br>' +
          E(x.action) +
          '</button>',
      )
      .join('') +
    '</div></section><section class="panel section"><h3>Origen y decisiones</h3><p class="muted">' +
    E(p.source || 'Procedimiento TO-BE y decisiones del análisis') +
    '</p><div class="flow-related">' +
    (n.ruleIds || []).map((x) => tag(citeDecision(x), 'plain')).join('') +
    (n.refs || []).map((ref) => btn(ref, 'review-evidence', { cls: 'small', data: { ref } })).join('') +
    (RAW[p.id] ? btn('Ver procedimiento fuente', 'review-evidence', { cls: 'small', data: { pid: p.id } }) : '') +
    '</div></section>';
  if (reviewEvidence === 'map') {
    center =
      title('Mapa general del ciclo institucional', 'Recorrido por dependencias y retorno al siguiente periodo.') +
      '<section class="panel">' +
      [P00, ...DATA.guides]
        .map(
          (x, i) =>
            '<div class="flow-stage"><span class="flow-index">' +
            i +
            '</span><div><h3>' +
            E(x.title) +
            '</h3><p class="muted">' +
            E(x.summary || 'Instalación única, antes del primer periodo.') +
            '</p></div><div class="actions">' +
            btn('Recorrer', 'review-goto-flow', { cls: 'small', data: { pid: x.id } }) +
            '</div></div>' +
            (i < 7 ? '<div class="flow-arrow">↓</div>' : ''),
        )
        .join('') +
      '<div class="notice good">' +
      I('refresh') +
      '<div><b>Retorno al siguiente periodo</b><p>Después del cierre, se reutilizan cuentas, permisos y expediente; el flujo regresa a preparación académica.</p></div></div></section>';
  }
  return '<main class="review-main"><div class="review-flow">' + left + '<div>' + center + '</div></div></main>';
}

function reviewSources() {
  return (
    '<main class="review-main">' +
    title('Fuentes y decisiones', 'Trazabilidad del prototipo y reglas adoptadas.') +
    '<div class="grid12">' +
    metric('Procesos TO-BE', '39', 'Más P00 y cierre propuesto', 'folder', 's3') +
    metric('RF de origen', '110', 'Conservados en el análisis', 'checkfile', 's3') +
    metric('Vistas de catálogo', ACTIVE.length, 'Incluye reutilización y estados', 'grid', 's3') +
    metric('Reglas acordadas', DATA.decisions.length, 'Decisiones trazables', 'shield', 's3') +
    panel(
      'Decisiones adoptadas',
      DATA.decisions
        .map(
          (d) =>
            '<div class="decision"><span class="chip plain">' +
            E(d[0]) +
            '</span> <b>' +
            E(d[1]) +
            '</b><p>' +
            E(d[2]) +
            '</p></div>',
        )
        .join(''),
      's8',
    ) +
    panel(
      'Documentos de origen',
      '<ul class="review-source">' +
        DATA.sources.map((x) => '<li>' + E(x) + '</li>').join('') +
        '</ul><h3 style="margin-top:20px">Referencias profesionales</h3><ul class="review-source">' +
        DATA.sourceLinks
          .map(
            (x) =>
              '<li><a target="_blank" rel="noopener noreferrer" href="' + E(x.url) + '">' + E(x.label) + '</a></li>',
          )
          .join('') +
        '</ul><div class="section">' +
        notice(
          'Ambos archivos son la misma aplicación local de demostración. No hay autenticación real, pasarela de pagos ni carga automática a REGISTRA. Los documentos de descarga son ejemplos.',
        ) +
        '</div>',
      's4',
    ) +
    panel(
      'Fichas de antecedente y requerimientos no adoptados',
      table(
        ['ID', 'Concepto', 'Fuente', 'Tratamiento'],
        Object.values(V)
          .filter((v) => ['context', 'reference'].includes(v.catalog))
          .map((v) => [
            E(v.id),
            E(v.title),
            E(v.source),
            btn('Consultar evidencia', 'reference-view', { cls: 'small', data: { id: v.id } }),
          ]),
      ),
      's12',
    ) +
    '</div></main>'
  );
}

function reviewFlow(pid, nid) {
  reviewPage = 'flow';
  reviewPid = pid;
  reviewNid = nid || PROC[pid]?.start;
  reviewTrail = [];
  reviewEvidence = null;
  db = live;
  standalone = false;
  render();
}

function reviewSet(v) {
  let k = v.id,
    normal = ['Normal'];
  if (vIsLogin(k))
    return k.startsWith('V2-')
      ? normal
      : normal.concat('Campos vacíos', 'Credenciales incorrectas', 'Cuenta deshabilitada');
  if (k === 'RF-ACC-005') return normal.concat('Código enviado', 'Código incorrecto');
  if (k === 'P00-UI03') return normal.concat('Confirmación');
  if (k === 'RF-ADM-001') return normal.concat('Convocatoria cerrada');
  if (k === 'RF-EST-001') return normal.concat('Ingresante', 'Con matrícula', 'Egreso');
  if (k === 'RF-EST-002') return normal.concat('Ingresante', 'Egreso');
  if (k === 'RF-EST-011' || k === 'RF-EST-006') return normal.concat('Con matrícula');
  if (['V-MAT-02', 'RF-MAT-001', 'RF-EST-010'].includes(k))
    return normal.concat('Periodo cerrado', 'Requisitos incompletos', 'Solicitud enviada', 'Matrícula aprobada');
  if (
    ['V-MAT-11', 'RF-MAT-009', 'RF-MAT-008', 'V-MAT-09', 'RF-SEC-002', 'RF-MAT-010', 'RF-MAT-011', 'V-MAT-10'].includes(
      k,
    )
  )
    return normal.concat('Observada', 'Matrícula aprobada', 'Registro oficial', 'Vacío');
  if (['V-MAT-07', 'RF-MAT-005'].includes(k)) return normal.concat('Solicitud enviada', 'Matrícula aprobada');
  if (k === 'RF-EST-007' || k === 'RF-EST-009') return normal.concat('Notas publicadas');
  if (k === 'V-NOT-02' || k === 'V-NOT-03' || k === 'RF-SEC-005' || k === 'RF-DOC-009')
    return normal.concat('Registro habilitado', 'Acta remitida', 'Acta validada', 'Notas publicadas', 'Vacío');
  if (k === 'V-NOT-01') return normal.concat('Registro habilitado');
  if (k === 'V-ASI-01') return normal.concat('Registro habilitado', 'Asistencia registrada');
  if (k === 'RF-EST-008') return normal.concat('Asistencia registrada');
  if (k === 'V-ASI-02' || k === 'V-ASI-03') return normal.concat('Pendiente', 'Aprobada', 'Rechazada');
  if (['RF-CAJ-002', 'RF-CAJ-003', 'RF-CAJ-009'].includes(k)) return normal.concat('Pago pendiente', 'Caja cerrada');
  if (k === 'RF-CAJ-006') return normal.concat('Caja cerrada');
  if (k === 'V-CIE-01') return normal.concat('Listo para cerrar', 'Periodo cerrado');
  if (k === 'V-CFG-06') return normal.concat('En preparación');
  if (['RF-TRA-003', 'RF-TRA-005', 'RF-TRA-004', 'V-EXP-03', 'RF-SEC-003'].includes(k))
    return normal.concat('Observada', 'Vacío');
  if (
    [
      'V-EXP-02',
      'V-BIE-01',
      'V-SUB-01',
      'V-RES-01',
      'V-REV-01',
      'V-CON-01',
      'V-TIT-01',
      'V-TIT-02',
      'RF-SEC-004',
      'RF-SEC-007',
    ].includes(k)
  )
    return normal.concat('Observada', 'Aprobada', 'Rechazada', 'Vacío');
  if (k === 'V2-AC-01' || k === 'RF-USU-004') return normal.concat('Cuenta suspendida');
  if (
    [
      'RF-USU-001',
      'RF-USU-003',
      'RF-SEC-001',
      'RF-SEC-008',
      'RF-CAJ-004',
      'V-ADM-10',
      'RF-PLA-001',
      'RF-PLA-004',
      'RF-PLA-002',
      'RF-PLA-006',
    ].includes(k)
  )
    return normal.concat('Vacío');
  if (
    [
      'RF-ACC-004',
      'RF-ACC-006',
      'RF-ACC-007',
      'P00-UI01',
      'P00-UI02',
      'V-CFG-01',
      'V-CFG-02',
      'V-CFG-03',
      'V3-POL-01',
      'V-ADM-09',
      'V-ADM-02',
      'V-ADM-03',
      'V-ADM-04',
      'V-ADM-05',
      'V-ADM-06',
      'V-ADM-07',
      'RF-ADM-005',
      'RF-CAJ-001',
      'RF-CAJ-005',
      'RF-CAJ-007',
      'RF-EST-004',
      'RF-HOR-006',
      'RF-HOR-001',
    ].includes(k) ||
    /^V-TRA-/.test(k)
  )
    return normal.concat('Validación');
  return normal;
}

function demoStage(kind) {
  let data = makeDB(false),
    p = data.period;
  p.matricula = 'Finalizada';
  p.admission = 'Finalizada';
  p.clases = 'En desarrollo';
  p.notas = 'Habilitado';
  data.date = '2026-10-12';
  let k = p.id + '|UD-401|2026-10-12';
  data.attendance[k] = { 99000103: 'Falta' };
  if (kind === 'close' || kind === 'published') {
    for (let id of data.enrollments[0].courses) {
      let key = p.id + '|' + id;
      data.grades[key] = { 99000103: { u1: 15, u2: 17, w1: 50 } };
      data.acts[key] = { state: 'Publicada' };
    }
    data.official.Actas = { state: 'Cargado', detail: 'Constancia de ejemplo' };
    p.notas = 'Cerrado';
    if (kind === 'close') {
      p.clases = 'Finalizadas';
      data.date = p.end;
    }
  }
  return data;
}

function seedReview(id, st) {
  if (id === 'RF-EST-009' && role === SEC && st === 'Notas publicadas') db = demoStage('published');
  if (st === 'Confirmación') {
    setupStep = 2;
    db.institution.address = 'Pampas';
    db.institution.contact = 'Central institucional';
  }
  if (st === 'Cuenta deshabilitada')
    loginErr = 'No fue posible iniciar sesión. Solicita asistencia para verificar el estado de tu cuenta.';
  if (id === 'V2-LOGIN-ERR') loginName = '99000101';
  if (id === 'V2-AC-01' || id === 'RF-USU-004') {
    let a = findUser('99000102');
    a.temporary = true;
    if (st === 'Cuenta suspendida') a.state = 'Suspendida';
  }
  if (id === 'RF-USU-002') {
    sOf('99000102').account = false;
    db.accounts = db.accounts.filter((a) => a.id !== '99000102');
  }
  if (['RF-TRA-002', 'V-TRA-16'].includes(id) && st === 'Normal') db.requests = [];
  if (id === 'V-TRA-15' || st === 'Egreso') userId = '99000104';
  if (st === 'Ingresante') userId = '99000102';
  if (st === 'Con matrícula') userId = '99000103';
  if (id === 'V-TRA-10') student().situation = 'Reserva de matrícula';
  if (id === 'V2-MAT-04') {
    student().extra = ['UD-501'];
    db.offer.push({
      ...course('UD-401'),
      id: 'UD-501',
      name: 'Unidad de adelanto · ejemplo',
      cycle: 5,
      day: 4,
      slot: 0,
    });
  }
  if (id === 'V-MAT-01') userId = '99000102';
  if (id === 'V-TRA-13' || (st === 'Notas publicadas' && role === EST)) {
    db = demoStage('published');
    userId = '99000103';
    selectedCourse = 'UD-401';
  }
  if (id === 'V-CIE-01' && st !== 'Normal') {
    db = demoStage('close');
    if (st === 'Periodo cerrado') db.period.state = 'Cerrado';
  }
  if (st === 'En preparación') db.period.state = st;
  if (id === 'V-NOT-01' && st === 'Registro habilitado') db.period.notas = 'Habilitado';
  if (id === 'V-ASI-02' || id === 'V-ASI-03') {
    db = demoStage('class');
    if (role === EST) userId = '99000103';
    let key = Object.keys(db.attendance)[0];
    if (st !== 'Normal') {
      db.just.push({
        id: 'J-1',
        key,
        state: st,
        student: '99000103',
        reason: 'Solicitud de ejemplo',
        reply: st === 'Pendiente' ? '' : 'Decisión comunicada',
      });
      if (st === 'Aprobada') db.attendance[key]['99000103'] = 'Falta justificada';
    }
  }
  if (/MAT|SEC-002/.test(id)) {
    let e = enr(role === EST ? userId : '99000101');
    if (e && st !== 'Normal') {
      e.state =
        {
          Observada: 'Observada',
          'Matrícula aprobada': 'Aprobada',
          'Registro oficial': 'Registrada en REGISTRA',
          'Solicitud enviada': 'Enviada',
        }[st] || e.state;
      e.observation = st === 'Observada' ? 'Revisa los datos y vuelve a enviar tu solicitud.' : '';
      if (enrolled(e)) {
        e.payment = 'Pagado';
        e.receipt = '0002';
      }
    }
    if (id === 'V-MAT-11' && st === 'Normal' && e) {
      e.state = 'Enviada';
      e.observation = '';
    }
    if (st === 'Vacío') db.enrollments = [];
  }
  if (st === 'Vacío' && id !== 'RF-SEC-002' && !id.includes('MAT')) {
    db.people = [];
    db.students = [];
    db.cash = [];
    db.applicants = [];
    db.offer = [];
    db.plans = [];
    db.programs = [];
    db.requests = [];
    if (role === EST && !sOf(userId)) db.students = makeDB(false).students;
  }
  if (id === 'RF-ADM-005' || id === 'V-ADM-07') appDraft.born = '2011-06-12';
  if (id === 'V-ADM-08') {
    publicStep = 3;
    screen = 'public-form';
  }
  if (id === 'V-EXP-04' || id === 'RF-TRA-006') {
    if (db.requests[0]) db.requests[0].state = 'Observado';
  }
  if (db.requests[0]) {
    let q = db.requests[0];
    q.period = db.period.id;
    q.step = Math.max(0, q.route.indexOf(q.owner));
    if (id === 'V-EXP-05' || id === 'RF-TRA-007' || id === 'RF-TRA-008') {
      q.docNo = '001-2026';
      q.state = 'Cerrado';
      q.payment = 'Pagado';
      q.detail = { response: 'Documento emitido' };
    }
  }
}

function adaptPreview() {
  if (previewState !== 'Validación' || screen === 'home') return;
  const host = document.querySelector('.review-preview') || app,
    el = host.querySelector('form[data-form]'),
    field =
      el?.querySelector('input[required]:not([disabled]),select[required],textarea[required]') ||
      el?.querySelector('input:not([disabled]),textarea,select');
  if (!field) return;
  field.setAttribute('aria-invalid', 'true');
  field.value = '';
  let label = field.closest('.field')?.querySelector('label')?.innerText?.replace('*', '').trim() || 'Dato';
  field.insertAdjacentHTML(
    'afterend',
    '<span class="help validation">' + E(label) + ' · Completa este dato antes de continuar.</span>',
  );
}

function suggestedState(id) {
  if (reviewReturn !== 'flow') return 'Normal';
  let st = {
    'G03-05': 'Convocatoria cerrada',
    'G04-06': 'Requisitos incompletos',
    'G04-30': 'Solicitud enviada',
    'G04-33': 'Pago pendiente',
    'G04-39': 'Observada',
    'G04-48': 'Registro oficial',
    'G05-02': 'Con matrícula',
    'G05-06': 'Registro habilitado',
    'G05-07': 'Asistencia registrada',
    'G06-04': 'Registro habilitado',
    'G06-05': 'Registro habilitado',
    'G06-07': 'Acta remitida',
    'G06-12A': 'Acta validada',
    'G06-14': 'Notas publicadas',
    'G07-05': 'Listo para cerrar',
    'G02-06': 'En preparación',
  }[reviewNid];
  return st && reviewSet(V[id]).includes(st) ? st : 'Normal';
}

function reviewNav() {
  if (reviewReturn !== 'flow') return ex('← Anterior', 'step', '-1') + ex('Siguiente →', 'step', '1');
  return ex('Volver al paso del flujo', 'to-flow') + ex('Recorrer el siguiente paso', 'forward-flow');
}
