'use strict';

// Only fixed, coarse event names leave the browser. No URL, input or visitor identifier.
(() => {
  const service='https://itskouw-statistik.itskouw.chatgpt.site/hitung';
  const live=location.origin==='https://ybkouw.github.io' && location.pathname.startsWith('/portofolio.itskouw.github.io/');
  if(!live)return;
  const privacy=navigator.globalPrivacyControl===true || navigator.doNotTrack==='1' || window.doNotTrack==='1';
  const preference='itskouw-stats-off', activity='itskouw-last';
  const project=({ 'kfi.html':'kfi','bayarkita.html':'bayarkita','bento.html':'bento' })[location.pathname.split('/').pop()];
  const t=localize;
  function allowed(){
    try{return !privacy && localStorage.getItem(preference)!=='yes';}catch{return false;}
  }
  function count(event) {
    if(!allowed())return;
    const events=event?[event]:[];
    try {
      const now=Date.now(),last=Number(sessionStorage.getItem(activity));
      if(!last || now-last>1800000)events.unshift('visit');
      sessionStorage.setItem(activity,String(now));
    }catch{return;}
    if(!events.length)return;
    fetch(service,{method:'POST',body:events.join(','),keepalive:true,credentials:'omit',
      referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'}).catch(()=>{});
  }
  const button=document.createElement('button');
  button.type='button';
  button.className='privacy-open';
  button.setAttribute('aria-haspopup','dialog');
  (one('.signoff')||one('.card-info>div')).append(button);
  const dialog=document.createElement('dialog');
  dialog.id='privacy';
  dialog.setAttribute('aria-labelledby','privacy-title');
  document.body.append(dialog);
  function update() {
    button.textContent=t('Privasi kunjungan','Visitor privacy');
    dialog.innerHTML=`<h2 id="privacy-title">${t('Privasi kunjungan','Visitor privacy')}</h2>
      <p>${t('Untuk memahami minat pengunjung, saya menghitung sesi per tab, tayangan proyek, tur yang dimulai, dan klik unduh CV.','I count visits per tab, project views, tour starts and CV download clicks to understand what interests visitors.')}</p>
      <p>${t('Laporan hanya menyimpan jumlah harian selama 90 hari. Aplikasi statistik tidak menyimpan alamat IP, identitas, atau isi demo. Waktu aktivitas terakhir disimpan sementara di tab ini.','The report only stores daily totals for 90 days. The counter does not save IP addresses, personal identifiers or demo data. The last activity time stays in this tab temporarily.')}</p>
      <p role="status">${privacy?t('Pengaturan privasi browser menonaktifkan statistik.','Your browser privacy settings disable counting.'):allowed()?t('Statistik aktif di browser ini.','Counting is on in this browser.'):t('Statistik nonaktif di browser ini.','Counting is off in this browser.')}</p>
      <form method="dialog"><button class="button ink-button">${t('Tutup','Close')}</button>
      ${privacy?'':'<button class="button" type="button" id="privacy-switch">'+(allowed()?t('Nonaktifkan statistik','Turn off counting'):t('Aktifkan statistik','Turn on counting'))+'</button>'}</form>`;
  }
  update();
  button.onclick=()=>{update();dialog.showModal();};
  dialog.addEventListener('click',e=>{
    if(e.target.id!=='privacy-switch')return;
    try{
      if(allowed())localStorage.setItem(preference,'yes');
      else localStorage.removeItem(preference);
      update();
      one('#privacy-switch').focus();
    }catch{dialog.querySelector('[role=status]').textContent=t('Browser memblokir penyimpanan. Statistik nonaktif.','Storage is blocked. Counting is off.');}
  });
  document.addEventListener('portfolio-language',update);
  document.addEventListener('click',e=>{
    if(e.target.closest('a[data-pdf][download]'))count('cv-'+language);
  },true);
  document.addEventListener('portfolio-tour',()=>{
    if(project==='kfi'||project==='bayarkita')count('tour-'+project);
  });
  if(document.prerendering)document.addEventListener('prerenderingchange',()=>count(project),{once:true});
  else count(project);
})();
