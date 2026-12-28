/* MiCAMPUS 4 · Menú lateral, encabezado, inicio por rol y cambio de pantalla. */
function go(t, id, cls = '') {
  if (role && V[id] && !canView(id)) return '';
  return btn(t, 'view', { cls, data: { id } });
}

function setRoute(next, id = null, record = true) {
  if (record) prev.push({ screen, viewId, filter });
  screen = next;
  viewId = id;
  filter = '';
  recFilter = '';
  mobileOpen = false;
  if (!(next === 'view' && id === 'V-NOT-03' && role === DOC)) selectedCourse = null;
  stateTab = '';
  selectedAct = null;
  render();
  window.scrollTo(0, 0);
}

function back() {
  const p = prev.pop();
  if (!p) return setRoute(role ? 'home' : 'login', null, false);
  screen = p.screen;
  viewId = p.viewId;
  filter = p.filter;
  render();
}

function canView(id, r = role) {
  const v = V[id];
  if (!v || !v.roles.includes(r) || ['reference', 'context'].includes(v.catalog)) return false;
  if (isPreview()) return true;
  const a = currentUser();
  if (a.direct && a.direct[id] === false) return false;
  if (r === EST && !studentAccess(id, sOf(userId))) return false;
  if (a.direct?.[id] === true) return true;
  const arr = db.permissions[r];
  return !Array.isArray(arr) || arr.includes(id) || id.startsWith('RF-ACC-');
}

function menuGroup(v, r) {
  let id = v.id;
  if (r === EST) {
    if (/^(RF-MAT|V-MAT|V2-MAT)/.test(id) || id === 'RF-EST-010' || id === 'V3-REP-01') return 'Mi matrícula';
    if (/^RF-EST-00[5678]$/.test(id) || ['RF-EST-011', 'V-NOT-03', 'V-ASI-02'].includes(id))
      return id === 'RF-EST-007' || id === 'RF-EST-008' ? 'Notas e historial académico' : 'Formación académica';
    if (['RF-EST-009', 'V2-NOT-01'].includes(id)) return 'Notas e historial académico';
    if (/^(V-TRA|V-EXP|RF-TRA|V-PRA)/.test(id)) return 'Mis trámites';
    if (['RF-EST-003', 'RF-EST-004', 'RF-USU-006'].includes(id)) return 'Perfil del estudiante';
    if (id === 'RF-EST-012' || id === 'RF-EST-013') return 'Servicios y comunicados';
    return 'Situación académica';
  }
  if (r === DOC) {
    if (/^V-(NOT|ASI|REV)/.test(id) || ['RF-DOC-009', 'V3-REP-01'].includes(id)) return 'Evaluación y asistencia';
    if (/^RF-DOC-00[4567]$/.test(id) || id === 'V-HOR-02') return 'Cursos y horarios';
    if (/^RF-DOC-00[23]$/.test(id) || /^V-DOC/.test(id) || id === 'RF-USU-006') return 'Perfil y documentación';
    if (id === 'RF-DOC-010' || id === 'RF-DOC-011') return 'Servicios y comunicados';
    if (/^(RF-TRA|V-PRA|V-EXP)/.test(id)) return 'Expedientes y trámites';
    return 'Mi docencia';
  }
  if (/^RF-USU/.test(id) || id === 'V2-AC-01') return 'Usuarios y accesos';
  if (/^(V-CFG|V3-POL)/.test(id)) return 'Configuración';
  if (/^V-ADM|^RF-ADM/.test(id)) return 'Admisión';
  if (/^RF-PLA|^V-PLA/.test(id)) return 'Plan de estudios';
  if (/^RF-HOR|^V-HOR/.test(id) || /^V-DOC/.test(id) || /^RF-DOC-004/.test(id)) return 'Programación académica';
  if (/^RF-MAT|^V-MAT|^V2-MAT/.test(id) || id === 'RF-SEC-002') return 'Matrículas';
  if (/^RF-CAJ/.test(id)) return 'Caja y tesorería';
  if (/^V-REG|^V-CIE|^RF-SEC-00[5689]/.test(id)) return 'Registro oficial y cierre';
  if (/^V-NOT|^V-ASI|^RF-DOC-009|^V-REV/.test(id) || id === 'V3-REP-01') return 'Evaluación y asistencia';
  if (/^V-TRA|^V-EXP|^RF-TRA|^V-BIE|^V-CON|^V-SUB|^V-RES|^V-PRA|^V-TIT|^RF-SEC-00[347]/.test(id))
    return 'Expedientes y trámites';
  return 'Información académica';
}

