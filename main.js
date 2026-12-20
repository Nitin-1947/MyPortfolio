/* ============ helpers ============ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* SECURITY: safe element builder. Strings become TEXT nodes, never HTML.
   Event-handler and style attributes are refused. */
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (/^on/i.test(k) || k === 'style') continue;          // never allow inline handlers/styles
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v);
  }
  el.append(...kids);
  return el;
}

/* SECURITY: only allow https links */
function safeUrl(u) {
  try { const x = new URL(u, location.href); return x.protocol === 'https:' ? x.href : '#'; }
  catch { return '#'; }
}

/* ============ single source of truth ============ */
const DATA = {
  skills: {
    'Cybersecurity': ['VAPT', 'OWASP Top 10', 'Network Security'],
    'Tools': ['Nmap', 'Burp Suite', 'Wireshark', 'Metasploit'],
    'Systems': ['Linux', 'Kali Linux', 'Windows'],
    'Programming': ['Python', 'Basic SQL'],
    'Other': ['Git/GitHub', 'Generative AI', 'Data Analytics'],
    'Focus Areas': ['Penetration Testing', 'SOC Operations', 'AI-driven Security']
  },
  projects: [
    {
      id: 'netsentinel', name: 'NetSentinel', tag: 'Compliance · AI',
      short: 'AI-assisted network configuration compliance analyzer for Cisco IOS, Fortinet FortiOS and Juniper JunOS, with a safety-checked remediation workflow.',
      points: [
        'Accepts raw device configuration text and normalizes vendor-specific settings',
        'Evaluates security controls with risk-weighted prioritization',
        'Highlights cross-device configuration drift',
        'Gives operators a safety-checked remediation workflow instead of a bare fix command'
      ],
      stack: ['Cisco IOS', 'FortiOS', 'JunOS', 'Risk scoring'],
      link: 'https://github.com/Nitin-1947' /* replace with the real repo URL */
    },
    {
      id: 'phishguard', name: 'PhishGuard', tag: 'Threat detection · ML',
      short: 'Intelligent email phishing detection platform built with Flask and Python.',
      points: [
        'Analyzes email headers, URLs, attachments and message content',
        'Combines machine learning with security rules',
        'Generates comprehensive threat reports'
      ],
      stack: ['Python', 'Flask', 'Machine Learning'],
      link: 'https://github.com/Nitin-1947'
    },
    {
      id: 'medishop', name: 'MediShop Connect', tag: 'Full-stack · AI',
      short: 'AI-powered medical shop management, medicine discovery and smart billing platform.',
      points: [
        'Medical-shop profiles and medicine inventory with batch and expiry details',
        'Shop / medicine discovery and photo-based billing',
        'OCR / vision with fuzzy inventory matching prepares draft bills for shop-owner review'
      ],
      stack: ['React Native/Expo', 'TypeScript', 'FastAPI', 'PostgreSQL'],
      link: 'https://github.com/Nitin-1947'
    }
  ],
  certs: [
    { name: 'Global Cyber Security Training & Internship Program', org: 'CSI · SafeSkillz · CSA', date: '19 Sep – 15 Nov 2026', meta: 'Cert No: 956bb0fc8f79a5f1' },
    { name: 'Ghost Protocol CTF 2.0 (National-Level CTF)', org: 'NIET · CompTIA · Com Olho', date: '17 Oct 2026', meta: 'ID: 01273b95-c1f4-433d-ba54-130311514ac5' },
    { name: 'Introduction to Digital Forensics', org: 'CENTRI', date: '10 Nov 2026', meta: 'ID: 341924926' },
    { name: 'Introduction to Dark Web Operations', org: 'CENTRI', date: '31 Oct 2026', meta: 'ID: 176242747' },
    { name: 'Introduction to OSINT', org: 'CENTRI', date: '28 Oct 2026', meta: 'ID: 709272726' },
    { name: 'OPSWAT Cybersecurity Fundamentals Associate (OCFA)', org: 'OPSWAT Academy', date: '06 Oct 2026', meta: 'ID: 6bMcbcq73g · CPE 1.00', img: 'assets/certificates/ocfa.webp', verify: 'https://learn.opswatacademy.com/certificate/6bMcbcq73g' },
    { name: 'OPSWAT Data Transfer Security Associate (ODSA)', org: 'OPSWAT Academy', date: '06 Oct 2026', meta: 'ID: 4JV3Kfh9BQ · CPE 1.50', img: 'assets/certificates/odsa.webp', verify: 'https://learn.opswatacademy.com/certificate/4JV3Kfh9BQ' },
    { name: 'OPSWAT File Security Associate (OFSA)', org: 'OPSWAT Academy', date: '06 Oct 2026', meta: 'ID: tCwCKA-TZw · CPE 1.25', img: 'assets/certificates/ofsa.webp', verify: 'https://learn.opswatacademy.com/certificate/tCwCKA-TZw' },
    { name: 'OPSWAT Network Security Associate (ONSA)', org: 'OPSWAT Academy', date: '06 Oct 2026', meta: 'ID: eF3U81-7qg · CPE 0.75', img: 'assets/certificates/onsa.webp', verify: 'https://learn.opswatacademy.com/certificate/eF3U81-7qg' },
    { name: 'Cybersecurity and Cloud Fundamentals 1.0', org: 'Fortinet Training Institute', date: '24 Aug 2026', meta: 'Course Completion' },
    { name: 'Introduction to Next Generation Firewall 1.0', org: 'Fortinet Training Institute', date: '24 Aug 2026', meta: 'Course Completion' },
    { name: 'Networking Basics', org: 'Cisco Networking Academy', date: '23 Sep 2026', meta: 'Verified Credential' },
    { name: 'Introduction to Cybersecurity', org: 'Cisco Networking Academy', date: 'Verified', meta: 'Course Completion' },
    { name: 'Google Cloud Cyber Security', org: 'Google Cloud', date: 'Beginner', meta: 'Cloud Security Path' },
    { name: 'Software Testing', org: 'NPTEL · IIT Kharagpur', date: 'Feb–Mar 2026', meta: 'Roll: NPTEL26CS59S956400091 · 55%' },
    { name: 'GenAI Powered Data Analytics Job Simulation', org: 'TATA / Forage', date: '11 Jul 2026', meta: 'Code: i4RAHXJmetWRSfepC' }
  ]
};

