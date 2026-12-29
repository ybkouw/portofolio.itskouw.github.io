'use strict';

// Fictional records for the demo. Only numbers and predefined stages are editable.
const stock = [
  { label: ['Kertas A4', 'A4 paper'], expected: 120, actual: 118 },
  { label: ['Map dokumen', 'Folders'], expected: 75, actual: 75 },
  { label: ['Label kemasan', 'Packing labels'], expected: 280, actual: 284 },
  { label: ['Amplop', 'Envelopes'], expected: 150, actual: 150 },
  { label: ['Pita perekat', 'Packing tape'], expected: 42, actual: 41 }
];
const cargo = [
  { ref: 'DEMO-101', stage: 1 }, { ref: 'DEMO-102', stage: 2 },
  { ref: 'DEMO-103', stage: 0 }, { ref: 'DEMO-104', stage: 3 }
];
const stages = [
  ['Belum diajukan', 'Not submitted'],
  ['Asuransi diajukan', 'Application submitted'],
  ['Polis diperiksa', 'Policy reviewed'],
  ['Permintaan dikirim ke keuangan', 'Request sent to finance']
];
const tasks = [
  ['Ajukan asuransi', 'Submit insurance application'],
  ['Periksa polis', 'Review the policy'],
  ['Ajukan pembayaran premi ke tim keuangan', 'Request premium payment from finance'],
  ['Pengajuan selesai', 'Request submitted']
];
const defaults = { stock: stock.map(item => item.actual), cargo: cargo.map(item => item.stage) };
const values = { stock: [...defaults.stock], cargo: [...defaults.cargo] };
let mode = location.hash === '#asuransi' ? 'cargo' : 'stock';
const notice = one('#lab-notice');
const download = one('#export');
const activity = one('#activity');
const table = one('.workbench table');

function columns() {
  return mode === 'stock'
    ? localize(['Barang', 'Stok sistem', 'Stok fisik', 'Selisih'], ['Item', 'On record', 'Counted', 'Difference'])
    : localize(['Pengiriman', 'Tahap terakhir', 'Tindak lanjut'], ['Shipment', 'Latest stage', 'Next step']);
}
function reportRows() {
  if (mode === 'cargo') {
    return cargo.map(({ref}, i) => [ref, localize(...stages[values.cargo[i]]), localize(...tasks[values.cargo[i]])]);
  }
  return stock.map(({label, expected}, i) => {
    const n = values.stock[i];
    return [localize(...label), expected, n, n === null ? null : n - expected];
  });
}

function updateSummary() {
  const items = values[mode];
  const matched = items.filter((v,i) => mode === 'stock' ? v === stock[i].expected : v === 3).length;
  const count = matched + ' / ' + items.length;
  one('#count').textContent = count + ' ' + (mode === 'stock'
    ? localize('barang sesuai', 'items matched')
    : localize('permintaan ke keuangan', 'requests sent to finance'));
  one('.meter div').style.width = 100 * matched / items.length + '%';
  download.disabled = items.includes(null);
  notice.textContent = download.disabled
    ? localize('Isi stok fisik dengan bilangan bulat antara 0 dan 99.999.', 'Enter a whole number between 0 and 99,999 for each count.') : '';
}

function makeField(i, label) {
  const field = document.createElement(mode === 'stock' ? 'input' : 'select');
  field.setAttribute('aria-label', label);
  if (mode === 'stock') {
    Object.assign(field, {type:'number', min:'0', max:'99999', step:'1', required:true, inputMode:'numeric'});
  } else {
    stages.forEach((stage, index) => field.add(new Option(localize(...stage), index)));
  }
  field.value = values[mode][i] ?? '';
  field.addEventListener(mode === 'stock' ? 'input' : 'change', () => {
    const valid = field.validity.valid;
    field.setAttribute('aria-invalid', String(!valid));
    values[mode][i] = valid ? Number(field.value) : null;
    const row = field.closest('tr');
    displayResult(row.lastElementChild, reportRows()[i].at(-1));
    updateSummary();
  });
  return field;
}

function displayResult(cell, value) {
  cell.textContent = value === null ? '—' : (mode === 'stock' && value > 0 ? '+' : '') + value;
  cell.classList.toggle('resolved', mode === 'stock' ? value === 0 : value === localize(...tasks[3]));
}
function renderLab() {
  const isStock = mode === 'stock';
  for (const button of all('.lab-switch button')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  activity.textContent = isStock ? localize('Pemeriksaan stok', 'Stock reconciliation') : localize('Asuransi kargo bijih nikel', 'Nickel ore cargo insurance');
  one('#instruction').textContent = isStock
    ? localize('Ubah stok fisik untuk membandingkannya dengan catatan sistem.', 'Edit the counted quantity to compare it with the inventory record.')
    : localize('Pilih tahap terakhir untuk melihat tindakan berikutnya. Simulasi ini tidak mengirim permintaan atau memproses pembayaran.', 'Choose the latest stage to see the next step. This demo does not send requests or process payments.');
  table.dataset.mode = mode;
  const headers = columns();
  table.tHead.replaceChildren();
  const heading = table.tHead.insertRow();
  for (const label of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    heading.append(th);
  }
  const body = table.tBodies[0];
  body.replaceChildren();
  reportRows().forEach((cells,i) => {
    const row = body.insertRow();
    cells.forEach((value,j) => {
      const cell = row.insertCell();
      cell.dataset.label = headers[j];
      if (j === cells.length - 2) {
        cell.append(makeField(i, headers[j] + ' · ' + cells[0]));
      } else if (j === cells.length - 1) {
        displayResult(cell, value);
      } else {
        cell.textContent = value;
      }
    });
  });
  updateSummary();
}

all('.lab-switch button').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.mode === mode) return;
  mode = button.dataset.mode;
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.hash = mode === 'cargo' ? 'asuransi' : 'stok';
    history.replaceState(null, '', url);
  }
  renderLab();
}));
one('#reset-demo').addEventListener('click', () => {
  values[mode] = [...defaults[mode]];
  renderLab();
  notice.textContent = localize('Data contoh dipulihkan.', 'Example data restored.');
});
download.addEventListener('click', () => {
  try {
    const title = localize('Simulasi · ', 'Demo · ') + activity.textContent;
    exportWorkbook(title, columns(), reportRows(), mode);
    notice.textContent = localize('Laporan Excel dibuat dari data simulasi.', 'Excel report created from the fictional records.');
  } catch {
    notice.textContent = localize('Unduhan gagal. Muat ulang halaman dan coba lagi.', 'Download failed. Reload the page and try again.');
  }
});
document.addEventListener('portfolio-language', renderLab);
renderLab();
