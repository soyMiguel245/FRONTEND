/* MiCAMPUS 4 · Constantes, estado del sistema y consultas cortas. Se carga después de las funciones. */
const REVIEW = false;

const DATA = window.MICAMPUS_DATOS;

const V = DATA.views,
  ROLES = DATA.roles.filter((x) => x !== 'Postulante');

const [TIC, EST, DOC, SEC, UA, JUA, COORD, DIR, CAJA, BIE, MP, FC] = ROLES;

const PUB = 'Postulante';

const ACTIVE = Object.values(V).filter((v) => v.roles.length && !['context', 'reference'].includes(v.catalog));

const ALLP = [...DATA.guides, ...DATA.processes];

const PROC = Object.fromEntries(ALLP.map((p) => [p.id, p]));

const RAW = Object.fromEntries(
  (Array.isArray(DATA.sourceProcesses) ? DATA.sourceProcesses : Object.values(DATA.sourceProcesses)).map((p) => [
    p.id,
    p,
  ]),
);

const pidForView = {};

for (const p of ALLP) for (const n of p.nodes) if (n.view) (pidForView[n.view] ??= new Set()).add(p.id);

const app = document.getElementById('app'),
  dialog = document.getElementById('modal'),
  dc = document.getElementById('dialog-content');

const $ = (s, el = document) => el.querySelector(s),
  $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

const E = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

const clone = (o) => JSON.parse(JSON.stringify(o));

const normalize = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const now = () =>
  new Date().toLocaleString('es-PE', { timeZone: 'America/Lima', dateStyle: 'short', timeStyle: 'short' });

const uid = (prefix) =>
  prefix +
  '-' +
  Date.now().toString(36).toUpperCase() +
  '-' +
  Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');

const money = (x) => 'S/ ' + Number(x || 0).toFixed(2);

const initials = (s) =>
  String(s || 'Mi Campus')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

const realDay = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const today = () => db.date || realDay();

const pass = 'Demo2026!';

const tempPass = () => 'Temp-' + Math.random().toString(36).slice(2, 10).toUpperCase() + '!';

const STORE = REVIEW ? 'micampus-v4-review-2026' : 'micampus-v4-functional-2026';

const roleShort = {
  [TIC]: 'Administrador TIC',
  [EST]: 'Estudiante',
  [DOC]: 'Docente',
  [SEC]: 'Secretaría',
  [UA]: 'Unidad Académica',
  [JUA]: 'Jefatura Académica',
  [COORD]: 'Coordinación Académica',
  [DIR]: 'Dirección General',
  [CAJA]: 'Tesorería',
  [BIE]: 'Bienestar',
  [MP]: 'Mesa de Partes',
  [FC]: 'Formación Continua',
  [PUB]: 'Admisión pública',
};

const icons = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-8h6v8"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2"/>',
  users:
    '<path d="M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2"/><circle cx="9.5" cy="7" r="4"/><path d="M17 4a4 4 0 0 1 0 8m4 9v-2a5 5 0 0 0-4-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  eyeoff:
    '<path d="m3 3 18 18M10 10a3 3 0 0 0 4 4M2 12s3-6 10-6c2 0 4 .6 5 1.3M22 12s-1 2-3 3.5M7 17a11 11 0 0 0 5 1c1 0 2-.1 3-.4"/>',
  book: '<path d="M12 5v16m0-16C8 2 4 3 2 4v16c3-2 7-2 10 1 3-3 7-3 10-1V4c-3-1-7-2-10 1Z"/>',
  cap: '<path d="m2 10 10-6 10 6-10 6-10-6Z"/><path d="M6 12v5c4 3 8 3 12 0v-5m4-2v5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 4h2m4 0h2m-8 4h2"/>',
  file: '<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  checkfile: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 12 3 3 5-6"/>',
  chart: '<path d="M4 20h17M6 17V9m6 8V4m6 13v-6"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M16 10h5v5h-5a2.5 2.5 0 0 1 0-5ZM3 8l5-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 4 2 3v3l4 3 3-1 3 1 4-3v-3l2-3-2-4-3-1-1-3Z"/>',
  arrow: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  logout: '<path d="M10 4H4v16h6m4-13 5 5-5 5m5-5H9"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  alert: '<path d="m12 3 10 18H2zM12 9v4m0 4h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v7m0-10h.01"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20H4zM14 6l4 4"/>',
  folder: '<path d="M3 6h7l2 3h9v11H3z"/>',
  inbox: '<path d="M4 4h16l2 10v6H2v-6zM2 14h6l2 3h4l2-3h6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  refresh: '<path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5m-4 8a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>',
  external: '<path d="M14 3h7v7m0-7L11 13M19 13v8H3V5h8"/>',
  bell: '<path d="M18 7a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13h4"/>',
  building: '<path d="M4 21V5l8-3 8 3v16M2 21h20M9 21v-5h6v5M8 7h1m6 0h1M8 11h1m6 0h1"/>',
  shield: '<path d="m12 3 9 4v6c0 4-4 7-9 9-5-2-9-5-9-9V7z"/><path d="m8 12 3 3 5-6"/>',
};