/* ============ render (no innerHTML) ============ */
$('#skill-grid').replaceChildren(...Object.entries(DATA.skills).map(([k, v]) =>
  h('div', { class: 'panel reveal' },
    h('h3', {}, k),
    h('ul', { class: 'chips' }, ...v.map(s => h('li', {}, s))))));

$('#project-grid').replaceChildren(...DATA.projects.map(p =>
  h('article', { class: 'card reveal', tabindex: '0', role: 'button',
                 'aria-label': `Open ${p.name} case study`, dataset: { id: p.id } },
    h('span', { class: 'eyebrow' }, p.tag),
    h('h3', {}, p.name),
    h('p', {}, p.short),
    h('ul', { class: 'chips' }, ...p.stack.slice(0, 3).map(s => h('li', {}, s))))));

const cd = $('#cert-dialog');
function openCert(c) {
  $('#cert-body').replaceChildren(
    h('div', { class: 'detail' },
      h('span', { class: 'eyebrow' }, `${c.org} · ${c.date}`),
      h('h3', {}, c.name),
      h('p', { class: 'muted' }, c.meta),
      h('img', { class: 'cert-modal-img', src: c.img, alt: `${c.name} certificate` }),
      ...(c.verify ? [h('div', { class: 'cta' },
        h('a', { class: 'btn primary', href: safeUrl(c.verify), target: '_blank', rel: 'noopener noreferrer' }, 'Verify credential'))] : [])));
  cd.showModal();
}
$('#close-cert')?.addEventListener('click', () => cd.close());
cd?.addEventListener('click', e => { if (e.target === cd) cd.close(); });

