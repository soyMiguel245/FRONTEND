/* MiCAMPUS 4 · Inicio de sesión, cuentas, permisos y configuración. */
function demoPanel() {
  return (
    '<div class="demo-panel"><b>Accesos de demostración</b><p class="muted" style="margin:5px 0 9px">Cuentas ficticias. Clave inicial: <b>Demo2026!</b></p><select id="demo-select" aria-label="Cuenta de demostración"><option value="">Seleccione una cuenta</option>' +
    db.accounts
      .map(
        (a) =>
          '<option value="' +
          E(a.id) +
          '">' +
          E(a.id + ' · ' + a.name + ' · ' + a.roles.map((r) => roleShort[r]).join(' / ')) +
          '</option>',
      )
      .join('') +
    '</select><div class="actions" style="margin-top:9px">' +
    btn('Usar cuenta', 'demo-fill', { cls: 'small primary' }) +
    btn('Sistema preparado', 'reset-ready', { cls: 'small' }) +
    btn('Instalación nueva', 'reset-fresh', { cls: 'small' }) +
    '</div><div class="actions">' +
    btn('Clases y notas', 'reset-class', { cls: 'small' }) +
    btn('Notas publicadas', 'reset-published', { cls: 'small' }) +
    btn('Cierre académico', 'reset-close', { cls: 'small' }) +
    '</div><p class="muted" style="margin-top:7px">Solo datos ficticios. Cambia la fecha simulada desde la barra superior para recorrer el calendario.</p></div>'
  );
}