const terms = { mat: ['2026-2', '2026-08-03', '2026-12-18'], new: ['2027-1', '2027-03-15', '2027-07-23'] };

const demoAccounts = [
  ['99000001', 'Gabriel Torres Rojas', [TIC]],
  ['99000101', 'Valeria Quispe Huamán', [EST]],
  ['99000102', 'Marco Salazar Flores', [EST]],
  ['99000103', 'Ana Mendoza Rojas', [EST]],
  ['99000104', 'Lucía Cárdenas Soto', [EST]],
  ['99000002', 'Elena Paredes Ruiz', [DOC, COORD]],
  ['99000003', 'Rosa Huamán Vela', [SEC]],
  ['99000004', 'Miguel Rojas Poma', [UA]],
  ['99000005', 'Julia Soto Vargas', [JUA]],
  ['99000006', 'Carlos Medina Ríos', [COORD]],
  ['99000007', 'Alberto Díaz Flores', [DIR]],
  ['99000008', 'María Ramos Núñez', [CAJA]],
  ['99000009', 'Claudia Vega Poma', [BIE]],
  ['99000010', 'Isabel Flores León', [MP]],
  ['99000011', 'Pedro Ruiz Soto', [FC]],
];

let live;

try {
  let raw = localStorage.getItem(STORE);
  live = raw ? JSON.parse(raw) : null;
} catch (e) {}

if (!live || live.ver !== 3) live = makeDB(false);

let db = live,
  userId = null,
  role = null,
  screen = 'login',
  viewId = null,
  opened = {},
  mobileOpen = false,
  prev = [],
  showDemo = false,
  loginErr = '',
  loginName = '',
  roleAccount = null,
  setupStep = 0,
  recoveryStage = 1,
  recoveryUser = '',
  loginType = '',
  formTab = '',
  studentSelection = null,
  matStep = 0,
  matIds = [],
  publicStep = 0,
  appDraft = {},
  activeCase = null,
  selectedAct = null,
  selectedCourse = null,
  filter = '',
  recFilter = '',
  stateTab = '',
  standalone = false;

let reviewPage = 'gallery',
  reviewing = false,
  previewId = null,
  previewActor = null,
  previewState = 'Normal',
  reviewSearch = '',
  reviewRole = 'Todos',
  reviewModule = 'Todos',
  reviewPid = 'G01',
  reviewNid = PROC.G01.start,
  reviewTrail = [],
  reviewReturn = 'gallery',
  reviewEvidence = null;

const isPreview = () => reviewing && reviewPage === 'preview';

const persist = () => {
  if (db === live) {
    try {
      localStorage.setItem(STORE, JSON.stringify(live));
    } catch (e) {
      document.body.dataset.memoryOnly = '1';
    }
  }
};

const findUser = (id) => db.accounts.find((x) => x.id === id);

const currentUser = () =>
  findUser(userId) || {
    id: userId || 'demo',
    name: role === PUB ? 'Postulante' : role || 'Usuario',
    roles: [role],
    email: '',
  };

const sOf = (id) => db.students.find((x) => x.id === id);