function labelOf(id) {
  return shortTitles[id] || V[id]?.title || id;
}

function groups(r) {
  const g = {};
  for (let v of ACTIVE) {
    if (!inMenu(v.id, r) || !canView(v.id, r) || authViews.has(v.id) || ['RF-EST-001', 'RF-DOC-001'].includes(v.id))
      continue;
    let m = menuGroup(v, r);
    (g[m] ??= []).push(v);
  }
  for (let a of Object.values(g))
    a.sort(
      (x, y) =>
        (menuPriority.includes(x.id) ? menuPriority.indexOf(x.id) : 999) -
        (menuPriority.includes(y.id) ? menuPriority.indexOf(y.id) : 999),
    );
  return groupOrder.filter((k) => g[k]?.length).map((k) => [k, g[k]]);
}

function sidebar() {
  const g = groups(role);
  const cur =
    screen === 'view' && viewId ? menuGroup(V[viewId] || { id: viewId }, role) : screen === 'group' ? viewId : '';
  return (
    '<aside class="sidebar' +
    (mobileOpen ? ' open' : '') +
    '"><div class="sidebrand">' +
    brand() +
    '</div><div class="side-caption"><span>' +
    E(role === EST ? 'Menú académico' : role === DOC ? 'Menú docente' : 'Menú de gestión') +
    '</span><button type="button" data-action="mobile-menu" aria-label="Cerrar menú">' +
    I('menu') +
    '</button></div><nav class="nav-scroll" aria-label="Menú principal"><button class="navitem ' +
    (screen === 'home' ? 'active' : '') +
    '" data-action="home">' +
    I('home') +
    '<span class="navlabel">Inicio</span></button>' +
    g
      .map(([k, list]) => {
        let on = cur === k,
          expand = opened[k] ?? on;
        let direct = list;
        return (
          '<button class="navitem ' +
          (on ? 'active' : '') +
          '" data-action="group" data-id="' +
          E(k) +
          '" aria-expanded="' +
          !!expand +
          '">' +
          I(groupIcons[k] || 'folder') +
          '<span class="navlabel">' +
          E(k) +
          '</span>' +
          I('down', 'chev') +
          '</button>' +
          (expand
            ? '<div class="subnav">' +
              direct
                .map(
                  (v) =>
                    '<button data-action="view" data-id="' +
                    v.id +
                    '" class="' +
                    (viewId === v.id || (v.id === 'RF-EST-010' && ['V-MAT-04', 'V-MAT-05', 'V-MAT-06'].includes(viewId))
                      ? 'active'
                      : '') +
                    '">' +
                    E(labelOf(v.id)) +
                    '</button>',
                )
                .join('') +
              (list.length > direct.length
                ? '<button data-action="group-all" data-id="' +
                  E(k) +
                  '">Ver todas las opciones (' +
                  list.length +
                  ')</button>'
                : '') +
              '</div>'
            : '')
        );
      })
      .join('') +
    '</nav><div class="side-bottom">' +
    E(db.institution.name) +
    '</div></aside>'
  );
}

function header() {
  return (
    '<header class="topbar"><div class="top-left">' +
    btn('', 'mobile-menu', { icon: 'menu', cls: 'icon mobilemenu' }) +
    '<span class="path">' +
    E(roleShort[role] || role) +
    ' <span style="opacity:.6"> / </span> ' +
    E(screen === 'home' ? 'Inicio' : screen === 'group' ? viewId : menuGroup(V[viewId] || { id: viewId || '' }, role)) +
    '</span></div><div class="actions">' +
    btn(today(), 'mc-date', { cls: 'small demo-date' }) +
    '<button type="button" class="profile" data-action="profile-menu"><span class="avatar">' +
    E(initials(currentUser().name)) +
    '</span><span class="profiletext">' +
    E(currentUser().name) +
    '<small>' +
    E(roleShort[role] || role) +
    '</small></span>' +
    I('down') +
    '</button>' +
    btn('Salir', 'logout', { cls: 'small', icon: 'logout' }) +
    '</div></header>'
  );
}

function shell(body) {
  return (
    '<div class="shell">' +
    sidebar() +
    '<div class="workspace">' +
    header() +
    '<main class="content" id="main">' +
    (screen === 'view' && viewId === 'RF-HOR-003' && db.guide
      ? notice(db.guide.text, 'info', 'Lineamientos de programación')
      : '') +
    body +
    '</main><footer class="foot">© 2026 MiCAMPUS · ' +
    E(db.institution.name) +
    '</footer></div></div>'
  );
}

