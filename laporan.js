'use strict';

// A single-sheet XLSX report. All data stays in the browser.
function exportWorkbook(title, headers, rows, filename = 'BayarKita-Demo.xlsx') {
  const ns = 'http://schemas.openxmlformats.org/';
  const main = ns + 'spreadsheetml/2006/main';
  const rel = ns + 'officeDocument/2006/relationships';
  const office = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const columns = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const xml = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const last = columns[headers.length - 1];
  const widths = headers.map((label, i) => Math.min(45, Math.max(17, label.length + 5, ...rows.map(row => String(row[i]).length + 5))));
  const columnTags = widths.map((w,i) => `<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
  const lines = [[title], headers, ...rows].map((values,i) => {
    const n = i + 1;
    const cells = values.map((value,j) => {
      const ref = columns[j] + n;
      const style = i === 0 ? 1 : i === 1 ? 2 : i % 2 === 0 ? 3 : 0;
      const cell = `<c r="${ref}" s="${style}"`;
      if (typeof value === 'number') {
        return `${cell}><v>${value}</v></c>`;
      }
      return `${cell} t="inlineStr"><is><t>${xml(value)}</t></is></c>`;
    }).join('');
    return `<row r="${n}" ht="${i === 0 ? 32 : 23}" customHeight="1">${cells}</row>`;
  }).join('');
  const rels = entries => `<Relationships xmlns="${ns}package/2006/relationships">` +
    entries.map(([type,target],i) => `<Relationship Id="rId${i+1}" Type="${rel}/${type}" Target="${target}"/>`).join('') + '</Relationships>';
  const files = {
    '[Content_Types].xml': `<Types xmlns="${ns}package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="${office}sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${office}worksheet+xml"/>
      <Override PartName="/xl/styles.xml" ContentType="${office}styles+xml"/>
      </Types>`,
    '_rels/.rels': rels([['officeDocument','xl/workbook.xml']]),
    'xl/_rels/workbook.xml.rels': rels([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]),
    'xl/workbook.xml': `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="Demo" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/styles.xml': `<styleSheet xmlns="${main}">
      <fonts count="3"><font><sz val="11"/><color rgb="FF112748"/><name val="Calibri"/></font>
      <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
      <font><b/><sz val="11"/><color rgb="FF112748"/><name val="Calibri"/></font></fonts>
      <fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
      ${['FF112748','FFE5ECF6','FFFCF8F1'].map(color => `<fill><patternFill patternType="solid"><fgColor rgb="${color}"/></patternFill></fill>`).join('')}</fills>
      <borders count="1"><border/></borders>
      <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
      <cellXfs count="4">${[[0,0],[1,2],[2,3],[0,4]].map(([font,fill]) =>
        `<xf numFmtId="0" fontId="${font}" fillId="${fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf>`).join('')}</cellXfs>
      <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${main}">
      <sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
      <cols>${columnTags}</cols><sheetData>${lines}</sheetData>
      <autoFilter ref="A2:${last}${rows.length+2}"/><mergeCells count="1"><mergeCell ref="A1:${last}1"/></mergeCells>
      <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="1"/></worksheet>`
  };
  const parts = Object.fromEntries(Object.entries(files).map(([path,body]) => [path, fflate.strToU8(body)]));
  const blob = new Blob([fflate.zipSync(parts)], {type:office + 'sheet'});
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
