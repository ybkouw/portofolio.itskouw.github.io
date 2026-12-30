'use strict';

// Self-contained portfolio demos. Only fixed fictional records are edited in memory.
const T = localize;
const appDemo = one('.app-demo');
const box = one('#demo-box');
const demoDate = '2026-12-28';
const langTag = () => T('id-ID','en-GB');
const dateText = (value, options = {day:'numeric',month:'short',year:'numeric'}) =>
  value ? new Date(value).toLocaleDateString(langTag(),{...options,timeZone:'UTC'}) : '—';
const countText = value => value.toLocaleString(langTag());
const cleanQuery = value => value.toLowerCase().replace(/[.\s-]/g,'');
const paths = {
  play:'M6 4 20 12 6 20Z',menu:'M3 5h18M3 12h18M3 19h18', close:'M5 5l14 14M19 5 5 19', add:'M12 5v14M5 12h14',
  check:'M4 12l5 5 11-11', next:'M9 5l7 7-7 7', back:'M15 5l-7 7 7 7',
  reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6', expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  bell:'M4 17h16q-2-2-2-7a6 6 0 0 0-12 0q0 5-2 7M10 20q2 2 4 0M12 2v2',
  report:'M3 21h18M5 17v-5h2v5zm6 0V4h2v13zm6 0V8h2v9z',
  list:'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2',
  folder:'M3 19V5h7l2 2h9v12zM4 10h16',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  compare:'M3 8h17l-4-4m5 12H4l4 4', calendar:'M3 6h18v15H3zM3 10h18M8 3v5m8-5v5',
  edit:'M4 16 16 4l4 4L8 20H4zM13 7l4 4M13 20h7', column:'M3 4h18v16H3zM9 4v16m6-16v16'
};
function icon(key) {
  return key ? `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[key] ? `<path d="${paths[key]}"/>` : `<use href="#${key}"/>`}</svg>` : '';
}
function action(key,label,symbol='',style='d-btn',extra='') {
  return `<button type="button" class="${style}" data-do="${key}" ${extra}>${icon(symbol)}${label}</button>`;
}
const iconBtn = (key,label,symbol) => action(key,'',symbol,'d-icon',`aria-label="${label}" title="${label}"`);
function picker(id, title, options, value) {
  return `<select id="${id}" aria-label="${title}">${Object.entries(options).map(([key,text]) =>
    `<option value="${key}" ${String(value)===key?'selected':''}>${text}</option>`).join('')}</select>`;
}
function fields(data) {
  return `<dl class="d-info">${data.map(([label,value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
const tag = (value,tone='blue') => `<span class="d-tag ${tone}">${value}</span>`;
const primary = (key,label,symbol) => action(key,label,symbol,'d-btn d-primary');
function metric(key,title,value,tone,symbol,caption='') {
  return action(key,`<span>${icon(symbol)}${title}</span><strong>${value}</strong>${caption?`<small>${caption}</small>`:''}`,'',`d-metric ${tone}`);
}
function openBox(title,html) {
  box.innerHTML = `<header><div><small>${T('Demo · Data fiktif','Demo · Fictional data')}</small><h2 id="box-title">${title}</h2></div>${iconBtn('close',T('Tutup','Close'),'close')}</header>${html}`;
  tour.guide();
  if (!box.open) box.showModal();
  box.scrollTop = 0;
  (box.querySelector('.tour-step')||box.querySelector('button')).focus({preventScroll:true});
}
function note(message) {
  const el = one('#d-note');
  el.textContent = message;
  clearTimeout(note.timer);
  note.timer = setTimeout(()=>el.textContent='',4200);
}
function bars(items, format, key) {
  const max = Math.max(1,...items.map(i=>i[2]));
  return `<div class="d-plot">${items.map(([id,label,n]) =>
    action(key+':'+id, `<div><i style="height:${100*n/max}%"><b>${format(n)}</b></i></div><span>${label}</span>`,'','d-bar',n?'':'disabled')).join('')}</div>`;
}
const state = {tab:'home',query:'',filter:'all',period:'',page:0};
let report;
function listing(headers, rows, tools, filename) {
  const maxPages = Math.ceil(rows.length/7);
  state.page = Math.min(state.page, Math.max(maxPages-1,0));
  const start = state.page*7;
  report = {headers, rows: rows.map(r=>r.values), filename};
  const html = rows.slice(start,start+7).map(row => action(row.key,
    (row.display||row.values).map((value,i)=>`<span data-field="${headers[i]}">${value}</span>`).join('')+icon('next'),
    '', 'd-table-row')).join('');
  return `<section class="d-card d-table" style="--cols:${headers.length}">
    <div class="d-tools">${tools}${action('excel','Excel','download','d-btn excel',rows.length?'':'disabled')}</div>
    <div class="d-table-row d-head">${headers.map(title=>`<span>${title}</span>`).join('')}</div>
    ${html || `<div class="d-empty">${T('Tidak ada data yang cocok.','No matching records.')} ${action('clear',T('Hapus filter','Clear filters'),'','d-link')}</div>`}
    <div class="d-foot"><span aria-live="polite">${rows.length ? `${start+1}–${Math.min(start+7,rows.length)} ${T('dari','of')} ${rows.length}` : '0'} ${T('data','records')}</span>
    ${maxPages>1?`<div>${action('prev',T('Sebelumnya','Previous'),'back','d-btn',state.page?'':'disabled')} ${action('next',T('Berikutnya','Next'),'next','d-btn',state.page<maxPages-1?'':'disabled')}</div>`:''}</div>
  </section>`;
}

let demoApp;
function renderDemo() {
  const {brand,menu,body,search,add,alerts} = demoApp.view();
  const tabs = menu.filter(Array.isArray);
  const nav = menu.map(line=>{
    if (!Array.isArray(line)) return `<small>${line}</small>`;
    const [key,label,symbol,n] = line;
    return action('tab:'+key,`${label}${n!=null?`<em>${n}</em>`:''}`,symbol,'d-navbtn',`aria-pressed="${key===state.tab}"`);
  }).join('');
  appDemo.classList.remove('show-menu');
  const heading = tabs.find(item=>item[0]===state.tab)?.[1]||T('Hasil pencarian','Search results');
  const typing = document.activeElement===one('.d-find input');
  const wide = appDemo.classList.contains('expanded');
  const markup = `${tour.bar()}<div class="d-shell">
    <aside class="d-side">
      <div class="d-brand">${brand}</div>
      ${action('menu',T('Menu','Menu'),'menu','d-menu','aria-expanded="false" aria-controls="d-nav"')}
      <div id="d-nav">${nav}</div>
      <small class="d-org">PT Kalimantan Ferro Industry</small>
    </aside>
    <div class="d-work">
      <div class="d-top">
        <label class="d-find">${icon('search-app')}<input id="${demoApp.searchId}" type="search" placeholder="${search}" aria-label="${search}" autocomplete="off"></label>
        <span class="d-sample">${T('Demo · Data fiktif','Demo · Fictional data')}</span>
        ${action('alerts',`<b>${alerts}</b>`,'bell','d-icon d-bell',`aria-label="${T('Notifikasi','Notifications')} (${alerts})"`)}
        ${iconBtn('wide',wide?T('Kembali ke halaman','Exit full view'):T('Layar penuh','Full view'),wide?'close':'expand')}
      </div>
      <div class="d-body">
        <div class="d-heading"><div><small>${dateText(demoDate)}</small><h3>${heading}</h3></div>
         ${primary('add',add,'add')}</div>
        ${body}
        <div class="d-bottom"><span>${T('Data fiktif · Perubahan hanya di halaman ini.','Fictional data · Changes stay on this page.')}</span>${action('reset',T('Atur ulang','Reset demo'),'reset','d-link')}</div>
        <div id="d-note" role="status"></div>
      </div>
    </div></div>`;
  // Preserve the input, selection and mobile keyboard during live searches.
  if (typing) {
    const next = document.createElement('template');
    next.innerHTML = markup;
    one('.d-body').replaceWith(next.content.querySelector('.d-body'));
    one('#d-nav').replaceWith(next.content.querySelector('#d-nav'));
    one('.d-menu').setAttribute('aria-expanded','false');
    return;
  }
  appDemo.innerHTML = markup;
  const input = one('.d-find input');
  input.placeholder=appDemo.clientWidth<500 ? (demoApp.searchId==='search'?T('Cari dokumen','Find record'):T('Cari NA, polis','Find NA, policy')):search;
  input.value=state.query;

}
function visit(tab,filter='all',period='',query='') {
  Object.assign(state,{tab,filter,period,query,page:0});
  renderDemo();
  if (appDemo.classList.contains('expanded')) appDemo.scrollTop=0;
  else if (appDemo.getBoundingClientRect().top < 0) appDemo.scrollIntoView({block:'start',behavior:'instant'});
}
function demoClick(event) {
  const target=event.target.closest('[data-do]');
  if (!target) return;
  const [key,arg] = target.dataset.do.split(':');
  if (one('.d-find input')===document.activeElement) document.activeElement.blur();
  switch(key) {
    case 'tour': tour.start(); break;
    case 'tour-report': tour.reportView(); break;
    case 'menu':
      target.setAttribute('aria-expanded', String(appDemo.classList.toggle('show-menu')));
      break;
    case 'wide':
      appDemo.classList.toggle('expanded');
      renderDemo();
      one('[data-do="wide"]').focus({preventScroll:true});
      if (!appDemo.classList.contains('expanded')) appDemo.scrollIntoView({block:'start',behavior:'instant'});
      break;
    case 'tab': visit(arg); break;
    case 'prev': case 'next':
      state.page+=key==='prev'?-1:1;
      renderDemo();
      if(one('.d-table').getBoundingClientRect().top<0) one('.d-table').scrollIntoView({behavior:'instant'});
      break;
    case 'clear': visit(demoApp.searchTab);break;
    case 'close': box.close();break;
    case 'reset':
      demoApp.reset();
      visit('home');
      note(T('Data contoh dipulihkan.','Sample data restored.'));
      break;
    case 'excel':
      try {
        exportWorkbook(report.filename+' · '+T('Data fiktif','Fictional data'),report.headers,report.rows,report.filename+'.xlsx');
        note(T('Excel dibuat sesuai filter.','Excel file created using the current filters.'));
      } catch { note(T('Unduhan gagal. Coba muat ulang.','Download failed. Please reload.')); }
      break;
    default: demoApp.click(key,arg);
  }
}
function startDemo(config) {
  demoApp = config;
  config.reset();
  appDemo.addEventListener('click',demoClick);
  box.addEventListener('click',demoClick);
  for (const el of [appDemo,box]) el.addEventListener('change',e=>config.change(e.target));
  appDemo.addEventListener('input',e=>{
    if(e.target.type!=='search') return;
    Object.assign(state,{tab:config.searchTab,filter:'all',period:'',page:0,query:e.target.value});
    renderDemo();
  });
  document.addEventListener('portfolio-language',renderDemo);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !one('dialog[open]') && appDemo.classList.contains('expanded')) one('[data-do="wide"]').click();
    if(event.key==='Tab' && appDemo.classList.contains('expanded') && !one('dialog[open]')){
      const stops=all('.app-demo :is(button,input,select):enabled').filter(el=>el.getClientRects().length);
      if(event.shiftKey && document.activeElement===stops[0]){ event.preventDefault(); stops.at(-1).focus(); }
      else if(!event.shiftKey && document.activeElement===stops.at(-1)){ event.preventDefault(); stops[0].focus(); }
    }
  });
  renderDemo();
}