function profileMenu() {
  openModal(
    'Mi cuenta',
    '<div class="row" style="margin-bottom:16px"><span class="avatar big">' +
      E(initials(currentUser().name)) +
      '</span><div><h3>' +
      E(currentUser().name) +
      '</h3><p class="muted">' +
      E(role) +
      '</p></div></div><div class="list">' +
      (currentUser().roles.length > 1
        ? '<div class="listrow"><span>Cargo de trabajo</span>' +
          btn('Cambiar cargo', 'change-role', { cls: 'small' }) +
          '</div>'
        : '') +
      '<div class="listrow"><span>Perfil institucional</span>' +
      go('Consultar', 'RF-USU-006', 'small') +
      '</div><div class="listrow"><span>Seguridad de la cuenta</span>' +
      go('Cambiar contraseña', 'RF-ACC-007', 'small') +
      '</div></div>',
    btn('Cerrar sesión', 'logout', { cls: 'secondary', icon: 'logout' }),
  );
}

function studentHome() {
  let s = student(),
    e = enr(),
    restricted = s.kind === 'primera' && !enrolled(e),
    graduated = s.kind === 'egreso';
  const state = graduated ? 'Egresada' : restricted ? 'Acceso de ingresante' : e?.state || 'Sin matrícula';
  let tiles = graduated
    ? [
        ['Historial académico', 'RF-EST-009', 'chart', 'Calificaciones oficiales'],
        ['Mis trámites', 'V-EXP-01', 'folder', 'Titulación y documentos'],
      ]
    : restricted
      ? [
          ['Estado de requisitos', 'V-MAT-02', 'checkfile', 'Consulta tu situación'],
          ['Primera matrícula', 'RF-EST-010', 'file', 'Cursos del primer ciclo'],
          ['Datos personales', 'RF-EST-003', 'user', 'Expediente del ingresante'],
          ['Mis trámites', 'V-EXP-01', 'folder', 'Solicitudes institucionales'],
        ]
      : [
          ['Información académica', 'RF-EST-002', 'file', 'Trayectoria y situación académica'],
          ['Estado de requisitos', 'V-MAT-02', 'checkfile', 'Revisión previa a la matrícula'],
          ['Mi matrícula', 'RF-EST-010', 'file', 'Proceso e historial'],
          ['Horario y docentes', 'RF-EST-011', 'calendar', 'Clases y ambientes'],
          ['Plan de estudios', 'RF-EST-005', 'book', 'Estructura curricular'],
          ['Mis trámites', 'V-EXP-01', 'folder', 'Solicitudes y documentos'],
        ];
  return (
    title(
      '¡Hola, ' + E(s.name.split(' ')[0].toUpperCase()) + '!',
      'Consulta tu información académica y gestiona tus trámites.',
      tag(db.period.id || 'Sin periodo', 'neutral'),
    ) +
    '<div class="grid12">' +
    panel(
      'Accesos rápidos',
      '<div class="quick">' +
        tiles
          .map((a) =>
            a[1] === 'RF-EST-010' && e && e.state !== 'Borrador'
              ? ['Estado de matrícula', 'V-MAT-11', 'file', 'Consultar solicitud y ficha']
              : a,
          )
          .filter((a) => canView(a[1]))
          .map((a) => navTile(...a))
          .join('') +
        '</div>',
      's8',
    ) +
    panel(
      'Mi estado académico',
      '<div class="row"><div class="avatar big">' +
        E(initials(s.name)) +
        '</div><div><h3>' +
        E(s.name) +
        '</h3><small>' +
        E(s.program) +
        '</small></div></div><div class="section">' +
        rowsOf({ 'Situación actual': s.situation, 'Plan de estudios': s.plan, Ciclo: s.cycle }) +
        '</div>' +
        tag(state) +
        '<div class="section">' +
        (restricted
          ? go('Ver datos personales', 'RF-EST-003', 'secondary')
          : go('Consultar mi información', 'RF-EST-002', 'secondary')) +
        '</div>',
      's4',
    ) +
    panel(
      graduated ? 'Continuidad de trámites' : 'Antes de matricularte',
      graduated
        ? notice('Tu historial y solicitudes de titulación permanecen disponibles.', 'good') +
            '<div class="section">' +
            go('Trámite de titulación', 'V-TRA-15', 'primary') +
            '</div>'
        : '<div class="list">' +
            [
              ['Situación académica', s.academic],
              ['Documentos de admisión', s.docs],
              ['Pago presencial', e?.payment === 'Pagado'],
              ['Encuesta de Bienestar', s.survey || !db.settings.surveyRequired],
            ]
              .map(
                ([t, ok]) =>
                  '<div class="listrow"><div class="row"><span class="iconbox sm">' +
                  I(ok ? 'check' : 'clock') +
                  '</span><b>' +
                  E(t) +
                  '</b></div>' +
                  tag(ok ? 'Conforme' : 'Por completar') +
                  '</div>',
              )
              .join('') +
            '</div><div class="section">' +
            go('Ver estado de requisitos', 'V-MAT-02', 'secondary') +
            '</div>',
      's7',
    ) +
    panel(
      'Periodo académico',
      rowsOf({
        Periodo: db.period.id || '—',
        Matrícula: db.period.matricula,
        Clases: db.period.clases,
        'Registro de notas': db.period.notas,
      }) +
        (enrolled(e) ? '<div class="section">' + go('Ver ficha de matrícula', 'V-MAT-10', 'primary') + '</div>' : ''),
      's5',
    ) +
    '</div>'
  );
}

