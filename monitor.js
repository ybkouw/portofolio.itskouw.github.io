'use strict';

// Fictional examples for the public portfolio. No service or company data is used.
const examples = [
  {
    id: 'SIM-001', type: 'BC 2.0',
    status: ['Terdaftar', 'Registered'],
    context: [
      'Dokumen diajukan pada 2025 dan tercatat dalam laporan 2026 sesuai tanggal pendaftarannya. Tanggal pengajuan awal tetap tersimpan.',
      'This declaration was submitted in 2025 and counted in the 2026 report based on its registration date. The original submission date is preserved.'
    ],
    history: [
      ['2025-12-31', 'Pengajuan dokumen impor', 'Import declaration submitted'],
      ['2026-01-02', 'Respons CEISA cocok dengan nomor aju', 'CEISA response matched by submission number'],
      ['2026-01-02', 'Nomor pendaftaran diterima', 'Registration number received']
    ]
  },
  {
    id: 'SIM-002', type: 'BC 3.0',
    status: ['Revisi faktur', 'Invoice revision'],
    context: [
      'Dokumen ekspor ini masih memerlukan revisi faktur akhir. Tim dapat meninjau isi pengingat sebelum membagikannya.',
      'The final invoice for this export needs revision. The team can review the reminder before sharing it.'
    ],
    history: [
      ['2026-12-21', 'Dokumen ekspor diajukan', 'Export declaration submitted'],
      ['2026-12-27', 'Menunggu revisi faktur akhir', 'Awaiting final invoice revision']
    ],
    message: {
      id: 'Mohon bantu revisi faktur akhir untuk BC 3.0 dengan referensi SIM-002. Terima kasih.',
      en: 'Please revise the final invoice for BC 3.0, reference SIM-002. Thank you.',
      zh: '请协助修改 BC 3.0 的最终发票，参考编号为 SIM-002。谢谢。'
    }
  },
  {
    id: 'SIM-003', type: 'BC 2.3',
    status: ['Segera tiba', 'Arriving soon'],
    context: [
      'Saat perkiraan waktu kedatangan (ETA) semakin dekat, tim dapat menyiapkan pesan untuk memeriksa kelengkapan dokumen.',
      'As the estimated time of arrival (ETA) approaches, the team can prepare a reminder to check the paperwork.'
    ],
    history: [
      ['2026-12-28', 'Pengingat kedatangan barang', 'Arrival reminder'],
      ['2026-12-29', 'Perkiraan tanggal kedatangan', 'Estimated arrival date']
    ],
    message: {
      id: 'Barang untuk BC 2.3 dengan referensi SIM-003 diperkirakan tiba pada 29 Desember. Mohon periksa kelengkapan dokumennya.',
      en: 'The shipment for BC 2.3, reference SIM-003, is due on 29 December. Please check that all documents are ready.',
      zh: 'BC 2.3 货物（参考编号 SIM-003）预计于 12 月 29 日抵达。请确认单证是否齐全。'
    }
  },
  {
    id: 'SIM-004', type: 'BC 4.0',
    status: ['Belum diajukan', 'Not submitted'],
    context: [
      'Draf dari tahun sebelumnya tetap muncul dalam daftar tindak lanjut selama belum diajukan.',
      'A draft from the previous year stays on the follow-up list until it is submitted.'
    ],
    history: [
      ['2025-12-30', 'Draf dokumen dibuat', 'Draft created'],
      ['2026-01-05', 'Draf masih menunggu pengajuan', 'Draft still awaiting submission']
    ],
    message: {
      id: 'Mohon periksa draf BC 4.0 dengan referensi SIM-004 yang belum diajukan. Terima kasih.',
      en: 'Please review the unsubmitted BC 4.0 draft, reference SIM-004. Thank you.',
      zh: '请核对尚未提交的 BC 4.0 草稿，参考编号 SIM-004。谢谢。'
    }
  },
  {
    id: 'SIM-005', type: 'BC 2.3',
    status: ['Pembongkaran', 'Unloading'],
    context: [
      'Riwayat respons CEISA memperlihatkan perkembangan dokumen sejak pendaftaran hingga tahap pembongkaran.',
      'The CEISA history tracks the declaration from registration through to unloading.'
    ],
    history: [
      ['2026-01-02', 'Nomor pendaftaran diterima', 'Registration number received'],
      ['2026-01-05', 'Respons CEISA mencatat pembongkaran', 'CEISA reported unloading']
    ]
  }
];

