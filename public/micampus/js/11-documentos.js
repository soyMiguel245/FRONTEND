/* MiCAMPUS 4 · Descarga de PDF y Excel. */
function download(blob, name) {
  let a = document.createElement('a'),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function pdf(name, heading, lines) {
  const ascii = (x) =>
    String(x)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\x20-\x7e]/g, '?')
      .replace(/([()\\])/g, '\\$1');
  const sentences = [
    'MiCAMPUS - IESTP Pampas - Tayacaja',
    'Documento de demostracion - sin validez oficial',
    '',
    heading,
    '',
    ...lines,
  ].flatMap((x) => String(x).match(/.{1,91}(?:\s|$)|.{1,91}/g) || ['']);
  const pages = [];
  for (let i = 0; i < sentences.length; i += 38) pages.push(sentences.slice(i, i + 38));
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [' + pages.map((x, i) => 4 + i * 2 + ' 0 R').join(' ') + '] /Count ' + pages.length + ' >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  for (let i = 0; i < pages.length; i++) {
    let id = 4 + i * 2,
      stream =
        'BT /F1 12 Tf 48 786 Td 18 TL ' +
        pages[i].map((x, j) => (j ? 'T* ' : '') + '(' + ascii(x) + ') Tj').join('\n') +
        ' ET';
    objs.push(
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ' +
        (id + 1) +
        ' 0 R >>',
      '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
    );
  }
  let s = '%PDF-1.4\n',
    off = [0];
  objs.forEach((o, i) => {
    off.push(s.length);
    s += i + 1 + ' 0 obj\n' + o + '\nendobj\n';
  });
  let x = s.length;
  s +=
    'xref\n0 ' +
    off.length +
    '\n0000000000 65535 f \n' +
    off
      .slice(1)
      .map((n) => String(n).padStart(10, '0') + ' 00000 n \n')
      .join('') +
    'trailer\n<< /Size ' +
    off.length +
    ' /Root 1 0 R >>\nstartxref\n' +
    x +
    '\n%%EOF';
  download(new Blob([s], { type: 'application/pdf' }), name + '.pdf');
}

function crc(bytes) {
  let c = -1;
  for (let b of bytes) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ -1) >>> 0;
}

function zipParts(files) {
  let chunks = [],
    cd = [],
    offset = 0;
  function hdr(n) {
    let a = new Uint8Array(n);
    return [a, new DataView(a.buffer)];
  }
  for (let [name, contents] of Object.entries(files)) {
    let nb = encoder.encode(name),
      data = encoder.encode(contents),
      c = crc(data);
    let [a, d] = hdr(30);
    d.setUint32(0, 0x04034b50, true);
    d.setUint16(4, 20, true);
    d.setUint32(14, c, true);
    d.setUint32(18, data.length, true);
    d.setUint32(22, data.length, true);
    d.setUint16(26, nb.length, true);
    chunks.push(a, nb, data);
    let [b, e] = hdr(46);
    e.setUint32(0, 0x02014b50, true);
    e.setUint16(4, 20, true);
    e.setUint16(6, 20, true);
    e.setUint32(16, c, true);
    e.setUint32(20, data.length, true);
    e.setUint32(24, data.length, true);
    e.setUint16(28, nb.length, true);
    e.setUint32(42, offset, true);
    cd.push(b, nb);
    offset += a.length + nb.length + data.length;
  }
  let cds = cd.reduce((n, x) => n + x.length, 0);
  let [a, d] = hdr(22);
  d.setUint32(0, 0x06054b50, true);
  d.setUint16(8, Object.keys(files).length, true);
  d.setUint16(10, Object.keys(files).length, true);
  d.setUint32(12, cds, true);
  d.setUint32(16, offset, true);
  return [...chunks, ...cd, a];
}

function xlsx(name, rows) {
  const xml = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  function col(i) {
    let a = '';
    do {
      a = String.fromCharCode(65 + (i % 26)) + a;
      i = Math.floor(i / 26) - 1;
    } while (i >= 0);
    return a;
  }
  const sheet =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' +
    rows
      .map(
        (r, j) =>
          '<row r="' +
          (j + 1) +
          '">' +
          r
            .map(
              (v, i) =>
                '<c r="' + col(i) + (j + 1) + '" t="inlineStr"><is><t xml:space="preserve">' + xml(v) + '</t></is></c>',
            )
            .join('') +
          '</row>',
      )
      .join('') +
    '</sheetData></worksheet>';
  const f = {
    '[Content_Types].xml':
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Demostración" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': sheet,
  };
  download(
    new Blob(zipParts(f), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    name + '.xlsx',
  );
}