function roleHome() {
  const r = role;
  let stats = [],
    tasks = [],
    primary = '';
  if (r === TIC) {
    stats = [
      ['Personas', db.people.length, 'Personas registradas', 'users'],
      ['Cuentas activas', db.accounts.filter((a) => a.state === 'Activa').length, 'Accesos vigentes', 'shield'],
      ['Ingresantes sin cuenta', db.students.filter((s) => !s.account).length, 'Padrón validado', 'cap'],
      ['Periodo', db.period.id || '—', db.period.state, 'calendar'],
    ];
    tasks = [
      ['Personas registradas', 'RF-USU-001', 'users', 'Altas de personal'],
      ['Cuentas de ingresantes', 'RF-USU-002', 'cap', 'Alta desde padrón oficial'],
      ['Roles y permisos', 'RF-USU-005', 'shield', 'Asignación por cargo'],
      ['Periodo académico', 'V-CFG-02', 'calendar', 'Crear y activar'],
      ['Configuración institucional', 'V-CFG-01', 'building', 'Datos de la institución'],
      ['Reglas académicas', 'V3-POL-01', 'settings', 'Parámetros de evaluación'],
    ];
  } else if (r === SEC) {
    stats = [
      [
        'Solicitudes de matrícula',
        db.enrollments.filter((e) => e.period === db.period.id && ['Enviada', 'Observada'].includes(e.state)).length,
        'Por revisar',
        'file',
      ],
      [
        'Matriculados',
        db.enrollments.filter((e) => e.period === db.period.id && enrolled(e)).length,
        'Confirmados',
        'users',
      ],
      ['Ingresantes', db.students.filter((s) => s.kind === 'primera').length, 'Padrón', 'cap'],
      [
        'Expedientes',
        db.requests.filter((q) => q.owner === SEC && !['Cerrado', 'Rechazado'].includes(q.state)).length,
        'Por atender',
        'folder',
      ],
    ];
    tasks = [
      ['Validar matrículas', 'V-MAT-09', 'checkfile', 'Requisitos y pagos'],
      ['Ingresantes', 'V-ADM-10', 'cap', 'Relación oficial'],
      ['Registro en REGISTRA', 'V-REG-01', 'file', 'Seguimiento de carga'],
      ['Calendario', 'V-CFG-03', 'calendar', 'Habilitar matrícula'],
      ['Actas y notas', 'V-NOT-03', 'book', 'Consolidar y publicar'],
      ['Cierre del periodo', 'V-CIE-01', 'check', 'Validar información oficial'],
    ];
  } else if (r === CAJA) {
    stats = [
      [
        'Ingresos',
        money(db.cash.filter((x) => x.state === 'Registrado').reduce((a, c) => a + c.amount, 0)),
        'Cobros de ejemplo',
        'wallet',
      ],
      ['Órdenes por cobrar', obligations().length, 'Matrículas, trámites y admisión', 'file'],
      ['Recibos', db.cash.length, 'Movimientos', 'checkfile'],
      ['Caja', db.cashOpen ? 'Abierta' : 'Cerrada', 'Estado de atención', 'clock'],
    ];
    tasks = [
      ['Registrar cobro', 'RF-CAJ-003', 'wallet', 'Pago presencial'],
      ['Consultar pagos', 'RF-CAJ-004', 'search', 'Verificación'],
      ['Apertura y cierre', 'RF-CAJ-006', 'clock', 'Control de caja'],
      ['Conceptos y tasas', 'RF-CAJ-001', 'settings', 'Tarifario de ejemplo'],
      ['Reportes', 'RF-CAJ-009', 'chart', 'Recaudación'],
      ['Expedientes', 'V-EXP-03', 'folder', 'No adeudo y trámites'],
    ];
  } else if (r === DOC) {
    stats = [
      ['Unidades asignadas', myCourses().length, 'Oferta del periodo', 'book'],
      [
        'Estudiantes',
        new Set(myCourses().flatMap((c) => studentsOf(c.id).map((s) => s.id))).size,
        'Matriculados',
        'users',
      ],
      ['Registro de notas', db.period.notas, 'Periodo actual', 'chart'],
      ['Clases', db.period.clases, 'Desarrollo académico', 'calendar'],
    ];
    tasks = [
      ['Mis cursos', 'RF-DOC-005', 'book', 'Unidades asignadas'],
      ['Horario de clases', 'RF-DOC-006', 'calendar', 'Ambientes y sesiones'],
      ['Registrar asistencia', 'V-ASI-01', 'checkfile', 'Control por sesión'],
      ['Registrar notas', 'V-NOT-02', 'chart', 'Evaluaciones del periodo'],
      ['Actas', 'V-NOT-03', 'file', 'Resultados y remisión'],
      ['Mi expediente', 'RF-DOC-003', 'user', 'Datos y documentos'],
    ];
  } else if ([UA, JUA, COORD, DIR].includes(r)) {
    stats = [
      ['Plan de estudios', db.plan, 'Versión institucional', 'book'],
      ['Horario', db.schedule, 'Programación del periodo', 'calendar'],
      ['Unidades ofertadas', db.offer.length, 'Oferta académica', 'cap'],
      [
        'Expedientes',
        db.requests.filter((q) => q.owner === r && !['Cerrado', 'Rechazado'].includes(q.state)).length,
        'Por atender',
        'folder',
      ],
    ];
    tasks =
      r === UA
        ? [
            ['Configurar convocatoria', 'V-ADM-09', 'cap', 'Admisión'],
            ['Programas', 'RF-PLA-001', 'book', 'Registrar programa'],
            ['Plan de estudios', 'RF-PLA-002', 'file', 'Versión de plan'],
            ['Expediente docente', 'V-DOC-02', 'users', 'Revisión documental'],
            ['Oferta académica', 'RF-HOR-001', 'calendar', 'Programación'],
          ]
        : r === JUA
          ? [
              ['Revisar programación', 'RF-HOR-004', 'calendar', 'Aprobar propuesta'],
              ['Publicar horarios', 'RF-HOR-005', 'calendar', 'Remisión'],
              ['Convalidaciones', 'V-CON-01', 'folder', 'Evaluación'],
              ['Solicitudes y adelantos', 'V-SUB-01', 'checkfile', 'Evaluación autorizada'],
              ['Titulación', 'V-TIT-01', 'cap', 'Evaluación y jurado'],
            ]
          : r === COORD
            ? [
                ['Propuesta de horario', 'V-HOR-01', 'calendar', 'Distribución y cruces'],
                ['Carga docente', 'RF-HOR-002', 'users', 'Asignaciones'],
                ['Justificaciones', 'V-ASI-03', 'checkfile', 'Revisar solicitud'],
                ['Documentación pedagógica', 'V-DOC-01', 'file', 'Sílabos y sustento'],
                ['Subsanación y adelanto', 'V-SUB-01', 'folder', 'Evaluar'],
              ]
            : [
                ['Revisión del plan', 'V-PLA-01', 'book', 'Aprobar u observar'],
                ['Resoluciones', 'V-RES-01', 'file', 'Autorizaciones'],
                ['Reportes de recaudación', 'RF-CAJ-009', 'chart', 'Consulta'],
                ['Reportes académicos', 'RF-SEC-009', 'chart', 'Gestión'],
              ];
  } else {
    stats = [
      ['Expedientes asignados', db.requests.filter((q) => q.owner === r).length, 'Bandeja', 'folder'],
      [
        'Por resolver',
        db.requests.filter((q) => q.owner === r && !['Cerrado', 'Rechazado'].includes(q.state)).length,
        'Atención',
        'clock',
      ],
      [
        'Observados',
        db.requests.filter((q) => q.owner === r && q.state === 'Observado').length,
        'Subsanación',
        'alert',
      ],
      ['Periodo', db.period.id || '—', 'Académico', 'calendar'],
    ];
    tasks =
      r === BIE
        ? [
            ['Apoyo económico', 'V-BIE-01', 'wallet', 'Evaluar sustento'],
            ['Bandeja de expedientes', 'V-EXP-03', 'folder', 'Solicitudes'],
          ]
        : r === MP
          ? [
              ['Catálogo de trámites', 'RF-TRA-001', 'file', 'Configurar servicios'],
              ['Recibir expediente', 'RF-TRA-003', 'inbox', 'Recepción'],
              ['Bandeja de expedientes', 'V-EXP-03', 'folder', 'Derivación y atención'],
              ['Entrega y archivo', 'V-EXP-05', 'checkfile', 'Cerrar expediente'],
            ]
          : [
              ['Solicitudes de idiomas', 'V-EXP-03', 'file', 'Constancias'],
              ['Entrega y archivo', 'V-EXP-05', 'checkfile', 'Registrar entrega'],
            ];
  }
  tasks = tasks.filter((a) => canView(a[1], r));
  return (
    title(
      '¡Hola, ' + currentUser().name.split(' ')[0].toUpperCase() + '!',
      'Panel de ' + roleShort[r] + '.',
      tag(db.period.id || 'Sin periodo', 'neutral'),
    ) +
    '<div class="grid12">' +
    stats.map((a) => metric(...a)).join('') +
    panel(
      'Acciones de trabajo',
      tasks.length
        ? '<div class="quick">' + tasks.map((a) => navTile(...a)).join('') + '</div>'
        : empty('No hay acciones asignadas'),
      's8',
    ) +
    panel(
      'Estado del periodo',
      rowsOf({
        Periodo: db.period.id || '—',
        Plan: db.plan,
        Horario: db.schedule,
        Matrícula: db.period.matricula,
        Clases: db.period.clases,
        Notas: db.period.notas,
      }),
      's4',
    ) +
    panel(
      r === DOC ? 'Actividad académica' : 'Actividad reciente',
      db.audit.filter((x) => x.role === r).length
        ? '<div class="timeline">' +
            db.audit
              .filter((x) => x.role === r)
              .slice(0, 5)
              .map(
                (x) =>
                  '<div class="event"><span class="iconbox">' +
                  I('check') +
                  '</span><div><strong>' +
                  E(x.action) +
                  '</strong><p>' +
                  E(x.detail) +
                  ' · ' +
                  E(x.date) +
                  '</p></div></div>',
              )
              .join('') +
            '</div>'
        : empty('Sin actividad reciente', 'Los movimientos de la sesión se mostrarán aquí.'),
      's7',
    ) +
    panel(
      'Información institucional',
      rowsOf({ Institución: db.institution.name, 'Cargo activo': r, Cuenta: currentUser().id }) +
        '<div class="section">' +
        btn('Mi cuenta', 'profile-menu', { cls: 'secondary', icon: 'user' }) +
        '</div>',
      's5',
    ) +
    '</div>'
  );
}