const customsTypes = ['4.0','3.0','2.0','2.3'];
const palette = ['#2563eb','#8255d4','#129fc1','#eda626'];
const partners = ['Aruna Demo','Laras Contoh','Surya Demo','Bumi Contoh','Nusa Demo','Cakra Contoh'];
const stages = () => ({
  draft:T('Draf','Draft'), sent:T('Menunggu Nopen','Awaiting registration'),
  review:T('Revisi faktur','Invoice revision'), eta:T('Segera tiba','Arriving soon'),
  registered:T('Terdaftar','Registered'), unload:T('Pembongkaran','Unloading'),
  done:T('Selesai','Completed')
});
let docs, activeDoc, showVendor, savedView;
const bcName = r=>'BC '+r.bc;
const attention = r=>['draft','review','eta','sent'].includes(r.stage);
const docDate = r=>r.registration||r.sent||r.created;
const docCode = n=>'SIM-'+String(n).padStart(3,'0');
const nopen = r=>r.registration?'NP-'+r.id.slice(-3):'';
const typePicks = () => Object.fromEntries(customsTypes.map(t=>[t,'BC '+t]));
function resetDocs() {
  showVendor=true;
  savedView=null;
  docs=examples.map((sample,i)=>({
    ...sample,bc:sample.type.slice(3),history:sample.history.slice(),partner:partners[i],
    stage:['registered','review','eta','draft','unload'][i],
    created:sample.history[0][0],sent:['2025-12-31','2026-12-21','','','2026-01-02'][i],
    registration:['2026-01-02','','','','2026-01-02'][i]
  }));
  // A deterministic sample archive, independent of the size of the real register.
  const counts=[2,3,2,4,5,4,7,4,8,6,9,7];
  counts.forEach((n,m)=>{
    for(let i=0;i<n;i++){
      const id=docCode(docs.length+1), bc=customsTypes[(m+2*i+Math.floor(i/3))%4];
      const day=`2026-${String(m+1).padStart(2,'0')}-${String(1+i*3).padStart(2,'0')}`;
      const stage=m===11?['done','registered','unload','done','sent','draft','sent'][i]:'done';
      const sent=stage==='draft'?'':day;
      const registration=sent && stage!=='sent'?day:'';
      const history=[[day,'Draf dibuat','Draft created']];
      if(sent) history.push([day,'Dokumen diajukan','Declaration submitted']);
      if(registration) history.push([day,'Nomor pendaftaran diterima','Registration number received']);
      if(stage==='done') history.push([day,'Dokumen selesai diproses','Processing completed']);
      if(stage==='unload') history.push([day,'Pembongkaran dimulai','Unloading started']);
      docs.push({id,bc,partner:partners[(i+m)%6],stage,created:day,sent,registration,history});
    }
  });
}
function scopeDocs() {
  return docs.filter(r=>{
    if(customsTypes.includes(state.tab)&&r.bc!==state.tab) return false;
    if(state.tab==='alerts'&&!attention(r))return false;
    if(state.period&&!docDate(r).startsWith(state.period))return false;
    const f=state.filter;
    if (f==='history'&&!r.registration || f==='reminder'&&!attention(r) || f==='missing'&&r.registration) return false;
    if(f in stages()&&r.stage!==f)return false;
    return cleanQuery([r.id,bcName(r),r.partner,nopen(r),stages()[r.stage]].join(' ')).includes(cleanQuery(state.query));
  }).sort((a,b)=>docDate(b).localeCompare(docDate(a))||b.id.localeCompare(a.id));
}
function docLine(r) {
  return action('doc:'+r.id,`<i class="d-square">${icon('page')}</i><span><b>${bcName(r)} · ${r.id}</b><small>${r.partner}</small></span>
    ${tag(stages()[r.stage],'amber')}${icon('next')}`,'','d-line');
}
function monthTitle(ym) { return dateText(ym+'-01',{month:'short',year:'numeric'}); }
function docChart() {
  const months=Array.from({length:12},(_,i)=>{
    const ym='2026-'+String(i+1).padStart(2,'0');
    return [ym,dateText(ym+'-01',{month:'short'}),docs.filter(r=>docDate(r).startsWith(ym)).length];
  });
  return `<section class="d-card">
    <div class="d-caption"><h4>${T('Tren dokumen','Document trend')}</h4><small>2026</small></div>
    ${bars(months,String,'month')}
    </section>`;
}
function breakdown() {
  let angle=0;
  const counts=customsTypes.map(type=>docs.filter(d=>d.bc===type).length);
  const stops=counts.map((n,i)=>{
    const start=angle;
    angle+=n*360/docs.length;
    return `${palette[i]} ${start}deg ${angle}deg`;
  });
  return `<section class="d-card">
    <div class="d-caption"><h4>${T('Jenis dokumen','Document types')}</h4>${action('tab:docs',T('Lihat semua','View all'),'','d-link')}</div>
    <div class="d-mix"><div class="d-ring" style="background:conic-gradient(${stops.join(',')})"><div><strong>${docs.length}</strong>Total</div></div>
    <div class="d-legend">${customsTypes.map((type,i)=>action('tab:'+type,`<i style="background:${palette[i]}"></i>BC ${type}<b>${counts[i]}</b>`,'','d-key')).join('')}</div></div></section>`;
}
function docHome(alerts) {
  const registered=docs.filter(d=>d.registration).length;
  return `<div class="d-control">
      <div><small>${T('MONITORING KEPABEANAN','CUSTOMS MONITORING')}</small>
      <strong>${docs.length} ${T('dokumen','documents')}</strong>
      ${action('tab:alerts',alerts.length+' '+T('perlu perhatian','need attention')+' →','','d-alert')}</div>
      <div class="d-depot" aria-hidden="true"></div>
    </div>
    <div class="d-metrics">
    ${metric('filter:history',T('Sudah ada Nopen','Registered'),registered,'green','check')}
    ${metric('filter:missing',T('Belum ada Nopen','Not registered'),docs.length-registered,'amber','clock')}
    ${metric('filter:draft',T('Draf dokumen','Drafts'),docs.filter(d=>d.stage==='draft').length,'blue','page')}
    </div>
    <div class="d-pair">${docChart()}${breakdown()}</div>
    <section class="d-card"><div class="d-caption"><h4>${T('Tindak lanjut','Follow-up')}</h4>
    ${action('tab:alerts',T('Lihat semua','View all')+' ('+alerts.length+')','','d-link')}</div>
    ${alerts.slice(0,3).map(docLine).join('')||T('Tidak ada pengingat.','No reminders.')}</section>`;
}
function docList() {
  const filtered=scopeDocs();
  const filters={all:T('Semua status','All statuses'),history:T('Sudah ada Nopen','Registered with CEISA'),missing:T('Belum ada Nopen','Not registered'),reminder:T('Perlu perhatian','Needs attention'),...stages()};
  const periods={ '':T('Semua periode','All periods') };
  [...new Set(docs.map(d=>docDate(d).slice(0,7)))].sort().reverse().forEach(m=>periods[m]=monthTitle(m));
  const headers=[T('Referensi','Reference'),T('Jenis','Type'),...(showVendor?['Vendor']:[]),'Nopen','Status'];
  const rows=filtered.map(r=>{
    const values=[r.id,bcName(r),...(showVendor?[r.partner]:[]),nopen(r)||'—',stages()[r.stage]];
    return {key:'doc:'+r.id,values,display:[...values.slice(0,-1),tag(values.at(-1),attention(r)?'amber':r.stage==='done'?'green':'blue')]};
  });
  const tools=picker('status',T('Filter status','Filter status'),filters,state.filter)+
    picker('doc-period',T('Periode','Period'),periods,state.period)+
    action('vendor','Vendor','column','d-btn',`aria-pressed="${showVendor}" title="${T('Kolom vendor','Vendor column')}"`)+
    action('pin',T('Simpan filter','Save filter'),'list')+
    (savedView?action('restore',T('Pakai filter','Load filter'),'reset'):'');
  return `${state.tab==='report'?docChart():''}
    <p class="d-tip">${T('Pilih dokumen untuk melihat riwayat dan memperbarui status. Periode memakai tanggal pendaftaran. Jika belum terdaftar, sistem memakai tanggal pengajuan atau pembuatan draf.','Select a record to view its history and update its status. Periods use registration dates when available, then submission or draft dates.')}</p>
    ${listing(headers,rows,tools,'Pabean-Demo')}`;
}
function customsView() {
  const alerts=docs.filter(attention);
  return {
    brand:'KFI LEGAL <span>EXPORT IMPORT</span><small>Control Center</small>',
    menu:[
      ['home',T('Ringkasan','Overview'),'grid-app'],
      ['docs',T('Semua dokumen','All records'),'folder'],
      ['alerts',T('Tindak lanjut','Follow-up'),'bell',alerts.length],
      T('Dokumen BC','Declarations'),
      ...customsTypes.map(type=>[type,'BC '+type,'page',docs.filter(d=>d.bc===type).length]),
      T('Analisis','Analysis'),['report',T('Laporan','Reports'),'report']
    ],search:T('Cari nomor, vendor, BC, Nopen','Search reference, vendor, BC, Nopen'),
    add:T('Dokumen baru','New record'),alerts:alerts.length,body:state.tab==='home'?docHome(alerts):docList()
  };
}
function messageText() {
  const picker=one('#message-language'),preview=one('#preview'),r=activeDoc;
  const reference=bcName(r)+' · '+r.id;
  const msg = r.message || {
    id:`Mohon periksa ${reference}. Status terakhir tercatat sebagai “${r.stage==='draft'?'Draf':'Menunggu Nopen'}”. Terima kasih.`,
    en:`Please check ${reference}. Its current status is “${r.stage==='draft'?'Draft':'Awaiting registration'}”. Thank you.`,
    zh:`请核对 ${reference}，当前状态为“${r.stage==='draft'?'草稿':'等待登记'}”。谢谢。`
  };
  preview.lang=picker.value;
  preview.textContent=msg[picker.value];
}
const docSteps={
  draft:['sent','Simulasikan pengajuan','Simulate submission','Diajukan ke CEISA','Submitted to CEISA'],
  sent:['registered','Simulasikan respons CEISA','Simulate CEISA response','Nomor pendaftaran diterima','Registration number received'],
  eta:['sent','Simulasikan pengajuan','Simulate submission','Diajukan ke CEISA','Submitted to CEISA'],
  review:['sent','Catat revisi faktur','Record revised invoice','Faktur diperbarui dan dokumen diajukan kembali','Invoice updated and declaration resubmitted'],
  registered:['done','Tandai selesai','Mark complete','Dokumen selesai diproses','Processing completed'],
  unload:['done','Tandai selesai','Mark complete','Pembongkaran selesai','Unloading completed']
};
function viewDoc(r) {
  activeDoc=r;
  const step=docSteps[r.stage];
  openBox(bcName(r)+' · '+r.id,`
    ${fields([['Vendor',r.partner],['Status',stages()[r.stage]],[T('Pengajuan','Submission'),dateText(r.sent)],['Nopen',nopen(r)||'—'],[T('Pendaftaran','Registration'),dateText(r.registration)],[T('Periode','Period'),monthTitle(docDate(r).slice(0,7))]])}
    ${r.context?`<p>${T(...r.context)}</p>`:''}
    <h4>${T('Riwayat dokumen dan CEISA','Document and CEISA history')}</h4>
    <ol id="timeline">${r.history.map(([day,id,en])=>`<li><time datetime="${day}">${dateText(day)}</time>${T(id,en)}</li>`).join('')}</ol>
    ${attention(r)?`<div id="message"><div class="message-title"><strong>${T('Pratinjau WhatsApp','WhatsApp preview')}</strong>
      ${picker('message-language',T('Bahasa pesan','Message language'),{id:'Indonesia',en:'English',zh:'中文'},language)}</div>
      <p id="preview" aria-live="polite"></p><small>${T('Tidak ada pesan yang dikirim.','No message will be sent.')}</small></div>`:''}
    <div class="d-actions">${r.stage==='draft'?action('edit',T('Edit draf','Edit draft'),'edit'):''}
    ${step?primary('advance',T(step[1],step[2]),'check'):action('close',T('Tutup','Close'))}</div>`);
  if (attention(r))messageText();
}
function draftEditor(r) {
  activeDoc=r;
  const vendorOptions=Object.fromEntries(partners.map(p=>[p,p]));
  openBox(r?T('Edit draf','Edit draft')+' · '+r.id:T('Dokumen baru','New record'),
    `<p>${T('Pilih jenis BC dan vendor contoh. Nomor referensi dibuat otomatis. Demo ini tidak terhubung ke CEISA.','Select a BC type and sample vendor. A reference will be generated. The demo is not connected to CEISA.')}</p>
    <div class="d-form"><label>${T('Jenis dokumen','Declaration type')}${picker('bc-type','BC',typePicks(),r?.bc||state.tab)}</label>
    <label>Vendor${picker('doc-vendor','Vendor',vendorOptions,r?.partner)}</label></div>
    <div class="d-actions">${primary('save',T('Simpan draf','Save draft'),'check')}</div>`);
}
function customsClick(key,arg) {
  const r=activeDoc;
  switch(key) {
    case 'filter': visit('docs',arg);break;
    case 'month': visit('report','all',arg);break;
    case 'alerts': visit('alerts');break;
    case 'pin':
      savedView={...state,showVendor};
      renderDemo();
      note(T('Filter tersimpan di tab ini.','Filter saved in this tab.'));
      break;
    case 'restore':
      showVendor=savedView.showVendor;
      visit(savedView.tab,savedView.filter,savedView.period,savedView.query);
      break;
    case 'vendor': showVendor=!showVendor;renderDemo();break;
    case 'add':draftEditor();break;
    case 'edit':draftEditor(r);break;
    case 'doc':viewDoc(docs.find(d=>d.id===arg));break;
    case 'save': {
      const draft=r||{id:docCode(docs.length+1),created:demoDate,stage:'draft',history:[]};
      draft.partner=one('#doc-vendor').value;
      draft.bc=one('#bc-type').value;
      draft.context=null;
      draft.message=null;
      draft.history.push(r?[demoDate,'Draf diubah','Draft updated']:[demoDate,'Draf dibuat','Draft created']);
      if (!r) docs.unshift(draft);
      visit('docs');
      viewDoc(draft);
      break;
    }
    case 'advance':{
      const [to,,,id,en]=docSteps[r.stage];
      r.history.push([demoDate,id,en]);
      r.stage=to;
      if(to==='sent') r.sent=demoDate;
      if(to==='registered') r.registration=demoDate;
      r.context=null;
      r.message=null;
      renderDemo();
      viewDoc(r);
      break;
    }
  }
}
startDemo({searchId:'search',searchTab:'docs',view:customsView,click:customsClick,reset:resetDocs,change(el){
  if(el.id==='message-language')return messageText();
  if(el.id==='status') state.filter=el.value;
  if(el.id==='doc-period') state.period=el.value;
  if(['status','doc-period'].includes(el.id)){state.page=0;renderDemo();}
}});