function loginContent(mode = 'login') {
  let inner = '',
    h = 'Sistema de Matrículas',
    sub = 'Ingresa con tu cuenta institucional';
  if (mode === 'login') {
    inner = form(
      'login',
      '<div class="field"><label for="login-user">Usuario</label><div class="input-icon">' +
        I('user') +
        '<input name="dni" id="login-user" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="Ingrese su usuario" value="' +
        E(loginName) +
        '"></div></div><div class="field"><label for="login-pass">Contraseña</label><div class="input-icon">' +
        I('lock') +
        '<input name="password" id="login-pass" type="password" autocomplete="off" placeholder="Ingrese su contraseña"><button type="button" class="eye" data-action="toggle-eye" aria-label="Mostrar contraseña">' +
        I('eye') +
        '</button></div></div>' +
        (loginErr ? notice(loginErr, 'err') : '') +
        '<div class="forgot"><button class="linkbtn" type="button" data-action="recover">¿Olvidaste tu contraseña?</button></div>' +
        btn('Iniciar sesión', '', { cls: 'primary full', submit: true }) +
        '<hr><div class="admission-note">¿Deseas estudiar en nuestro instituto?</div>' +
        btn('Ficha de admisión', 'public', { cls: 'secondary full' }),
      '',
      'novalidate',
    );
  } else if (mode === 'recover') {
    h = 'Recuperar contraseña';
    sub = 'Solicita un código de verificación para tu cuenta.';
    inner = form(
      'recover',
      '<div class="field"><label for="recover-dni">Usuario</label><div class="input-icon">' +
        I('user') +
        '<input id="recover-dni" name="dni" inputmode="numeric" maxlength="8" placeholder="Ingrese su DNI" required pattern="[0-9]{8}" value="' +
        E(recoveryUser) +
        '"></div></div>' +
        (recoveryStage === 2
          ? notice(
              'Si la cuenta está habilitada, se ha generado un código para el canal registrado. En esta demostración usa 123456.',
              'info',
            ) +
            '<div class="field" style="margin-top:15px"><label for="code">Código de verificación</label><input id="code" name="code" inputmode="numeric" maxlength="6" required pattern="[0-9]{6}" placeholder="Código de 6 dígitos"></div>'
          : '') +
        (loginErr ? notice(loginErr, 'err') : '') +
        btn(recoveryStage === 1 ? 'Enviar código' : 'Verificar código', '', { cls: 'primary full', submit: true }) +
        (recoveryStage === 2
          ? '<div class="forgot" style="margin-top:10px">' +
            btn('Reenviar código', 'resend-code', { cls: 'ghost small' }) +
            '</div>'
          : '') +
        '<hr>' +
        btn('Volver al inicio de sesión', 'login', { cls: 'secondary full' }),
      '',
    );
  } else if (mode === 'resetpass' || mode === 'temporary') {
    h = mode === 'temporary' ? 'Establecer contraseña' : 'Restablecer contraseña';
    sub =
      mode === 'temporary'
        ? 'Actualiza tu contraseña temporal para continuar.'
        : 'Crea una nueva contraseña para ingresar.';
    inner = form(
      mode,
      '<div class="field"><label for="newpass">Nueva contraseña</label><div class="input-icon">' +
        I('lock') +
        '<input name="password" id="newpass" type="password" minlength="8" maxlength="30" required placeholder="8 a 30 caracteres"><button type="button" class="eye" data-action="toggle-eye" aria-label="Mostrar contraseña">' +
        I('eye') +
        '</button></div></div><div class="field"><label for="confirm-pass">Confirmar contraseña</label><input name="confirm" id="confirm-pass" type="password" minlength="8" maxlength="30" required placeholder="Repite la nueva contraseña"></div>' +
        btn('Guardar contraseña', '', { cls: 'primary full', submit: true }) +
        (mode === 'resetpass' ? '<hr>' + btn('Volver al inicio', 'login', { cls: 'secondary full' }) : ''),
      '',
    );
  } else if (mode === 'roles') {
    h = 'Selecciona tu cargo';
    sub = 'Elige el cargo con el que deseas trabajar.';
    const a = roleAccount || currentUser();
    inner =
      '<div class="row"><div class="avatar">' +
      E(initials(a.name)) +
      '</div><div><h3>' +
      E(a.name) +
      '</h3><small>' +
      E(a.id) +
      '</small></div></div><div class="rolegrid">' +
      a.roles
        .filter((r) => enabledRole(a, r))
        .map(
          (r) =>
            '<button class="tile" type="button" data-action="select-role" data-role="' +
            E(r) +
            '"><span class="iconbox">' +
            I(r === DOC ? 'cap' : r === EST ? 'user' : 'shield') +
            '</span><span class="grow"><strong>' +
            E(r) +
            '</strong><p>Acceder a sus opciones autorizadas</p></span>' +
            I('arrow') +
            '</button>',
        )
        .join('') +
      '</div>' +
      btn('Volver', 'login', { cls: 'secondary full' });
  }
  return (
    '<div class="login"><div class="campus-photo" role="img" aria-label="Vista de la institución"></div><div class="login-right"><div class="login-content">' +
    brand() +
    '<h1>' +
    E(h) +
    '</h1><p class="muted">' +
    E(sub) +
    '</p><div class="login-card">' +
    inner +
    '</div><div class="login-footer">© 2026 MiCAMPUS · IESTP Pampas – Tayacaja</div>' +
    (mode === 'login' && !isPreview()
      ? '<button class="demo-toggle" data-action="toggle-demo">Accesos y escenarios de demostración</button>' +
        (showDemo ? demoPanel() : '')
      : '') +
    '</div></div></div>'
  );
}

function setupScreen() {
  let body = '',
    step = setupStep;
  // First authorized TIC account was bootstrapped privately. No anonymous setup.
  if (step === 0)
    body = form(
      'setup-institution',
      '<div class="fieldgrid">' +
        input('Nombre de la institución', 'name', db.institution.name, 'text', { required: true, wide: true }) +
        input('Dirección', 'address', db.institution.address, 'text', { required: true }) +
        input('Teléfono o contacto institucional', 'contact', db.institution.contact, 'text', { required: true }) +
        '</div>',
      btn('Guardar y continuar', '', { cls: 'primary', submit: true }),
    );
  if (step === 1)
    body =
      '<div class="panelhead"><div><h2>Cargos iniciales</h2><p>Las cuentas se asignan posteriormente en Usuarios y accesos.</p></div></div>' +
      table(
        ['Cargo', 'Acceso'],
        ROLES.map((r) => [E(r), r === TIC ? tag('Cuenta habilitada') : tag('Asignable', 'neutral')]),
      ) +
      '<div class="formfoot">' +
      btn('Anterior', 'setup-prev') +
      btn('Continuar', 'setup-next', { cls: 'primary' }) +
      '</div>';
  if (step === 2)
    body =
      notice(
        'Al finalizar, se habilitará la administración. A continuación podrás crear las cuentas del personal y preparar el primer periodo.',
        'good',
      ) +
      '<div style="margin-top:17px">' +
      rowsOf({
        Institución: db.institution.name,
        Dirección: db.institution.address,
        Administrador: currentUser().name,
        'Cargos iniciales': ROLES.length,
        'Periodo académico': 'Crear desde Configuración',
      }) +
      '</div><div class="formfoot">' +
      btn('Anterior', 'setup-prev') +
      btn('Confirmar configuración', 'setup-finish', { cls: 'primary' }) +
      '</div>';
  return (
    '<main class="setup-shell">' +
    brand() +
    '<div class="panel"><h1>Configuración inicial</h1><p class="muted">Preparación única de la instalación institucional.</p>' +
    steps(['Datos institucionales', 'Cargos y acceso', 'Confirmación'], step) +
    body +
    '</div></main>'
  );
}