function groupPage(id) {
  const g = groups(role).find(([n]) => n === id);
  return (
    title(id, 'Opciones de ' + roleShort[role]) +
    (!g
      ? empty('Sin opciones asignadas')
      : '<div class="grid12">' +
        g[1]
          .map(
            (v) =>
              '<div class="s4">' +
              navTile(
                labelOf(v.id),
                v.id,
                groupIcons[id] || 'file',
                v.kind === 'document'
                  ? 'Consulta y documento'
                  : v.kind === 'form'
                    ? 'Gestión institucional'
                    : 'Consulta',
              ) +
              '</div>',
          )
          .join('') +
        '</div>')
  );
}

function viewPage(id) {
  if (!V[id]) return empty('Vista no encontrada');
  if (!canView(id, role))
    return (
      title('Acceso restringido', 'Esta vista corresponde a un cargo autorizado.') +
      panel(
        '',
        notice('No tienes permiso para realizar esta acción con el cargo actual.') +
          btn('Volver a inicio', 'home', { cls: 'secondary' }),
        's12',
      )
    );
  if (
    !isPreview() &&
    role === EST &&
    student().kind === 'egreso' &&
    ((/^(RF-MAT|V-MAT|V2-MAT)/.test(id) && !['V-MAT-10', 'V-MAT-07'].includes(id)) ||
      ['RF-EST-006', 'RF-EST-011', 'V-ASI-02'].includes(id))
  )
    return (
      title('Matrícula', 'Tu cuenta conserva el historial y los trámites de egreso.') +
      panel(
        '',
        notice('La trayectoria académica está concluida.') + go('Ver historial', 'V-MAT-10', 'secondary'),
        's12',
      )
    );
  let specific = special(id);
  if (specific != null) return specific;
  if (id === 'RF-EST-001' || id === 'V3-DASH' || id === 'RF-DOC-001' || id === 'V2-MAT-05')
    return role === EST ? studentHome() : roleHome();
  if (id === 'RF-EST-002') return academicPage();

  if (['RF-EST-004', 'RF-DOC-002'].includes(id)) return profilePage(id);
  if (['RF-ACC-004', 'RF-ACC-007'].includes(id)) return passwordPage();
  if (id === 'RF-ACC-008')
    return (
      title('Cerrar sesión') +
      panel('', notice('Finaliza la sesión de este cargo.') + btn('Cerrar sesión', 'logout', { cls: 'primary' }), 's12')
    );
  if (id === 'RF-ACC-009')
    return (
      title('Seleccionar cargo') +
      panel('', (currentUser().roles || []).map((r) => btn(r, 'select-role', { data: { role: r } })).join(' '), 's12')
    );
  if (id === 'RF-USU-003' || id === 'RF-USU-004') return accountTable(id === 'RF-USU-004' ? 'state' : 'edit');

  if (id === 'RF-USU-002') return createIncomingPage();

  if (id === 'RF-USU-007')
    return (
      title('Historial de cuentas y permisos') +
      panel(
        'Registro de acciones',
        table(
          ['Fecha', 'Cargo', 'Acción', 'Detalle'],
          db.audit
            .filter((a) => /cuenta|cargo|permiso|persona/i.test(a.action))
            .map((a) => [E(a.date), E(a.role), E(a.action), E(a.detail)]),
        ),
        's12',
      )
    );
  if (id.startsWith('V-CFG') || id === 'V3-POL-01') {
    let c = configPage(id);
    if (c) return c;
  }
  if (id === 'V-ADM-09') return admissionConfig();
  if (['V-ADM-10', 'RF-MAT-002'].includes(id)) return incomingPage();
  if (/^RF-PLA|^V-PLA/.test(id)) {
    let p = planPage(id);
    if (p) return p;
  }

  if (['RF-EST-005', 'RF-EST-006', 'RF-DOC-005', 'RF-DOC-007'].includes(id)) return courseListPage(id);
  if (['V-MAT-02', 'V2-MAT-02', 'V-MAT-01', 'RF-MAT-003', 'RF-MAT-001'].includes(id) && role === EST)
    return requirementsPage();
  if (id === 'V-MAT-03') return surveyPage();
  if (
    [
      'RF-EST-010',
      'V-MAT-04',
      'RF-MAT-004',
      'V2-MAT-01',
      'V2-MAT-03',
      'V2-MAT-04',
      'RF-MAT-006',
      'V-MAT-05',
      'V-MAT-06',
      'RF-MAT-007',
    ].includes(id) &&
    role === EST
  )
    return matWizard(id);
  if (id === 'V-MAT-11' || id === 'RF-MAT-009') return enrollmentStatus();
  if (['V-MAT-10', 'RF-MAT-011'].includes(id)) return enrollmentHistory();
  if (['V-MAT-07', 'RF-MAT-005'].includes(id) && role === EST) return paymentStudent();
  if (['V-MAT-09', 'RF-MAT-008', 'RF-MAT-010', 'RF-SEC-002', 'RF-MAT-003'].includes(id) && role === SEC)
    return secretaryMat();
  if (/^RF-CAJ/.test(id)) return treasuryPage(id);
  if (['V-REG-01', 'RF-MAT-012', 'RF-SEC-006'].includes(id)) return officialPage();
  if (['V-ASI-01', 'RF-EST-008'].includes(id)) return attendancePage(id);
  if (['V-NOT-01', 'V-NOT-02', 'V-NOT-03', 'RF-SEC-005', 'RF-EST-007', 'V2-NOT-01', 'RF-DOC-009'].includes(id))
    return gradePage(id);
  if (id === 'V-CIE-01') return closePage();
  if (id === 'V-EXP-01') return catalogPage();
  if (DATA.caseRoutes[id]) return requestForm(id);

  if (['RF-EST-013', 'RF-DOC-010'].includes(id)) return servicePage();

  return genericPage(id);
}

