/* MiCAMPUS 4 · Clics, formularios y primer dibujo. Se carga al final. */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b || b.disabled) return;
  const a = b.dataset.action,
    d = b.dataset;
  try {
    if (a.startsWith('mc-')) return command(a.slice(3), d.id);
    switch (a) {
      case 'toggle-demo':
        showDemo = !showDemo;
        render();
        break;
      case 'demo-fill': {
        const ac = findUser($('#demo-select')?.value);
        if (!ac) return toast('Selecciona una cuenta.', true);
        $('#login-user').value = ac.id;
        $('#login-pass').value = ac.password;
        toast('Acceso de demostración cargado.');
        break;
      }
      case 'toggle-eye': {
        let x = b.parentElement.querySelector('input');
        x.type = x.type === 'password' ? 'text' : 'password';
        b.setAttribute('aria-label', x.type === 'password' ? 'Mostrar contraseña' : 'Ocultar contraseña');
        break;
      }
      case 'reset-class':
      case 'reset-published':
      case 'reset-close':
      case 'reset-ready':
      case 'reset-fresh':
        confirm(
          'Restablecer datos de demostración',
          'Se reemplazarán los cambios locales de este archivo. No se modificará ningún sistema institucional.',
          'reset-confirm',
          { mode: a },
        );
        break;
      case 'reset-confirm':
        live = ['reset-class', 'reset-close', 'reset-published'].includes(d.mode)
          ? demoStage(d.mode.slice(6))
          : makeDB(d.mode === 'reset-fresh');
        db = live;
        persist();
        showDemo = true;
        logout();
        toast('Escenario preparado.');
        break;
      case 'recover':
        screen = 'recover';
        recoveryStage = 1;
        loginErr = '';
        recoveryUser = $('#login-user')?.value || '';
        render();
        break;
      case 'resend-code':
        toast('Código de demostración reenviado: 123456.');
        break;
      case 'login':
        logout();
        break;
      case 'logout':
        logout();
        break;
      case 'select-role': {
        let ac = roleAccount || currentUser();
        if (enabledRole(ac, d.role) && ac.state === 'Activa' && (!ac.validUntil || ac.validUntil >= today())) {
          closeModal();
          enter(ac, d.role);
        } else toast('Cargo no autorizado.', true);
        break;
      }
      case 'change-role':
        closeModal();
        roleAccount = currentUser();
        screen = 'roles';
        render();
        break;
      case 'profile-menu':
        profileMenu();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'public':
        closeModal();
        setRoute('public');
        break;
      case 'public-start':
        if (!admOpen()) return toast('Convocatoria cerrada.', true);
        appDraft = {};
        publicStep = 0;
        setRoute('public-form');
        break;
      case 'public-results':
        setRoute('public-results');
        break;
      case 'public-prev':
        Object.assign(appDraft, formData($('[data-form="public-form"]')));
        publicStep = Math.max(0, publicStep - 1);
        render();
        break;
      case 'setup-prev':
        setupStep = Math.max(0, setupStep - 1);
        render();
        break;
      case 'setup-next':
        setupStep = Math.min(2, setupStep + 1);
        render();
        break;
      case 'setup-finish':
        if (role !== TIC || !db.institution.address) return toast('Completa la configuración.', true);
        db.configured = true;
        audit('Inicialización finalizada', db.institution.name);
        setRoute('home');
        toast('Configuración inicial completada.');
        break;
      case 'home':
        closeModal();
        setRoute('home');
        break;
      case 'mobile-menu':
        if (innerWidth > 900) {
          $('.shell')?.classList.toggle('folded');
        } else {
          mobileOpen = !mobileOpen;
          $('.sidebar')?.classList.toggle('open', mobileOpen);
        }
        break;
      case 'group':
        opened[d.group || d.name || d.id] = b.getAttribute('aria-expanded') !== 'true';
        render();
        break;
      case 'group-all':
        closeModal();
        setRoute('group', d.group || d.name || d.id);
        break;
      case 'view':
        closeModal();
        if (!canView(d.id)) {
          toast('Esta opción no está autorizada para el cargo actual.', true);
          break;
        }
        if (d.id === 'RF-EST-010') {
          matInitialized = false;
          matStep = 0;
        }
        if (isPreview()) {
          previewId = d.id;
          previewState = 'Normal';
        }
        setRoute('view', d.id);
        break;
      case 'reference-view':
      case 'open-generic': {
        let v = V[d.id];
        if (v) openModal(v.title, methodFields(v, {}, false), btn('Cerrar', 'close-modal'));
        break;
      }
      case 'account-new':
        if (!db.people.some((p) => !findUser(p.id) && !sOf(p.id)))
          return openModal(
            'Crear cuenta de personal',
            notice('Primero registra los datos de la persona.'),
            go('Personas registradas', 'RF-USU-001', 'primary'),
          );
        accountForm();
        break;
      case 'account-edit':
        accountForm(findUser(d.id), d.mode || 'edit');
        break;
      case 'perm-role':
        recFilter = d.role;
        render();
        break;
      case 'create-incoming': {
        let s = sOf(d.id);
        if (!s || !s.docs || s.account || findUser(s.id))
          return toast('El ingresante no está listo para crear la cuenta.', true);
        db.accounts.push({
          id: s.id,
          name: s.name,
          roles: [EST],
          state: 'Activa',
          password: tempPass(),
          temporary: true,
          email: '',
          phone: '',
          direct: {},
          personal: {},
          validUntil: '',
          created: now(),
        });
        s.account = true;
        audit('Cuenta de ingresante creada', s.id);
        render();
        toast('Cuenta creada. Continúa en Entrega de credenciales iniciales.');
        break;
      }

      case 'incoming-open':
        incomingForm(d.id);
        break;
      case 'plan-version':
        versionForm();
        break;
      case 'curriculum-edit':
        curriculumForm(d.id);
        break;
      case 'plan-submit':
        if (!db.programs.length || !db.offer.length || (!db.planVersion && db.plan !== 'Aprobado'))
          return toast('Registra programa y unidades antes de remitir.', true);
        db.plan = 'En revisión';
        succeed('Plan remitido para revisión.');
        break;
      case 'plan-approve':
        if (db.plan !== 'En revisión') return toast('El plan aún no fue remitido.', true);
        db.plan = 'Aprobado';
        succeed('Plan aprobado.');
        break;
      case 'plan-observe':
        db.plan = 'Observado';
        succeed('Plan observado.');
        break;
      case 'course-edit':
        courseForm(d.id);
        break;
      case 'schedule-submit':
        if (
          db.plan !== 'Aprobado' ||
          !db.offer.length ||
          db.offer.some((c) => !c.teacher || !c.room || c.day < 0 || c.slot < 0) ||
          collisions()
        )
          return toast('Revisa el plan aprobado, la oferta y posibles cruces de aulas o docentes.', true);
        db.schedule = 'En revisión';
        succeed('Horario remitido.');
        break;
      case 'schedule-approve':
        if (role !== JUA) return toast('Corresponde a Jefatura.', true);
        if (db.schedule !== 'En revisión') return toast('El horario aún no fue remitido.', true);
        db.schedule = 'Aprobado';
        succeed('Horario aprobado.');
        break;
      case 'schedule-publish':
        if (role !== JUA) return toast('Corresponde a Jefatura.', true);
        if (db.schedule !== 'Aprobado') return toast('Primero aprueba el horario.', true);
        db.schedule = 'Publicado';
        db.official.Horarios = { state: 'Pendiente' };
        succeed('Oferta y horario publicados.');
        break;
      case 'start-mat':
        matInitialized = false;
        matIds = [];
        nextMat(0);
        break;
      case 'mat-next':
        if (matStep === 0 && !canMat(student())) return toast('Requisitos incompletos.', true);
        if (matStep === 1) {
          let err = matValid(student(), matIds);
          if (err) return toast(err, true);
        }
        nextMat(matStep + 1);
        break;
      case 'mat-prev':
        nextMat(matStep - 1);
        break;
      case 'mat-draft':
        saveMat(false);
        break;
      case 'mat-send':
        saveMat(true);
        break;
      case 'mat-subsanar': {
        let en = enr();
        if (!en || en.state !== 'Observada') return;
        en.state = 'Borrador';
        matIds = en.courses.slice();
        matInitialized = true;
        audit('Solicitud reabierta', en.id);
        nextMat(1);
        break;
      }
      case 'survey-done':
        if (role !== BIE) return;
        student().survey = true;
        succeed('Encuesta de bienestar registrada.');
        break;
      case 'mat-review':
        matReview(d.id);
        break;
      case 'cash-toggle':
        db.cashOpen = !db.cashOpen;
        succeed(db.cashOpen ? 'Caja abierta.' : 'Caja cerrada.');
        break;
      case 'cash-pay':
        if (!db.cashOpen) return toast('Abre caja antes de registrar un cobro.', true);
        payForm(d.id, d.type);
        break;
      case 'cash-void':
        openModal(
          'Anular recibo',
          form(
            'cash-void',
            input('Motivo de anulación', 'reason', '', 'textarea', { required: true }),
            btn('Cancelar', 'close-modal') + btn('Anular recibo', '', { cls: 'danger', submit: true }),
            'data-id="' + E(d.id) + '"',
          ),
        );
        break;
      case 'official-export': {
        let t = d.type || 'Matriculas';
        xlsx(t + '-' + db.period.id, officialRows(t));
        audit('Exportación de archivo para registro manual', t);
        toast('Archivo de apoyo descargado. No se ha enviado a REGISTRA.');
        break;
      }
      case 'official-result':
        officialResult(d.type);
        break;
      case 'attendance-select':
        selectedCourse = $('[name="course"]')?.value;
        stateTab = $('[name="date"]')?.value || today();
        render();
        break;
      case 'grade-select':
        selectedCourse = $('[name="course"]')?.value;
        render();
        break;
      case 'act-submit': {
        let k = db.period.id + '|' + d.course;
        const s = studentsOf(d.course);
        if (
          !noteOpen() ||
          course(d.course).teacher !== userId ||
          role !== DOC ||
          ['Validada', 'Publicada', 'Remitida'].includes(db.acts[k]?.state) ||
          !s.length ||
          s.some((x) => noteValue(db.grades[k]?.[x.id]) === '')
        )
          return toast('Completa las calificaciones con el registro habilitado.', true);
        db.acts[k] = { state: 'Remitida', date: now() };
        succeed('Acta remitida a Secretaría.');
        break;
      }
      case 'act-validate': {
        let k = db.period.id + '|' + d.course;
        if (db.acts[k]?.state !== 'Remitida') return toast('El acta no fue remitida.', true);
        db.acts[k].state = 'Validada';
        db.official.Actas = { state: 'Pendiente' };
        succeed('Acta validada.');
        break;
      }
      case 'act-publish': {
        let k = db.period.id + '|' + d.course;
        if (db.acts[k]?.state !== 'Validada' || db.official.Actas?.state !== 'Cargado')
          return toast('Se requiere validación y registro oficial consignado.', true);
        db.acts[k].state = 'Publicada';
        succeed('Calificaciones publicadas para los estudiantes.');
        break;
      }
      case 'close-period':
        if (isCloseReady())
          confirm(
            'Cerrar periodo académico',
            'Se bloqueará el registro académico del periodo y se conservará su historial.',
            'close-confirm',
          );
        else toast('Completa las verificaciones de cierre.', true);
        break;
      case 'close-confirm':
        if (!isCloseReady()) return toast('El periodo todavía no está listo.', true);
        db.period.state = 'Cerrado';
        db.period.matricula = 'Finalizada';
        db.period.notas = 'Cerrado';
        db.period.admission = 'Finalizada';
        db.students.forEach((s) => consolidate(s, db.period.id));
        succeed('Periodo académico cerrado.');
        break;
      case 'next-period':
        if (role !== TIC || db.period.state !== 'Cerrado') return toast('Cierra el periodo actual primero.', true);
        confirm(
          'Preparar nuevo periodo',
          'Se conservará el historial y se reiniciarán las habilitaciones del siguiente periodo.',
          'next-confirm',
        );
        break;
      case 'next-confirm':
        if (role !== TIC || db.period.state !== 'Cerrado') return;
        closeModal();
        setNewPeriod();
        break;
      case 'course-students':
        openModal(
          'Matriculados · ' + courseName(d.course || d.id),
          table(
            ['Identificador', 'Estudiante'],
            studentsOf(d.course || d.id).map((s) => [E(s.id), E(s.name)]),
          ),
          btn('Cerrar', 'close-modal'),
        );
        break;
      case 'request-detail':
        caseDetail(d.id);
        break;
      case 'generic-action':
        handleGeneric(d.id, d.act, b.closest('form') || $('[data-form="generic"]'));
        break;
      case 'generic-detail': {
        const v = V[d.id],
          rec = db.records[d.id]?.[+d.idx];
        if (rec) openModal(v.title, methodFields(v, rec.data, false), btn('Cerrar', 'close-modal'));
        break;
      }
      case 'download-adm': {
        let p = db.applicants.find((x) => x.id === d.id) || db.applicants.at(-1);
        if (p)
          pdf('ficha-' + p.id, 'Ficha de admisión', [
            p.id,
            p.name,
            p.dni,
            p.program,
            ...Object.entries(admInfo(p)).map(([key, val]) => key + ' - ' + (val || '-')),
            'Presentar la ficha y documentos presencialmente.',
          ]);
        break;
      }
      case 'download-mat': {
        let en = db.enrollments.find((x) => x.id === d.id);
        if (en)
          pdf(en.id, 'Ficha de matrícula', [userName(en.student), en.period, en.state, ...en.courses.map(courseName)]);
        break;
      }
      case 'download-receipt': {
        let c = db.cash.find((x) => x.id === d.id || x.receipt === d.id);
        if (c) pdf(c.id, 'Constancia de pago presencial', [c.name, c.receipt, money(c.amount), c.state]);
        else toast('Recibo no disponible.', true);
        break;
      }
      case 'download-cash':
        xlsx('recaudacion-demo', [
          ['Recibo', 'Titular', 'Monto', 'Estado', 'Fecha'],
          ...db.cash.map((c) => [c.receipt, c.name, c.amount, c.state, c.date]),
        ]);
        break;
      case 'export-schedule':
        xlsx('horarios-demo', officialRows('Horarios'));
        break;
      case 'download-act': {
        let k = db.period.id + '|' + d.course;
        pdf('acta-' + d.course, 'Acta académica de ejemplo', [
          courseName(d.course),
          db.period.id,
          db.acts[k]?.state || 'Borrador',
          ...Object.entries(db.grades[k] || {}).map(([id, g]) => userName(id) + ' · ' + noteValue(g)),
        ]);
        break;
      }
      case 'download-case': {
        let q = db.requests.find((x) => x.id === d.id);
        if (q)
          pdf(q.id, q.title, [
            q.id,
            userName(q.student),
            q.state,
            ...q.history.map((x) => x.action + ' · ' + x.role + ' · ' + x.detail),
          ]);
        break;
      }
      case 'review-open':
        savedSession = { screen, viewId, userId, role, opened: clone(opened), filter, showDemo };
        reviewing = true;
        reviewPage = 'gallery';
        render();
        break;
      case 'review-exit':
        restoreSession();
        break;
      case 'review-page':
        db = live;
        reviewPage = d.page;
        standalone = false;
        reviewEvidence = null;
        render();
        break;
      case 'review-clear':
        reviewSearch = '';
        reviewRole = 'Todos';
        reviewModule = 'Todos';
        render();
        break;
      case 'review-preview': {
        let v = V[d.id];
        if (!v) return;
        reviewReturn = reviewPage;
        let r = d.actor || d.role || (v.roles.includes(reviewRole) ? reviewRole : v.roles[0]);
        if (!v.roles.includes(r)) r = v.roles[0];
        setupPreview(v.id, r, suggestedState(v.id));
        break;
      }
      case 'preview-standalone':
        standalone = !standalone;
        render();
        break;
      case 'review-goto-flow':
        reviewFlow(d.pid, d.nid);
        break;
      case 'review-map':
        reviewPage = 'flow';
        reviewEvidence = 'map';
        render();
        break;
      case 'review-flow-next':
        reviewTrail.push(reviewNid);
        reviewNid = d.nid || d.id || d.to;
        reviewEvidence = null;
        render();
        break;
      case 'review-flow-back':
        if (reviewTrail.length) reviewNid = reviewTrail.pop();
        render();
        break;
      case 'review-evidence':
        evidence(d.id || d.pid || d.ref);
        break;
      case 'copy-spec': {
        let v = V[previewId];
        let spec =
          'Diseñar en alta fidelidad MiCAMPUS — ' +
          v.title +
          ' (' +
          v.id +
          '). Actor: ' +
          previewActor +
          '. Estado: ' +
          previewState +
          '. Paleta: borgoña institucional, dorado, marfil, texto oscuro. Tipografía consistente, jerarquía limpia, contraste accesible. Mantener navegación y datos de la pantalla. Campos: ' +
          v.fields.map((x) => x.label + ' — ' + (x.type || '')).join('; ') +
          '. Acciones: ' +
          (v.actions || []).map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join('; ') +
          '. Criterios aplicados: ' +
          DATA.decisions
            .filter((x) => adopted(v.id).includes(x[0]))
            .map((x) => x[2])
            .join(' ') +
          '. Contenido visible: ' +
          (
            document.querySelector('.review-preview #main,.review-preview .login-content,.review-preview .pubcontent')
              ?.innerText || ''
          ).slice(0, 1700) +
          '. Fuentes: ' +
          [...(pidForView[v.id] || [])].join(', ') +
          '. No inventar funcionalidades.';
        if (navigator.clipboard?.writeText)
          navigator.clipboard
            .writeText(spec)
            .then(() => toast('Especificación copiada.'))
            .catch(() =>
              openModal('Especificación para diseño', input('Texto', 'spec', spec, 'textarea', { wide: true })),
            );
        else openModal('Especificación para diseño', input('Texto', 'spec', spec, 'textarea', { wide: true }));
        break;
      }
      default:
        toast('Acción no disponible en este estado.', true);
    }
  } catch (err) {
    console.error(err);
    toast('No se pudo completar la acción. Revisa el estado del registro.', true);
  }
});

