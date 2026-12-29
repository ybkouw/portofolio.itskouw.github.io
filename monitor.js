'use strict';

const demo = one('#demo');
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
      ['2026-01-02', 'Dokumen ekspor diajukan', 'Export declaration submitted'],
      ['2026-01-05', 'Menunggu revisi faktur akhir', 'Awaiting final invoice revision']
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
      ['2026-01-05', 'Pengingat kedatangan barang', 'Arrival reminder'],
      ['2026-01-06', 'Perkiraan tanggal kedatangan', 'Estimated arrival date']
    ],
    message: {
      id: 'Barang untuk BC 2.3 dengan referensi SIM-003 diperkirakan tiba pada 6 Januari. Mohon periksa kelengkapan dokumennya.',
      en: 'The shipment for BC 2.3, reference SIM-003, is due on 6 January. Please check that all documents are ready.',
      zh: 'BC 2.3 货物（参考编号 SIM-003）预计于 1 月 6 日抵达。请确认单证是否齐全。'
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
const search = one('#search');
const filter = one('#status');
const messageLanguage = one('#message-language');
let currentRecord;
let activeType = 'all';
const typeButtons = all('.customs [data-tab]');
typeButtons.forEach(button => button.addEventListener('click', () => {
  activeType = button.dataset.tab;
  search.value = '';
  filter.value = 'all';
  renderRecords();
}));

function renderRecords() {
  search.placeholder = search.getAttribute('aria-label');
  const normalize = text => text.toLowerCase().replace(/[.\s-]/g, '');
  const query = normalize(search.value);
  typeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === activeType)));
  one('#monitor-title').textContent = activeType === 'all' ? localize('Ringkasan','Overview') : 'BC ' + activeType;
  const matches = examples.filter(record => {
    if (activeType !== 'all' && record.type !== 'BC ' + activeType) return false;
    const group = record.message ? 'reminder' : 'history';
    return (filter.value === 'all' || filter.value === group) &&
      [record.id, record.type].some(text => normalize(text).includes(query));
  });
  const waiting = matches.filter(r => r.message).length;
  const figures = [[localize('Dokumen', 'Records'), matches.length],
    [localize('Riwayat CEISA','CEISA history'), matches.length - waiting],
    [localize('Pengingat', 'Reminders'), waiting]];
  one('.demo-stats').replaceChildren(...figures.map(([title,count]) => {
    const item = document.createElement('div');
    const amount = document.createElement('strong');
    amount.textContent = count;
    item.append(title, amount);
    return item;
  }));
  one('#records').replaceChildren(...matches.map(record => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.group = record.message ? 'reminder' : 'history';
    button.setAttribute('aria-haspopup', 'dialog');
    for (const text of [record.type, record.id, localize(...record.status)]) {
      const label = document.createElement('span');
      label.textContent = text;
      button.append(label);
    }
    button.addEventListener('click', () => showRecord(record));
    return button;
  }));
  one('#empty').hidden = matches.length > 0;
  one('.customs .hint').hidden = matches.length === 0;
}

function showMessage() {
  const preview = one('#preview');
  preview.lang = messageLanguage.value;
  preview.textContent = currentRecord.message[preview.lang];
}

function showRecord(record) {
  currentRecord = record;
  one('#demo-title').textContent = record.type + ' · ' + record.id;
  one('#context').textContent = localize(...record.context);
  const dateFormat = new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  one('#timeline').replaceChildren(...record.history.map(([day, id, en]) => {
    const step = document.createElement('li');
    const date = document.createElement('time');
    date.dateTime = day;
    date.textContent = dateFormat.format(new Date(day));
    step.append(date, localize(id, en));
    return step;
  }));
  one('#message').hidden = !record.message;
  if (record.message) {
    messageLanguage.value = language;
    showMessage();
  } else {
    one('#preview').textContent = '';
  }
  demo.showModal();
  demo.scrollTop = 0;
}
search.addEventListener('input', renderRecords);
filter.addEventListener('change', renderRecords);
messageLanguage.addEventListener('change', showMessage);
one('#empty .clear').addEventListener('click', () => {
  activeType = 'all';
  search.value = '';
  filter.value = 'all';
  renderRecords();
  search.focus();
});

document.addEventListener('portfolio-language', renderRecords);
renderRecords();