function workBody() {
  if (screen === 'home') return role === EST ? studentHome() : roleHome();
  if (screen === 'group') return groupPage(viewId);
  return viewPage(viewId);
}

function enter(a, r) {
  userId = a.id;
  role = r;
  roleAccount = null;
  opened = {};
  prev = [];
  matIds = [];
  matInitialized = false;
  matStep = 0;
  filter = '';
  selectedCourse = null;
  stateTab = '';
  if (a.temporary) {
    screen = 'temporary';
    render();
    return;
  }
  if (!db.configured && r === TIC) {
    setupStep = 0;
    screen = 'setup';
    render();
    return;
  }
  screen = 'home';
  viewId = null;
  render();
  window.scrollTo(0, 0);
}

function login(a) {
  let roles = a.roles.filter((r) => enabledRole(a, r));
  if (!roles.length) {
    loginErr = 'La cuenta no tiene un cargo vigente.';
    render();
    return;
  }
  roleAccount = { ...a, roles };
  userId = a.id;
  loginErr = '';
  if (roles.length > 1 && !a.temporary) {
    screen = 'roles';
    render();
  } else enter(a, roles[0]);
}

function logout() {
  closeModal();
  userId = null;
  role = null;
  loginName = '';
  loginErr = '';
  screen = 'login';
  viewId = null;
  opened = {};
  prev = [];
  render();
}