$('#cert-stat').textContent = DATA.certs.length;
$('#cert-grid').replaceChildren(...DATA.certs.map(c => {
  const actions = [];
  if (c.img) {
    const viewBtn = h('button', { type: 'button', class: 'cert-btn' }, 'View');
    viewBtn.addEventListener('click', () => openCert(c));
    actions.push(viewBtn);
  }
  if (c.verify) {
    actions.push(h('a', { class: 'cert-btn', href: safeUrl(c.verify), target: '_blank', rel: 'noopener noreferrer' }, 'Verify ↗'));
  }
  return h('div', { class: 'panel reveal' },
    h('div', { class: 'cert-top' }, h('span', {}, c.org), h('span', {}, c.date)),
    h('b', {}, c.name),
    h('span', { class: 'cert-meta' }, c.meta),
    ...(actions.length ? [h('div', { class: 'cert-actions' }, ...actions)] : []));
}));

$('#year').textContent = new Date().getFullYear();

/* ============ 3D tilt + spotlight on cards ============ */
$$('.card').forEach(el => {
  if (reduce) return;
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', x * 100 + '%');
    el.style.setProperty('--my', y * 100 + '%');
    el.style.setProperty('--rx', (0.5 - y) * 12 + 'deg');
    el.style.setProperty('--ry', (x - 0.5) * 12 + 'deg');
  });
  el.addEventListener('pointerleave', () => {
    ['--rx', '--ry'].forEach(v => el.style.setProperty(v, '0deg'));
  });
});

/* ============ project dialog ============ */
const pd = $('#project-dialog');
function openProject(id) {
  const p = DATA.projects.find(x => x.id === id);
  if (!p) return;
  $('#project-body').replaceChildren(
    h('div', { class: 'detail' },
      h('span', { class: 'eyebrow' }, p.tag),
      h('h3', {}, p.name),
      h('p', {}, p.short),
      h('ul', {}, ...p.points.map(x => h('li', {}, x))),
      h('ul', { class: 'chips' }, ...p.stack.map(s => h('li', {}, s))),
      h('div', { class: 'cta' },
        h('a', { class: 'btn primary', href: safeUrl(p.link), target: '_blank', rel: 'noopener noreferrer' }, 'View on GitHub'))));
  pd.showModal();
}
$$('.card').forEach(c => {
  c.addEventListener('click', () => openProject(c.dataset.id));
  c.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(c.dataset.id); }
  });
});
$('#close-project').addEventListener('click', () => pd.close());
pd.addEventListener('click', e => { if (e.target === pd) pd.close(); });   // click backdrop to close

/* ============ name "decrypt" effect ============ */
(function scramble() {
  const el = $('#name'); if (reduce) return;
  const final = el.dataset.text, chars = '!<>-_\\/[]{}=+*^?#01';
  let frame = 0;
  const id = setInterval(() => {
    el.textContent = [...final].map((c, i) =>
      c === ' ' ? ' ' : i < frame / 2 ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
    if (++frame > final.length * 2) { clearInterval(id); el.textContent = final; }
  }, 30);
})();

/* ============ theme toggle (View Transitions) ============ */
function setTheme(t) {
  const apply = () => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
  document.startViewTransition && !reduce ? document.startViewTransition(apply) : apply();
}
try {
  const s = localStorage.getItem('theme');
  if (s === 'dark' || s === 'light') root.dataset.theme = s;    // validate stored value
} catch {}
$('#theme').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

/* ============ toast + copy email ============ */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}
$('#copy-mail').addEventListener('click', async e => {
  const mail = e.currentTarget.dataset.mail;
  try { await navigator.clipboard.writeText(mail); toast('Email copied ✓'); }
  catch { toast(mail); }
});