function identity(s) {
  return (
    '<section class="panel hero-identity s12"><span class="avatar big">' +
    E(initials(s.name)) +
    '</span><div class="identity-main"><small style="font-weight:700;letter-spacing:.035em;text-transform:uppercase">Expediente académico</small><h2>' +
    E(s.name) +
    '</h2><p class="muted">' +
    E(s.program) +
    '</p><div class="chips">' +
    tag(s.situation) +
    tag(s.plan, 'neutral') +
    tag((db.period.id || 'Sin periodo') + ' · Ciclo ' + s.cycle, 'neutral') +
    '</div></div><div class="identity-meta"><span class="muted">Identificador</span><b>' +
    E(s.id) +
    '</b><span class="muted">Último periodo cursado</span><b>' +
    E(s.previous.period) +
    '</b></div></section>'
  );
}

function accountTable(mode) {
  let rows = db.accounts
    .filter((a) => mode === 'state' || a.roles.some((r) => r !== EST))
    .map((a) => [
      E(a.id),
      '<b>' + E(a.name) + '</b><small>' + E(a.email) + '</small>',
      E(a.roles.map((r) => roleShort[r] || r).join(' · ')),
      tag(a.state),
      btn(mode === 'roles' ? 'Asignar' : mode === 'state' ? 'Cambiar estado' : 'Editar cuenta', 'account-edit', {
        cls: 'small',
        data: { id: a.id, mode },
      }),
    ]);
  return (
    title(
      mode === 'roles' ? 'Roles y permisos' : mode === 'state' ? 'Estado de cuentas' : 'Cuentas de personal',
      mode === 'roles' ? 'Asigna cargos vigentes y permisos directos.' : 'Administra accesos individuales.',
      btn('Crear cuenta', 'account-new', { cls: 'primary', icon: 'plus' }),
    ) +
    '<div class="grid12">' +
    panel(
      'Cuentas registradas',
      tableSearch('people') +
        '<div data-table="people">' +
        table(['Identificador', 'Nombre', 'Cargo(s)', 'Estado', 'Acciones'], rows) +
        '</div>',
      's12',
      '',
      tag(db.accounts.length + ' cuentas', 'neutral'),
    ) +
    '</div>'
  );
}

function accountForm(a = null, mode = 'edit') {
  const roles = a?.roles || [];
  let f =
    (!a ? pick('Persona registrada', 'person', options(db.people.filter((p) => !findUser(p.id) && !sOf(p.id)))) : '') +
    input('DNI de demostración', 'id', a?.id || '', 'text', {
      required: true,
      pattern: '[0-9]{8}',
      maxlength: 8,
      disabled: true,
    }) +
    input('Nombres y apellidos', 'name', a?.name || '', 'text', { disabled: true }) +
    input('Correo institucional de ejemplo', 'email', a?.email || '', 'email') +
    input('Vigencia hasta (encargatura)', 'validUntil', a?.validUntil || '', 'date') +
    input('Estado', 'state', a?.state || 'Activa', 'select', {
      options: ['Activa', 'Suspendida', 'De baja'],
      required: true,
    });
  if (mode === 'state')
    f += input('Motivo del cambio', 'reason', '', 'textarea', { required: true, wide: true, maxlength: 200 });
  const check = ROLES.map((r, i) => input(r, 'role_' + i, roles.includes(r), 'check')).join('');
  openModal(
    a
      ? mode === 'roles'
        ? 'Asignar cargos'
        : mode === 'state'
          ? 'Cambiar estado de cuenta'
          : 'Editar cuenta'
      : 'Cuenta de personal',
    form(
      'account',
      '<div class="fieldgrid">' +
        f +
        '</div><div class="fieldset"><h3>Cargos autorizados</h3><div class="fieldgrid">' +
        check +
        '</div></div>',
      btn('Cancelar', 'close-modal') + btn('Guardar', '', { cls: 'primary', submit: true }),
      'data-id="' + E(a?.id || '') + '"',
    ),
  );
}