function goTargetPeriod() {
  setRoute(role === TIC ? 'view' : 'home', role === TIC ? 'V-CFG-02' : null);
}

function render() {
  if (REVIEW && reviewing) {
    if (reviewPage === 'preview') {
      app.innerHTML = (standalone ? '' : reviewToolbar()) + previewReview();
      adaptPreview();
      return;
    }
    app.innerHTML =
      reviewToolbar() +
      (reviewPage === 'flow' ? flowReview() : reviewPage === 'sources' ? reviewSources() : galleryReview());
    return;
  }
  let body;
  if (['login', 'recover', 'resetpass', 'temporary', 'roles'].includes(screen)) body = loginContent(screen);
  else if (screen === 'setup') body = setupScreen();
  else if (screen === 'public') body = publicHome();
  else if (screen === 'public-form') body = publicForm();
  else if (screen === 'public-done') body = publicDone();
  else if (screen === 'public-results') body = publicResults();
  else if (screen === 'public-view') body = publicHome();
  else if (!role) {
    screen = 'login';
    body = loginContent();
  } else body = shell(workBody());
  app.innerHTML =
    (REVIEW
      ? '<div class="review-toolbar"><strong>MiCAMPUS · Modo sistema</strong>' +
        btn('Abrir revisión de diseño', 'review-open', { cls: 'small', icon: 'grid' }) +
        '</div>'
      : '') + body;
}

