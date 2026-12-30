'use strict';

const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const languageButtons = all('.language button');
const theme = one('.theme');
const root = document.documentElement;
const reader = one('#cv-reader');

function applyTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  one('meta[name="theme-color"]').content = dark ? '#0b1423' : '#fcf8f1';
}

applyTheme(root.dataset.theme === 'dark');
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    try { applyTheme(localStorage.getItem('sa-theme') === 'dark'); } catch {}
  }
});
theme.addEventListener('click', () => {
  applyTheme(root.dataset.theme !== 'dark');
  try { localStorage.setItem('sa-theme', root.dataset.theme); } catch {}
});

let language = 'id';

const localize = (id, en) => language === 'en' ? en : id;
function setLanguage(lang) {
  language = lang;
  document.documentElement.lang = lang;
  const description = one('meta[name="description"]');
  description.dataset.descriptionId ??= description.content;
  description.content = localize(description.dataset.descriptionId, description.dataset.descriptionEn);
  for (const node of all('[data-en]')) {
    node.dataset.id ??= node.textContent;
    node.textContent = localize(node.dataset.id, node.dataset.en);
  }
  for (const node of all('[data-label]')) {
    node.dataset.original ??= node.getAttribute('aria-label');
    node.setAttribute('aria-label', localize(node.dataset.original, node.dataset.label));
  }
  languageButtons.forEach(button => button.setAttribute('aria-pressed', button.lang === lang));
  for (const link of all('a[href*=".html"]')) {
    link.dataset.path ??= link.getAttribute('href');
    link.href = link.dataset.path.replace('.html', localize('.html', '.html?lang=en'));
  }
  for (const preview of all('img[data-preview]')) {
    preview.src = 'assets/previews/' + preview.dataset.preview + '-' + lang + '.png?v=2';
  }
  for (const link of all('[data-pdf]')) {
    link.href = 'cv/CV-Sofyar-Angkouw-' + lang.toUpperCase() + '.pdf?v=10';
    link.title = localize('Unduh CV', 'Download CV');
  }
  one('.email [role=status]').textContent = '';
  document.dispatchEvent(new Event('portfolio-language'));
}

languageButtons.forEach(button => button.addEventListener('click', () => {
  setLanguage(button.lang);
  const url = new URL(location.href);
  if (language === 'en') url.searchParams.set('lang', language);
  else url.searchParams.delete('lang');
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
}));

// Only the home page has a section menu and a career timeline.
if (one('#nav')) {
  const menu = one('.menu');
  const nav = one('#nav');
  const jobs = all('.experience details');
  const expand = one('#expand');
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
    const marker = one('.mast').offsetHeight + 45;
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

  document.addEventListener('portfolio-language', updateExpand);
}

if (reader) {
  const sheet = one('.cv-sheet');
  const image = one('.cv-sheet img');
  const zoom = one('#zoom-cv');
  function setZoom(enlarged) {
    sheet.classList.toggle('zoomed', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? localize('Perkecil CV', 'Zoom out') : localize('Perbesar CV', 'Zoom in'));
    sheet.scrollTo(0, 0);
  }
  one('#view-cv').addEventListener('click', () => {
    image.src = 'cv/preview-' + language.toUpperCase() + '.png?v=10';
    reader.showModal();
    setZoom(false);
  });
  zoom.addEventListener('click', () => setZoom(!sheet.classList.contains('zoomed')));
  image.addEventListener('click', () => zoom.click());
}

all('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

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

setLanguage(new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'id');

// Use a short entrance only for sections that start below the fold.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      reveal.unobserve(entry.target);
    }
  });
  for (const section of all('.numbers, .about, .project, .step, .change, .training, .background')) {
    if (section.getBoundingClientRect().top >= innerHeight) reveal.observe(section);
  }
}

one('#see-cert')?.addEventListener('click', () => one('#cert').showModal());

const share = one('#share');
if (share) {
  const status = one('#share-status');
  document.addEventListener('portfolio-language', () => { status.textContent = ''; });
  share.addEventListener('click', async () => {
    const url = one('link[rel="canonical"]').href + localize('', '?lang=en');
    status.textContent = '';
    if (navigator.share) {
      try {
        await navigator.share({title:document.title, url});
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = localize('Tautan kartu disalin.', 'Card link copied.');
    } catch {
      status.textContent = url;
    }
  });
}

// A direct link to the development timeline should also reveal its contents.
const projectHistory = one('details#perjalanan');
if (projectHistory) {
  const openHistory = () => {
    if (location.hash === '#perjalanan') projectHistory.open = true;
  };
  window.addEventListener('hashchange',openHistory);
  openHistory();
}
