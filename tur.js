'use strict';

// Walk through the same records and controls as the free demo, one new case per run.
const tour = (() => {
  const customs = appDemo.classList.contains('customs');
  const deepLink = '#tur-' + (customs ? 'pabean' : 'bayarkita');
  const slip = one('#request-form');
  let running = false;
  function bar() {
    const title = customs
      ? T('Dari draf ke laporan pabean','From draft to customs report')
      : T('Dari polis ke formulir pembayaran','From policy to payment request');
    return `<div class="tour-bar"><div><strong>${title}</strong>
      <span>${T('Tur interaktif · 5 langkah · Data fiktif','Interactive tour · 5 steps · Fictional data')}</span></div>
      ${primary('tour',T('Mulai tur','Start tour'),'play')}</div>`;
  }
  function hint(step,title,body) {
    return `<div class="tour-step" role="status" tabindex="-1"><span>${T('Langkah','Step')} ${step} / 5</span>
      <strong>${title}</strong><p>${body}</p><div aria-hidden="true"><i style="width:${step*20}%"></i></div></div>`;
  }
  function start(){
    if(running || one('dialog[open]'))return;
    running=true;
    demoApp.click('add');
    document.dispatchEvent(new Event('portfolio-tour'));
  }
  function release(){
    running=false;
    slip?.querySelector('.tour-step')?.remove();
    box.querySelector('.tour-step')?.remove();
    box.querySelector('#shipment')?.removeAttribute('disabled');
  }
  function guide(){
    if(!running)return;
    let content;
    if (customs) {
      if (one('#bc-type')){
        content=hint(1,T('Buat draf','Create a draft'),T('Pilih jenis BC dan vendor contoh, lalu simpan draf. Simulasi ini tidak terhubung ke CEISA.','Choose a BC type and sample vendor, then save the draft. The demo is not connected to CEISA.'));
      }else{
        const r=activeDoc;
        if(r.stage==='draft')content=hint(2,T('Periksa draf','Review the draft'),T('Cocokkan vendor dan jenis BC. Jika sudah sesuai, pilih “Simulasikan pengajuan”.','Check the vendor and BC type. If correct, choose “Simulate submission”.'));
        if(r.stage==='sent')content=hint(3,T('Tindak lanjuti pengajuan','Follow up on the submission'),T('Nopen belum terbit. Coba ganti bahasa pengingat, lalu simulasikan respons CEISA.','Registration is pending. Try changing the reminder language, then simulate the CEISA response.'));
        if(r.stage==='registered')content=hint(4,T('Periksa nomor pendaftaran','Check the registration number'),T('Nomor pendaftaran ','Registration number ')+nopen(r)+T(' sudah tercatat. Periksa tanggalnya dan tandai dokumen selesai.',' has been recorded. Check the date and mark the record complete.'));
        if(r.stage==='done'){
          content=hint(5,T('Buka laporan','Open the report'),T('Dokumen ','Record ')+r.id+T(' sudah selesai. Lihat rekap bulan pendaftaran, lalu pilih Excel jika ingin mengunduhnya.',' is complete. Open the report for the registration month. Select Excel to download it.'));
          one('#demo-box .d-actions').innerHTML=primary('tour-report',T('Lihat laporan bulanan','View monthly report'),'report');
        }
      }
    }else{
      if(one('#new-ship'))content=hint(1,T('Catat pengajuan polis','Record the application'),T('Pilih angkutan dan nilai premi contoh, lalu simpan pengajuan.','Choose a vessel and a sample premium, then save the application.'));
      else{
        one('#shipment').disabled=true;
        if(currentPay.status==='pending')content=hint(2,T('Terbitkan polis contoh','Issue a sample policy'),T('Nomor pengajuan sudah tersedia. Simulasikan penerbitan polis untuk melihat tagihan premi.','Your application has a reference number. Simulate policy issue to see the premium invoice.'));
        if(currentPay.status==='review')content=hint(3,T('Cocokkan nominal','Match the amounts'),T('Bandingkan premi pada polis dan invoice. Jika sama, centang kotak verifikasi.','Compare the policy premium with the invoice. Check the box if they match.'));
        if(currentPay.status==='checked')content=hint(4,T('Siapkan pengajuan ke Finance','Prepare the Finance request'),T('Premi sudah sesuai. Pilih “Buat formulir” untuk mengisi data pembayaran secara otomatis.','The amounts match. Select “Generate form” to fill out the payment request automatically.'));
      }
    }
    if(!content)return;
    box.querySelector('header').insertAdjacentHTML('afterend',content);
    const close=box.querySelector('header button');
    close.setAttribute('aria-label',T('Keluar dari tur','Exit tour'));
    close.title=close.getAttribute('aria-label');
  }
  function reportView(){
    const period=activeDoc.registration.slice(0,7),id=activeDoc.id;
    release();
    box.close();
    visit('report','all',period);
    const row=appDemo.querySelector('[data-do="doc:'+id+'"]');
    row?.classList.add('tour-result');
    const table=one('.d-table');
    table.insertAdjacentHTML('beforebegin',`<div class="tour-end" role="status" tabindex="-1">${icon('check')}
      <div><strong>${T('Tur selesai','Tour complete')}</strong> · ${id} ${T('masuk dalam laporan','is in the report for')} ${monthTitle(period)}.</div></div>`);
    const end=one('.tour-end');
    end.focus({preventScroll:true});
    end.scrollIntoView({block:'start',behavior:'instant'});
  }
  function formView(){
    if(!running)return;
    running=false;
    slip.querySelector('.demo-header').insertAdjacentHTML('afterend',hint(5,T('Formulir siap diperiksa','Your form is ready'),T('Tur selesai. Periksa nominalnya, lalu cetak atau simpan sebagai PDF. Untuk melanjutkan simulasi, pilih “Lihat status pembayaran”.','Tour complete. Check the amount, then print or save as PDF. To continue the simulation, select “View payment status”.')));
  }
  for (const dialog of [box,slip].filter(Boolean)) {
    dialog.addEventListener('close',()=>{
      if(!dialog.open && !box.open && !slip?.open)release();
      if(!dialog.open)dialog.querySelector('.tour-step')?.remove();
    });
  }
  function fromLink(){
    if(location.hash!==deepLink)return;
    history.replaceState(null,'',location.pathname+location.search+'#'+appDemo.id);
    appDemo.scrollIntoView({block:'start',behavior:'instant'});
    appDemo.querySelector('[data-do="tour"]').focus({preventScroll:true});
    start();
  }
  window.addEventListener('hashchange',fromLink);
  window.addEventListener('DOMContentLoaded',fromLink);
  return {bar,start,guide,reportView,formView};
})();