function permissionsPage() {
  const r = recFilter || EST,
    arr = db.permissions[r];
  let candidates = ACTIVE.filter((v) => v.roles.includes(r) && !authViews.has(v.id) && inMenu(v.id, r));
  return (
    title(
      'Roles y permisos',
      'Cargos vigentes y opciones por rol.',
      btn('Asignar cargos a personas', 'view', { cls: 'secondary', data: { id: 'RF-USU-003' } }),
    ) +
    '<div class="grid12">' +
    panel(
      'Rol de trabajo',
      '<div class="list">' +
        ROLES.map(
          (x) =>
            '<div class="listrow"><span>' +
            E(x) +
            '</span>' +
            btn('Configurar', 'perm-role', { cls: 'small ' + (r === x ? 'gold' : ''), data: { role: x } }) +
            '</div>',
        ).join('') +
        '</div>',
      's4',
    ) +
    panel(
      'Opciones de ' + roleShort[r],
      form(
        'permissions',
        '<div class="fieldgrid">' +
          candidates.map((v, i) => input(labelOf(v.id), 'perm_' + v.id, !arr || arr.includes(v.id), 'check')).join('') +
          '</div>',
        btn('Guardar permisos', '', { cls: 'primary', submit: true }),
        'data-role="' + E(r) + '"',
      ),
      's8',
      'Solo opciones correspondientes al cargo; los permisos se aplican al menú.',
    ) +
    '</div>'
  );
}

function createIncomingPage() {
  let q = db.students.filter((s) => s.kind === 'primera');
  return (
    title('Cuentas de ingresantes', 'Genera acceso restringido después de la validación de Secretaría.') +
    panel(
      'Padrón de ingresantes validados',
      table(
        ['DNI de ejemplo', 'Nombre', 'Programa', 'Cuenta', 'Acción'],
        q.map((s) => [
          E(s.id),
          E(s.name),
          E(s.program),
          tag(s.account ? (active(findUser(s.id)) ? 'Habilitada' : 'Inactiva') : 'Por crear'),
          s.account
            ? go('Entrega de acceso', 'V2-AC-01', 'small')
            : btn('Generar cuenta', 'create-incoming', { cls: 'small primary', data: { id: s.id } }),
        ]),
        'Sin ingresantes registrados',
        'Secretaría debe registrar previamente la relación oficial.',
      ),
      's12',
    )
  );
}