const student = () =>
  sOf(userId) ||
  db.students[0] || {
    id: userId,
    name: currentUser().name,
    program: db.programs[0] || 'Programa de estudios',
    cycle: 1,
    plan: 'Plan vigente',
    kind: 'primera',
    situation: 'Ingresante',
    docs: false,
    academic: false,
    survey: false,
    failed: [],
    previous: { units: 0, approved: 0, credits: 0, total: 0, period: '—', grade: 0 },
  };

const enrolled = (e) => e && ['Aprobada', 'Registrada en REGISTRA'].includes(e.state);

const enr = (id = userId) =>
  db.enrollments.find((e) => e.student === id && e.period === db.period.id && e.state !== 'Anulada');

const course = (id) => db.offer.find((x) => x.id === id) || { name: 'Unidad didáctica', id, credits: 0, hours: 0 };

const courseName = (id) => course(id).name;

const userName = (id) =>
  findUser(id)?.name || sOf(id)?.name || db.applicants.find((x) => x.dni === id)?.name || id || '—';

const myCourses = () => (role === DOC ? db.offer.filter((c) => c.teacher === userId) : db.offer);

const studentsOf = (id) =>
  db.enrollments
    .filter((e) => e.period === db.period.id && enrolled(e) && e.courses.includes(id))
    .map((e) => sOf(e.student))
    .filter(Boolean);

const countRole = (r) => db.accounts.filter((a) => a.roles.includes(r) && a.state === 'Activa').length;

const stateOf = (v) => String(v || 'Sin registro');

let toastTimer;

const authViews = new Set([
  'RF-ACC-001',
  'RF-ACC-002',
  'RF-ACC-003',
  'RF-ACC-004',
  'RF-ACC-005',
  'RF-ACC-006',
  'RF-ACC-007',
  'RF-ACC-008',
  'RF-ACC-009',
  'V2-LOGIN-ERR',
  'V2-LOGIN-EMPTY',
  'P00-UI01',
  'P00-UI02',
  'P00-UI03',
  'V3-DASH',
]);

const groupOrder = [
  'Situación académica',
  'Mi matrícula',
  'Formación académica',
  'Notas e historial académico',
  'Mis trámites',
  'Perfil del estudiante',
  'Mi docencia',
  'Cursos y horarios',
  'Evaluación y asistencia',
  'Perfil y documentación',
  'Usuarios y accesos',
  'Configuración',
  'Admisión',
  'Plan de estudios',
  'Programación académica',
  'Matrículas',
  'Caja y tesorería',
  'Expedientes y trámites',
  'Registro oficial y cierre',
  'Información académica',
  'Servicios y comunicados',
  'Accesos institucionales',
];

const groupIcons = {
  'Situación académica': 'checkfile',
  'Mi matrícula': 'file',
  'Formación académica': 'book',
  'Notas e historial académico': 'chart',
  'Mis trámites': 'folder',
  'Perfil del estudiante': 'user',
  'Mi docencia': 'cap',
  'Cursos y horarios': 'calendar',
  'Evaluación y asistencia': 'checkfile',
  'Perfil y documentación': 'user',
  'Usuarios y accesos': 'users',
  Configuración: 'settings',
  Admisión: 'cap',
  'Plan de estudios': 'book',
  'Programación académica': 'calendar',
  Matrículas: 'file',
  'Caja y tesorería': 'wallet',
  'Expedientes y trámites': 'folder',
  'Registro oficial y cierre': 'checkfile',
  'Información académica': 'chart',
  'Servicios y comunicados': 'bell',
  'Accesos institucionales': 'shield',
};

