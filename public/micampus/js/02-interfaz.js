/* MiCAMPUS 4 · Botones, tablas, formularios, avisos y ventanas. */
function I(name, extra = '') {
  return (
    '<svg class="ico ' + E(extra) + '" viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || icons.file) + '</svg>'
  );
}

function brand() {
  return '<span class="brand" role="img" aria-label="MiCAMPUS"><i></i><i></i><i></i></span>';
}

function tag(s, kind = '') {
  s = stateOf(s);
  if (!kind)
    kind =
      /aprob|cargado|registrad[oa]|activo|confirmad|pagado|publicad|habilitad|entregad|vigente|completo/i.test(s) &&
      !/no |sin |deshabil|inactiv|desaprob/i.test(s)
        ? 'ok'
        : /rechaz|error|suspend|anul|retir|de baja|desaprob|diferencias/i.test(s)
          ? 'alert'
          : /pendient|observ|enviad|proceso|borrador|preparaci|revision|evaluaci|solicit/i.test(s)
            ? 'wait'
            : 'neutral';
  return '<span class="chip ' + kind + '">' + E(s) + '</span>';
}

function btn(t, act, opts = {}) {
  const attrs = Object.entries(opts.data || {})
    .map(([k, v]) => ' data-' + k + '="' + E(v) + '"')
    .join('');
  return (
    '<button type="' +
    (opts.submit ? 'submit' : 'button') +
    '" class="btn ' +
    (opts.cls || '') +
    '" ' +
    (act ? 'data-action="' + E(act) + '" ' : '') +
    attrs +
    (opts.disabled ? ' disabled' : '') +
    '>' +
    (opts.icon ? I(opts.icon) : '') +
    E(t) +
    '</button>'
  );
}

function navTile(t, id, icon = 'file', desc = '') {
  return (
    '<button type="button" class="tile" data-action="view" data-id="' +
    E(id) +
    '"><span class="iconbox">' +
    I(icon) +
    '</span><span class="grow"><strong>' +
    E(t) +
    '</strong>' +
    (desc ? '<p>' + E(desc) + '</p>' : '') +
    '</span>' +
    I('arrow') +
    '</button>'
  );
}

function panel(title, body, span = 's12', subtitle = '', right = '', klass = '') {
  return (
    '<section class="panel ' +
    span +
    ' ' +
    klass +
    '">' +
    (title
      ? '<div class="panelhead"><div><h2>' +
        E(title) +
        '</h2>' +
        (subtitle ? '<p>' + E(subtitle) + '</p>' : '') +
        '</div>' +
        right +
        '</div>'
      : '') +
    body +
    '</section>'
  );
}

function metric(label, val, note = '', icon = 'chart', span = 's3') {
  return (
    '<section class="panel metric ' +
    span +
    '"><div class="label"><span class="iconbox sm">' +
    I(icon) +
    '</span>' +
    E(label) +
    '</div><strong>' +
    E(val) +
    '</strong>' +
    (note ? '<span class="metricnote">' + E(note) + '</span>' : '') +
    '</section>'
  );
}

function notice(msg, kind = 'info', title = '') {
  return (
    '<div class="notice ' +
    kind +
    '">' +
    I(kind === 'err' || kind === 'wait' ? 'alert' : kind === 'good' ? 'check' : 'info') +
    '<div>' +
    (title ? '<b>' + E(title) + '</b><p>' + E(msg) + '</p>' : E(msg)) +
    '</div></div>'
  );
}

function empty(t, d = '', extra = '') {
  return (
    '<div class="empty"><span class="iconbox">' +
    I('inbox', 'ico-lg') +
    '</span><h3>' +
    E(t) +
    '</h3>' +
    (d ? '<p>' + E(d) + '</p>' : '') +
    extra +
    '</div>'
  );
}