function configPage(id) {
  let p = db.period;
  if (id === 'V-CFG-01')
    return (
      title('Configuración de la institución', 'Datos de identidad institucional.') +
      '<div class="grid12">' +
      panel(
        'Datos institucionales',
        form(
          'institution',
          '<div class="fieldgrid">' +
            input('Nombre', 'name', db.institution.name, 'text', { required: true, wide: true }) +
            input('Dirección', 'address', db.institution.address, 'text', { required: true }) +
            input('Contacto', 'contact', db.institution.contact, 'text') +
            '</div>',
          btn('Guardar cambios', '', { cls: 'primary', submit: true }),
        ),
        's8',
      ) +
      panel(
        'Identidad visual',
        '<div style="display:grid;justify-items:center;padding:15px 0 25px">' +
          brand() +
          '</div>' +
          rowsOf({ Paleta: 'Rojo profundo + dorado', Nombre: db.institution.name }),
        's4',
      ) +
      '</div>'
    );
  if (id === 'V3-POL-01')
    return (
      title('Reglas académicas del periodo', 'Parámetros operativos del prototipo.') +
      '<div class="grid12">' +
      panel(
        'Parámetros académicos',
        form(
          'policy',
          '<div class="fieldgrid">' +
            input('Nota mínima aprobatoria', 'grade', db.settings.grade, 'number', {
              required: true,
              min: 0,
              max: 20,
              step: '0.01',
            }) +
            input('Asistencia de referencia (%)', 'attendance', db.settings.attendance, 'number', {
              required: true,
              min: 0,
              max: 100,
            }) +
            input('Máximo de créditos', 'credits', db.settings.credits, 'number', { required: true, min: 1, max: 40 }) +
            input('Días de aviso de plazo', 'noticeDays', db.settings.noticeDays, 'number', {
              required: true,
              min: 0,
              max: 30,
            }) +
            input(
              'Encuesta de Bienestar obligatoria para matrícula',
              'surveyRequired',
              db.settings.surveyRequired,
              'check',
              { wide: true },
            ) +
            '</div>',
          btn('Guardar parámetros', '', { cls: 'primary', submit: true }),
        ),
        's8',
      ) +
      panel(
        'Aplicación',
        notice(
          'Las calificaciones oficiales se validan mediante acta. Los porcentajes de asistencia no generan sanciones automáticas.',
        ) + rowsOf({ Periodo: p.id || 'Sin periodo', 'Créditos máximos': db.settings.credits }),
        's4',
      ) +
      '</div>'
    );
  if (id === 'V-CFG-02' || id === 'V-CFG-06' || id === 'V-CFG-03') {
    const calendar = id === 'V-CFG-03';
    const fields = calendar
      ? input('Inicio matrícula regular', 'regularFrom', p.regularFrom, 'date', { required: true }) +
        input('Fin matrícula regular', 'regularTo', p.regularTo, 'date', { required: true }) +
        input('Inicio matrícula extemporánea', 'lateFrom', p.lateFrom, 'date', { required: true }) +
        input('Fin matrícula extemporánea', 'lateTo', p.lateTo, 'date', { required: true }) +
        input('Estado de matrícula', 'matricula', p.matricula, 'select', {
          options: ['No habilitada', 'Abierta', 'Extemporánea', 'Finalizada'],
          required: true,
        })
      : input('Periodo académico', 'id', p.id, 'text', { required: true, pattern: '[0-9]{4}-[12]' }) +
        input('Fecha de inicio', 'start', p.start, 'date', { required: true }) +
        input('Fecha de fin', 'end', p.end, 'date', { required: true }) +
        input('Estado del periodo', 'state', p.state, 'readonly') +
        input('Estado de clases', 'clases', p.clases, 'select', {
          options: ['Pendientes', 'En desarrollo', 'Finalizadas'],
          required: true,
        });
    return (
      title(
        calendar ? 'Calendario de matrícula' : 'Periodos académicos',
        calendar ? 'Gestiona plazos del periodo activo.' : 'Configura el periodo sin alterar el historial académico.',
      ) +
      '<div class="grid12">' +
      panel(
        calendar ? 'Fechas y habilitación' : 'Datos del periodo',
        form(
          calendar ? 'calendar' : 'period',
          '<div class="fieldgrid">' + fields + '</div>',
          btn('Guardar cambios', '', { cls: 'primary', submit: true }),
        ),
        's8',
      ) +
      panel(
        'Estado general',
        rowsOf({
          Periodo: p.id || 'Sin periodo',
          Estado: p.state,
          Plan: db.plan,
          Horario: db.schedule,
          Matrícula: p.matricula,
          Clases: p.clases,
          Notas: p.notas,
        }) +
          (role === TIC && p.state !== 'Cerrado' ? go('Revisar y activar', 'V-CFG-06', 'secondary') : '') +
          (role === TIC && p.state === 'Cerrado'
            ? '<div class="section">' + btn('Preparar siguiente periodo', 'next-period', { cls: 'primary' }) + '</div>'
            : ''),
        's4',
      ) +
      (!calendar
        ? panel(
            'Historial de periodos',
            table(
              ['Periodo', 'Inicio', 'Fin', 'Estado'],
              [
                ...db.history.map((x) => [E(x.period.id), E(x.period.start), E(x.period.end), tag('Cerrado')]),
                ...(p.id ? [[E(p.id), E(p.start), E(p.end), tag(p.state)]] : []),
              ],
            ),
            's12',
          )
        : '') +
      '</div>'
    );
  }
  return null;
}

