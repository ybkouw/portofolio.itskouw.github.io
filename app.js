'use strict';

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const languageButtons = all('.language button');
const menu = one('.menu');
const nav = one('#nav');
const jobs = all('.experience details');
const expand = one('#expand');
const demo = one('#demo');
let language = 'id';

const localize = (id, en) => language === 'en' ? en : id;
function setLanguage(lang) {
  language = lang;
  document.documentElement.lang = lang;
  document.title = 'Sofyar Angkouw — ' + localize('Portofolio', 'Portfolio');
  for (const node of all('[data-en]')) {
    node.dataset.id ??= node.textContent;
    node.textContent = localize(node.dataset.id, node.dataset.en);
  }
  for (const node of all('[data-label]')) {
    node.dataset.original ??= node.getAttribute('aria-label');
    node.setAttribute('aria-label', localize(node.dataset.original, node.dataset.label));
  }
  languageButtons.forEach(button => button.setAttribute('aria-pressed', button.lang === lang));
  one('.primary').href = 'cv/CV-Sofyar-Angkouw-' + lang.toUpperCase() + '.pdf';
  one('.email [role=status]').textContent = '';
  updateExpand();
}

languageButtons.forEach(button => button.addEventListener('click', () => {
  setLanguage(button.lang);
  const url = new URL(location.href);
  if (language === 'en') url.searchParams.set('lang', language);
  else url.searchParams.delete('lang');
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
}));

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if (open) nav.querySelector('a').focus({preventScroll: true});
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!one('.bar').contains(event.target)) showMenu(false);
});
const links = all('#nav a');
function activeLink() {
  const marker = one('.mast').offsetHeight + 55;
  let current = links[0];
  for (const link of links) {
    if (one(link.hash).getBoundingClientRect().top <= marker) current = link;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
    current = location.hash === '#kontak' ? links.at(-1) : one('a[href="#keahlian"]');
  }
  if (!current.hasAttribute('aria-current')) {
    links.forEach(link => link.removeAttribute('aria-current'));
    current.setAttribute('aria-current', 'location');
  }
}
window.addEventListener('scroll', activeLink, {passive: true});
window.addEventListener('resize', activeLink);
window.addEventListener('load', activeLink);
window.addEventListener('hashchange', activeLink);

function updateExpand() {
  const fullyOpen = jobs.every(job => job.open);
  expand.classList.toggle('collapse', fullyOpen);
  expand.querySelector('span').textContent = fullyOpen
    ? localize('Tutup semua', 'Collapse all') : localize('Buka semua', 'Expand all');
}
expand.addEventListener('click', () => {
  const shouldOpen = !jobs.every(job => job.open);
  jobs.forEach(job => job.open = shouldOpen);
  updateExpand();
});
jobs.forEach(job => job.addEventListener('toggle', updateExpand));

let feedbackTimer;
one('#copy-email').addEventListener('click', async () => {
  const email = one('.email a');
  const feedback = one('.email [role=status]');
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = localize('Email disalin', 'Email copied');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = localize('Salin teks yang dipilih', 'Copy the selected text');
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => feedback.textContent = '', 2800);
});

// These small examples contain only invented records, never company data.
const documents = [
  ['SIM-001', 'BC 3.0', 'filed'],
  ['SIM-002', 'BC 2.3', 'review'],
  ['SIM-003', 'BC 4.0', 'draft'],
  ['SIM-004', 'BC 3.0', 'review'],
  ['SIM-005', 'BC 4.1', 'filed'],
  ['SIM-006', 'BC 2.0', 'draft']
];
const search = one('#search');
const statusFilter = one('#status');
function fillTable(body, rows) {
  body.replaceChildren();
  for (const cells of rows) {
    const row = body.insertRow();
    for (const value of cells) row.insertCell().textContent = value;
  }
}
function filterDocuments() {
  const clean = str => str.toLowerCase().replaceAll(/[.\s-]/g, '');
  const matches = documents.filter(([number, type, status]) =>
    (statusFilter.value === 'all' || status === statusFilter.value) &&
    [number, type].some(field => clean(field).includes(clean(search.value)))
  );
  fillTable(one('#records'), matches.map(([number, type, status]) =>
    [number, type, statusFilter.querySelector('option[value="' + status + '"]').textContent]
  ));
  one('.no-match').hidden = matches.length > 0;
}
function resetDocuments() {
  search.value = '';
  statusFilter.value = 'all';
  filterDocuments();
}
search.addEventListener('input', filterDocuments);
statusFilter.addEventListener('change', filterDocuments);
one('#tracker .reset').addEventListener('click', resetDocuments);

const people = [['Ayu', 90, 80], ['Dimas', 78, 98], ['Sari', 86, 92]];
const share = one('#share');
function calculateScores() {
  const weight = share.valueAsNumber / 100;
  const maxima = [1, 2].map(i => Math.max(...people.map(row => row[i])));
  const results = people.map(([name, quality, attendance]) => [
    name, quality, attendance,
    100 * (weight * quality / maxima[0] + (1 - weight) * attendance / maxima[1])
  ]);
  const formatScore = new Intl.NumberFormat(language, {minimumFractionDigits: 2, maximumFractionDigits: 2});
  one('output').textContent = one('#quality').textContent = share.value + '%';
  one('#presence').textContent = 100 - share.valueAsNumber + '%';
  fillTable(one('#scores'), results.map(([name, q, a, score]) => [name, q, a, formatScore.format(score)]));
  const best = results.reduce((a, b) => a[3] > b[3] ? a : b);
  one('#best').textContent = localize('Skor tertinggi diraih ', 'Highest score by ') + best[0] + ' (' + formatScore.format(best[3]) + ').';
}
function resetWeights() {
  share.value = 60;
  calculateScores();
}
share.addEventListener('input', calculateScores);
one('#weights .reset').addEventListener('click', resetWeights);

all('[data-demo]').forEach(trigger => trigger.addEventListener('click', () => {
  const tracker = trigger.dataset.demo === 'tracker';
  one('#demo-title').textContent = tracker
    ? localize('Pencarian Dokumen', 'Document Search')
    : localize('Simulasi Penilaian', 'Scoring Model');
  one('#tracker').hidden = !tracker;
  one('#weights').hidden = tracker;
  if (tracker) resetDocuments();
  else resetWeights();
  demo.showModal();
  demo.scrollTop = 0;
}));
demo.addEventListener('click', event => {
  if (event.target !== demo) return;
  const r = demo.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) demo.close();
});

setLanguage(new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'id');