const shortTitles = {
  'RF-EST-001': 'Inicio',
  'RF-EST-002': 'Información académica',
  'RF-EST-005': 'Plan de estudios',
  'RF-EST-006': 'Mis unidades didácticas',
  'RF-EST-007': 'Mis calificaciones',
  'RF-EST-008': 'Mi asistencia',
  'RF-EST-009': 'Historial académico',
  'RF-EST-010': 'Realizar matrícula',
  'RF-EST-011': 'Horario y docentes',
  'RF-EST-012': 'Comunicados',
  'RF-EST-013': 'Servicios institucionales',
  'RF-EST-003': 'Datos personales',
  'RF-EST-004': 'Actualizar datos',
  'V-MAT-02': 'Estado de requisitos',
  'V-EXP-01': 'Catálogo de trámites',
  'V-EXP-02': 'Historial de trámites',
  'V-EXP-03': 'Bandeja de expedientes',
  'V-MAT-10': 'Historial de matrículas',
  'V-MAT-07': 'Estado de pago',
  'V-NOT-02': 'Registro de calificaciones',
  'V-ASI-01': 'Registro de asistencia',
  'RF-USU-001': 'Personas registradas',
  'RF-USU-002': 'Cuentas de ingresantes',
  'RF-USU-003': 'Cuentas de personal',
  'RF-USU-004': 'Estado de cuentas',
  'RF-USU-005': 'Roles y permisos',
  'V-CFG-02': 'Periodos académicos',
  'V-REG-01': 'Registro oficial · REGISTRA',
  'V-CIE-01': 'Cierre académico',
  'RF-DOC-005': 'Mis cursos',
  'RF-DOC-006': 'Mi horario',
  'RF-DOC-007': 'Estudiantes matriculados',
  'RF-DOC-009': 'Evaluaciones y reportes',
};

const menuPriority = [
  'RF-EST-002',
  'V-MAT-02',
  'RF-EST-010',
  'V-MAT-10',
  'V-MAT-07',
  'RF-EST-011',
  'RF-EST-005',
  'RF-EST-006',
  'RF-EST-007',
  'RF-EST-008',
  'RF-EST-009',
  'V-EXP-01',
  'V-EXP-02',
  'RF-USU-001',
  'RF-USU-003',
  'RF-USU-002',
  'RF-USU-005',
  'V-CFG-01',
  'V-CFG-02',
  'V-CFG-03',
  'V3-POL-01',
  'V-EXP-03',
  'RF-CAJ-003',
  'RF-CAJ-006',
  'V-MAT-09',
  'RF-MAT-010',
  'V-REG-01',
  'V-CIE-01',
  'RF-DOC-005',
  'RF-DOC-006',
  'RF-DOC-007',
  'V-NOT-02',
  'V-ASI-01',
];

const admGroups = [
  ['Identificación', ['V-ADM-02', 'V-ADM-03']],
  ['Programa y modalidad', ['V-ADM-01', 'V-ADM-05', 'V-ADM-04']],
  ['Procedencia', ['V-ADM-06']],
  ['Revisión', ['V-ADM-07', 'RF-ADM-005', 'V-ADM-08']],
];

const encoder = new TextEncoder();

const P00 = {
  id: 'P00',
  title: 'Inicialización del sistema',
  group: 'Configuración inicial',
  source: 'S05 / P01–P03',
  start: 'P00-01',
  nodes: [
    {
      id: 'P00-01',
      role: 'Responsable técnico',
      type: 'external',
      action: 'Habilitar primera cuenta TIC mediante instalación autorizada',
    },
    {
      id: 'P00-02',
      role: TIC,
      operator: TIC,
      type: 'screen',
      action: 'Primer ingreso y cambio de contraseña',
      view: 'P00-UI01',
      ruleIds: ['S05'],
    },
    {
      id: 'P00-03',
      role: TIC,
      operator: TIC,
      type: 'screen',
      action: 'Configurar datos institucionales',
      view: 'P00-UI02',
      ruleIds: ['S05'],
    },
    {
      id: 'P00-04',
      role: TIC,
      operator: TIC,
      type: 'screen',
      action: 'Revisar cargos y confirmar inicialización',
      view: 'P00-UI03',
      ruleIds: ['S05'],
    },
    {
      id: 'P00-05',
      role: 'Sistema MiCAMPUS',
      type: 'end',
      action: 'Sistema inicializado; preparar cuentas y primer periodo',
      links: [{ pid: 'G01', label: 'Configuración inicial y accesos' }],
    },
  ],
  edges: [
    { src: 'P00-01', dest: 'P00-02', label: '' },
    { src: 'P00-02', dest: 'P00-03', label: '' },
    { src: 'P00-03', dest: 'P00-04', label: '' },
    { src: 'P00-04', dest: 'P00-05', label: '' },
  ],
};