function profilePage(id) {
  let a = currentUser(),
    s = student();
  return (
    title(id === 'RF-EST-004' ? 'Actualizar datos' : 'Perfil institucional', 'Información vinculada a tu cuenta.') +
    '<div class="grid12">' +
    panel(
      'Datos personales',
      form(
        'profile',
        '<div class="fieldgrid">' +
          input('DNI de demostración', 'dni', a.id, 'readonly') +
          input('Nombres y apellidos', 'name', a.name, 'readonly') +
          input('Correo institucional', 'institutional', a.email, 'readonly') +
          input('Correo personal', 'email', a.personal?.email || '', 'email') +
          input('Celular', 'phone', a.personal?.phone || a.phone || '', 'text', { pattern: '[0-9]{9}' }) +
          input('Dirección', 'address', a.personal?.address || '', 'text') +
          '</div>',
        btn('Guardar datos permitidos', '', { cls: 'primary', submit: true }) +
          (role === EST ? go('Solicitar rectificación', 'V-TRA-09', 'secondary') : ''),
      ),
      's8',
    ) +
    panel(
      'Vinculación',
      rowsOf({
        'Cargo actual': role,
        'Estado de cuenta': a.state || 'Activa',
        Programa: role === EST ? s.program : '—',
        Cargos: a.roles.join(' · '),
      }) +
        (a.roles.length > 1
          ? '<div class="section">' + btn('Cambiar cargo', 'change-role', { cls: 'secondary' }) + '</div>'
          : ''),
      's4',
    ) +
    '</div>'
  );
}

function passwordPage() {
  return (
    title('Cambiar contraseña', 'Actualiza la contraseña de esta cuenta de demostración.') +
    '<div class="grid12">' +
    panel(
      'Seguridad de la cuenta',
      form(
        'change-password',
        '<div class="fieldgrid">' +
          input('Contraseña actual', 'current', '', 'password', { required: true, wide: true }) +
          input('Nueva contraseña', 'password', '', 'password', { required: true }) +
          input('Confirmar contraseña', 'confirm', '', 'password', { required: true }) +
          '</div>',
        btn('Guardar contraseña', '', { cls: 'primary', submit: true }),
      ),
      's8',
    ) +
    '</div>'
  );
}

function showCredentials(id) {
  const a = findUser(id);
  if (!active(a)) return toast('No existe la cuenta.', true);
  openModal(
    'Entrega individual de acceso',
    rowsOf({
      Usuario: a.id,
      Nombre: a.name,
      Cargo: a.roles.join(' / '),
      Estado: a.temporary ? 'Contraseña temporal' : 'Cuenta habilitada',
    }) +
      notice(
        a.temporary
          ? 'Clave temporal de demostración: ' +
              a.password +
              '. Entregar individualmente después de verificar la identidad.'
          : 'La contraseña personal no se muestra. Si el usuario la olvidó, debe recuperarla mediante el canal autorizado.',
      ),
    btn('Cerrar', 'close-modal'),
  );
}

function peoplePage() {
  return (
    title(
      'Personas registradas',
      'Registra los datos personales antes de asignar una cuenta.',
      ex('Registrar persona', 'person', '', 'primary'),
    ) +
    panel(
      'Directorio',
      tableSearch('person') +
        '<div data-table="person">' +
        table(
          ['Documento', 'Nombre', 'Contacto', 'Vinculación', 'Acción'],
          db.people.map((p) => [
            E(p.id),
            E(p.name),
            E(p.email || p.phone || '—'),
            tag(findUser(p.id) ? 'Con cuenta' : 'Sin cuenta'),
            ex('Editar', 'person', p.id),
          ]),
        ) +
        '</div>',
    )
  );
}

