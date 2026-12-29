'use strict';

// Standalone BayarKita illustration. All records and dates are fictional.
const records = [
  { id: '01', premium: 1250000, due: '2026-12-30', initial: 'review' },
  { id: '02', premium: 1850000, due: '2027-01-07', initial: 'checked' },
  { id: '03', premium: 960000, due: '2027-01-12', initial: 'finance' }
];
const referenceDate = Date.parse('2026-12-28');
const shipment = one('#shipment');
const review = one('#checked');
const generate = one('#generate');
const dialog = one('#request-form');
const statusFilter = one('#filter-pay');
const notice = one('#lab-notice');
const selected = () => records[shipment.selectedIndex];
const money = n => n.toLocaleString(localize('id-ID', 'en-US'));
const amount = n => localize('Rp', 'IDR ') + money(n);
const dateLabel = date => new Intl.DateTimeFormat(localize('id-ID', 'en-GB'), {
  year:'numeric', month:'short', day:'numeric', timeZone:'UTC'
}).format(new Date(date));
const statusName = item => statusFilter.querySelector('option[value="' + item.status + '"]').textContent;
const paySearch = one('#pay-search');
const payTabs = all('.payments [data-tab]');
function openPaymentTab(tab) {
  payTabs.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
  one('#ledger-pane').hidden = tab !== 'ledger';
  one('#policy-pane').hidden = tab !== 'policy';
}
payTabs.forEach(button => button.addEventListener('click', () => {
  if (button.dataset.tab === 'policy') {
    paySearch.value = '';
    renderLedger();
  }
  openPaymentTab(button.dataset.tab);
}));
const matches = () => records.filter(item => {
  const q = paySearch.value.toLowerCase().replace(/[.\s-]/g, '');
  const found = ['demo','poldemo','invdemo'].some(prefix => (prefix + item.id).includes(q));
  return found && (statusFilter.value === 'all' || statusFilter.value === item.status);
});
paySearch.addEventListener('input', () => {
  openPaymentTab('ledger');
  statusFilter.value = 'all';
  renderLedger();
});

function fillFields(container, fields) {
  container.replaceChildren(...fields.map(([label,value]) => {
    const pair = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    pair.append(dt,dd);
    return pair;
  }));
}

function policy(item) {
  return [
    [localize('Nomor polis','Policy number'), 'POL-DEMO-' + item.id],
    [localize('Nomor tagihan','Invoice number'), 'INV-DEMO-' + item.id],
    [localize('Jatuh tempo','Due date'), dateLabel(item.due)]
  ];
}

function renderRecord() {
  const item = selected();
  one('.app-state').textContent = statusName(item);
  fillFields(one('#policy-data'), policy(item));
  one('#premium').textContent = amount(item.premium);
  review.checked = item.status !== 'review';
  review.disabled = item.status === 'finance';
  generate.disabled = !review.checked;
  generate.querySelector('span').textContent = ['finance', 'ready'].includes(item.status)
    ? localize('Lihat formulir', 'View form') : localize('Buat formulir', 'Generate form');
}

const reportRow = item => ['DEMO-' + item.id, item.premium, dateLabel(item.due), statusName(item)];
const headers = () => all('.workbench th').map(cell => cell.textContent);

function renderLedger() {
  const rows = matches();
  const table = one('.workbench tbody');
  table.replaceChildren();
  const labels = headers();
  for (const item of rows) {
    const row = table.insertRow();
    reportRow(item).forEach((value, column) => {
      const cell = row.insertCell();
      cell.dataset.label = labels[column];
      const span = document.createElement(column === 0 ? 'button' : 'span');
      if (column === 0) {
        span.className = 'open-policy';
        span.addEventListener('click', () => {
          shipment.selectedIndex = records.indexOf(item);
          paySearch.value = '';
          renderPayments();
          openPaymentTab('policy');
          shipment.focus({preventScroll:true});
        });
      }
      span.textContent = column === 1 ? money(value) : value;
      if (column === 2 && item.status !== 'finance') {
        const days = (Date.parse(item.due) - referenceDate) / 86400000;
        if (days >= 0 && days <= 3) {
          const reminder = document.createElement('small');
          reminder.textContent = localize(days + ' hari lagi', 'Due in ' + days + ' days');
          span.append(reminder);
        }
      }
      if (column === 3) span.className = 'stage-tag';
      cell.append(span);
    });
  }
  one('#counter').textContent = rows.length
    ? localize(rows.length + ' dari 3 pengajuan', rows.length + ' of 3 requests')
    : localize('Tidak ada pengajuan dengan status ini.', 'No requests match this status.');
  one('#export').disabled = !rows.length;
  notice.textContent = '';
}
function renderPayments() {
  paySearch.placeholder = paySearch.getAttribute('aria-label');
  renderRecord();
  renderLedger();
}
function resetPayments() {
  records.forEach(item => item.status = item.initial);
  paySearch.value = '';
  shipment.selectedIndex = 0;
  statusFilter.value = 'all';
  renderPayments();
}
shipment.addEventListener('change', renderRecord);
review.addEventListener('change', () => {
  selected().status = review.checked ? 'checked' : 'review';
  renderPayments();
});
statusFilter.addEventListener('change', renderLedger);
generate.addEventListener('click', () => {
  const item = selected();
  if (!review.checked) return;
  if (item.status !== 'finance') item.status = 'ready';
  fillFields(one('#fields'), [
    [localize('Nomor formulir', 'Form number'), 'FORM-DEMO-' + item.id],
    [localize('Tujuan', 'Recipient'), localize('Tim keuangan', 'Finance team')],
    [localize('Pengiriman', 'Shipment'), 'DEMO-' + item.id],
    [localize('Kargo', 'Cargo'), localize('Bijih nikel', 'Nickel ore')],
    ...policy(item)
  ]);
  one('#form-amount').textContent = amount(item.premium);
  renderPayments();
  dialog.showModal();
  dialog.scrollTop = 0;
});
one('#print-form').addEventListener('click', () => window.print());
one('#reset-demo').addEventListener('click', () => {
  resetPayments();
  notice.textContent = localize('Data contoh dipulihkan.', 'Example data restored.');
});
one('#export').addEventListener('click', () => {
  try {
    exportWorkbook(localize('BayarKita · Simulasi premi · Data fiktif', 'BayarKita · Premium demo · Fictional data'),
      headers(), matches().map(reportRow));
    notice.textContent = localize('Laporan Excel dibuat sesuai filter.', 'Excel report created with the selected filter.');
  } catch {
    notice.textContent = localize('Laporan gagal dibuat. Muat ulang halaman dan coba lagi.', 'Unable to generate the report. Reload the page and retry.');
  }
});
document.addEventListener('portfolio-language', renderPayments);
openPaymentTab('policy');
resetPayments();
