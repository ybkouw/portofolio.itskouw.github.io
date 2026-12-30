'use strict';

// The demo has no connection to company records, email or payment services.
let payments, currentPay, month, chartMode;
const amount = n=>T('Rp','IDR ')+countText(n);
const millions = n=>Number((n/1000000).toFixed(2)).toLocaleString(langTag());
const total = items=>items.reduce((a,b)=>a+b.premium,0);
const sampleShips=['TB Demo 01','TB Demo 02','TB Demo 03','TB Demo 04','TB Demo 05'];
const policyNo = r=>'POL-DEMO-'+r.id;
const invoiceNo = r=>'INV-DEMO-'+r.id;
const slipNo = r=>'FORM-DEMO-'+r.id;
const naCode = r=>'NA-DEMO-'+r.id;
const statusMap = ()=>({
  pending:T('Menunggu terbit','Awaiting issue'),review:T('Periksa polis','Review policy'),
  mismatch:T('Selisih premi','Premium mismatch'),checked:T('Terverifikasi','Verified'),
  ready:T('Slip siap','Slip ready'),finance:T('Di Finance','With Finance'),paid:T('Lunas','Paid')
});
const payTag = r=>tag(statusMap()[r.status],({paid:'green',checked:'green',mismatch:'red',pending:'amber',review:'amber'})[r.status]);
const billed = r=>r.status!=='pending';
const unpaid = r=>billed(r)&&r.status!=='paid';
const hasSlip = r=>['ready','finance','paid'].includes(r.status);
const needsReview = r=>['review','mismatch'].includes(r.status);
const daysLeft = r=>Math.round((Date.parse(r.due)-Date.parse(demoDate))/86400000);
const urgent = r=>unpaid(r)&&daysLeft(r)<=7;
const watch = r=>urgent(r)||!billed(r)||r.status==='mismatch';
function resetPay() {
  month='2026-12';
  chartMode='due';
  payments=[
    [1250000,'2026-12-30','review'],[1850000,'2027-01-07','checked'],[960000,'2027-01-12','finance'],
    [1480000,'2026-12-23','mismatch'],[2250000,'2026-12-28','ready'],[1320000,'2027-01-03','finance'],
    [1650000,'2027-01-09','pending'],[1840000,'2026-12-14','paid'],[1350000,'2026-12-21','paid'],
    [1130000,'2026-11-28','paid'],[1950000,'2026-11-07','paid'],[2360000,'2026-10-18','paid'],
    [1150000,'2026-09-23','paid'],[2450000,'2026-08-08','paid'],[2750000,'2026-07-13','paid'],
    [1470000,'2026-10-26','paid'],[1750000,'2026-09-05','paid'],[1280000,'2027-01-02','review']
  ].map(([premium,due,status],i)=>({
    id:String(i+1).padStart(2,'0'),ship:sampleShips[i%5],premium,due,status,
    paid:status==='paid'?due:null,
    created:new Date(Math.min(Date.parse(demoDate),Date.parse(due)-14*86400000)).toISOString().slice(0,10)
  }));
}
function payMenu() {
  return [
    ['home',T('Ringkasan','Dashboard'),'grid-app'],
    ['ledger',T('Pusat pembayaran','Payment center'),'wallet-app'],
    ['report',T('Laporan asuransi','Insurance report'),'report'],
    T('Asuransi','Insurance'),
    ['track',T('Kontrol NA','NA tracking'),'list'],
    ['policy',T('Pengajuan polis','Policy applications'),'shield-app'],
    ['match',T('Pencocokan polis','Policy matching'),'compare',payments.filter(needsReview).length],
    ['files',T('Pusat dokumen','Document center'),'folder'],
    T('Pembayaran','Payments'),
    ['slips','Payment slip','page'],
    ['paid',T('Riwayat bayar','Payment history'),'clock'],
    ['alerts',T('Pengingat','Reminders'),'bell',payments.filter(watch).length]
  ];
}
function payStats() {
  const sum=total(payments.filter(billed)),left=total(payments.filter(unpaid));
  const pct=Math.round(100*(sum-left)/sum);
  return `<div class="d-balance"><div><small>${T('Sisa tagihan','Outstanding balance')}</small><strong>${amount(left)}</strong>
    ${action('payfilter:unpaid',payments.filter(unpaid).length+T(' invoice belum lunas →',' unpaid invoices →'),'','d-alert')}</div>
    <div class="d-meter"><div><span>${T('Premi terbayar','Premiums paid')}</span><b>${pct}%</b></div><div class="d-progress"><i style="width:${pct}%"></i></div>
    <small>${amount(sum-left)} ${T('dari','of')} ${amount(sum)}</small></div></div>
    <div class="d-metrics">
    ${metric('tab:ledger',T('Total premi','Total premiums'),amount(sum),'blue','wallet-app')}
    ${metric('tab:paid',T('Sudah dibayar','Paid'),amount(sum-left),'green','check')}
    ${metric('payfilter:overdue',T('Lewat tempo','Overdue'),amount(total(payments.filter(r=>unpaid(r)&&daysLeft(r)<0))),'red','clock')}
    </div>`;
}
function payChart() {
  const items = Array.from({length:6},(_,i)=>{
    const ym='2026-'+String(i+7).padStart(2,'0');
    const n=total(payments.filter(r=>billed(r)&&r[chartMode]?.startsWith(ym)));
    return [ym,dateText(ym+'-01',{month:'short'}),n];
  });
  return `<section class="d-card d-chart">
    <div class="d-caption"><h4>${T('Tren pembayaran','Payment trends')}</h4>
    ${picker('chart-mode',T('Dasar periode','Group by'),{due:T('Jatuh tempo','Due date'),paid:T('Transfer','Transfer')},chartMode)}</div>
    <small>${T('Juli–Desember 2026 · Juta rupiah','July–December 2026 · IDR millions')}</small>
    ${bars(items,millions,'paymonth')}</section>`;
}
function shiftMonth(offset) {
  const d=new Date(month+'-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth()+offset);
  return d.toISOString().slice(0,7);
}
function payCalendar() {
  const first=new Date(month+'-01');
  const length=new Date(Date.parse(shiftMonth(1)+'-01')-86400000).getUTCDate();
  const week=T(['S','S','R','K','J','S','M'],['M','T','W','T','F','S','S']);
  const blanks='<span></span>'.repeat((first.getUTCDay()+6)%7);
  const days=Array.from({length},(_,i)=>{
    const day=month+'-'+String(i+1).padStart(2,'0');
    const pending=payments.filter(r=>unpaid(r)&&r.due===day);
    const val=`<span class="${day===demoDate?'d-today':''}">${i+1}</span>`;
    if (!pending.length) return val;
    const label=dateText(day)+' · '+amount(total(pending));
    return action('date:'+day,val,'','d-day '+(day<demoDate?'red':'blue'),`title="${label}" aria-label="${label}"`);
  });
  return `<section class="d-card d-calendar">
    <div class="d-caption"><h4>${T('Jatuh tempo','Due dates')}</h4>
      <div>${iconBtn('prior',T('Bulan sebelumnya','Previous month'),'back')}${dateText(month+'-01',{month:'short',year:'numeric'})}${iconBtn('later',T('Bulan berikutnya','Next month'),'next')}</div></div>
    <div class="d-days">${week.map(d=>`<b>${d}</b>`).join('')}${blanks}${days.join('')}</div>
    <small>${T('Pilih tanggal berwarna untuk melihat tagihan.','Select a highlighted date to view invoices.')}</small>
    </section>`;
}
function dueText(r) {
  if(!billed(r))return '—';
  if(!urgent(r))return dateText(r.due);
  const n=daysLeft(r);
  return tag(n<0?T('Telat '+(-n)+' hari',(-n)+' days overdue'):n===0?T('Hari ini','Today'):T(n+' hari lagi','In '+n+(n===1?' day':' days')),n<0?'red':'amber');
}
function payHome() {
  const lines=payments.filter(urgent).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
  return `${payStats()}<div class="d-pair">${payChart()}${payCalendar()}</div>
    <section class="d-card"><div class="d-caption"><h4>${T('Tindak lanjut invoice','Invoice follow-up')}</h4>
    ${action('tab:alerts',T('Semua pengingat','All reminders'),'','d-link')}</div>
    ${lines.map(r=>action('pay:'+r.id,`<i class="d-square">${icon('page')}</i><span><b>${invoiceNo(r)}</b><small>${amount(r.premium)}</small></span>${dueText(r)}${icon('next')}`,'','d-line')).join('')||T('Tidak ada invoice mendesak.','No urgent invoices.')}</section>`;
}
function payList() {
  const {tab,period,filter,query}=state;
  const filters={
    ledger:billed,report:billed,paid:r=>r.status==='paid',slips:hasSlip,alerts:watch,
    match:needsReview,policy:r=>!hasSlip(r)
  };
  const base=payments.filter(filters[tab]||(()=>true));
  const subfilters={unpaid,overdue:r=>unpaid(r)&&daysLeft(r)<0,soon:r=>urgent(r)&&daysLeft(r)>=0};
  const visible=base.filter(r=>{
    if(period&&!r[tab==='paid'?'paid':'due']?.startsWith(period))return false;
    if(filter!=='all'&&!(subfilters[filter]?.(r)??(r.status===filter)))return false;
    const search=[r.ship,naCode(r),billed(r)?[invoiceNo(r),policyNo(r)].join(' '):'',hasSlip(r)?slipNo(r):'',statusMap()[r.status]].join(' ');
    return cleanQuery(search).includes(cleanQuery(query));
  });
  const options={all:T('Semua status','All statuses')};
  if(['ledger','report','alerts','track'].includes(tab))
    Object.assign(options,{unpaid:T('Belum lunas','Unpaid'),overdue:T('Lewat tempo','Overdue'),soon:T('Dalam 7 hari','Within 7 days')});
  for(const r of base) options[r.status]=statusMap()[r.status];
  const pickerHtml=picker('filter-pay',T('Status pengajuan','Application status'),options,filter);
  const tools=pickerHtml+(period?action('period',dateText(period.length===7?period+'-01':period,period.length===7?{month:'long',year:'numeric'}:undefined),'close'):'');
  const labels={track:['Kode NA','NA code'],policy:['Pengajuan','Request'],match:['Polis','Policy'],paid:['Slip','Slip'],slips:['Slip','Slip']};
  const isFile=tab==='files',isTrack=['track','policy'].includes(tab),compare=tab==='match';
  let headers=[labels[tab]?T(...labels[tab]):'Invoice',T('Premi (Rp)','Premium (IDR)'),tab==='paid'?T('Transfer','Paid on'):T('Jatuh tempo','Due date'),'Status'];
  if(isTrack)headers=['NA',T('Angkutan','Vessel'),T('Pengajuan','Applied'),'Status'];
  if(isFile)headers=['NA',T('Polis','Policy'),'Invoice','Slip'];
  if(compare)headers=[T('Polis','Policy'),T('Premi (Rp)','Premium (IDR)'),'Invoice (Rp)','Status'];
  const rows=visible.map(r=>{
    let values=[['paid','slips'].includes(tab)?slipNo(r):invoiceNo(r),r.premium,tab==='paid'?dateText(r.paid):dateText(r.due),statusMap()[r.status]];
    if(isTrack)values=[naCode(r),r.ship,dateText(r.created),statusMap()[r.status]];
    if(isFile)values=[naCode(r),billed(r)?policyNo(r):'—',billed(r)?invoiceNo(r):'—',hasSlip(r)?slipNo(r):'—'];
    if(compare)values=[policyNo(r),r.premium,billValue(r),statusMap()[r.status]];
    if(!billed(r)&&!isTrack&&!isFile)values=[naCode(r),'—','—',statusMap()[r.status]];
    const display=values.map(v=>typeof v==='number'?countText(v):v);
    if(!isFile)display[3]=payTag(r);
    if(!isTrack&&!isFile&&!compare&&urgent(r))display[2]=dueText(r);
    return {values,display,key:(isFile?'file:':tab==='slips'?'form:':'pay:')+r.id};
  });
  const hint={
    files:T('Pilih kode NA untuk memeriksa dokumen dan slip yang tersedia.','Open an NA code to review available documents and slips.'),
    track:T('Buka satu pengiriman untuk menelusuri perjalanan polis dan pembayaran.','Open a shipment to trace the policy and payment milestones.'),
    match:T('Bandingkan premi polis dengan nominal invoice sebelum membuat slip.','Compare the policy premium with the invoice before creating a slip.'),
    policy:T('Pilih pengajuan untuk memeriksa polis atau membuat formulir.','Select an application to review the policy or generate a form.'),
    report:T('Total premi sesuai filter','Filtered premiums')+' · '+amount(total(visible)),
    alerts:T('Polis belum terbit, selisih premi, serta tagihan lewat tempo atau jatuh tempo dalam tujuh hari.','Pending policies, premium mismatches, overdue invoices and invoices due within seven days.')
  }[tab]||T('Pilih baris untuk melihat rincian pengajuan dan status pembayaran.','Select a row to view the request and payment status.');
  return `${tab==='report'?payChart():''}<p class="d-tip">${hint}</p>${listing(headers,rows,tools,'BayarKita-Demo')}`;
}
function billValue(r){ return r.premium+(r.status==='mismatch'?50000:0); }
function payView() {
  return {brand:'Bayar<span>Kita</span><small>'+T('Manajemen Pembayaran','Payment Management')+'</small>',
    menu:payMenu(),add:T('Buat baru','New request'),alerts:payments.filter(watch).length,
    search:T('Cari kode NA, kapal, polis, invoice','Find NA code, vessel, policy, invoice'),
    body:state.tab==='home'?payHome():payList()};
}
function payDetail(r) {
  currentPay=r;
  const match=r.status==='mismatch';
  const steps=[T('Pengajuan','Applied'),T('Polis terbit','Issued'),T('Verifikasi','Verified'),'Slip','Finance',T('Lunas','Paid')];
  const progress={pending:1,review:2,mismatch:2,checked:3,ready:4,finance:5,paid:6}[r.status];
  const summary=[[T('Kargo','Cargo'),T('Bijih nikel','Nickel ore')],[T('Angkutan','Vessel'),r.ship],[T('Pengajuan','Applied'),dateText(r.created)],['Status',statusMap()[r.status]]];
  if(billed(r))summary.push([T('Nomor polis','Policy number'),policyNo(r)],['Invoice',invoiceNo(r)],[T('Jatuh tempo','Due date'),dateText(r.due)],[T('Pembayaran','Payment'),dateText(r.paid)]);
  if(hasSlip(r))summary.push(['Slip',slipNo(r)]);
  const options=Object.fromEntries(payments.map(p=>[p.id,naCode(p)+' · '+p.ship]));
  let controls='';
  if(!billed(r))controls=primary('issue',T('Simulasikan polis terbit','Simulate policy issue'),'shield-app');
  else if(match)controls=primary('correct',T('Gunakan revisi invoice contoh','Apply sample invoice correction'),'compare');
  else if(hasSlip(r)){
    controls=action('form:'+r.id,T('Lihat formulir','View form'),'page');
    if(r.status!=='paid')controls+=primary('advance',r.status==='ready'?T('Simulasi pengajuan ke Finance','Simulate Finance request'):T('Simulasikan pelunasan','Simulate settlement'),'check');
  } else controls=primary('generate',T('Buat formulir','Generate form'),'page');
  openBox(naCode(r),`<label class="d-select">${T('Pengiriman','Shipment')}\u0020${picker('shipment',T('Pengiriman','Shipment'),options,r.id)}</label>
    <ol class="d-trail">${steps.map((step,i)=>`<li class="${i<progress?'reached':''}">${step}</li>`).join('')}</ol>
    ${fields(summary)}
    ${billed(r)?`<div class="d-compare ${match?'diff':''}"><span>${T('Premi polis','Policy premium')}<b>${amount(r.premium)}</b></span><span>Invoice<b>${amount(billValue(r))}</b></span></div>`:''}
    ${match?`<p class="d-error">${T('Ada selisih Rp50.000. Perbaiki invoice sebelum verifikasi.','There is an IDR 50,000 discrepancy. Correct the invoice before verification.')}</p>`:''}
    ${['review','checked'].includes(r.status)?`<label class="d-check"><input type="checkbox" id="checked" ${r.status==='checked'?'checked':''}>${T('Saya sudah mencocokkan polis dan invoice contoh.','I have matched the sample policy and invoice.')}</label>`:''}
    <div class="d-actions">${controls}</div>
    <small>${T('Simulasi lokal. Tidak ada pengajuan atau uang yang dikirim.','Local simulation. No requests or funds are sent.')}</small>`);
  const generate=one('[data-do="generate"]');
  if(generate) generate.disabled=r.status!=='checked';
}
function showSlip(r) {
  if(!hasSlip(r))return;
  if(box.open)box.close();
  one('#fields').innerHTML=fields([
    [T('Nomor formulir','Form number'),slipNo(r)],[T('Tujuan','Recipient'),'Finance'],
    [T('Pengiriman','Shipment'),naCode(r)],[T('Kargo','Cargo'),T('Bijih nikel','Nickel ore')],
    [T('Nomor polis','Policy number'),policyNo(r)],['Invoice',invoiceNo(r)],[T('Jatuh tempo','Due date'),dateText(r.due)],['Status',statusMap()[r.status]]
  ]).replace(/^<dl[^>]*>|<\/dl>$/g,'');
  one('#form-amount').textContent=amount(r.premium);
  one('#back-to-na').onclick=()=>{one('#request-form').close();payDetail(r);};
  tour.formView();
  one('#request-form').showModal();
  one('#request-form').scrollTop=0;
}
function viewFiles(r,kind='policy') {
  currentPay=r;
  const policy=kind==='policy';
  const value=policy?r.premium:billValue(r);
  const description=policy?T('Polis asuransi kargo','Cargo insurance policy'):T('Tagihan premi','Premium invoice');
  const summary=[[T('Kode NA','NA code'),naCode(r)],[T('Angkutan','Vessel'),r.ship],
    [T('Kargo','Cargo'),T('Bijih nikel','Nickel ore')],[T('Nomor polis','Policy number'),policyNo(r)]];
  if (!policy)summary.push(['Invoice',invoiceNo(r)],[T('Jatuh tempo','Due date'),dateText(r.due)]);
  const docs=billed(r)?`<div class="d-tools">
    ${action('view:policy',T('Polis','Policy'),'shield-app','d-btn',`aria-pressed="${policy}"`)}
    ${action('view:invoice','Invoice','page','d-btn',`aria-pressed="${!policy}"`)}
    ${hasSlip(r)?action('form:'+r.id,'Slip','wallet-app'):''}</div>
    <div class="d-paper"><small>${T('CONTOH DOKUMEN','SAMPLE DOCUMENT')}</small>
    <h4>${description}</h4>${fields(summary)}
    <strong>${amount(value)}</strong></div>`:
    `<p>${T('Polis belum terbit. Simulasikan penerbitan dari rincian pengajuan.','The policy has not been issued. Simulate issuance from the application details.')}</p>`;
  openBox(naCode(r),docs+`<div class="d-actions">${primary('pay:'+r.id,T('Buka pengajuan','Open application'),'list')}</div>`);
}
function payClick(key,arg) {
  const r=currentPay;
  switch(key) {
    case 'file':viewFiles(payments.find(p=>p.id===arg));break;
    case 'view':viewFiles(currentPay,arg);break;
    case 'payfilter':visit('ledger',arg);break;
    case 'alerts':visit('alerts');break;
    case 'paymonth':visit(chartMode==='paid'?'paid':'report','all',arg);break;
    case 'date':visit('ledger','unpaid',arg);break;
    case 'period':visit(state.tab,state.filter);break;
    case 'prior':case 'later':month=shiftMonth(key==='prior'?-1:1);renderDemo();break;
    case 'pay':payDetail(payments.find(p=>p.id===arg));break;
    case 'form':showSlip(payments.find(p=>p.id===arg));break;
    case 'add':
      openBox(T('Pengajuan polis baru','New policy application'),`<p>${T('Pilih pengiriman bijih nikel fiktif. Nomor NA, polis, dan invoice dibuat otomatis dalam demo.','Select a fictional nickel ore shipment. The demo generates NA, policy and invoice numbers automatically.')}</p>
      <div class="d-form"><label>${T('Angkutan','Vessel')}${picker('new-ship','TB',Object.fromEntries(sampleShips.map(s=>[s,s])))}</label>
      <label>${T('Premi contoh','Sample premium')}${picker('new-premium',T('Premi','Premium'),Object.fromEntries([1280000,1500000,2300000].map(n=>[n,amount(n)])))}</label></div>
      <div class="d-actions">${primary('save',T('Simpan pengajuan','Save application'),'check')}</div>`);
      break;
    case 'save':{
      const item={id:String(payments.length+1).padStart(2,'0'),ship:one('#new-ship').value,premium:Number(one('#new-premium').value),created:demoDate,due:'2027-01-11',status:'pending'};
      payments.unshift(item);
      visit('track');
      payDetail(item);
      break;
    }
    case 'issue':case 'correct':r.status='review';renderDemo();payDetail(r);break;
    case 'generate':
      if(r.status!=='checked')return;
      r.status='ready';
      visit('slips');
      showSlip(r);
      break;
    case 'advance':
      if(r.status==='finance'){ r.status='paid';r.paid=demoDate; }
      else if(r.status==='ready')r.status='finance';
      renderDemo();
      payDetail(r);
      break;
  }
}
one('#print-form').addEventListener('click',()=>window.print());
startDemo({searchId:'pay-search',searchTab:'track',view:payView,click:payClick,reset:resetPay,change(el){
  switch(el.id) {
    case 'filter-pay':state.filter=el.value;state.page=0;renderDemo();break;
    case 'chart-mode':chartMode=el.value;state.period='';renderDemo();break;
    case 'shipment':payDetail(payments.find(r=>r.id===el.value));break;
    case 'checked':
      currentPay.status=el.checked?'checked':'review';
      renderDemo();
      payDetail(currentPay);
      one('#checked').focus({preventScroll:true});
      break;
  }
}});