function mailPage() {
  return (
    title(
      'Correo institucional',
      role === TIC
        ? 'Asigna una dirección y comunica el alta a Secretaría.'
        : 'Consulta las altas comunicadas por TIC.',
    ) +
    panel(
      'Directorio institucional',
      table(
        ['Usuario', 'Cuenta', 'Correo asignado', 'Estado', 'Acción'],
        db.accounts
          .filter((a) => role === TIC || a.notified)
          .map((a) => [
            E(a.id),
            E(a.name),
            E(a.email || '—'),
            tag(a.mailState || (a.email ? 'Asignado' : 'Sin correo')),
            role === TIC
              ? ex('Gestionar', 'mail', a.id) +
                (a.email && !a.notified
                  ? ex('Comunicar a Secretaría', 'notify', a.id)
                  : a.notified
                    ? tag('Comunicado')
                    : '')
              : E(a.notified),
          ]),
      ),
    )
  );
}

function cred4() {
  return (
    title(
      'Entrega de credenciales iniciales',
      'Verifica la identidad del titular antes de entregar una clave temporal.',
    ) +
    panel(
      'Cuentas habilitadas',
      table(
        ['Usuario', 'Nombre', 'Cargos', 'Estado', 'Acción'],
        db.accounts
          .filter(active)
          .map((a) => [
            E(a.id),
            E(a.name),
            E(a.roles.join(' · ')),
            tag(a.delivered ? 'Entregada' : a.temporary ? 'Entrega pendiente' : 'Clave personal'),
            a.temporary && !a.delivered
              ? ex('Verificar y entregar', 'credential', a.id)
              : a.delivered
                ? E(a.delivered)
                : '—',
          ]),
      ),
    )
  );
}

function staffAccess() {
  return panel(
    'Permisos individuales',
    table(
      ['Persona', 'Cargos', 'Excepciones', 'Acción'],
      db.accounts.map((a) => [
        E(a.name),
        E(a.roles.join(' / ')),
        Object.keys(a.direct || {}).length,
        ex('Configurar', 'access', a.id),
      ]),
    ),
  );
}

function credentialCommands(cmd, id) {
  let a = findUser(id),
    p = db.people.find((x) => x.id === id) || {};
  if (cmd === 'person')
    return openModal(
      id ? 'Actualizar persona' : 'Registrar persona',
      sheet(
        'person',
        (id ? input('DNI', 'dni', id, 'readonly') : req('DNI', 'dni', '', 'text', { pattern: '[0-9]{8}' })) +
          (p.name && !p.names
            ? req('Nombres y apellidos', 'name', p.name)
            : req('Nombres', 'names', p.names) +
              req('Apellido paterno', 'ap1', p.ap1) +
              req('Apellido materno', 'ap2', p.ap2)) +
          req('Nacimiento', 'born', p.born, 'date', { max: today() }) +
          input('Correo de contacto', 'email', p.email, 'email') +
          input('Celular', 'phone', p.phone, 'tel', { pattern: '[0-9]{9}' }),
        'Guardar persona',
        id,
      ),
    );
  if (cmd === 'mail')
    return openModal(
      a.name,
      sheet(
        'mail',
        req('Correo asignado', 'email', a.email, 'email') +
          pick('Estado', 'state', ['Asignado', 'Habilitado', 'Suspendido'], a.mailState || 'Asignado'),
        'Guardar correo',
        id,
      ),
    );
  if (cmd === 'notify') {
    a.notified = now();
    return succeed('Alta comunicada a Secretaría.');
  }
  if (cmd === 'credential')
    return openModal(
      'Entrega privada · ' + a.name,
      sheet(
        'credential',
        req('Verifiqué la identidad del titular', 'verify', false, 'check'),
        'Mostrar y registrar entrega',
        id,
      ),
    );
  if (cmd === 'access')
    return openModal(
      'Permisos · ' + a.name,
      sheet(
        'access',
        a.roles.map((r, i) => input('Fin de vigencia · ' + roleShort[r], 'until' + i, a.until?.[r], 'date')).join('') +
          ACTIVE.filter(
            (v) => !authViews.has(v.id) && v.roles.some((r) => a.roles.includes(r)) && inMenu(v.id, a.roles[0]),
          )
            .map((v) =>
              pick(
                labelOf(v.id),
                v.id,
                ['Heredar', 'Permitir', 'Denegar'],
                a.direct?.[v.id] === undefined ? 'Heredar' : a.direct[v.id] ? 'Permitir' : 'Denegar',
              ),
            )
            .join(''),
        'Guardar permisos',
        id,
      ),
    );
}

