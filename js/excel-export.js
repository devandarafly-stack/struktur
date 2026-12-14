/**
 * CivilStruct Pro - Excel Export Engine (ExcelJS)
 * Menghasilkan workbook .xlsx multi-sheet dengan:
 * 1. Rumus Excel aktif & saling terhubung (intra-sheet & cross-sheet links)
 * 2. Sel input editable (biru) dan sel hasil formula otomatis (hijau)
 * 3. Gambar diagram & penampang resolusi tinggi (PNG) dari seluruh modul
 */

const ExcelExportModule = (() => {
  const THIN_BORDER = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
  };

  const FILLS = {
    banner: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } },
    section: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } },
    header: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } },
    input: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } },
    formula: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } },
    keyResult: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } },
    zebra: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } },
    caption: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } }
  };

  const FONTS = {
    banner: { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } },
    subtitle: { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF475569' } },
    section: { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } },
    header: { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } },
    regular: { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } },
    muted: { name: 'Calibri', size: 9, color: { argb: 'FF475569' } },
    input: { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1E3A8A' } },
    formula: { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF065F46' } },
    caption: { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF1E293B' } }
  };

  function safeNum(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function addBanner(sheet, title, subtitle, lastColLetter = 'E') {
    sheet.mergeCells(`A1:${lastColLetter}1`);
    const titleCell = sheet.getCell('A1');
    titleCell.value = title;
    titleCell.fill = FILLS.banner;
    titleCell.font = FONTS.banner;
    titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sheet.getRow(1).height = 28;

    sheet.mergeCells(`A2:${lastColLetter}2`);
    const subCell = sheet.getCell('A2');
    subCell.value = subtitle;
    subCell.font = FONTS.subtitle;
    subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sheet.getRow(2).height = 18;
  }

  function addSectionRow(sheet, rowIdx, title, lastColLetter = 'E') {
    sheet.mergeCells(`A${rowIdx}:${lastColLetter}${rowIdx}`);
    const cell = sheet.getCell(`A${rowIdx}`);
    cell.value = title;
    cell.fill = FILLS.section;
    cell.font = FONTS.section;
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    sheet.getRow(rowIdx).height = 21;
    return rowIdx + 1;
  }

  function addTableHeader(sheet, rowIdx, headers) {
    const row = sheet.getRow(rowIdx);
    headers.forEach((h, idx) => {
      const cell = row.getCell(idx + 1);
      cell.value = h;
      cell.fill = FILLS.header;
      cell.font = FONTS.header;
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: 'middle', horizontal: idx === 2 ? 'right' : 'left' };
    });
    row.height = 20;
    return rowIdx + 1;
  }

  function addInputRow(sheet, rowIdx, label, symbol, value, unit, note, numFmt = '#,##0.00') {
    const row = sheet.getRow(rowIdx);
    row.getCell(1).value = label;
    row.getCell(2).value = symbol;
    row.getCell(3).value = typeof value === 'number' ? safeNum(value) : value;
    row.getCell(4).value = unit;
    row.getCell(5).value = note;

    for (let c = 1; c <= 5; c++) {
      const cell = row.getCell(c);
      cell.border = THIN_BORDER;
      cell.font = c === 3 ? FONTS.input : (c === 5 ? FONTS.muted : FONTS.regular);
      cell.fill = c === 3 ? FILLS.input : FILLS.zebra;
      cell.alignment = { vertical: 'middle', horizontal: c === 3 ? 'right' : (c === 2 || c === 4 ? 'center' : 'left') };
    }
    if (typeof value === 'number' && numFmt) {
      row.getCell(3).numFmt = numFmt;
    }
    row.height = 19;
    return rowIdx;
  }

  function addFormulaRow(sheet, rowIdx, label, symbol, formula, cachedResult, unit, note, numFmt = '#,##0.00', highlight = false) {
    const row = sheet.getRow(rowIdx);
    row.getCell(1).value = label;
    row.getCell(2).value = symbol;
    const resVal = typeof cachedResult === 'number' ? safeNum(cachedResult) : cachedResult;
    row.getCell(3).value = { formula, result: resVal };
    row.getCell(4).value = unit;
    row.getCell(5).value = note;

    for (let c = 1; c <= 5; c++) {
      const cell = row.getCell(c);
      cell.border = THIN_BORDER;
      cell.font = c === 3 ? FONTS.formula : (c === 5 ? FONTS.muted : FONTS.regular);
      if (c === 3) {
        cell.fill = highlight ? FILLS.keyResult : FILLS.formula;
      } else if (highlight && c === 1) {
        cell.font = { ...FONTS.regular, bold: true };
      }
      cell.alignment = { vertical: 'middle', horizontal: c === 3 ? 'right' : (c === 2 || c === 4 ? 'center' : 'left') };
    }
    if (typeof resVal === 'number' && numFmt) {
      row.getCell(3).numFmt = numFmt;
    }
    row.height = 19;
    return rowIdx;
  }

  function embedPng(workbook, sheet, dataUrl, captionText, captionColLetter, captionEndColLetter, captionRow, tlCol, tlRow, widthPx, heightPx) {
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.includes('base64,')) return;
    if (captionText) {
      sheet.mergeCells(`${captionColLetter}${captionRow}:${captionEndColLetter}${captionRow}`);
      const cap = sheet.getCell(`${captionColLetter}${captionRow}`);
      cap.value = captionText;
      cap.fill = FILLS.caption;
      cap.font = FONTS.caption;
      cap.border = THIN_BORDER;
      cap.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    }
    const base64 = dataUrl.split('base64,')[1];
    const imageId = workbook.addImage({ base64, extension: 'png' });
    sheet.addImage(imageId, {
      tl: { col: tlCol, row: tlRow },
      ext: { width: widthPx, height: heightPx }
    });
  }

  function ensureModulesReady() {
    if (typeof BeamColumnModule !== 'undefined' && !BeamColumnModule.getResults()) BeamColumnModule.calculate();
    if (typeof BridgeEnterpriseModule !== 'undefined' && !BridgeEnterpriseModule.getResults()) BridgeEnterpriseModule.calculate();
    if (typeof CableStayedModule !== 'undefined' && !CableStayedModule.getResults()) CableStayedModule.calculate();
    if (typeof SuspensionBridgeModule !== 'undefined' && !SuspensionBridgeModule.getResults()) SuspensionBridgeModule.calculate();
    if (typeof SeismicModule !== 'undefined' && !SeismicModule.getResults()) SeismicModule.calculate();
  }

  // ==========================================================
  // SHEET 2: BALOK & KOLOM BETON (SNI 2847:2019)
  // ==========================================================
  function buildBeamColumnSheet(workbook, bc, images) {
    const sheet = workbook.addWorksheet('1. Balok & Kolom', { views: [{ showGridLines: true }] });
    sheet.columns = [
      { width: 36 }, { width: 12 }, { width: 20 }, { width: 11 }, { width: 42 },
      { width: 4 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }
    ];

    addBanner(sheet, 'MODUL 1: ANALISIS BALOK & KOLOM BETON BERTULANG (SNI 2847:2019)', 'Biru = Sel Input (Editable) | Hijau = Sel Formula Link Otomatis Excel', 'E');

    let r = 4;
    r = addSectionRow(sheet, r, 'A. PARAMETER INPUT GEOMETRI, MATERIAL & BEBAN TERFAKTOR', 'E');
    r = addTableHeader(sheet, r, ['Parameter', 'Simbol', 'Nilai', 'Satuan', 'Keterangan']);

    const rB = addInputRow(sheet, r++, 'Lebar Penampang', 'b', bc.b, 'mm', 'Lebar balok / kolom', '#,##0');
    const rH = addInputRow(sheet, r++, 'Tinggi Penampang', 'h', bc.h, 'mm', 'Tinggi total penampang', '#,##0');
    const rCc = addInputRow(sheet, r++, 'Selimut Beton', 'cc', bc.cc, 'mm', 'Selimut bersih beton', '#,##0');
    const rDs = addInputRow(sheet, r++, 'Diameter Sengkang', 'ds', bc.ds, 'mm', 'Sengkang 2 kaki', '#,##0');
    const rS = addInputRow(sheet, r++, 'Spasi Sengkang', 's', bc.s, 'mm', 'Jarak antar sengkang', '#,##0');
    const rFc = addInputRow(sheet, r++, 'Mutu Beton', "f'c", bc.fc, 'MPa', 'Kuat tekan beton silinder', '#,##0.0');
    const rFy = addInputRow(sheet, r++, 'Kuat Leleh Baja', 'fy', bc.fy, 'MPa', 'Mutu baja tulangan', '#,##0.0');
    const rNt = addInputRow(sheet, r++, 'Jumlah Tulangan Tarik', 'nt', bc.nt, 'bh', 'Jumlah batang tulangan tarik', '#,##0');
    const rNc = addInputRow(sheet, r++, 'Jumlah Tulangan Tekan', 'nc', bc.nc, 'bh', 'Jumlah batang tulangan tekan', '#,##0');
    const rD = addInputRow(sheet, r++, 'Diameter Tulangan Utama', 'D', bc.D, 'mm', 'Diameter ulir utama', '#,##0');
    const rMu = addInputRow(sheet, r++, 'Momen Rencana Terfaktor', 'Mu', bc.Mu, 'kNm', 'Beban lentur terfaktor', '#,##0.00');
    const rVu = addInputRow(sheet, r++, 'Geser Rencana Terfaktor', 'Vu', bc.Vu, 'kN', 'Beban geser terfaktor', '#,##0.00');
    const rPu = addInputRow(sheet, r++, 'Aksial Tekan Terfaktor', 'Pu', bc.Pu, 'kN', 'Gaya aksial tekan (0 = balok)', '#,##0.00');

    r++;
    r = addSectionRow(sheet, r, 'B. PERHITUNGAN KAPASITAS LENTUR, GESER & STATUS KELAYAKAN (LINKED FORMULA)', 'E');
    r = addTableHeader(sheet, r, ['Parameter Hitungan', 'Simbol', 'Hasil Formula', 'Satuan', 'Persamaan SNI 2847:2019']);

    const rAg = addFormulaRow(sheet, r++, 'Luas Bruto Penampang', 'Ag', `C${rB}*C${rH}`, bc.Ag, 'mm2', 'b × h', '#,##0');
    const rEffD = addFormulaRow(sheet, r++, 'Tinggi Efektif Penampang', 'd', `C${rH}-C${rCc}-C${rDs}-(C${rD}/2)`, bc.d, 'mm', 'h - cc - ds - D/2', '#,##0.0');
    const rBar = addFormulaRow(sheet, r++, 'Luas 1 Batang Tulangan', 'As1', `(PI()/4)*C${rD}^2`, bc.barArea, 'mm2', '0.25 × π × D²', '#,##0.00');
    const rAst = addFormulaRow(sheet, r++, 'Luas Tulangan Tarik Total', 'Ast', `C${rNt}*C${rBar}`, bc.Ast, 'mm2', 'nt × As1', '#,##0.00');
    const rAsc = addFormulaRow(sheet, r++, 'Luas Tulangan Tekan Total', 'Asc', `C${rNc}*C${rBar}`, bc.Asc, 'mm2', 'nc × As1', '#,##0.00');
    const rBeta1 = addFormulaRow(sheet, r++, 'Faktor Blok Tekan', 'β1', `IF(C${rFc}<=28,0.85,MAX(0.65,MIN(0.85,0.85-0.05*(C${rFc}-28)/7)))`, bc.beta1, '-', 'Pasal 22.2.2.4.3', '0.000');
    const rA = addFormulaRow(sheet, r++, 'Tinggi Blok Tegangan Whitney', 'a', `(C${rAst}*C${rFy})/(0.85*C${rFc}*C${rB})`, bc.a, 'mm', '(Ast × fy) / (0.85 × fc × b)', '#,##0.00');
    const rC = addFormulaRow(sheet, r++, 'Kedalaman Sumbu Netral', 'c', `C${rA}/C${rBeta1}`, bc.c, 'mm', 'a / β1', '#,##0.00');
    const rEpsY = addFormulaRow(sheet, r++, 'Regangan Leleh Baja', 'εy', `C${rFy}/200000`, bc.eps_y, '-', 'fy / Es (Es = 200.000 MPa)', '0.00000');
    const rEpsT = addFormulaRow(sheet, r++, 'Regangan Tarik Baja Ekstrem', 'εt', `IF(C${rC}>0,((C${rEffD}-C${rC})/C${rC})*0.003,0.01)`, bc.eps_t, '-', '((d - c) / c) × 0.003', '0.00000');
    const rPhi = addFormulaRow(sheet, r++, 'Faktor Reduksi Lentur Dinamis', 'φ', `IF(C${rEpsT}<=C${rEpsY},0.65,IF(C${rEpsT}<0.005,0.65+(C${rEpsT}-C${rEpsY})*(0.25/(0.005-C${rEpsY})),0.9))`, bc.phi, '-', 'Pasal 21.2.2 (0.65 s.d. 0.90)', '0.000');
    const rMn = addFormulaRow(sheet, r++, 'Kapasitas Momen Nominal', 'Mn', `(C${rAst}*C${rFy}*(C${rEffD}-C${rA}/2))/1000000`, bc.Mn, 'kNm', 'Ast × fy × (d - a/2) × 10^-6', '#,##0.00');
    const rPhiMn = addFormulaRow(sheet, r++, 'Kapasitas Momen Desain', 'φMn', `C${rPhi}*C${rMn}`, bc.phiMn, 'kNm', 'φ × Mn', '#,##0.00', true);
    const rVc = addFormulaRow(sheet, r++, 'Kuat Geser Beton', 'Vc', `0.17*(1+(C${rPu}*1000)/(14*C${rAg}))*SQRT(C${rFc})*C${rB}*C${rEffD}/1000`, bc.Vc, 'kN', '0.17(1 + Nu/14Ag)√fc·b·d', '#,##0.00');
    const rAv = addFormulaRow(sheet, r++, 'Luas Sengkang 2 Kaki', 'Av', `2*(PI()/4)*C${rDs}^2`, bc.Av, 'mm2', '2 × 0.25 × π × ds²', '#,##0.00');
    const rVsRaw = addFormulaRow(sheet, r++, 'Kuat Geser Tulangan (Teoritis)', 'Vs', `(C${rAv}*C${rFy}*C${rEffD})/(C${rS}*1000)`, bc.Vs, 'kN', '(Av × fy × d) / s', '#,##0.00');
    const rVsEff = addFormulaRow(sheet, r++, 'Kuat Geser Tulangan (Efektif)', 'Vs,eff', `MIN(C${rVsRaw},(0.66*SQRT(C${rFc})*C${rB}*C${rEffD})/1000)`, bc.VsEffective, 'kN', 'Dibatasi ≤ 0.66√fc·b·d', '#,##0.00');
    const rPhiVn = addFormulaRow(sheet, r++, 'Kapasitas Geser Desain', 'φVn', `0.75*(C${rVc}+C${rVsEff})`, bc.phiVn, 'kN', '0.75 × (Vc + Vs,eff)', '#,##0.00', true);
    const rDcFlex = addFormulaRow(sheet, r++, 'Rasio D/C Lentur', 'Mu/φMn', `IF(C${rPhiMn}>0,C${rMu}/C${rPhiMn},999)`, bc.flexureRatio, '%', 'Harus ≤ 100%', '0.0%', true);
    const rDcShear = addFormulaRow(sheet, r++, 'Rasio D/C Geser', 'Vu/φVn', `IF(C${rPhiVn}>0,C${rVu}/C${rPhiVn},999)`, bc.shearRatio, '%', 'Harus ≤ 100%', '0.0%', true);
    const rStatus = addFormulaRow(
      sheet, r++, 'Verifikasi Kelayakan Struktur', 'Status',
      `IF(AND(C${rMu}<=C${rPhiMn},C${rVu}<=C${rPhiVn}),"AMAN (LENTUR & GESER OKE)","TIDAK AMAN (OVERLOAD)")`,
      bc.isSafe ? 'AMAN (LENTUR & GESER OKE)' : 'TIDAK AMAN (OVERLOAD)',
      '-', 'Syarat: Mu ≤ φMn dan Vu ≤ φVn', null, true
    );

    embedPng(workbook, sheet, images.sectionImg, 'Gambar 1.1 Detail Penampang & Tulangan Beton', 'G', 'J', 4, 6.05, 4.1, 410, 310);
    embedPng(workbook, sheet, images.pmImg, 'Gambar 1.2 Kurva Interaksi Aksial-Momen (P-M) Kolom', 'G', 'J', 22, 6.05, 22.1, 410, 310);

    return { rPhiMn, rPhiVn, rDcFlex, rDcShear, rStatus };
  }

  // ==========================================================
  // SHEET 3: GELAGAR JEMBATAN (SNI 1725:2016)
  // ==========================================================
  function buildBridgeSheet(workbook, br, bridgeImg) {
    const sheet = workbook.addWorksheet('2. Gelagar Jembatan', { views: [{ showGridLines: true }] });
    sheet.columns = [
      { width: 36 }, { width: 12 }, { width: 20 }, { width: 11 }, { width: 42 },
      { width: 4 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 }
    ];

    addBanner(sheet, 'MODUL 2: ANALISIS GELAGAR JEMBATAN KOMPOSIT (SNI 1725:2016)', 'Biru = Sel Input (Editable) | Hijau = Sel Formula Link Otomatis Excel', 'E');

    let r = 4;
    r = addSectionRow(sheet, r, 'A. PARAMETER INPUT BENTANG, BEBAN & KEKAKUAN', 'E');
    r = addTableHeader(sheet, r, ['Parameter', 'Simbol', 'Nilai', 'Satuan', 'Keterangan']);

    const rL = addInputRow(sheet, r++, 'Panjang Bentang Efektif', 'L', br.L, 'm', 'Bentang gelagar jembatan', '#,##0.0');
    const rMS = addInputRow(sheet, r++, 'Beban Mati Sendiri', 'MS', br.MS, 'kN/m', 'Berat sendiri struktur', '#,##0.00');
    const rMA = addInputRow(sheet, r++, 'Beban Mati Tambahan', 'MA', br.MA, 'kN/m', 'Aspal, trotoar, utilitas', '#,##0.00');
    const rQ = addInputRow(sheet, r++, 'Beban Lajur Merata (BTR)', 'q_lajur', br.qLajur, 'kN/m', 'Beban terbagi rata lajur', '#,##0.00');
    const rPBGT = addInputRow(sheet, r++, 'Beban Garis Terpusat (BGT)', 'P_BGT', br.PBGT, 'kN', 'Kelompok beban garis terpusat', '#,##0.00');
    const rPTruck = addInputRow(sheet, r++, 'Beban Gandar Truk (TT)', 'P_Truk', br.PTruck, 'kN', 'Beban gandar truk rencana', '#,##0.00');
    const rE = addInputRow(sheet, r++, 'Modulus Elastisitas', 'E', br.E, 'MPa', 'Baja 200.000 / Beton ~32.000', '#,##0');
    const rI = addInputRow(sheet, r++, 'Momen Inersia Penampang', 'I', br.I, 'm4', 'Inersia efektif komposit', '0.0000');

    r++;
    r = addSectionRow(sheet, r, 'B. GAYA DALAM KUAT I & KONTROL LENDUTAN LAYAN (LINKED FORMULA)', 'E');
    r = addTableHeader(sheet, r, ['Parameter Hitungan', 'Simbol', 'Hasil Formula', 'Satuan', 'Persamaan SNI 1725:2016']);

    const rDLA = addFormulaRow(sheet, r++, 'Faktor Beban Dinamis (FBD)', 'DLA', `IF(C${rL}<=50,0.4,IF(C${rL}<90,0.4-0.0025*(C${rL}-50),0.3))`, br.DLA, '-', 'SNI 1725 Tabel 24', '0.0%');
    const rQult = addFormulaRow(sheet, r++, 'Beban Merata Terfaktor Kuat I', 'qu', `1.3*C${rMS}+2.0*C${rMA}+1.8*C${rQ}`, br.q_ult, 'kN/m', '1.3 MS + 2.0 MA + 1.8 q_lajur', '#,##0.00');
    const rPult = addFormulaRow(sheet, r++, 'Beban Terpusat Terfaktor Kuat I', 'Pu', `1.8*MAX(C${rPBGT},C${rPTruck})*(1+C${rDLA})`, br.P_ult, 'kN', '1.8 × max(BGT, Truk) × (1 + DLA)', '#,##0.00');
    const rMu = addFormulaRow(sheet, r++, 'Momen Maksimum Kuat I', 'Mu', `(C${rQult}*C${rL}^2)/8+(C${rPult}*C${rL})/4`, br.Mu, 'kNm', 'qu·L²/8 + Pu·L/4', '#,##0.00', true);
    const rVu = addFormulaRow(sheet, r++, 'Geser Maksimum Kuat I', 'Vu', `(C${rQult}*C${rL})/2+(C${rPult}/2)`, br.Vu, 'kN', 'qu·L/2 + Pu/2', '#,##0.00', true);
    const rQsrv = addFormulaRow(sheet, r++, 'Beban Merata Layan I', 'q_srv', `C${rMS}+C${rMA}+C${rQ}`, br.q_srv, 'kN/m', 'MS + MA + q_lajur', '#,##0.00');
    const rPsrv = addFormulaRow(sheet, r++, 'Beban Terpusat Layan I', 'P_srv', `MAX(C${rPBGT},C${rPTruck})*(1+C${rDLA})`, br.P_srv, 'kN', 'max(BGT, Truk) × (1 + DLA)', '#,##0.00');
    const rDeltaQ = addFormulaRow(sheet, r++, 'Lendutan Akibat Beban Merata', 'δq', `(5*C${rQsrv}*C${rL}^4)/(384*C${rE}*C${rI})`, br.delta_q, 'mm', '5·q_srv·L⁴ / (384·E·I)', '#,##0.00');
    const rDeltaP = addFormulaRow(sheet, r++, 'Lendutan Akibat Beban Terpusat', 'δP', `(C${rPsrv}*C${rL}^3)/(48*C${rE}*C${rI})`, br.delta_P, 'mm', 'P_srv·L³ / (48·E·I)', '#,##0.00');
    const rDeltaMax = addFormulaRow(sheet, r++, 'Total Lendutan Midspan Layan', 'δmax', `C${rDeltaQ}+C${rDeltaP}`, br.delta_max, 'mm', 'δq + δP', '#,##0.00', true);
    const rDeltaIjin = addFormulaRow(sheet, r++, 'Batas Lendutan Izin (L/800)', 'δijin', `(C${rL}*1000)/800`, br.delta_ijin, 'mm', '(L × 1000) / 800', '#,##0.00', true);
    const rDeflRatio = addFormulaRow(sheet, r++, 'Rasio Lendutan Layan', 'δmax/δijin', `IF(C${rDeltaIjin}>0,C${rDeltaMax}/C${rDeltaIjin},0)`, br.delta_ijin > 0 ? br.delta_max / br.delta_ijin : 0, '%', 'Harus ≤ 100%', '0.0%');
    const rStatus = addFormulaRow(
      sheet, r++, 'Evaluasi Kepatuhan SNI 1725', 'Status',
      `IF(C${rDeltaMax}<=C${rDeltaIjin},"MEMENUHI SYARAT (L/800)","MELEBIHI BATAS LENDUTAN")`,
      br.isCompliant ? 'MEMENUHI SYARAT (L/800)' : 'MELEBIHI BATAS LENDUTAN',
      '-', 'Syarat: δmax ≤ δijin', null, true
    );

    embedPng(workbook, sheet, bridgeImg, 'Gambar 2.1 Diagram Geser (SFD), Momen (BMD), dan Defleksi Gelagar', 'G', 'J', 4, 6.05, 4.1, 560, 350);

    return { rMu, rVu, rDeltaMax, rDeltaIjin, rStatus };
  }

  // ==========================================================
  // SHEET 4: JEMBATAN KABEL PANCANG (UNTIDAR)
  // ==========================================================
  function buildCableStayedSheet(workbook, cs, csImg) {
    const sheet = workbook.addWorksheet('3. Kabel Pancang', { views: [{ showGridLines: true }] });
    sheet.columns = [
      { width: 34 }, { width: 14 }, { width: 20 }, { width: 14 }, { width: 38 },
      { width: 16 }, { width: 4 }, { width: 18 }, { width: 18 }, { width: 18 }
    ];

    const isOpsiA = cs.method === 'metode-berbeda';
    addBanner(sheet, 'MODUL 3: ANALISIS JEMBATAN KABEL PANCANG (KURIKULUM UNTIDAR)', 'Biru = Sel Input (Editable) | Hijau = Sel Formula Link Otomatis Excel', 'F');

    let r = 4;
    r = addSectionRow(sheet, r, 'A. PARAMETER INPUT & KONFIGURASI KABEL', 'F');
    r = addTableHeader(sheet, r, ['Parameter', 'Simbol', 'Nilai', 'Satuan', 'Keterangan', 'Catatan']);

    addInputRow(sheet, r++, 'Metode Konfigurasi', 'Metode', isOpsiA ? 'Opsi A: Sudut Memusat (IIIb)' : 'Opsi B: Sudut Seragam 45° (IIIa)', '-', 'Pilihan metode analisis');
    const rD = addInputRow(sheet, r++, 'Diameter Kabel Baja', 'D', cs.Diameter_kabel, 'mm', 'Diameter nominal 1 kabel', '#,##0');
    const rSigma = addInputRow(sheet, r++, 'Tegangan Ijin Baja Kabel', 'σs', cs.sigma_s, 'MPa', 'Tegangan tarik ijin baja', '#,##0.0');
    const rQ = addInputRow(sheet, r++, 'Beban Merata Gelagar', 'q', cs.q, "kN/m'", 'Beban terbagi rata 1 sisi', '#,##0.00');
    const rAlpha1 = addInputRow(sheet, r++, 'Sudut Kabel Terluar', 'α1', cs.alpha_1_deg, 'derajat', 'Sudut inklinasi kabel utama', '#,##0.0');
    const rLmain = addInputRow(sheet, r++, 'Panjang Bentang Utama', 'L_main', cs.L_main, 'm', 'Jarak antar pylon utama', '#,##0.0');
    const rLside = addInputRow(sheet, r++, 'Panjang Bentang Tepi', 'L_side', cs.L_side, 'm', 'Bentang pendekat per sisi', '#,##0.0');

    r++;
    r = addSectionRow(sheet, r, 'B. RINGKASAN HASIL PERHITUNGAN (LINKED FORMULA)', 'F');
    r = addTableHeader(sheet, r, ['Parameter Hitungan', 'Simbol', 'Hasil Formula', 'Satuan', 'Keterangan Formula', '']);

    const areaMm2 = (Math.PI / 4) * Math.pow(cs.Diameter_kabel, 2);
    const rAkabel = addFormulaRow(sheet, r++, 'Luas Penampang 1 Kabel', 'A_kabel', `(PI()/4)*C${rD}^2`, areaMm2, 'mm2', '0.25 × π × D²', '#,##0.00');
    const rPkabel = addFormulaRow(sheet, r++, 'Kapasitas Tarik 1 Kabel', 'P_kabel', `C${rSigma}*((PI()/4)*(C${rD}/1000)^2)*1000`, cs.P_kabel, 'kN', 'σs × A_kabel', '#,##0.00', true);
    const rHpilar = addFormulaRow(
      sheet, r++, 'Tinggi Pylon di Atas Gelagar', 'H_pilar',
      isOpsiA ? `TAN(RADIANS(C${rAlpha1}))*(C${rLmain}/2)` : '0',
      cs.H_pilar, 'm',
      isOpsiA ? 'tan(α1) × (L_main / 2)' : 'Diambil dari puncak kabel tabel (lihat bawah)',
      '#,##0.00', true
    );
    const rDeltaStd = addFormulaRow(
      sheet, r++, 'Segmen Pikul Standar', 'ΔL_std',
      `(C${rPkabel}*SIN(RADIANS(C${rAlpha1})))/C${rQ}`,
      (cs.P_kabel * Math.sin(cs.alpha_1_deg * Math.PI / 180)) / cs.q,
      'm', '(P_kabel × sin α1) / q', '#,##0.000'
    );
    const rTot1 = addFormulaRow(sheet, r++, 'Total Panjang Kabel (1 Sisi)', 'ΣL_1sisi', '0', cs.totalLen1Side, 'm', 'SUM tabel koordinat kabel', '#,##0.00', true);
    const rTot4 = addFormulaRow(sheet, r++, 'Total Kebutuhan Kabel (4 Sisi)', 'L_tot4', `4*C${rTot1}`, cs.totalLen4Sides, 'm', '4 × ΣL_1sisi', '#,##0.00', true);
    const rTon = addFormulaRow(sheet, r++, 'Estimasi Berat Baja Kabel', 'W_baja', `C${rTot4}*(C${rAkabel}/1000000)*7.85`, cs.steelWeightTon, 'ton', 'L_tot4 × A_kabel × 7.85 ton/m3', '#,##0.00', true);

    r++;
    r = addSectionRow(sheet, r, 'C. TABEL ITERASI KOORDINAT & PANJANG SETIAP KABEL (PER 1 SISI PYLON)', 'F');
    r = addTableHeader(sheet, r, ['No. Kabel', 'Sudut αi (°)', 'Segmen ΔLi (m)', 'Jarak xi (m)', 'Tinggi yi (m)', 'Panjang Li (m)']);

    const firstCableRow = r;
    const cables = cs.cables || [];
    cables.forEach((c, idx) => {
      const row = sheet.getRow(r);
      row.getCell(1).value = c.no;

      if (isOpsiA) {
        if (idx === 0) {
          row.getCell(2).value = { formula: `C${rAlpha1}`, result: safeNum(c.alpha_deg) };
          row.getCell(4).value = { formula: `C${rLmain}/2`, result: safeNum(c.x_i) };
        } else {
          const prevRow = r - 1;
          row.getCell(4).value = { formula: `D${prevRow}-C${prevRow}`, result: safeNum(c.x_i) };
          row.getCell(2).value = { formula: `DEGREES(ATAN(E${r}/D${r}))`, result: safeNum(c.alpha_deg) };
        }
        row.getCell(3).value = { formula: `($C$${rPkabel}*SIN(RADIANS(B${r})))/$C$${rQ}`, result: safeNum(c.delta_L) };
        row.getCell(5).value = { formula: `$C$${rHpilar}`, result: safeNum(c.y_i) };
      } else {
        row.getCell(2).value = { formula: `$C$${rAlpha1}`, result: safeNum(c.alpha_deg) };
        row.getCell(3).value = { formula: `($C$${rLmain}/2)/${cables.length}`, result: safeNum(c.delta_L) };
        row.getCell(4).value = { formula: `C${r}*(A${r}-0.5)`, result: safeNum(c.x_i) };
        row.getCell(5).value = { formula: `D${r}*TAN(RADIANS(B${r}))`, result: safeNum(c.y_i) };
      }

      row.getCell(6).value = { formula: `SQRT(D${r}^2+E${r}^2)`, result: safeNum(c.L_kabel) };

      for (let col = 1; col <= 6; col++) {
        const cell = row.getCell(col);
        cell.border = THIN_BORDER;
        cell.font = col === 1 ? FONTS.regular : FONTS.formula;
        cell.fill = col === 1 ? FILLS.zebra : FILLS.formula;
        cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'center' : 'right' };
        if (col >= 2) cell.numFmt = '#,##0.00';
      }
      row.height = 18;
      r++;
    });

    const lastCableRow = Math.max(firstCableRow, r - 1);
    if (cables.length > 0) {
      // Update formula links in summary block now that table bounds are known
      sheet.getCell(`C${rTot1}`).value = { formula: `SUM(F${firstCableRow}:F${lastCableRow})`, result: safeNum(cs.totalLen1Side) };
      if (!isOpsiA) {
        sheet.getCell(`C${rHpilar}`).value = { formula: `MAX(E${firstCableRow}:E${lastCableRow})`, result: safeNum(cs.H_pilar) };
      }
    }

    embedPng(workbook, sheet, csImg, 'Gambar 3.1 Skema Elevasi Jembatan Kabel Pancang', 'H', 'J', 4, 7.05, 4.1, 560, 320);

    return { rPkabel, rHpilar, rTot4, rTon };
  }

  // ==========================================================
  // SHEET 5: JEMBATAN GANTUNG (UNTIDAR)
  // ==========================================================
  function buildSuspensionSheet(workbook, sb, sbImg) {
    const sheet = workbook.addWorksheet('4. Jembatan Gantung', { views: [{ showGridLines: true }] });
    sheet.columns = [
      { width: 36 }, { width: 12 }, { width: 20 }, { width: 12 }, { width: 42 },
      { width: 4 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 }
    ];

    addBanner(sheet, 'MODUL 4: ANALISIS JEMBATAN GANTUNG / SUSPENSION BRIDGE (UNTIDAR)', 'Biru = Sel Input (Editable) | Hijau = Sel Formula Link Otomatis Excel', 'E');

    let r = 4;
    r = addSectionRow(sheet, r, 'A. PARAMETER INPUT GEOMETRI, BEBAN & TEGANGAN BAJA', 'E');
    r = addTableHeader(sheet, r, ['Parameter', 'Simbol', 'Nilai', 'Satuan', 'Keterangan']);

    const rQ = addInputRow(sheet, r++, 'Beban Merata Kabel', 'q', sb.q, "kN/m'", 'Beban terbagi rata vertikal', '#,##0.00');
    const rL = addInputRow(sheet, r++, 'Panjang Bentang Tengah', 'L', sb.L, 'm', 'Jarak antar menara/pylon', '#,##0.0');
    const rF = addInputRow(sheet, r++, 'Kelendutan / Sag Kabel', 'f', sb.f, 'm', 'Lendutan maksimum parabolik', '#,##0.00');
    const rSigma = addInputRow(sheet, r++, 'Tegangan Ijin Baja Kabel', 'σs', sb.sigma_s, 'MPa', 'Tegangan tarik ijin kabel', '#,##0.0');
    const rAlpha = addInputRow(sheet, r++, 'Sudut Backstay Kabel Tepi', 'α', sb.alpha_deg, 'derajat', 'Kemiringan kabel backstay', '#,##0.0');
    const rXtepi = addInputRow(sheet, r++, 'Jarak Horizontal Kabel Tepi', 'x_tepi', sb.x_tepi, 'm', 'Jarak pylon ke blok angkur', '#,##0.0');
    const rHpilar = addInputRow(sheet, r++, 'Tinggi Pylon Kabel Tepi', 'h_pilar', sb.h_pilar, 'm', 'Beda tinggi angkur ke pylon', '#,##0.0');

    r++;
    r = addSectionRow(sheet, r, 'B. ANALISIS PARABOLIK, DIMENSI & KESEIMBANGAN (LINKED FORMULA)', 'E');
    r = addTableHeader(sheet, r, ['Parameter Hitungan', 'Simbol', 'Hasil Formula', 'Satuan', 'Persamaan Mekanika Kabel']);

    const rN = addFormulaRow(sheet, r++, 'Rasio Sag Parabolik', 'n', `C${rF}/C${rL}`, sb.n, '-', 'f / L', '0.0000');
    const rH = addFormulaRow(sheet, r++, 'Gaya Horizontal Kabel Utama', 'H', `(C${rQ}*C${rL}^2)/(8*C${rF})`, sb.H, 'kN', '(q × L²) / (8 × f)', '#,##0.00', true);
    const rT = addFormulaRow(sheet, r++, 'Gaya Tarik Kabel Tengah', 'T', `C${rH}*SQRT(1+16*C${rN}^2)`, sb.T, 'kN', 'H × √(1 + 16n²)', '#,##0.00', true);
    const rTstar = addFormulaRow(sheet, r++, 'Gaya Tarik Kabel Tepi', 'T*', `C${rH}/COS(RADIANS(C${rAlpha}))`, sb.T_star, 'kN', 'H / cos(α)', '#,##0.00', true);
    const rAt = addFormulaRow(sheet, r++, 'Luas Perlu Kabel Tengah', 'A_tgh', `(C${rT}/(C${rSigma}*1000))*1000000`, sb.A_tengah_m2 * 1e6, 'mm2', 'T / σs', '#,##0.0');
    const rDtExact = addFormulaRow(sheet, r++, 'Diameter Teoritis Kabel Tengah', 'd_tgh*', `SQRT(4*(C${rAt}/1000000)/PI())*1000`, sb.d_tengah_exact_mm, 'mm', '√(4A / π)', '#,##0.00');
    const rDt = addFormulaRow(sheet, r++, 'Diameter Pakai Kabel Tengah', 'd_tgh', `CEILING(C${rDtExact},1)`, sb.d_tengah, 'mm', 'Pembulatan ke atas mm terdekat', '#,##0', true);
    const rAe = addFormulaRow(sheet, r++, 'Luas Perlu Kabel Tepi', 'A_tepi', `(C${rTstar}/(C${rSigma}*1000))*1000000`, sb.A_tepi_m2 * 1e6, 'mm2', 'T* / σs', '#,##0.0');
    const rDeExact = addFormulaRow(sheet, r++, 'Diameter Teoritis Kabel Tepi', 'd_tepi*', `SQRT(4*(C${rAe}/1000000)/PI())*1000`, sb.d_tepi_exact_mm, 'mm', '√(4A / π)', '#,##0.00');
    const rDe = addFormulaRow(sheet, r++, 'Diameter Pakai Kabel Tepi', 'd_tepi', `CEILING(C${rDeExact},1)`, sb.d_tepi, 'mm', 'Pembulatan ke atas mm terdekat', '#,##0', true);
    const rLt = addFormulaRow(sheet, r++, 'Panjang Kabel Bentang Tengah', 'L_tgh', `C${rL}*(1+(8/3)*C${rN}^2)`, sb.L_tengah, 'm', 'L × (1 + 8/3·n²)', '#,##0.00');
    const rLe = addFormulaRow(sheet, r++, 'Panjang 1 Sisi Kabel Tepi', 'L_tepi', `SQRT(C${rXtepi}^2+C${rHpilar}^2)`, sb.L_tepi, 'm', '√(x_tepi² + h_pilar²)', '#,##0.00');
    const rLtot = addFormulaRow(sheet, r++, 'Total Panjang Kabel Utama', 'L_total', `2*C${rLe}+C${rLt}`, sb.L_total, 'm', '2 × L_tepi + L_tengah', '#,##0.00', true);
    const rAlphaK = addFormulaRow(sheet, r++, 'Sudut Kritis Keseimbangan', 'α_kritis', `DEGREES(ACOS(MIN(1,MAX(0,C${rH}/C${rT}))))`, sb.alpha_kritis, 'derajat', 'arccos(H / T)', '#,##0.00');
    const rStatus = addFormulaRow(
      sheet, r++, 'Status Keseimbangan Pylon', 'Status',
      `IF(OR(ABS(C${rAlpha}-C${rAlphaK})<=5,C${rTstar}<=C${rT}*1.05),"KESEIMBANGAN STABIL (T* <= 1.05T)","CEK SUDUT ANCHORAGE (T* > T)")`,
      sb.isEquilibriumSafe ? 'KESEIMBANGAN STABIL (T* <= 1.05T)' : 'CEK SUDUT ANCHORAGE (T* > T)',
      '-', 'Evaluasi T* vs T pada puncak pylon', null, true
    );

    embedPng(workbook, sheet, sbImg, 'Gambar 4.1 Skema Kabel Parabolik & Backstay Jembatan Gantung', 'G', 'J', 4, 6.05, 4.1, 560, 320);

    return { rH, rT, rTstar, rDt, rDe, rLtot, rStatus };
  }

  // ==========================================================
  // SHEET 6: BEBAN GEMPA STATIK EKUIVALEN (SNI 1726:2019)
  // ==========================================================
  function buildSeismicSheet(workbook, se, seImg) {
    const sheet = workbook.addWorksheet('5. Beban Gempa', { views: [{ showGridLines: true }] });
    sheet.columns = [
      { width: 34 }, { width: 14 }, { width: 18 }, { width: 16 }, { width: 16 },
      { width: 16 }, { width: 18 }, { width: 4 }, { width: 20 }, { width: 20 }
    ];

    addBanner(sheet, 'MODUL 5: ANALISIS BEBAN GEMPA STATIK EKUIVALEN (SNI 1726:2019)', 'Biru = Sel Input (Editable) | Hijau = Sel Formula Link Otomatis Excel', 'G');

    let r = 4;
    r = addSectionRow(sheet, r, 'A. PARAMETER INPUT SEISMIK & GEOMETRI GEDUNG', 'E');
    r = addTableHeader(sheet, r, ['Parameter', 'Simbol', 'Nilai', 'Satuan', 'Keterangan']);

    addInputRow(sheet, r++, 'Kelas Situs Tanah', 'Situs', se.site, '-', 'SA, SB, SC, SD, atau SE');
    const rSs = addInputRow(sheet, r++, 'Percepatan Batuan Dasar (0.2s)', 'Ss', se.Ss, 'g', 'Peta gempa SNI 1726', '0.000');
    const rS1 = addInputRow(sheet, r++, 'Percepatan Batuan Dasar (1.0s)', 'S1', se.S1, 'g', 'Peta gempa SNI 1726', '0.000');
    addInputRow(sheet, r++, 'Kategori Risiko Bangunan', 'Kat.', se.riskCat, '-', 'Kategori I, II, III, atau IV');
    const rIe = addInputRow(sheet, r++, 'Faktor Keutamaan Gempa', 'Ie', se.Ie, '-', 'Tabel 3 SNI 1726:2019', '0.00');
    const rR = addInputRow(sheet, r++, 'Koefisien Modifikasi Respons', 'R', se.R, '-', 'SRPMK = 8.0, SRPMM = 5.0', '0.0');
    const rN = addInputRow(sheet, r++, 'Jumlah Lantai Gedung', 'N', se.N, 'lantai', 'Jumlah tingkat struktur', '#,##0');
    const rHstory = addInputRow(sheet, r++, 'Tinggi Rata-Rata Per Lantai', 'h_lt', se.h_story, 'm', 'Tinggi antar lantai', '0.00');
    const rWtot = addInputRow(sheet, r++, 'Berat Seismik Efektif Total', 'W', se.W_total, 'kN', 'Total berat gedung', '#,##0.0');
    const rFa = addInputRow(sheet, r++, 'Koefisien Situs Periode Pendek', 'Fa', se.Fa, '-', 'Tabel 5 SNI 1726:2019', '0.000');
    const rFv = addInputRow(sheet, r++, 'Koefisien Situs Periode 1 Detik', 'Fv', se.Fv, '-', 'Tabel 6 SNI 1726:2019', '0.000');
    const rKDS = addInputRow(sheet, r++, 'Kategori Desain Seismik', 'KDS', `KDS ${se.KDS}`, '-', 'Berdasarkan SDS, SD1 & Kategori Risiko');

    r++;
    r = addSectionRow(sheet, r, 'B. RESPONS SPEKTRA DESAIN & BASE SHEAR V (LINKED FORMULA)', 'E');
    r = addTableHeader(sheet, r, ['Parameter Hitungan', 'Simbol', 'Hasil Formula', 'Satuan', 'Persamaan SNI 1726:2019']);

    const rHn = addFormulaRow(sheet, r++, 'Tinggi Total Bangunan', 'hn', `C${rN}*C${rHstory}`, se.hn, 'm', 'N × h_lt', '#,##0.00');
    const rSMS = addFormulaRow(sheet, r++, 'Spektra Percepatan MCER Pendek', 'SMS', `C${rFa}*C${rSs}`, se.Fa * se.Ss, 'g', 'Fa × Ss', '0.000');
    const rSM1 = addFormulaRow(sheet, r++, 'Spektra Percepatan MCER 1s', 'SM1', `C${rFv}*C${rS1}`, se.Fv * se.S1, 'g', 'Fv × S1', '0.000');
    const rSDS = addFormulaRow(sheet, r++, 'Spektra Percepatan Desain Pendek', 'SDS', `(2/3)*C${rSMS}`, se.SDS, 'g', '(2/3) × SMS', '0.000', true);
    const rSD1 = addFormulaRow(sheet, r++, 'Spektra Percepatan Desain 1s', 'SD1', `(2/3)*C${rSM1}`, se.SD1, 'g', '(2/3) × SM1', '0.000', true);
    const rTa = addFormulaRow(sheet, r++, 'Periode Fundamental Pendekatan', 'Ta', `0.0466*C${rHn}^0.9`, se.Ta, 'detik', '0.0466 × hn^0.9', '0.000', true);
    const rCsCalc = addFormulaRow(sheet, r++, 'Koefisien Respons Cs Teoritis', 'Cs', `C${rSDS}/(C${rR}/C${rIe})`, se.SDS / (se.R / se.Ie), '-', 'SDS / (R / Ie)', '0.0000');
    const rCsMax = addFormulaRow(sheet, r++, 'Batas Atas Koefisien Cs', 'Cs,max', `C${rSD1}/(C${rTa}*(C${rR}/C${rIe}))`, se.SD1 / (se.Ta * (se.R / se.Ie)), '-', 'SD1 / [Ta × (R / Ie)]', '0.0000');
    const rCsMin = addFormulaRow(sheet, r++, 'Batas Bawah Koefisien Cs', 'Cs,min', `MAX(0.044*C${rSDS}*C${rIe},0.01)`, Math.max(0.044 * se.SDS * se.Ie, 0.01), '-', 'max(0.044·SDS·Ie, 0.01)', '0.0000');
    const rCsUsed = addFormulaRow(sheet, r++, 'Koefisien Respons Cs Terpakai', 'Cs_pakai', `MAX(C${rCsMin},MIN(C${rCsCalc},C${rCsMax}))`, se.CsUsed, '-', 'Dibatasi [Cs,min ; Cs,max]', '0.0000', true);
    const rVbase = addFormulaRow(sheet, r++, 'Gaya Geser Dasar Seismik Total', 'V', `C${rCsUsed}*C${rWtot}`, se.Vbase, 'kN', 'Cs_pakai × W', '#,##0.00', true);
    const rK = addFormulaRow(sheet, r++, 'Eksponen Distribusi Vertikal', 'k', `IF(C${rTa}<=0.5,1,IF(C${rTa}>=2.5,2,1+(C${rTa}-0.5)/2))`, se.k, '-', 'k = 1 (Ta≤0.5s) s.d. 2 (Ta≥2.5s)', '0.000');

    r++;
    r = addSectionRow(sheet, r, 'C. DISTRIBUSI VERTIKAL GAYA GEMPA PER LANTAI (Fx & Vx - LINKED FORMULA)', 'G');
    r = addTableHeader(sheet, r, ['Lantai', 'Elevasi hx (m)', 'Berat wx (kN)', 'wx × hx^k', 'Rasio Cvx', 'Gaya Lateral Fx (kN)', 'Geser Tingkat Vx (kN)']);

    const firstStoryRow = r;
    const stories = se.storyData || [];
    const lastStoryRow = firstStoryRow + Math.max(0, stories.length - 1);

    stories.forEach(st => {
      const row = sheet.getRow(r);
      row.getCell(1).value = st.floor;
      row.getCell(2).value = { formula: `A${r}*$C$${rHstory}`, result: safeNum(st.hi) };
      row.getCell(3).value = { formula: `$C$${rWtot}/$C$${rN}`, result: safeNum(st.w_story) };
      row.getCell(4).value = { formula: `C${r}*(B${r}^$C$${rK})`, result: safeNum(st.w_hk) };
      row.getCell(5).value = { formula: `D${r}/SUM($D$${firstStoryRow}:$D$${lastStoryRow})`, result: safeNum(st.Cvx) };
      row.getCell(6).value = { formula: `E${r}*$C$${rVbase}`, result: safeNum(st.Fx) };
      row.getCell(7).value = { formula: `SUM(F${r}:$F$${lastStoryRow})`, result: safeNum(st.Vx) };

      for (let col = 1; col <= 7; col++) {
        const cell = row.getCell(col);
        cell.border = THIN_BORDER;
        cell.font = col === 1 ? FONTS.regular : FONTS.formula;
        cell.fill = col === 1 ? FILLS.zebra : FILLS.formula;
        cell.alignment = { vertical: 'middle', horizontal: col === 1 ? 'center' : 'right' };
        if (col === 5) cell.numFmt = '0.00%';
        else if (col >= 2) cell.numFmt = '#,##0.00';
      }
      row.height = 18;
      r++;
    });

    embedPng(workbook, sheet, seImg, 'Gambar 5.1 Distribusi Gaya Gempa Lateral Per Lantai (Fx)', 'I', 'J', 4, 8.05, 4.1, 410, 360);

    return { rSDS, rSD1, rTa, rCsUsed, rVbase, rKDS };
  }

  // ==========================================================
  // SHEET 1: RINGKASAN & AUDIT (CROSS-SHEET FORMULA LINKS)
  // ==========================================================
  function buildSummarySheet(sheet, meta, refs) {
    sheet.views = [{ showGridLines: true }];
    sheet.columns = [
      { width: 28 }, { width: 32 }, { width: 24 }, { width: 14 }, { width: 36 }
    ];

    addBanner(sheet, 'CIVILSTRUCT PRO ENTERPRISE — RINGKASAN EKSEKUTIF & LINK ANTAR MODUL', 'Seluruh nilai pada ringkasan ini terhubung langsung (Cross-Sheet Link) ke Sheet 1 s.d. Sheet 5', 'E');

    let r = 4;
    r = addSectionRow(sheet, r, 'METADATA DOKUMEN PERHITUNGAN STRUKTUR', 'E');
    const metaRows = [
      ['Nama Proyek / Struktur', meta.proj],
      ['Nomor Dokumen', meta.docNo],
      ['Structural Engineer', meta.eng],
      ['Tanggal Ekspor', meta.dateStr],
      ['Standar Acuan', 'SNI 2847:2019 • SNI 1725:2016 • SNI 1726:2019 • Jembatan UNTIDAR']
    ];
    metaRows.forEach(([k, v]) => {
      const row = sheet.getRow(r);
      row.getCell(1).value = k;
      row.getCell(1).font = FONTS.header;
      row.getCell(1).fill = FILLS.zebra;
      row.getCell(1).border = THIN_BORDER;
      sheet.mergeCells(`B${r}:E${r}`);
      row.getCell(2).value = v;
      row.getCell(2).font = FONTS.regular;
      for (let c = 2; c <= 5; c++) row.getCell(c).border = THIN_BORDER;
      row.height = 19;
      r++;
    });

    r++;
    const legendRow = sheet.getRow(r);
    legendRow.getCell(1).value = 'Keterangan Warna Sel:';
    legendRow.getCell(1).font = FONTS.header;
    legendRow.getCell(2).value = 'Sel Biru = Input Parameter (Ubah di sheet modul)';
    legendRow.getCell(2).fill = FILLS.input;
    legendRow.getCell(2).font = FONTS.input;
    legendRow.getCell(2).border = THIN_BORDER;
    sheet.mergeCells(`C${r}:E${r}`);
    legendRow.getCell(3).value = 'Sel Hijau = Rumus Otomatis & Link Antar Sheet (Otomatis Update)';
    legendRow.getCell(3).fill = FILLS.formula;
    legendRow.getCell(3).font = FONTS.formula;
    for (let c = 3; c <= 5; c++) legendRow.getCell(c).border = THIN_BORDER;
    legendRow.height = 20;
    r += 2;

    r = addSectionRow(sheet, r, 'REKAPITULASI HASIL ANALISIS LINTAS MODUL (CROSS-SHEET LINKS)', 'E');
    r = addTableHeader(sheet, r, ['Modul Struktur', 'Parameter Kunci', 'Nilai Link Otomatis', 'Satuan', 'Referensi Sel Sumber']);

    const { bc, bcRef, br, brRef, cs, csRef, sb, sbRef, se, seRef } = refs;
    const summaryLinks = [
      ['1. Balok & Kolom (SNI 2847)', 'Kapasitas Lentur Desain (φMn)', `'1. Balok & Kolom'!C${bcRef.rPhiMn}`, bc.phiMn, 'kNm', `='1. Balok & Kolom'!C${bcRef.rPhiMn}`, '#,##0.00'],
      ['1. Balok & Kolom (SNI 2847)', 'Kapasitas Geser Desain (φVn)', `'1. Balok & Kolom'!C${bcRef.rPhiVn}`, bc.phiVn, 'kN', `='1. Balok & Kolom'!C${bcRef.rPhiVn}`, '#,##0.00'],
      ['1. Balok & Kolom (SNI 2847)', 'Rasio D/C Lentur', `'1. Balok & Kolom'!C${bcRef.rDcFlex}`, bc.flexureRatio, '%', `='1. Balok & Kolom'!C${bcRef.rDcFlex}`, '0.0%'],
      ['1. Balok & Kolom (SNI 2847)', 'Rasio D/C Geser', `'1. Balok & Kolom'!C${bcRef.rDcShear}`, bc.shearRatio, '%', `='1. Balok & Kolom'!C${bcRef.rDcShear}`, '0.0%'],
      ['1. Balok & Kolom (SNI 2847)', 'Status Kelayakan', `'1. Balok & Kolom'!C${bcRef.rStatus}`, bc.isSafe ? 'AMAN (LENTUR & GESER OKE)' : 'TIDAK AMAN (OVERLOAD)', '-', `='1. Balok & Kolom'!C${bcRef.rStatus}`, null],

      ['2. Gelagar Jembatan (SNI 1725)', 'Momen Maksimum Kuat I (Mu)', `'2. Gelagar Jembatan'!C${brRef.rMu}`, br.Mu, 'kNm', `='2. Gelagar Jembatan'!C${brRef.rMu}`, '#,##0.00'],
      ['2. Gelagar Jembatan (SNI 1725)', 'Geser Maksimum Kuat I (Vu)', `'2. Gelagar Jembatan'!C${brRef.rVu}`, br.Vu, 'kN', `='2. Gelagar Jembatan'!C${brRef.rVu}`, '#,##0.00'],
      ['2. Gelagar Jembatan (SNI 1725)', 'Lendutan Midspan Layan (δmax)', `'2. Gelagar Jembatan'!C${brRef.rDeltaMax}`, br.delta_max, 'mm', `='2. Gelagar Jembatan'!C${brRef.rDeltaMax}`, '#,##0.00'],
      ['2. Gelagar Jembatan (SNI 1725)', 'Batas Lendutan Izin (δijin)', `'2. Gelagar Jembatan'!C${brRef.rDeltaIjin}`, br.delta_ijin, 'mm', `='2. Gelagar Jembatan'!C${brRef.rDeltaIjin}`, '#,##0.00'],
      ['2. Gelagar Jembatan (SNI 1725)', 'Status Lendutan', `'2. Gelagar Jembatan'!C${brRef.rStatus}`, br.isCompliant ? 'MEMENUHI SYARAT (L/800)' : 'MELEBIHI BATAS LENDUTAN', '-', `='2. Gelagar Jembatan'!C${brRef.rStatus}`, null],

      ['3. Kabel Pancang (UNTIDAR)', 'Kapasitas 1 Kabel (P_kabel)', `'3. Kabel Pancang'!C${csRef.rPkabel}`, cs.P_kabel, 'kN', `='3. Kabel Pancang'!C${csRef.rPkabel}`, '#,##0.00'],
      ['3. Kabel Pancang (UNTIDAR)', 'Tinggi Pylon (H_pilar)', `'3. Kabel Pancang'!C${csRef.rHpilar}`, cs.H_pilar, 'm', `='3. Kabel Pancang'!C${csRef.rHpilar}`, '#,##0.00'],
      ['3. Kabel Pancang (UNTIDAR)', 'Total Panjang Kabel 4 Sisi', `'3. Kabel Pancang'!C${csRef.rTot4}`, cs.totalLen4Sides, 'm', `='3. Kabel Pancang'!C${csRef.rTot4}`, '#,##0.00'],
      ['3. Kabel Pancang (UNTIDAR)', 'Estimasi Berat Baja Kabel', `'3. Kabel Pancang'!C${csRef.rTon}`, cs.steelWeightTon, 'ton', `='3. Kabel Pancang'!C${csRef.rTon}`, '#,##0.00'],

      ['4. Jembatan Gantung (UNTIDAR)', 'Gaya Horizontal Kabel (H)', `'4. Jembatan Gantung'!C${sbRef.rH}`, sb.H, 'kN', `='4. Jembatan Gantung'!C${sbRef.rH}`, '#,##0.00'],
      ['4. Jembatan Gantung (UNTIDAR)', 'Gaya Tarik Kabel Tengah (T)', `'4. Jembatan Gantung'!C${sbRef.rT}`, sb.T, 'kN', `='4. Jembatan Gantung'!C${sbRef.rT}`, '#,##0.00'],
      ['4. Jembatan Gantung (UNTIDAR)', 'Gaya Tarik Kabel Tepi (T*)', `'4. Jembatan Gantung'!C${sbRef.rTstar}`, sb.T_star, 'kN', `='4. Jembatan Gantung'!C${sbRef.rTstar}`, '#,##0.00'],
      ['4. Jembatan Gantung (UNTIDAR)', 'Diameter Kabel Tengah / Tepi', `'4. Jembatan Gantung'!C${sbRef.rDt}&" mm / "&'4. Jembatan Gantung'!C${sbRef.rDe}&" mm"`, `${sb.d_tengah} mm / ${sb.d_tepi} mm`, 'mm', `='4. Jembatan Gantung'!C${sbRef.rDt} & C${sbRef.rDe}`, null],
      ['4. Jembatan Gantung (UNTIDAR)', 'Total Panjang Kabel (L_total)', `'4. Jembatan Gantung'!C${sbRef.rLtot}`, sb.L_total, 'm', `='4. Jembatan Gantung'!C${sbRef.rLtot}`, '#,##0.00'],
      ['4. Jembatan Gantung (UNTIDAR)', 'Status Keseimbangan Pylon', `'4. Jembatan Gantung'!C${sbRef.rStatus}`, sb.isEquilibriumSafe ? 'KESEIMBANGAN STABIL (T* <= 1.05T)' : 'CEK SUDUT ANCHORAGE (T* > T)', '-', `='4. Jembatan Gantung'!C${sbRef.rStatus}`, null],

      ['5. Beban Gempa (SNI 1726)', 'Kategori Desain Seismik', `'5. Beban Gempa'!C${seRef.rKDS}`, `KDS ${se.KDS}`, '-', `='5. Beban Gempa'!C${seRef.rKDS}`, null],
      ['5. Beban Gempa (SNI 1726)', 'Spektra Desain Pendek (SDS)', `'5. Beban Gempa'!C${seRef.rSDS}`, se.SDS, 'g', `='5. Beban Gempa'!C${seRef.rSDS}`, '0.000'],
      ['5. Beban Gempa (SNI 1726)', 'Spektra Desain 1 Detik (SD1)', `'5. Beban Gempa'!C${seRef.rSD1}`, se.SD1, 'g', `='5. Beban Gempa'!C${seRef.rSD1}`, '0.000'],
      ['5. Beban Gempa (SNI 1726)', 'Koefisien Respons Cs Terpakai', `'5. Beban Gempa'!C${seRef.rCsUsed}`, se.CsUsed, '-', `='5. Beban Gempa'!C${seRef.rCsUsed}`, '0.0000'],
      ['5. Beban Gempa (SNI 1726)', 'Gaya Geser Dasar Total (V)', `'5. Beban Gempa'!C${seRef.rVbase}`, se.Vbase, 'kN', `='5. Beban Gempa'!C${seRef.rVbase}`, '#,##0.00']
    ];

    summaryLinks.forEach(([mod, param, formula, cached, unit, refNote, fmt]) => {
      const row = sheet.getRow(r);
      row.getCell(1).value = mod;
      row.getCell(2).value = param;
      row.getCell(3).value = { formula, result: typeof cached === 'number' ? safeNum(cached) : cached };
      row.getCell(4).value = unit;
      row.getCell(5).value = refNote;

      for (let c = 1; c <= 5; c++) {
        const cell = row.getCell(c);
        cell.border = THIN_BORDER;
        cell.font = c === 3 ? FONTS.formula : (c === 5 ? FONTS.muted : FONTS.regular);
        cell.fill = c === 3 ? FILLS.keyResult : FILLS.zebra;
        cell.alignment = { vertical: 'middle', horizontal: c === 3 ? 'right' : (c === 4 ? 'center' : 'left') };
      }
      if (typeof cached === 'number' && fmt) row.getCell(3).numFmt = fmt;
      row.height = 19;
      r++;
    });

    return sheet;
  }

  async function buildWorkbook() {
    if (typeof ExcelJS === 'undefined') {
      throw new Error('Library ExcelJS gagal dimuat. Periksa koneksi internet untuk memuat CDN ExcelJS.');
    }

    ensureModulesReady();

    const bc = BeamColumnModule.getResults();
    const br = BridgeEnterpriseModule.getResults();
    const cs = CableStayedModule.getResults();
    const sb = SuspensionBridgeModule.getResults();
    const se = SeismicModule.getResults();

    const images = {
      bcImages: BeamColumnModule.getPrintImages(),
      bridgeImg: BridgeEnterpriseModule.getPrintImage(),
      csImg: CableStayedModule.getPrintImage(),
      sbImg: SuspensionBridgeModule.getPrintImage(),
      seImg: SeismicModule.getPrintImage()
    };

    const meta = {
      proj: document.getElementById('input_proj_name')?.value || 'Analisis Struktur Bangunan & Jembatan',
      docNo: document.getElementById('input_proj_docno')?.value || 'CSP-CALC-SNI-2026-001',
      eng: document.getElementById('input_proj_engineer')?.value || 'Structural Engineer',
      dateStr: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'CivilStruct Pro Enterprise';
    workbook.created = new Date();
    workbook.calcProperties.fullCalcOnLoad = true;

    const summarySheet = workbook.addWorksheet('Ringkasan & Audit');
    const bcRef = buildBeamColumnSheet(workbook, bc, images.bcImages);
    const brRef = buildBridgeSheet(workbook, br, images.bridgeImg);
    const csRef = buildCableStayedSheet(workbook, cs, images.csImg);
    const sbRef = buildSuspensionSheet(workbook, sb, images.sbImg);
    const seRef = buildSeismicSheet(workbook, se, images.seImg);

    buildSummarySheet(summarySheet, meta, {
      bc, bcRef, br, brRef, cs, csRef, sb, sbRef, se, seRef
    });

    return { workbook, meta };
  }

  async function exportWorkbook(triggerBtn) {
    const origHtml = triggerBtn ? triggerBtn.innerHTML : '';
    try {
      if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Menyiapkan Excel...</span>';
      }

      const { workbook, meta } = await buildWorkbook();
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const safeDoc = (meta.docNo || 'CivilStruct-Pro').replace(/[^a-zA-Z0-9_-]/g, '_');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeDoc}_Perhitungan_Link_Gambar.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      console.error('Excel export failed:', err);
      alert('Gagal mengekspor Excel: ' + (err?.message || err));
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.innerHTML = origHtml;
      }
    }
  }

  function init() {
    const btnMain = document.getElementById('btnExportExcel');
    const btnAudit = document.getElementById('btnExportExcelAudit');
    if (btnMain) btnMain.addEventListener('click', () => exportWorkbook(btnMain));
    if (btnAudit) btnAudit.addEventListener('click', () => exportWorkbook(btnAudit));
  }

  return { init, buildWorkbook, exportWorkbook };
})();