/* ============ SOC lab: alert triage simulator (all synthetic data, IPs from documentation ranges) ============ */
const ALERTS = [
  { sev: 'HIGH', title: 'SSH brute force, then success', answer: 'escalate',
    log: 'sshd[2214]: Failed password for root from 203.0.113.45 (x214 in 3 min)\nsshd[2214]: Accepted password for root from 203.0.113.45\nsource: external IP, first seen today',
    why: 'Many failures followed by a success from the same external IP suggests a compromised account. Escalate and contain.' },
  { sev: 'MED', title: 'Nmap scan detected on the LAN', answer: 'false-positive',
    log: 'IDS: ET SCAN Nmap Scripting Engine\nsrc: 10.0.5.20 (vuln-scanner-01, approved asset)\ntime: Tue 02:00, matches change ticket CHG-1042',
    why: 'Scheduled scan from an approved scanner with a change ticket. Close as a false positive and document it.' },
  { sev: 'MED', title: 'User clicked a suspicious link', answer: 'investigate',
    log: 'Mail gateway: "Urgent: password expires today" delivered to 14 users\nProxy: alice visited hxxp://login-micr0soft-support[.]example (newly registered domain)\nProxy action: BLOCKED. No credential POST observed',
    why: 'The block worked, but check who else received or clicked the email, and consider resetting alice\'s password.' },
  { sev: 'HIGH', title: 'Large outbound transfer at night', answer: 'escalate',
    log: 'Firewall: 10.0.7.31 -> 198.51.100.77:443, 4.8 GB uploaded in 12 min at 03:12\nHost: finance-db-02 | baseline: ~40 MB/day\nDestination: unknown cloud storage, first seen today',
    why: 'Far above baseline from a sensitive host to a new destination looks like possible data exfiltration. Escalate.' },
  { sev: 'LOW', title: 'Repeated failed logons, then success', answer: 'false-positive',
    log: 'Windows 4625: 3 failed logons for user bob from WS-114, 09:01 to 09:03\nWindows 4624: successful logon for bob from WS-114 at 09:04\nsource: internal workstation, normal working hours',
    why: 'Looks like a mistyped password by the real user on his own workstation. Low risk; close with a note.' }
];
let ai = 0, ascore = 0, answered = false;
function showAlert() {
  const a = ALERTS[ai]; answered = false;
  const sev = $('#alert-sev');
  sev.textContent = a.sev; sev.dataset.sev = a.sev.toLowerCase();
  $('#alert-title').textContent = a.title;
  $('#alert-log').textContent = a.log;
  $('#alert-count').textContent = `${ai + 1} / ${ALERTS.length}`;
  $('#alert-feedback').textContent = '';
  $('#triage-next').hidden = true;
  $$('.verdicts button').forEach(b => { b.disabled = false; });
}
$('.verdicts').addEventListener('click', e => {
  const b = e.target.closest('button[data-verdict]');
  if (!b || answered) return;
  answered = true;
  const a = ALERTS[ai], ok = b.dataset.verdict === a.answer;
  if (ok) ascore++;
  $('#triage-score').textContent = ascore;
  $('#alert-feedback').textContent = (ok ? '✓ Correct. ' : `✗ Expected: ${a.answer.replace('-', ' ')}. `) + a.why;
  $$('.verdicts button').forEach(x => { x.disabled = true; });
  const nxt = $('#triage-next');
  nxt.textContent = ai === ALERTS.length - 1 ? 'Restart' : 'Next alert';
  nxt.hidden = false;
});
$('#triage-next').addEventListener('click', () => {
  if (ai === ALERTS.length - 1) { ai = 0; ascore = 0; $('#triage-score').textContent = '0'; }
  else ai++;
  showAlert();
});
showAlert();