document.addEventListener('submit', (ev) => {
  const f = ev.target.closest('form[data-form]');
  if (!f) return;
  ev.preventDefault();
  const type = f.dataset.form,
    d = formData(f),
    id = f.dataset.id,
    t = f.dataset.type;
  let err = (msg) => errorForm(f, msg);
  try {
    if (Array.from(f.querySelectorAll('input[type=file]')).some((i) => i.files[0]?.size > 5242880))
      return err('Cada archivo puede pesar hasta 5 MB.');
    if (type.startsWith('mc-')) return commit(type.slice(3), id, d, err, f);
    if (type === 'login') {
      loginName = d.dni || '';
      if (!d.dni || !d.password) {
        loginErr = 'Completa el usuario y la contraseña.';
        render();
        return;
      }
      const a = findUser(d.dni);
      if (!a || a.state !== 'Activa' || a.password !== d.password || (a.validUntil && a.validUntil < today())) {
        loginErr = 'No fue posible iniciar sesión. Verifica tus credenciales.';
        render();
        return;
      }
      login(a);
      return;
    }
    if (type === 'recover') {
      if (!/^\d{8}$/.test(d.dni)) return err('Ingresa un identificador válido de ocho dígitos.');
      recoveryUser = d.dni;
      if (recoveryStage === 1) {
        recoveryStage = 2;
        render();
        return;
      }
      if (d.code !== '123456' || !findUser(d.dni) || findUser(d.dni).state !== 'Activa')
        return err('No fue posible verificar el código. Revisa los datos.');
      screen = 'resetpass';
      render();
      return;
    }
    if (['temporary', 'resetpass', 'change-password'].includes(type)) {
      let a = findUser(type === 'resetpass' ? recoveryUser : userId);
      if (!a) return err('Cuenta no disponible.');
      if (type === 'change-password' && d.current !== a.password) return err('La contraseña actual no coincide.');
      if (d.password !== d.confirm || d.password.length < 8 || d.password.length > 30)
        return err('Usa de 8 a 30 caracteres y confirma la contraseña.');
      a.password = d.password;
      a.temporary = false;
      audit('Contraseña actualizada', a.id);
      if (type === 'temporary') {
        login(a);
        toast('Contraseña establecida.');
      } else if (type === 'resetpass') {
        logout();
        toast('Contraseña restablecida.');
      } else succeed('Contraseña actualizada.');
      return;
    }
    if (type === 'setup-institution') {
      db.institution = { ...db.institution, ...d };
      audit('Datos de inicialización guardados');
      setupStep = 1;
      render();
      return;
    }
    if (type === 'public-form') {
      if (!admOpen()) return err('Convocatoria cerrada.');
      if (publicStep === 2 && +d.schoolYear > +today().slice(0, 4))
        return err('El año de culminación no puede estar en el futuro.');
      if (publicStep === 0 && d.born >= today()) return err('Revisa la fecha de nacimiento.');
      if (
        publicStep === 1 &&
        ((!d.exon && d.mode === 'Exoneración') ||
          (d.disability === 'Sí' && !d.disDetail) ||
          (d.lang === 'Otra' && !d.langOther))
      )
        return err('Completa la información complementaria correspondiente.');
      Object.assign(appDraft, d);
      if (publicStep === 1 && d.program2 && d.program === d.program2)
        return err('Las dos opciones deben ser distintas.');
      if (publicStep < 3) {
        publicStep++;
        render();
        return;
      }
      if (db.applicants.some((a) => a.dni === appDraft.dni && (!a.period || a.period === db.period.id)))
        return err('Existe una ficha con este identificador en la simulación.');
      let a = {
        ...appDraft,
        period: db.period.id,
        id: uid('ASP'),
        name: [appDraft.names, appDraft.ap1, appDraft.ap2].join(' '),
        status: 'Ficha generada',
        documents: false,
        admit: false,
        paid: false,
        created: now(),
      };
      appDraft.id = a.id;
      db.applicants.push(a);
      audit('Ficha pública generada', a.id);
      setRoute('public-done');
      return;
    }
    if (type === 'institution') {
      db.institution = { ...db.institution, ...d };
      succeed('Datos institucionales actualizados.');
      return;
    }
    if (type === 'policy') {
      db.settings = {
        ...db.settings,
        grade: +d.grade,
        attendance: +d.attendance,
        credits: +d.credits,
        noticeDays: +d.noticeDays,
        surveyRequired: !!d.surveyRequired,
      };
      succeed('Parámetros guardados.');
      return;
    }
    if (type === 'period') {
      let p = db.period;
      if (p.state === 'Cerrado') return err('El periodo cerrado se conserva como historial.');
      d.state = p.state;
      if (
        (p.clases === 'Finalizadas' && d.clases !== p.clases) ||
        (p.clases === 'En desarrollo' && d.clases === 'Pendientes') ||
        (p.clases === 'Pendientes' && d.clases === 'Finalizadas')
      )
        return err('Respeta el orden de inicio y fin de clases.');
      if (d.state === 'Cerrado') return err('Utiliza el módulo de cierre académico.');
      if (d.start >= d.end) return err('La fecha de fin debe ser posterior al inicio.');
      if (db.history.some((x) => x.period.id === d.id || (d.start <= x.period.end && d.end >= x.period.start)))
        return err('El periodo se superpone con un periodo histórico.');
      if (
        d.clases === 'En desarrollo' &&
        (d.state !== 'Activo' || p.matricula !== 'Finalizada' || db.schedule !== 'Publicado')
      )
        return err('Para iniciar clases, activa el periodo, publica el horario y finaliza la matrícula.');
      if (p.id && p.id !== d.id && db.enrollments.some((e) => e.period === p.id))
        return err('No cambies el identificador de un periodo que tiene matrículas.');
      Object.assign(p, d);
      if (p.clases === 'Finalizadas') p.matricula = 'Finalizada';
      succeed('Periodo actualizado.');
      return;
    }
    if (type === 'calendar') {
      if (db.period.state === 'Cerrado') return err('El periodo está cerrado.');
      if (!db.period.id || !db.period.start || d.regularFrom < db.period.start || d.lateTo > db.period.end)
        return err('Las fechas deben estar dentro del periodo.');
      if (d.regularFrom > d.regularTo || d.lateFrom > d.lateTo || d.regularTo >= d.lateFrom)
        return err('Verifica el orden de los plazos regular y extemporáneo.');
      if (
        ['Abierta', 'Extemporánea'].includes(d.matricula) &&
        (db.period.state !== 'Activo' || db.schedule !== 'Publicado' || db.period.clases !== 'Pendientes')
      )
        return err('Se requiere periodo activo, horario publicado y clases por iniciar.');
      Object.assign(db.period, d);
      succeed('Calendario actualizado.');
      return;
    }
    if (type === 'admission-config') {
      if (db.period.state === 'Cerrado' || !db.programs.length)
        return err('Registra un programa y prepara el periodo antes de abrir la convocatoria.');
      if (d.from > d.to || d.to > d.exam) return err('Revisa las fechas de inscripción y examen.');
      db.period.admission = d.state;
      db.records['V-ADM-09'] = [{ data: d, date: now() }];
      succeed('Convocatoria actualizada.');
      return;
    }
    if (type === 'account') {
      let person = db.people.find((x) => x.id === (id || d.person));
      if (!person) return err('Registra y selecciona a la persona primero.');
      d.id = person.id;
      d.name = person.name;
      if (id === userId && (d.state !== 'Activa' || !d.role_0 || d.validUntil))
        return err('Conserva vigente tu propio acceso TIC.');
      let ac = id ? findUser(id) : null;
      const rs = ROLES.filter((r, i) => d['role_' + i]);
      if (!rs.length) return err('Selecciona al menos un cargo.');
      if (rs.includes(EST) && !sOf(id || d.id))
        return err('Las cuentas de ingresantes se crean desde su padrón validado.');
      if (!ac && findUser(d.id)) return err('Ya existe una persona con ese identificador.');
      if (
        ac &&
        ac.roles.includes(TIC) &&
        (!rs.includes(TIC) || d.state !== 'Activa') &&
        db.accounts.filter((a) => a.id !== ac.id && a.state === 'Activa' && a.roles.includes(TIC)).length === 0
      )
        return err('Debe mantenerse al menos una cuenta administradora activa.');
      let fields = { name: d.name, email: d.email, validUntil: d.validUntil, state: d.state, roles: rs };
      if (ac) Object.assign(ac, fields);
      else
        db.accounts.push({
          id: d.id,
          ...fields,
          password: tempPass(),
          temporary: true,
          phone: '',
          personal: {},
          direct: {},
          created: now(),
        });
      succeed(ac ? 'Cuenta actualizada.' : 'Cuenta creada con contraseña temporal.');
      return;
    }
    if (type === 'permissions') {
      const r = f.dataset.role;
      if (r === TIC && !d['perm_RF-USU-005']) return err('Mantén disponible la gestión de permisos TIC.');
      db.permissions[r] = ACTIVE.filter((v) => v.roles.includes(r) && (d['perm_' + v.id] || !inMenu(v.id, r))).map(
        (v) => v.id,
      );
      succeed('Permisos guardados.');
      return;
    }
    if (type === 'incoming') {
      let a = db.applicants.find((x) => x.id === id);
      if (!db.plans.some((x) => x.name === d.plan && x.program === d.program))
        return err('Selecciona un plan del programa.');
      if (!a && db.applicants.some((x) => x.dni === d.dni && x.period === db.period.id))
        return err('Utiliza la ficha del postulante existente.');
      if (a && !a.paid && db.fees.admission > 0) return err('Falta el cobro presencial de admisión.');
      if (findUser(d.dni) || sOf(d.dni)) return err('El ingresante ya fue registrado.');
      if (!d.vacancy || !d.docs) return err('Confirma la vacante y la verificación documental.');
      if (a && a.dni !== d.dni) return err('El identificador no coincide con la ficha.');
      if (!a) {
        a = {
          id: uid('ASP'),
          period: db.period.id,
          dni: d.dni,
          name: d.name,
          program: d.program,
          paid: false,
          created: now(),
        };
        db.applicants.push(a);
      }
      Object.assign(a, { admit: true, documents: true, status: 'Ingresante registrado', reference: d.reference });
      if (!db.people.some((x) => x.id === d.dni)) db.people.push({ id: d.dni, name: d.name });
      db.students.push({
        id: d.dni,
        name: d.name,
        program: d.program,
        plan: d.plan,
        cycle: 1,
        situation: 'Ingresante',
        kind: 'primera',
        account: false,
        docs: true,
        academic: true,
        survey: false,
        failed: [],
        previous: { units: 0, approved: 0, credits: 0, total: 0, period: '—', grade: 0 },
      });
      succeed('Ingresante registrado; TIC puede habilitar su cuenta.');
      return;
    }
    if (type === 'program') {
      if (db.programs.some((p) => normalize(p) === normalize(d.name))) return err('El programa ya existe.');
      db.programs.push(d.name);
      db.plan = 'Borrador';
      succeed('Programa registrado.');
      return;
    }
    if (type === 'plan-version') {
      if (+d.from > +d.to) return err('La vigencia final debe ser posterior o igual al inicio.');
      db.planVersion = { ...d, document: d.document || db.planVersion?.document };
      db.plans = db.plans.filter((x) => x.name !== d.name || x.program !== d.program);
      db.plans.push(db.planVersion);
      db.plan = 'Borrador';
      succeed('Versión del plan registrada.');
      return;
    }
    if (type === 'curriculum') {
      if (db.period.state === 'Cerrado') return err('Prepara el siguiente periodo antes de modificar la malla.');
      let c = db.offer.find((x) => x.id === id);
      if (db.offer.some((x) => x.id === d.id && x !== c)) return err('El código ya se encuentra registrado.');
      if (c && c.id !== d.id && db.enrollments.some((x) => x.courses.includes(c.id)))
        return err('No es posible modificar un código con historial.');
      if (!db.plans.some((p) => p.name === d.plan && p.program === d.program))
        return err('La versión corresponde a otro programa.');
      if (d.prerequisite && course(d.prerequisite).cycle >= +d.cycle)
        return err('El prerrequisito debe corresponder a un ciclo anterior.');
      let fields = {
        program: d.program,
        plan: d.plan,
        id: d.id,
        name: d.name,
        cycle: +d.cycle,
        module: +d.module,
        type: d.type,
        theory: +d.theory,
        practice: +d.practice,
        credits: +d.credits,
        hours: +d.theory + +d.practice,
        prereq: d.prerequisite ? [d.prerequisite] : [],
      };
      if (c) Object.assign(c, fields);
      else
        db.offer.push({
          ...fields,
          section: 'A',
          teacher: '',
          room: '',
          day: -1,
          slot: -1,
          cap: 30,
          status: 'Por programar',
        });
      db.plan = 'Borrador';
      db.schedule = 'Borrador';
      succeed('Unidad incorporada al plan.');
      return;
    }
    if (type === 'course') {
      let c = db.offer.find((x) => x.id === id);
      if (db.offer.some((x) => x.id === d.id && x !== c)) return err('El código de unidad ya existe.');
      if (c && c.id !== d.id && db.enrollments.some((x) => x.courses.includes(c.id)))
        return err('La unidad tiene historial de matrículas; conserva su código.');
      if (
        c &&
        (c.id !== d.id || c.name !== d.name || c.cycle !== +d.cycle || c.credits !== +d.credits || c.hours !== +d.hours)
      )
        return err('Modifica los datos curriculares desde el plan.');
      if (
        db.offer.some(
          (x) =>
            x !== c &&
            x.day === +d.day &&
            x.slot === +d.slot &&
            (x.teacher === d.teacher ||
              normalize(x.room) === normalize(d.room) ||
              (x.program === c.program && x.cycle === c.cycle && x.section === d.section)),
        )
      )
        return err('Cruce de docente, aula o sección.');
      let obj = {
        ...d,
        cycle: +d.cycle,
        credits: +d.credits,
        hours: +d.hours,
        day: +d.day,
        slot: +d.slot,
        cap: +d.cap,
        prereq: c?.prereq || [],
        status: 'Oferta',
      };
      if (c) Object.assign(c, obj);
      else db.offer.push(obj);
      db.schedule = 'Borrador';
      succeed('Unidad y horario guardados.');
      return;
    }
    if (type === 'availability') {
      db.availability[userId] = d.detail;
      succeed('Disponibilidad registrada.');
      return;
    }
    if (type === 'fees') {
      db.fees = { admission: +d.admission, matricula: +d.matricula, tramite: +d.tramite };
      succeed('Tarifario guardado.');
      return;
    }
    if (type === 'mat-review') {
      let en = db.enrollments.find((x) => x.id === id),
        s = sOf(en?.student);
      if (!en || !s || !['Enviada', 'Observada'].includes(en.state) || db.period.state === 'Cerrado')
        return err('La solicitud ya no admite cambios.');
      if (d.decision === 'Aprobar') {
        if (
          en.courses.some((id) => !candidateCourses(s).some((c) => c.id === id)) ||
          en.payment !== 'Pagado' ||
          !s.docs ||
          !s.academic ||
          !en.courses.length ||
          courseCredits(en.courses) > db.settings.credits ||
          conflicts(en.courses) ||
          en.courses.some((id) => available(course(id)) <= 0)
        )
          return err('Verifica pago, requisitos, disponibilidad, créditos y horarios.');
        en.state = 'Aprobada';
        en.confirmed = true;
        s.situation = 'Regular';
        db.official.Matriculas = { state: 'Pendiente' };
      } else {
        if (!d.reason.trim()) return err('Registra el motivo de la decisión.');
        en.state = d.decision === 'Observar' ? 'Observada' : 'Anulada';
      }
      en.observation = d.reason;
      succeed('Decisión de matrícula registrada.');
      return;
    }
    if (type === 'cash-pay') {
      const o = obligations().find((x) => x.id === id && x.type === t);
      if (!db.cashOpen || !o) return err('La obligación no está disponible.');
      if (Math.abs(+d.amount - o.amount) > 0.001) return err('El monto debe coincidir con la obligación vigente.');
      if (db.cash.some((x) => x.receipt === d.receipt)) return err('El número de recibo ya fue utilizado.');
      db.cash.push({
        id: uid('REC'),
        ref: id,
        type: t,
        name: o.name,
        amount: +d.amount,
        receipt: d.receipt,
        payer: d.payer,
        state: 'Registrado',
        day: today(),
        date: now(),
      });
      if (t === 'matricula') {
        let en = db.enrollments.find((e) => e.id === id);
        en.payment = 'Pagado';
        en.receipt = d.receipt;
      } else if (t === 'admision') {
        db.applicants.find((x) => x.id === id).paid = true;
      } else {
        let q = db.requests.find((x) => x.id === id);
        q.payment = 'Pagado';
        q.receipt = d.receipt;
        if (q.recovery) {
          q.step++;
          q.owner = DOC;
          q.history.push({ action: 'Pago registrado', date: now(), role, detail: d.receipt });
        }
      }
      succeed('Cobro presencial registrado.');
      return;
    }
    if (type === 'cash-void') {
      let c = db.cash.find((x) => x.id === id);
      if (!c || c.state !== 'Registrado') return err('Recibo no disponible.');
      let en = db.enrollments.find((x) => x.id === c.ref);
      if (enrolled(en))
        return err('Una matrícula aprobada requiere revisión académica previa a la anulación del pago.');
      c.state = 'Anulado';
      c.reason = d.reason;
      if (en) {
        en.payment = 'Pendiente';
        en.receipt = '';
      }
      let ap = db.applicants.find((x) => x.id === c.ref);
      if (ap) ap.paid = false;
      let q = db.requests.find((x) => x.id === c.ref);
      if (q) {
        q.payment = 'Pendiente';
        q.receipt = '';
      }
      succeed('Recibo anulado.');
      return;
    }
    if (type === 'official') {
      if (role !== SEC || db.period.state === 'Cerrado') return err('Periodo cerrado o cargo sin autorización.');
      if (t === 'Horarios' && db.schedule !== 'Publicado')
        return err('Publica el horario antes de registrar la carga.');
      if (t === 'Actas' && d.state === 'Cargado' && officialRows('Actas').length === 1)
        return err('Faltan actas validadas del periodo.');
      if (
        t === 'Matriculas' &&
        !db.enrollments.some((e) => enrolled(e) && e.period === db.period.id) &&
        d.state === 'Cargado'
      )
        return err('No existen matrículas aprobadas.');
      if (
        t === 'Actas' &&
        d.state === 'Cargado' &&
        !Object.values(db.acts).some((x) => ['Validada', 'Publicada'].includes(x.state))
      )
        return err('No hay actas validadas.');
      db.official[t] = { state: d.state, detail: d.detail, date: now() };
      if (role !== SEC || db.period.state === 'Cerrado') return err('Periodo cerrado o cargo sin autorización.');
      if (t === 'Horarios' && db.schedule !== 'Publicado')
        return err('Publica el horario antes de registrar la carga.');
      if (t === 'Actas' && d.state === 'Cargado' && officialRows('Actas').length === 1)
        return err('Faltan actas validadas del periodo.');
      if (t === 'Matriculas' && d.state === 'Cargado')
        db.enrollments
          .filter((e) => e.period === db.period.id && e.state === 'Aprobada')
          .forEach((e) => (e.state = 'Registrada en REGISTRA'));
      succeed('Resultado de registro externo consignado.');
      return;
    }
    if (type === 'attendance') {
      let c = f.dataset.course,
        dt = f.dataset.date,
        list = studentsOf(c);
      if (!attendanceOpen(dt)) return err('Selecciona una sesión dentro del periodo, sin feriados ni fechas futuras.');
      if (db.period.clases !== 'En desarrollo' || db.period.state !== 'Activo')
        return err('El registro de clases está cerrado.');
      if (role !== DOC || course(c).teacher !== userId) return err('Unidad no asignada.');
      if (!dt || list.some((s) => !d['att_' + s.id])) return err('Selecciona el estado de cada estudiante.');
      db.attendance[db.period.id + '|' + c + '|' + dt] = Object.fromEntries(list.map((s) => [s.id, d['att_' + s.id]]));
      succeed('Asistencia guardada.');
      return;
    }
    if (type === 'note-window') {
      if (d.state === 'Habilitado' && (!inside(d.deadline, db.period.start, db.period.end) || d.deadline < today()))
        return err('Elige una fecha vigente dentro del periodo.');
      if (
        d.state === 'Habilitado' &&
        (db.period.state !== 'Activo' || db.period.clases === 'Pendientes' || db.period.matricula !== 'Finalizada')
      )
        return err('Primero finaliza la matrícula e inicia las actividades académicas.');
      db.period.notas = d.state;
      db.period.noteDeadline = d.deadline;
      succeed('Plazo de calificaciones actualizado.');
      return;
    }
    if (type === 'grades') {
      let c = f.dataset.course,
        key = db.period.id + '|' + c,
        list = studentsOf(c);
      if (!noteOpen() || !list.length) return err('Revisa el plazo y la lista de matriculados.');
      if (
        role !== DOC ||
        course(c).teacher !== userId ||
        db.period.notas !== 'Habilitado' ||
        db.period.state !== 'Activo' ||
        ['Remitida', 'Validada', 'Publicada'].includes(db.acts[key]?.state)
      )
        return err('El registro de esta unidad no está habilitado.');
      if (
        list.some(
          (s) =>
            d['u1_' + s.id] === '' ||
            d['u2_' + s.id] === '' ||
            !Number.isFinite(+d['u1_' + s.id]) ||
            !Number.isFinite(+d['u2_' + s.id]),
        )
      )
        return err('Completa todas las calificaciones.');
      db.grades[key] = Object.fromEntries(
        list.map((s) => [s.id, { u1: +d['u1_' + s.id], u2: +d['u2_' + s.id], w1: +d.weight }]),
      );
      db.acts[key] = { state: 'Borrador' };
      succeed('Calificaciones guardadas; acta disponible para revisión.');
      return;
    }
    if (type === 'request') {
      let route = routeFor(id, d);
      if (!route || !canView(id) || (role !== EST && id !== 'RF-TRA-002'))
        return err('Solicitud no disponible para este cargo.');
      if (['V-TRA-13', 'V-TRA-14'].includes(id) && !eligibleRequest(id).some((x) => x.id === d.x0))
        return err('No hay unidades habilitadas.');
      if (
        id === 'V-TRA-13' &&
        db.requests.some((x) => x.student === userId && x.view === id && pending(x) && x.data.x0 === d.x0)
      )
        return err('Ya hay una revisión en curso para esta unidad.');
      let q = {
        period: db.period.id,
        staff: role !== EST,
        id: uid('EXP'),
        student: userId,
        view: id,
        title: V[id].title.replace('Solicitar · ', ''),
        state: 'En evaluación',
        owner: route[1][0],
        route: route[1].slice(),
        step: 0,
        requiresPay: !!route[2],
        amount: route[2] ? db.fees.tramite : 0,
        payment: route[2] ? 'Pendiente' : 'No aplica',
        created: now(),
        data: d,
        history: [{ action: 'Solicitud presentada', role, date: now(), detail: 'Expediente creado' }],
      };
      q.teacher = course(d.x0).teacher || d.supervisor;
      db.requests.push(q);
      audit('Solicitud creada', q.id);
      setRoute('view', role === EST ? 'V-EXP-02' : 'RF-TRA-002');
      toast('Solicitud enviada.');
      return;
    }
    if (type === 'case-decision') {
      let q = db.requests.find((x) => x.id === id);
      if (!q || q.owner !== role || ['Cerrado', 'Rechazado', 'Observado'].includes(q.state))
        return err('Este expediente no está asignado al cargo.');
      if (role === CAJA && q.requiresPay && q.payment !== 'Pagado') return err('El pago todavía no está registrado.');
      if (d.decision === 'Aceptar') {
        if (!processDecision(q, d, err)) return;
        if (q.view === 'V-TRA-01') q.discount = +d.discount || 0;
        advanceCase(q, d.reason);
        if (q.state === 'Cerrado') finishCase(q);
      } else {
        q.state = d.decision === 'Observar' ? 'Observado' : 'Rechazado';
        q.deadline = d.deadline;
        q.history.push({ action: d.decision, role, date: now(), detail: d.reason });
      }
      succeed('Atención registrada.');
      return;
    }
    if (type === 'subsanar-request') {
      let q = db.requests.find((x) => x.id === id);
      if (q?.student !== userId || q.state !== 'Observado') return err('No se puede subsanar este expediente.');
      q.history.push({
        action: 'Subsanación enviada',
        role,
        date: now(),
        detail: d.reason + (d.proof ? ' · ' + d.proof : ''),
      });
      q.state = 'En evaluación';
      succeed('Subsanación enviada.');
      return;
    }
    if (type === 'profile') {
      let a = currentUser();
      a.personal = { ...(a.personal || {}), email: d.email, phone: d.phone, address: d.address };
      succeed('Datos de contacto actualizados.');
      return;
    }
    if (type === 'generic') {
      handleGeneric(id, 'Guardar', f, d);
      return;
    }
    return err('Formulario no disponible en este estado.');
  } catch (error) {
    console.error(error);
    err('No fue posible guardar los datos. Revisa los campos.');
  }
});