PROC.P00 = P00;

let savedSession = null,
  matInitialized = false;

const ex = (label, cmd, id = '', cls = 'small') => btn(label, 'mc-' + cmd, { cls, data: { id } });

const send = (label = 'Guardar') => btn(label, '', { cls: 'primary', submit: true });

const req = (label, key, value = '', type = 'text', opts = {}) =>
  input(label, key, value, type, { required: true, ...opts });

const pick = (label, key, options, value = '') => req(label, key, value, 'select', { options });

const grid = (...blocks) => '<div class="grid12">' + blocks.join('') + '</div>';

const sheet = (type, fields, label, id = '') =>
  form('mc-' + type, '<div class="fieldgrid">' + fields + '</div>', send(label), 'data-id="' + E(id) + '"');

const options = (arr) => arr.map((x) => ({ value: x.id, label: x.name || x.title }));

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'],
  times = ['08:00–09:30', '09:45–11:15', '11:30–13:00'];

const active = (a) => a && a.state === 'Activa' && (!a.validUntil || a.validUntil >= today());

const inside = (day, a, b) => !!a && !!b && day >= a && day <= b;

const enabledRole = (a, r) => active(a) && a.roles.includes(r) && (!a.until?.[r] || a.until[r] >= today());

const matWindow = () => {
  let p = db.period;
  return (
    p.state === 'Activo' &&
    p.clases === 'Pendientes' &&
    (p.matricula === 'Abierta'
      ? inside(today(), p.regularFrom, p.regularTo)
      : p.matricula === 'Extemporánea' && inside(today(), p.lateFrom, p.lateTo))
  );
};

const noteOpen = () =>
  db.period.state === 'Activo' &&
  db.period.matricula === 'Finalizada' &&
  db.period.clases !== 'Pendientes' &&
  db.period.notas === 'Habilitado' &&
  inside(today(), db.period.start, db.period.noteDeadline);

const inPlan = (s, c) =>
  s.program === c.program && (!c.plan || c.plan === s.plan) && (!s.section || s.section === c.section);

const pending = (q) => !['Cerrado', 'Rechazado', 'Aprobado'].includes(q.state);

const fullName = (d) => [d.names, d.ap1, d.ap2].filter(Boolean).join(' ');

const skipMenu = new Set(
  'RF-MAT-001 RF-MAT-002 RF-MAT-003 RF-MAT-004 RF-MAT-005 RF-MAT-006 RF-MAT-007 RF-MAT-008 RF-MAT-009 RF-MAT-010 RF-MAT-011 RF-SEC-002 RF-SEC-006 RF-SEC-005 V-HOR-01 V-HOR-02 V-MAT-01 V-MAT-04 V-MAT-05 V-MAT-06 V-EXP-04 RF-TRA-006 RF-TRA-007'.split(
    ' ',
  ),
);

Object.assign(shortTitles, {
  'V-MAT-11': 'Estado de matrícula',
  'V-MAT-10': 'Historial de matrículas',
  'V-MAT-07': 'Pagos y comprobantes',
  'RF-EST-010': 'Realizar matrícula',
  'RF-DOC-005': 'Cursos y estudiantes',
  'RF-USU-008': 'Correo institucional',
  'V-EXP-05': 'Respuesta y entrega',
  'RF-HOR-003': 'Propuesta de horario',
  'RF-SEC-008': 'Historial y egreso',
  'RF-EST-009': 'Historial académico',
  'RF-EST-004': 'Contacto y correcciones',
  'V-MAT-02': 'Estado de requisitos',
  'V-EXP-03': 'Bandeja de expedientes',
  'V-EXP-02': 'Mis expedientes',
  'V-MAT-09': 'Validación de matrículas',
  'RF-USU-006': 'Mi perfil institucional',
});

const focused = {
  'V-BIE-01': '01',
  'V-CON-01': '07',
  'V-REV-01': '13',
  'V-TIT-01': '15',
  'V-TIT-02': '15',
  'V-SUB-01': '14',
  'V-RES-01': '11',
  'RF-SEC-004': '11',
  'RF-SEC-007': '06',
};