function restoreSession() {
  db = live;
  if (savedSession) {
    ({ screen, viewId, userId, role, opened, filter, showDemo } = savedSession);
    savedSession = null;
  }
  reviewing = false;
  standalone = false;
  render();
}

function inMenu(id, r) {
  if (r === EST && id === 'RF-EST-010' && enr()?.state && enr().state !== 'Borrador') return false;
  if (skipMenu.has(id) || /^V2-(MAT|NOT)|^V-TRA-/.test(id)) return false;
  if (
    (r === EST && ['RF-USU-006', 'RF-TRA-002'].includes(id)) ||
    (r === DOC && ['RF-USU-006', 'RF-DOC-007'].includes(id)) ||
    (r === SEC && id === 'RF-MAT-012')
  )
    return false;
  if (r === MP && ['V-EXP-03', 'V-EXP-05'].includes(id)) return id === 'V-EXP-05';
  return true;
}

function studentAccess(id, s) {
  if (!s) return false;
  if (
    id === 'V-TRA-13' &&
    !isPreview() &&
    (db.period.state === 'Cerrado' ||
      !Object.entries(db.acts).some(
        ([k, a]) => k.startsWith(db.period.id + '|') && a.state === 'Publicada' && db.grades[k]?.[s.id],
      ))
  )
    return false;
  if (s.kind === 'egreso')
    return /^(RF-ACC|RF-USU|RF-EST-00[123459]|RF-EST-01[23]|V-MAT-10|RF-MAT-011|V-EXP|V-TRA-0[234569]|V-TRA-1[56]|RF-TRA)/.test(
      id,
    );
  if (id === 'V-TRA-15') return false;
  if (id === 'V-TRA-10') return ['Reserva de matrícula', 'Licencia', 'Retirado', 'Reserva'].includes(s.situation);
  if (s.kind === 'primera' && !enrolled(enr(s.id)))
    return !/^(RF-EST-00[56789]|RF-EST-011|V-ASI|V-PRA|V3-REP|V2-NOT|V-TRA-(0[234678]|1[02347]))/.test(id);
  return true;
}