/* ============ terminal (output uses textContent only) ============ */
const out = $('#term-out'), tin = $('#term-in');
const print = (t, cls = '') => {
  const d = document.createElement('div'); d.className = cls; d.textContent = t;
  out.append(d); out.scrollTop = out.scrollHeight;
};
const COMMANDS = {
  help:     () => 'Commands: about, skills, projects, certs, contact, resume, theme, clear',
  about:    () => 'Nitin Singh Raghuwanshi: B.Tech Cyber Security (3rd year), aspiring SOC analyst, Indore.',
  skills:   () => Object.entries(DATA.skills).map(([k, v]) => `${k.padEnd(14)}: ${v.join(', ')}`).join('\n'),
  projects: () => DATA.projects.map(p => `• ${p.name}: ${p.short}`).join('\n'),
  certs:    () => DATA.certs.map(c => `• ${c.name} (${c.org} · ${c.date})`).join('\n'),
  contact:  () => 'Email: raghuwanshi74891@gmail.com\nLinkedIn: /in/nitin-singh-raghuwanshi-8b967a33b\nGitHub: /Nitin-1947',
  resume:   () => { open('assets/Nitin_Resume.pdf', '_blank', 'noopener'); return 'Opening resume…'; },
  theme:    () => { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'); return 'Theme toggled.'; },
  clear:    () => { out.replaceChildren(); return ''; },
  sudo:     () => 'Nice try. 🔒 This incident will be reported.'
};
print('Welcome. Type "help" to begin.');
$('#term-form').addEventListener('submit', e => {
  e.preventDefault();
  const cmd = tin.value.trim().toLowerCase().slice(0, 100);   // cap length
  tin.value = '';
  if (!cmd) return;
  print('$ ' + cmd, 'cmd');
  const name = cmd.split(' ')[0];
  const fn = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;   // no prototype lookups
  const res = fn ? fn() : `command not found: ${cmd}. Try "help".`;
  if (res) print(res);
});

/* ============ command palette (Ctrl/Cmd + K) ============ */
const pal = $('#palette'), pin = $('#pal-in'), plist = $('#pal-list');
const ACTIONS = [
  ...['about', 'skills', 'journey', 'projects', 'lab', 'certs', 'security', 'terminal', 'contact']
      .map(id => ({ label: 'Go to ' + id, hint: '#' + id, run: () => { location.hash = id; } })),
  { label: 'Toggle theme', hint: 'theme', run: () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark') },
  { label: 'Open resume', hint: 'pdf', run: () => open('assets/Nitin_Resume.pdf', '_blank', 'noopener') },
  { label: 'Copy email', hint: 'mail', run: () => $('#copy-mail').click() },
  ...DATA.projects.map(p => ({ label: 'Project: ' + p.name, hint: 'case study', run: () => openProject(p.id) }))
];
let shown = [], sel = 0;
function drawPalette() {
  const q = pin.value.toLowerCase();
  shown = ACTIONS.filter(a => a.label.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(shown.length - 1, 0));
  plist.replaceChildren(...shown.map((a, i) =>
    h('li', { role: 'option', 'aria-selected': String(i === sel), dataset: { i } },
      a.label, h('small', {}, a.hint))));
}
function runSel() { const a = shown[sel]; if (a) { pal.close(); a.run(); } }
function openPalette() { pin.value = ''; sel = 0; drawPalette(); pal.showModal(); pin.focus(); }
$('#open-palette').addEventListener('click', openPalette);
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault(); pal.open ? pal.close() : openPalette();
  }
});
pin.addEventListener('input', () => { sel = 0; drawPalette(); });
pin.addEventListener('keydown', e => {
  if (!shown.length) return;
  if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; drawPalette(); e.preventDefault(); }
  if (e.key === 'ArrowUp')   { sel = (sel - 1 + shown.length) % shown.length; drawPalette(); e.preventDefault(); }
  if (e.key === 'Enter') runSel();
});
plist.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { sel = +li.dataset.i; runSel(); } });
pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });

/* ============ Konami easter egg: breach mode ============ */
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let kpos = 0;
addEventListener('keydown', e => {
  kpos = e.key === KONAMI[kpos] ? kpos + 1 : (e.key === KONAMI[0] ? 1 : 0);
  if (kpos === KONAMI.length) { root.classList.toggle('breach'); toast('⚠ Breach mode toggled'); kpos = 0; }
});

/* ============ reveal fallback (browsers without scroll-driven animations) ============ */
if (!CSS.supports('animation-timeline: view()')) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }],
                       { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
      io.unobserve(e.target);
    }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
}