function credentialsSave(cmd, id, d, err) {
  const a = findUser(id);
  if (cmd === 'person') {
    let key = id || d.dni;
    if (!id && db.people.some((x) => x.id === key)) return err('Esta persona ya está registrada.');
    let p = db.people.find((x) => x.id === key);
    if (!p) {
      p = { id: key };
      db.people.push(p);
    }
    Object.assign(p, d, { name: d.name || fullName(d) });
    if (a) a.name = p.name;
    if (sOf(key)) sOf(key).name = p.name;
    return succeed('Persona guardada.');
  }
  if (cmd === 'mail') {
    if (db.accounts.some((x) => x !== a && x.email?.toLowerCase() === d.email.toLowerCase()))
      return err('Correo ya asignado.');
    Object.assign(a, { email: d.email, mailState: d.state, notified: '' });
    return succeed('Correo institucional actualizado.');
  }
  if (cmd === 'credential') {
    if (!active(a) || !a.temporary || a.delivered || !d.verify) return err('No procede la entrega.');
    a.delivered = now();
    audit('Credenciales entregadas', id);
    render();
    return showCredentials(id);
  }
  if (cmd === 'access') {
    let direct = {},
      until = {};
    a.roles.forEach((r, i) => (until[r] = d['until' + i]));
    if (id === userId && a.roles.includes(TIC) && (until[TIC] || d['RF-USU-005'] === 'Denegar'))
      return err('Conserva tu acceso de administración.');
    for (let k in d) if (V[k] && d[k] !== 'Heredar') direct[k] = d[k] === 'Permitir';
    Object.assign(a, { direct, until });
    return succeed('Permisos individuales guardados.');
  }
}

function activation() {
  let p = db.period,
    checks = [
      ['Institución', db.configured],
      ['Periodo y fechas', p.id && p.start && p.end && p.start < p.end],
      ['Calendario regular', p.regularFrom && p.regularTo],
      ['Cuenta de Secretaría', db.accounts.some((a) => enabledRole(a, SEC))],
    ];
  return (
    title('Resumen y activación del periodo', p.id || 'Crea un periodo desde Configuración.') +
    grid(
      panel(
        'Verificación previa',
        table(
          ['Componente', 'Resultado'],
          checks.map(([k, b]) => [k, tag(b ? 'Conforme' : 'Por completar')]),
        ) +
          '<div class="formfoot">' +
          btn('Activar periodo', 'mc-activate', {
            cls: 'primary',
            disabled: !checks.every((x) => x[1]) || p.state !== 'En preparación',
          }) +
          '</div>',
        's8',
      ),
      panel(
        'Estado',
        rowsOf({ Periodo: p.state, Horario: db.schedule, Matrícula: p.matricula }) +
          go('Editar periodo', 'V-CFG-02', 'secondary'),
        's4',
      ),
    )
  );
}

function adopted(id) {
  let ids = /CIE|SEC-008/.test(id)
    ? ['S04', 'S09', 'D02']
    : /CFG|POL/.test(id)
      ? ['S05', 'S07', 'D01']
      : /TRA|TIT|EXP|PRA|RES|BIE|SUB|CON/.test(id)
        ? ['R01', 'R06', 'S09', 'D03']
        : /HOR|PLA/.test(id)
          ? ['R01', 'R02', 'S10']
          : /MAT|CAJ/.test(id)
            ? ['S03', 'R06', 'S08']
            : /ADM/.test(id)
              ? ['R03', 'R04']
              : /NOT|ASI|DOC|EST/.test(id)
                ? ['S06', 'S07']
                : /REG/.test(id)
                  ? ['R07']
                  : /ACC|USU|AC-|P00/.test(id)
                    ? ['S01', 'S02', 'S05']
                    : ['S04', 'S09'];
  return (
    '<details><summary>Criterio aplicado</summary>' +
    DATA.decisions
      .filter((x) => ids.includes(x[0]))
      .map((x) => '<p><b>' + E(x[0]) + '</b> ' + E(x[2]) + '</p>')
      .join('') +
    '</details>'
  );
}