document.addEventListener('input', (e) => {
  let el = e.target;
  if (el.matches('[data-filter]')) {
    let q = normalize(el.value);
    $$('[data-table="' + el.dataset.filter + '"] tbody tr').forEach(
      (tr) => (tr.hidden = !normalize(tr.textContent).includes(q)),
    );
  }
  if (el.id === 'review-search') {
    reviewSearch = el.value;
    const pos = el.selectionStart;
    render();
    const i = $('#review-search');
    i?.focus();
    i?.setSelectionRange(pos, pos);
  }
});

document.addEventListener('change', (e) => {
  let el = e.target;
  if (el.matches('[data-mat-course]')) {
    matInitialized = true;
    matIds = el.checked
      ? [...new Set([...matIds, el.dataset.matCourse])]
      : matIds.filter((x) => x !== el.dataset.matCourse);
    render();
  } else if (el.id === 'review-role') {
    reviewRole = el.value;
    render();
  } else if (el.id === 'review-module') {
    reviewModule = el.value;
    render();
  } else if (el.id === 'preview-state') setupPreview(previewId, previewActor, el.value);
  else if (el.id === 'preview-role') setupPreview(previewId, el.value, previewState);
});

document.addEventListener('input', (e) => {
  let x = e.target;
  if (x.name === 'school') {
    let r = db.records['V-ADM-11']?.find((r) => r.data.x3 === x.value);
    if (r)
      ['schoolDep', 'schoolProv', 'schoolDist', 'school', 'schoolCode', 'schoolType'].forEach(
        (k, i) => (x.form.elements[k].value = r.data['x' + i] || ''),
      );
  }
  if (x.name === 'person' && x.form?.dataset.form === 'account') {
    let p = db.people.find((p) => p.id === x.value);
    if (p) {
      x.form.elements.id.value = p.id;
      x.form.elements.name.value = p.name;
    }
  }
});

render();