function table(headers, rows, emptyTitle = 'No hay registros', emptyDesc = '') {
  return rows.length
    ? '<div class="tablewrap"><table><thead><tr>' +
        headers.map((x) => '<th scope="col">' + E(x) + '</th>').join('') +
        '</tr></thead><tbody>' +
        rows.map((r) => '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>'
    : empty(emptyTitle, emptyDesc);
}

function tableSearch(id, placeholder = 'Buscar por nombre o código…') {
  return (
    '<div class="row" style="margin-bottom:12px"><span class="grow"><input type="search" aria-label="Buscar registros" data-filter="' +
    E(id) +
    '" placeholder="' +
    E(placeholder) +
    '"></span></div>'
  );
}

function rowsOf(obj) {
  return Object.entries(obj || {})
    .map(([k, v]) => '<div class="summaryline"><span>' + E(k) + '</span><b>' + E(v) + '</b></div>')
    .join('');
}

function bar(n) {
  return '<div class="bar"><i style="width:' + Math.min(100, Math.max(0, Number(n) || 0)) + '%"></i></div>';
}

function steps(a, n) {
  return (
    '<div class="steps" aria-label="Progreso">' +
    a
      .map(
        (t, i) =>
          '<span class="step ' +
          (i === n ? 'on' : i < n ? 'done' : '') +
          '"><i>' +
          (i < n ? '✓' : i + 1) +
          '</i>' +
          E(t) +
          '</span>',
      )
      .join('') +
    '</div>'
  );
}

function title(t, sub = '', actions = '', crumb = '') {
  return (
    (crumb ? '<div class="crumbs">' + E(crumb) + '</div>' : '') +
    '<div class="page-title"><div><h1>' +
    E(t) +
    '</h1>' +
    (sub ? '<p>' + E(sub) + '</p>' : '') +
    '</div>' +
    (actions ? '<div class="actions">' + actions + '</div>' : '') +
    '</div>'
  );
}

function input(label, name, value = '', type = 'text', opts = {}) {
  const id = 'f-' + name.replace(/[^a-z0-9_-]/gi, '_') + '-' + Math.floor(Math.random() * 100000);
  let ctl,
    attrs =
      (opts.required ? ' required' : '') +
      (opts.min !== undefined ? ' min="' + E(opts.min) + '"' : '') +
      (opts.max !== undefined ? ' max="' + E(opts.max) + '"' : '') +
      (opts.step ? ' step="' + E(opts.step) + '"' : '') +
      (opts.pattern ? ' pattern="' + E(opts.pattern) + '"' : '') +
      (opts.maxlength ? ' maxlength="' + E(opts.maxlength) + '"' : '') +
      (opts.disabled ? ' disabled' : '') +
      (opts.accept ? ' accept="' + E(opts.accept) + '"' : '') +
      (opts.placeholder ? ' placeholder="' + E(opts.placeholder) + '"' : '');
  if (type === 'readonly') ctl = '<div class="readonly">' + E(value || '—') + '</div>';
  else if (type === 'select')
    ctl =
      '<select id="' +
      id +
      '" name="' +
      E(name) +
      '"' +
      attrs +
      '>' +
      (!opts.noBlank ? '<option value="">Seleccionar…</option>' : '') +
      (opts.options || [])
        .map((x) => {
          let a = typeof x === 'string' ? { value: x, label: x } : x;
          return (
            '<option value="' +
            E(a.value) +
            '"' +
            (String(a.value) === String(value) ? ' selected' : '') +
            '>' +
            E(a.label) +
            '</option>'
          );
        })
        .join('') +
      '</select>';
  else if (type === 'textarea')
    ctl = '<textarea id="' + id + '" name="' + E(name) + '"' + attrs + '>' + E(value) + '</textarea>';
  else if (type === 'check')
    return (
      '<label class="check ' +
      (opts.wide ? 'wide' : '') +
      '"><input type="checkbox" name="' +
      E(name) +
      '" value="1"' +
      (value ? ' checked' : '') +
      attrs +
      '><span>' +
      E(label) +
      '</span></label>'
    );
  else
    ctl =
      '<input id="' +
      id +
      '" type="' +
      E(type) +
      '" name="' +
      E(name) +
      '" value="' +
      (type === 'file' ? '' : E(value)) +
      '"' +
      attrs +
      '>';
  return (
    '<div class="field' +
    (opts.wide || type === 'textarea' ? ' wide' : '') +
    '"><label for="' +
    id +
    '">' +
    E(label) +
    (opts.required ? ' <span style="color:var(--wine)">*</span>' : '') +
    '</label>' +
    ctl +
    (opts.help ? '<span class="help">' + E(opts.help) + '</span>' : '') +
    '</div>'
  );
}

function form(type, body, actions, extra = '') {
  return (
    '<form data-form="' +
    E(type) +
    '" ' +
    extra +
    '>' +
    body +
    '<div class="formerr" role="alert"></div>' +
    (actions ? '<div class="formfoot">' + actions + '</div>' : '') +
    '</form>'
  );
}

function formData(f) {
  const obj = {};
  for (const [k, v] of new FormData(f).entries()) obj[k] = v instanceof File ? v.name : v;
  return obj;
}

function ferror(f, msg) {
  let d = $('.formerr', f);
  if (d) d.textContent = msg;
  else toast(msg, true);
}

function audit(action, detail = '') {
  db.audit.unshift({ date: now(), role: role || 'Sistema', name: currentUser().name, action, detail });
  db.audit = db.audit.slice(0, 400);
  persist();
}

function toast(t, err = false) {
  const el = $('#toast');
  el.className = 'on' + (err ? ' err' : '');
  el.innerHTML = I(err ? 'alert' : 'check') + '<span>' + E(t) + '</span>';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ''), 3500);
}

function openModal(t, body, actions = '') {
  dc.innerHTML =
    '<div class="dialog-header"><h2>' +
    E(t) +
    '</h2>' +
    btn('Cerrar', 'close-modal', { cls: 'ghost small', icon: 'x' }) +
    '</div><div class="dialog-body">' +
    body +
    '</div>' +
    (actions ? '<div class="dialog-footer">' + actions + '</div>' : '');
  if (!dialog.open) dialog.showModal();
}

function closeModal() {
  if (dialog.open) dialog.close();
}

function confirm(t, d, act, data = {}) {
  openModal(t, '<p>' + E(d) + '</p>', btn('Cancelar', 'close-modal') + btn('Confirmar', act, { cls: 'primary', data }));
}

function errorForm(f, msg) {
  const el = $('.formerr', f);
  if (el) el.innerHTML = notice(msg, 'err');
  else toast(msg, true);
  return false;
}

function succeed(message) {
  audit(message, viewId || role || 'Acceso');
  closeModal();
  render();
  toast(message);
}
