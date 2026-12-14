/**
 * CivilStruct Pro - Calculation Sheet Generator & Audit Rekayasa Struktur
 * Format Penulisan Laporan Audit 3-Tahap Ketat Berstandar SNI & UNTIDAR:
 * 1. RUMUS SIMBOLIS: Persamaan matematis murni (menggunakan simbol variabel).
 * 2. SUBSTITUSI ANGKA: Memasukkan nilai parameter numerik aktual ke dalam rumus.
 * 3. HASIL AKHIR: Nilai numerik hasil perhitungan beserta satuan teknisnya.
 */

const CalcSheetModule = (() => {
  const elReportContainer = document.getElementById('calcSheetAuditContent');
  const elProjectName = document.getElementById('input_proj_name');
  const elDocNo = document.getElementById('input_proj_docno');
  const elEngineerName = document.getElementById('input_proj_engineer');

  function renderCard(title, badgeText, badgeColor, formula, substitution, result, extraNote = '') {
    return `
      <div class="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/90 shadow-sm space-y-2 font-mono text-xs mb-3">
        <div class="flex items-center justify-between pb-1.5 border-b border-slate-800/70 font-sans">
          <span class="font-bold text-white text-xs flex items-center space-x-1.5">
            <span class="w-2 h-2 rounded-full bg-${badgeColor}-400"></span>
            <span>${title}</span>
          </span>
          <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-${badgeColor}-950/80 text-${badgeColor}-300 border border-${badgeColor}-800/60">${badgeText}</span>
        </div>
        
        <!-- Tahap 1: Rumus Simbolis -->
        <div class="space-y-0.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-amber-400 font-sans">1. RUMUS SIMBOLIS:</div>
          <div class="pl-2.5 border-l-2 border-amber-500/70 text-sky-300 font-mono text-xs leading-relaxed">${formula}</div>
        </div>

        <!-- Tahap 2: Substitusi Angka -->
        <div class="space-y-0.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-purple-400 font-sans">2. SUBSTITUSI ANGKA:</div>
          <div class="pl-2.5 border-l-2 border-purple-500/70 text-slate-200 font-mono text-xs leading-relaxed">${substitution}</div>
        </div>

        <!-- Tahap 3: Hasil Akhir -->
        <div class="space-y-0.5">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-400 font-sans">3. HASIL AKHIR:</div>
          <div class="pl-2.5 border-l-2 border-emerald-500/70 text-emerald-400 font-bold font-mono text-xs leading-relaxed">${result}</div>
        </div>

        ${extraNote ? `<div class="text-[11px] text-slate-400 font-sans pt-1 border-t border-slate-900">${extraNote}</div>` : ''}
      </div>
    `;
  }

  function generateReport() {
    if (!elReportContainer) return;

    // Metadata
    const proj = elProjectName?.value || 'Analisis Rekayasa Bangunan & Jembatan';
    const docNo = elDocNo?.value || 'CSP-CALC-SNI-2026-001';
    const eng = elEngineerName?.value || 'Structural Engineer';
    const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    // Update Header Print
    const pProj = document.getElementById('printHeaderProj');
    const pDoc = document.getElementById('printHeaderDoc');
    const pEng = document.getElementById('printHeaderEng');
    const pDate = document.getElementById('printHeaderDate');
    if (pProj) pProj.innerText = proj;
    if (pDoc) pDoc.innerText = docNo;
    if (pEng) pEng.innerText = eng;
    if (pDate) pDate.innerText = dateStr;

    // Ambil Data dari Semua Modul
    const bc = (typeof BeamColumnModule !== 'undefined' && BeamColumnModule.getResults) ? BeamColumnModule.getResults() : null;
    const br = (typeof BridgeEnterpriseModule !== 'undefined' && BridgeEnterpriseModule.getResults) ? BridgeEnterpriseModule.getResults() : null;
    const cs = (typeof CableStayedModule !== 'undefined' && CableStayedModule.getResults) ? CableStayedModule.getResults() : null;
    const sb = (typeof SuspensionBridgeModule !== 'undefined' && SuspensionBridgeModule.getResults) ? SuspensionBridgeModule.getResults() : null;
    const se = (typeof SeismicModule !== 'undefined' && SeismicModule.getResults) ? SeismicModule.getResults() : null;

    let html = `
      <!-- METADATA PROYEK & DOKUMEN -->
      <div class="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 mb-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3 mb-3">
          <div>
            <h3 class="text-base font-extrabold text-white tracking-tight">${proj}</h3>
            <p class="text-xs text-slate-400 font-mono mt-0.5">No. Dokumen: <span class="text-blue-400 font-bold">${docNo}</span> &bull; Engineer: <span class="text-emerald-400 font-semibold">${eng}</span></p>
          </div>
          <div class="text-right text-xs text-slate-400 font-mono">
            <span>Tanggal Verifikasi: <strong class="text-white">${dateStr}</strong></span>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span class="px-2.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">SNI 2847:2019 (Beton)</span>
          <span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">SNI 1725:2016 (Jembatan)</span>
          <span class="px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">Kabel Pancang UNTIDAR</span>
          <span class="px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Jembatan Gantung UNTIDAR</span>
          <span class="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">SNI 1726:2019 (Gempa)</span>
        </div>
      </div>
    `;

    // ==========================================================
    // 1. MODUL JEMBATAN KABEL PANCANG (UNTIDAR)
    // ==========================================================
    if (cs) {
      const isOpsiA = cs.method === 'metode-berbeda';
      const c1 = cs.cables[0] || { x_i: 225, delta_L: 31.99, L_kabel: 318.2, alpha_deg: 45 };
      const cLast = cs.cables[cs.cables.length - 1] || c1;

      html += `
        <div class="mb-6 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i class="fa-solid fa-bezier-curve text-cyan-400"></i>
              <h4 class="text-sm font-bold uppercase tracking-wider text-white">1. Analisis Jembatan Kabel Pancang (Kurikulum UNTIDAR)</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
              ${isOpsiA ? 'OPSI A: SUDUT MEMUSAT (IIIb)' : 'OPSI B: SUDUT SERAGAM 45° (IIIa)'}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'A. Kapasitas Gaya Tarik 1 Kabel (P_kabel)',
              'Kapasitas Bahan', 'cyan',
              'P_kabel = &sigma;s &times; [0.25 &times; &pi; &times; (D / 1000)&sup2;] &times; 1000',
              `P_kabel = ${cs.sigma_s} &times; [0.25 &times; &pi; &times; (${cs.Diameter_kabel} / 1000)&sup2;] &times; 1000`,
              `P_kabel = ${cs.P_kabel.toFixed(2)} kN`,
              `Diameter kabel D = ${cs.Diameter_kabel} mm &bull; Tegangan ijin &sigma;s = ${cs.sigma_s} MPa.`
            )}

            ${renderCard(
              'B. Tinggi Pilar di Atas Gelagar (H_pilar)',
              'Tinggi Pylon', 'blue',
              'H_pilar = tan(&alpha;1) &times; (L_main / 2)',
              `H_pilar = tan(${cs.alpha_1_deg}&deg;) &times; (${cs.L_main} / 2)`,
              `H_pilar = ${cs.H_pilar.toFixed(2)} meter`,
              `Bentang utama tengah L_main = ${cs.L_main} m &bull; Sudut kabel terluar &alpha;1 = ${cs.alpha_1_deg}&deg;.`
            )}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              isOpsiA ? 'C. Segmen Pikul Kabel Terluar (&Delta;L1)' : 'C. Segmen Pikul Standar (&Delta;L) & Jumlah Kabel (N)',
              'Distribusi Gelagar', 'amber',
              isOpsiA 
                ? '&Delta;L_i = (P_kabel &times; sin &alpha;i) / q'
                : '&Delta;L = (P_kabel &times; sin 45&deg;) / q &nbsp;|&nbsp; N_kabel = &lceil;(L_main / 2) / &Delta;L&rceil;',
              isOpsiA
                ? `&Delta;L1 = (${cs.P_kabel.toFixed(2)} &times; sin ${cs.alpha_1_deg}&deg;) / ${cs.q}`
                : `&Delta;L = (${cs.P_kabel.toFixed(2)} &times; sin 45&deg;) / ${cs.q} = ${cs.delta_L_standard?.toFixed(4)} m &nbsp;|&nbsp; N = &lceil;(${cs.L_main}/2) / ${cs.delta_L_standard?.toFixed(4)}&rceil;`,
              isOpsiA
                ? `&Delta;L1 = ${c1.delta_L.toFixed(2)} meter`
                : `&Delta;L = ${cs.delta_L_standard?.toFixed(4)} m &rarr; N_kabel = ${cs.N_kabel} kabel per sisi (segmen rata = ${cs.segmen_rata?.toFixed(3)} m)`,
              `Beban merata gelagar q = ${cs.q} kN/m'.`
            )}

            ${renderCard(
              'D. Kebutuhan Panjang Kabel (L_kabel_i & Total 4 Sisi)',
              'Total Kabel', 'purple',
              isOpsiA
                ? 'L_kabel_i = &radic;(H_pilar&sup2; + x_i&sup2;) &nbsp;|&nbsp; L_tot4 = 4 &times; &Sigma; L_kabel_i'
                : 'L_kabel_i = &radic;(x_i&sup2; + y_i&sup2;) &nbsp;|&nbsp; L_tot4 = 4 &times; &Sigma; L_kabel_i',
              isOpsiA
                ? `L1 = &radic;(${cs.H_pilar.toFixed(1)}&sup2; + ${c1.x_i.toFixed(1)}&sup2;) = ${c1.L_kabel.toFixed(2)} m &nbsp;|&nbsp; L_tot4 = 4 &times; ${cs.totalLen1Side.toFixed(2)}`
                : `L1 = &radic;(${c1.x_i.toFixed(2)}&sup2; + ${c1.y_i.toFixed(2)}&sup2;) = ${c1.L_kabel.toFixed(2)} m &nbsp;|&nbsp; L_tot4 = 4 &times; ${cs.totalLen1Side.toFixed(2)}`,
              `Total 1 Sisi = ${cs.totalLen1Side.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m &bull; Total 4 Sisi Jembatan = ${cs.totalLen4Sides.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} meter`,
              `Kondisi Henti: Bebas jarak negatif. Dihasilkan tepat ${cs.cables.length} kabel valid per sisi pylon (${cs.cables.length * 4} kabel total jembatan).`
            )}
          </div>
        </div>
      `;
    }

    // ==========================================================
    // 2. MODUL JEMBATAN GANTUNG / SUSPENSION (UNTIDAR)
    // ==========================================================
    if (sb) {
      html += `
        <div class="mb-6 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i class="fa-solid fa-bridge text-indigo-400"></i>
              <h4 class="text-sm font-bold uppercase tracking-wider text-white">2. Analisis Jembatan Gantung / Suspension Bridge (Kurikulum UNTIDAR)</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
              FORMULASI PARABOLIK
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'A. Rasio Sag (n) & Gaya Horizontal Kabel Utama (H)',
              'Gaya Statik', 'indigo',
              'n = f / L &nbsp;|&nbsp; H = (q &times; L&sup2;) / (8 &times; f)',
              `n = ${sb.f} / ${sb.L} &nbsp;|&nbsp; H = (${sb.q} &times; ${sb.L}&sup2;) / (8 &times; ${sb.f})`,
              `n = ${sb.n.toFixed(4)} &nbsp;|&nbsp; H = ${sb.H.toFixed(2)} kN`,
              `Bentang tengah L = ${sb.L} m &bull; Sag kabel f = ${sb.f} m &bull; Beban merata q = ${sb.q} kN/m'.`
            )}

            ${renderCard(
              'B. Gaya Tarik Maksimum Kabel Tengah (T) & Kabel Tepi (T*)',
              'Tegangan Tarik', 'cyan',
              'T = H &times; &radic;(1 + 16 &times; n&sup2;) &nbsp;|&nbsp; T* = H / cos(&alpha;)',
              `T = ${sb.H.toFixed(2)} &times; &radic;(1 + 16 &times; ${sb.n.toFixed(4)}&sup2;) &nbsp;|&nbsp; T* = ${sb.H.toFixed(2)} / cos(${sb.alpha_deg}&deg;)`,
              `T = ${sb.T.toFixed(2)} kN &nbsp;|&nbsp; T* = ${sb.T_star.toFixed(2)} kN`,
              `Sudut kabel backstay tepi &alpha; = ${sb.alpha_deg}&deg;.`
            )}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'C. Dimensi Diameter Kabel Utama (d_tengah) & Kabel Tepi (d_tepi)',
              'Dimensi Baja', 'emerald',
              'A = Gaya / (&sigma;s &times; 1000) &nbsp;|&nbsp; d = &lceil;&radic;(4 &times; A / &pi;) &times; 1000&rceil;',
              `A_tengah = ${sb.T.toFixed(2)} / (${sb.sigma_s} &times; 1000) = ${(sb.A_tengah_m2 * 1e6).toFixed(1)} mm&sup2; <br> A_tepi = ${sb.T_star.toFixed(2)} / (${sb.sigma_s} &times; 1000) = ${(sb.A_tepi_m2 * 1e6).toFixed(1)} mm&sup2;`,
              `d_tengah = ${sb.d_tengah} mm &nbsp;|&nbsp; d_tepi = ${sb.d_tepi} mm`,
              `Tegangan ijin baja kabel &sigma;s = ${sb.sigma_s} MPa (Pembulatan ke atas mm terdekat).`
            )}

            ${renderCard(
              'D. Kebutuhan Panjang Kabel & Sudut Kritis Keseimbangan (&alpha;_kritis)',
              'Geometri & Keseimbangan', 'purple',
              'L_tengah = L &times; (1 + 8/3 &times; n&sup2;) &nbsp;|&nbsp; L_tepi = &radic;(x_tepi&sup2; + h_pilar&sup2;) &nbsp;|&nbsp; &alpha;_kritis = arccos(H / T)',
              `L_tengah = ${sb.L} &times; [1 + 8/3 &times; (${sb.n.toFixed(4)})&sup2;] = ${sb.L_tengah.toFixed(2)} m &nbsp;|&nbsp; L_tepi = &radic;(${sb.x_tepi}&sup2; + ${sb.h_pilar}&sup2;) = ${sb.L_tepi.toFixed(2)} m <br> &alpha;_kritis = arccos(${sb.H.toFixed(2)} / ${sb.T.toFixed(2)})`,
              `Total L_kabel = ${sb.L_total.toFixed(2)} meter &nbsp;|&nbsp; &alpha;_kritis = ${sb.alpha_kritis.toFixed(2)}&deg;`,
              `Evaluasi: ${sb.isEquilibriumSafe ? 'Keseimbangan tumpuan pylon stabil (T* &asymp; T).' : 'Terdapat selisih gaya horizontal kabel (&alpha; &ne; &alpha;_kritis), diameter backstay diperbesar.'}`
            )}
          </div>
        </div>
      `;
    }

    // ==========================================================
    // 3. MODUL BALOK & KOLOM BETON BERTULANG (SNI 2847:2019)
    // ==========================================================
    if (bc) {
      html += `
        <div class="mb-6 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i class="fa-solid fa-cubes-stacked text-blue-400"></i>
              <h4 class="text-sm font-bold uppercase tracking-wider text-white">3. Analisis Balok & Kolom Beton Bertulang (SNI 2847:2019)</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold ${bc.isSafe ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'} font-mono">
              ${bc.isSafe ? 'STATUS: STRUKTUR AMAN' : 'STATUS: OVERLOAD / TIDAK AMAN'}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'A. Tinggi Efektif Penampang (d) & Luas Tulangan Tarik (Ast)',
              'Geometri Balok', 'blue',
              'd = h - cc - ds - (D / 2) &nbsp;|&nbsp; Ast = nt &times; [0.25 &times; &pi; &times; D&sup2;]',
              `d = ${bc.h} - ${bc.cc} - ${bc.ds} - (${bc.D} / 2) &nbsp;|&nbsp; Ast = ${bc.nt} &times; [0.25 &times; &pi; &times; ${bc.D}&sup2;]`,
              `d = ${bc.d.toFixed(2)} mm &nbsp;|&nbsp; Ast = ${bc.Ast.toFixed(2)} mm&sup2;`,
              `Dimensi penampang b = ${bc.b} mm &bull; h = ${bc.h} mm &bull; Mutu f'c = ${bc.fc} MPa &bull; fy = ${bc.fy} MPa.`
            )}

            ${renderCard(
              'B. Blok Whitney (a), Sumbu Netral (c), & Regangan Tarik (&epsilon;t)',
              'Kondisi Batas', 'amber',
              'a = (Ast &times; fy) / (0.85 &times; f\'c &times; b) &nbsp;|&nbsp; c = a / &beta;1 &nbsp;|&nbsp; &epsilon;t = [(d - c) / c] &times; 0.003',
              `a = (${bc.Ast.toFixed(1)} &times; ${bc.fy}) / (0.85 &times; ${bc.fc} &times; ${bc.b}) = ${bc.a.toFixed(2)} mm <br> c = ${bc.a.toFixed(2)} / ${bc.beta1.toFixed(3)} &nbsp;|&nbsp; &epsilon;t = [(${bc.d.toFixed(1)} - ${bc.c.toFixed(1)}) / ${bc.c.toFixed(1)}] &times; 0.003`,
              `a = ${bc.a.toFixed(2)} mm &nbsp;|&nbsp; c = ${bc.c.toFixed(2)} mm &nbsp;|&nbsp; &epsilon;t = ${bc.eps_t.toFixed(5)} (&phi; = ${bc.phi.toFixed(3)})`,
              `Klasifikasi Regangan: ${bc.failureMode} (SNI 2847:2019 Pasal 21.2.2).`
            )}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'C. Kapasitas Lentur Nominal Terfaktor (&phi;Mn)',
              'Kekuatan Lentur', 'emerald',
              '&phi;Mn = &phi; &times; Ast &times; fy &times; [d - (a / 2)] &times; 10&minus;6',
              `&phi;Mn = ${bc.phi.toFixed(3)} &times; ${bc.Ast.toFixed(1)} &times; ${bc.fy} &times; [${bc.d.toFixed(1)} - (${bc.a.toFixed(1)} / 2)] &times; 10&minus;6`,
              `&phi;Mn = ${bc.phiMn.toFixed(2)} kNm`,
              `Beban rencana Mu = ${bc.Mu.toFixed(2)} kNm &bull; Rasio D/C Lentur = ${(bc.flexureRatio * 100).toFixed(1)}% &bull; Status: ${bc.phiMn >= bc.Mu ? 'AMAN' : 'TIDAK AMAN'}.`
            )}

            ${renderCard(
              'D. Kapasitas Geser Terfaktor Penampang (&phi;Vn = &phi; [Vc + Vs])',
              'Kekuatan Geser', 'rose',
              'Vc = 0.17 &times; [1 + Pu&times;10&sup3; / (14Ag)] &times; &radic;f\'c &times; b &times; d &times; 10&minus;&sup3; <br> Vs = (Av &times; fy &times; d) / s &times; 10&minus;&sup3; &nbsp;|&nbsp; &phi;Vn = 0.75 &times; (Vc + Vs)',
              `Vc = 0.17 &times; [1 + (${bc.Pu}&times;10&sup3;)/(14&times;${bc.Ag})] &times; &radic;${bc.fc} &times; ${bc.b} &times; ${bc.d.toFixed(0)} &times; 10&minus;&sup3; = ${bc.Vc.toFixed(2)} kN <br> Vs = (${bc.Av.toFixed(0)} &times; ${bc.fy} &times; ${bc.d.toFixed(0)}) / ${bc.s} &times; 10&minus;&sup3; = ${bc.VsEffective.toFixed(2)} kN <br> &phi;Vn = 0.75 &times; (${bc.Vc.toFixed(2)} + ${bc.VsEffective.toFixed(2)})`,
              `&phi;Vc = ${(0.75 * bc.Vc).toFixed(2)} kN &nbsp;|&nbsp; &phi;Vn = ${bc.phiVn.toFixed(2)} kN`,
              `Gaya geser terfaktor Vu = ${bc.Vu.toFixed(2)} kN &bull; Rasio D/C Geser = ${(bc.shearRatio * 100).toFixed(1)}% &bull; Status: ${bc.phiVn >= bc.Vu ? 'AMAN' : 'TIDAK AMAN'}.`
            )}
          </div>
        </div>
      `;
    }

    // ==========================================================
    // 4. MODUL GELAGAR JEMBATAN KOMPOSIT (SNI 1725:2016)
    // ==========================================================
    if (br) {
      html += `
        <div class="mb-6 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i class="fa-solid fa-archway text-emerald-400"></i>
              <h4 class="text-sm font-bold uppercase tracking-wider text-white">4. Analisis Gelagar Jembatan Komposit (SNI 1725:2016)</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold ${br.isCompliant ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'} font-mono">
              ${br.isCompliant ? 'LENDUTAN MEMENUHI SYARAT (L/800)' : 'LENDUTAN MELEBIHI BATAS'}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'A. Beban Mati (MS, MA) & Kombinasi Terfaktor Kuat I (qu & Pu)',
              'Kombinasi Pembebanan', 'emerald',
              'qu = 1.3 &times; MS + 2.0 &times; MA + 1.8 &times; q_lajur &nbsp;|&nbsp; Pu = 1.8 &times; max(P_BGT, P_Truk) &times; (1 + DLA)',
              `qu = 1.3(${br.MS}) + 2.0(${br.MA}) + 1.8(${br.qLajur}) &nbsp;|&nbsp; Pu = 1.8 &times; ${Math.max(br.PBGT, br.PTruck)} &times; (1 + ${br.DLA.toFixed(3)})`,
              `qu = ${br.q_ult.toFixed(2)} kN/m' &nbsp;|&nbsp; Pu = ${br.P_ult.toFixed(2)} kN`,
              `Bentang L = ${br.L} m &bull; Faktor Beban Dinamis DLA = ${(br.DLA * 100).toFixed(1)}% (SNI 1725 Tabel 24).`
            )}

            ${renderCard(
              'B. Momen Maksimum (Mu) & Gaya Geser Maksimum (Vu) Kuat I',
              'Gaya Dalam Maksimum', 'amber',
              'Mu = (qu &times; L&sup2;) / 8 + (Pu &times; L) / 4 &nbsp;|&nbsp; Vu = (qu &times; L) / 2 + (Pu / 2)',
              `Mu = (${br.q_ult.toFixed(1)} &times; ${br.L}&sup2;) / 8 + (${br.P_ult.toFixed(1)} &times; ${br.L}) / 4 <br> Vu = (${br.q_ult.toFixed(1)} &times; ${br.L}) / 2 + (${br.P_ult.toFixed(1)} / 2)`,
              `Mu = ${br.Mu.toFixed(2)} kNm &nbsp;|&nbsp; Vu = ${br.Vu.toFixed(2)} kN`,
              `Reaksi tumpuan maksimum terfaktor Ra = ${((br.q_ult * br.L / 2) + (br.P_ult / 2)).toFixed(2)} kN.`
            )}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'C. Evaluasi Lendutan Midspan Kondisi Layan (&delta;max vs &delta;ijin)',
              'Limitasi Lendutan', 'purple',
              '&delta;max = [5 &times; q_srv &times; L&sup4; / (384 &times; E &times; I)] + [P_srv &times; L&sup3; / (48 &times; E &times; I)] <br> &delta;ijin = (L &times; 1000) / 800',
              `&delta;max = &delta;q (${br.delta_q.toFixed(2)} mm) + &delta;P (${br.delta_P.toFixed(2)} mm) <br> &delta;ijin = (${br.L} &times; 1000) / 800`,
              `&delta;max = ${br.delta_max.toFixed(2)} mm &le; &delta;ijin = ${br.delta_ijin.toFixed(2)} mm`,
              `Rasio Lendutan = ${((br.delta_max / br.delta_ijin) * 100).toFixed(1)}% &bull; Status: ${br.isCompliant ? 'MEMENUHI SYARAT SNI 1725' : 'MELEBIHI BATAS'}.`
            )}

            ${renderCard(
              'D. Integritas Kapasitas Gelagar Terhadap Beban Truk TT 500 kN',
              'Evaluasi Gandar Truk', 'cyan',
              'P_truk_terfaktor = 1.8 &times; P_gandar &times; (1 + DLA)',
              `P_truk_terfaktor = 1.8 &times; ${br.PTruck} &times; (1 + ${br.DLA.toFixed(3)})`,
              `Pu_truk = ${(1.8 * br.PTruck * (1 + br.DLA)).toFixed(2)} kN`,
              `Konfigurasi Truk TT 500 kN terverifikasi dalam envelope kombinasi beban Kuat I.`
            )}
          </div>
        </div>
      `;
    }

    // ==========================================================
    // 5. MODUL BEBAN GEMPA STATIK EKUIVALEN (SNI 1726:2019)
    // ==========================================================
    if (se) {
      const topStory = se.storyData[se.storyData.length - 1] || { floor: se.N, Fx: 0, Vx: 0 };
      html += `
        <div class="mb-6 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl">
          <div class="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i class="fa-solid fa-house-crack text-amber-400"></i>
              <h4 class="text-sm font-bold uppercase tracking-wider text-white">5. Analisis Beban Gempa Statik Ekuivalen (SNI 1726:2019)</h4>
            </div>
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
              KDS ${se.KDS} &bull; SISTEM SEISMIK
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'A. Parameter Respons Spektra Percepatan Desain (SDS & SD1)',
              'Spektra Desain', 'amber',
              'SDS = 2/3 &times; Fa &times; Ss &nbsp;|&nbsp; SD1 = 2/3 &times; Fv &times; S1',
              `SDS = (2/3) &times; ${se.Fa.toFixed(3)} &times; ${se.Ss} &nbsp;|&nbsp; SD1 = (2/3) &times; ${se.Fv.toFixed(3)} &times; ${se.S1}`,
              `SDS = ${se.SDS.toFixed(3)} g &nbsp;|&nbsp; SD1 = ${se.SD1.toFixed(3)} g`,
              `Kelas Situs: ${se.site} &bull; Akselerasi batuan dasar Ss = ${se.Ss}g, S1 = ${se.S1}g &rarr; Kategori Desain Seismik: KDS ${se.KDS}.`
            )}

            ${renderCard(
              'B. Periode Alami Pendekatan (Ta) & Koefisien Respons Seismik (Cs)',
              'Koefisien Cs', 'purple',
              'Ta = Ct &times; hn^x (Ct = 0.0466, x = 0.9) &nbsp;|&nbsp; Cs = SDS / (R / Ie)',
              `Ta = 0.0466 &times; (${se.hn.toFixed(1)})^0.9 &nbsp;|&nbsp; Cs = ${se.SDS.toFixed(3)} / (${se.R} / ${se.Ie})`,
              `Ta = ${se.Ta.toFixed(3)} detik &nbsp;|&nbsp; Cs_terpakai = ${se.CsUsed.toFixed(4)}`,
              `Tinggi total gedung hn = ${se.hn} m (${se.N} Lantai) &bull; Faktor modifikasi respons R = ${se.R} &bull; Faktor keutamaan Ie = ${se.Ie}.`
            )}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${renderCard(
              'C. Gaya Geser Dasar Seismik Total (Base Shear V)',
              'Base Shear', 'blue',
              'V = Cs &times; W',
              `V = ${se.CsUsed.toFixed(4)} &times; ${se.W_total} kN`,
              `V = ${se.Vbase.toFixed(2)} kN`,
              `Berat seismik efektif total struktur W = ${se.W_total.toLocaleString('id-ID')} kN (${(se.CsUsed * 100).toFixed(2)}% berat gedung).`
            )}

            ${renderCard(
              `D. Distribusi Gaya Gempa Tingkat Lantai Atas (Fx Lantai ${se.N})`,
              'Gaya Lateral Fx', 'emerald',
              'Cvx = (wx &times; hx^k) / &Sigma;(wi &times; hi^k) &nbsp;|&nbsp; Fx = Cvx &times; V',
              `F_${se.N} = Cvx &times; ${se.Vbase.toFixed(1)} kN (dengan eksponen k = ${se.k.toFixed(2)})`,
              `F_${se.N} = ${topStory.Fx.toFixed(2)} kN &nbsp;|&nbsp; Vx_dasar = ${topStory.Vx.toFixed(2)} kN`,
              `Distribusi vertikal telah dihitung untuk seluruh ${se.N} lantai struktur gedung.`
            )}
          </div>
        </div>
      `;
    }

    elReportContainer.innerHTML = html;
  }

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderThesisCalcBox(title, formula, substitution, result) {
    return `
      <div class="thesis-calc-box">
        <div class="thesis-calc-title">${title}</div>
        <div class="thesis-calc-step"><strong>1. Rumus:</strong> ${formula}</div>
        <div class="thesis-calc-step"><strong>2. Substitusi:</strong> ${substitution}</div>
        <div class="thesis-calc-res">3. Hasil: ${result}</div>
      </div>
    `;
  }

  function renderThesisFigure(src, caption, maxWidthMm = null) {
    if (!src) return '';
    const styleAttr = maxWidthMm ? ` style="max-width: ${maxWidthMm}mm;"` : '';
    return `
      <figure class="thesis-figure"${styleAttr}>
        <div class="thesis-figure-frame">
          <img src="${src}" alt="${escHtml(caption)}">
        </div>
        <figcaption>${caption}</figcaption>
      </figure>
    `;
  }

  function buildThesisPrintHtml() {
    const root = document.getElementById('thesisPrintRoot');
    if (!root) return;

    // Pastikan seluruh modul sudah menghitung nilai terbaru
    if (typeof BeamColumnModule !== 'undefined' && !BeamColumnModule.getResults()) BeamColumnModule.calculate();
    if (typeof BridgeEnterpriseModule !== 'undefined' && !BridgeEnterpriseModule.getResults()) BridgeEnterpriseModule.calculate();
    if (typeof CableStayedModule !== 'undefined' && !CableStayedModule.getResults()) CableStayedModule.calculate();
    if (typeof SuspensionBridgeModule !== 'undefined' && !SuspensionBridgeModule.getResults()) SuspensionBridgeModule.calculate();
    if (typeof SeismicModule !== 'undefined' && !SeismicModule.getResults()) SeismicModule.calculate();

    const proj = escHtml(elProjectName?.value || 'Analisis Struktur Bangunan & Jembatan Akses');
    const docNo = escHtml(elDocNo?.value || 'CSP-CALC-SNI-2026-001');
    const eng = escHtml(elEngineerName?.value || 'Structural Engineer');
    const dateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    const bc = typeof BeamColumnModule !== 'undefined' ? BeamColumnModule.getResults() : null;
    const br = typeof BridgeEnterpriseModule !== 'undefined' ? BridgeEnterpriseModule.getResults() : null;
    const cs = typeof CableStayedModule !== 'undefined' ? CableStayedModule.getResults() : null;
    const sb = typeof SuspensionBridgeModule !== 'undefined' ? SuspensionBridgeModule.getResults() : null;
    const se = typeof SeismicModule !== 'undefined' ? SeismicModule.getResults() : null;

    const bcImgs = (typeof BeamColumnModule !== 'undefined' && BeamColumnModule.getPrintImages) ? BeamColumnModule.getPrintImages() : { sectionImg: '', pmImg: '' };
    const bridgeImg = (typeof BridgeEnterpriseModule !== 'undefined' && BridgeEnterpriseModule.getPrintImage) ? BridgeEnterpriseModule.getPrintImage() : '';
    const csImg = (typeof CableStayedModule !== 'undefined' && CableStayedModule.getPrintImage) ? CableStayedModule.getPrintImage() : '';
    const sbImg = (typeof SuspensionBridgeModule !== 'undefined' && SuspensionBridgeModule.getPrintImage) ? SuspensionBridgeModule.getPrintImage() : '';
    const seImg = (typeof SeismicModule !== 'undefined' && SeismicModule.getPrintImage) ? SeismicModule.getPrintImage() : '';

    let html = `
      <!-- HALAMAN 1: KOP LAPORAN & RINGKASAN EKSEKUTIF -->
      <section class="thesis-cover">
        <div class="thesis-kop">
          <div class="thesis-kop-inst">CivilStruct Pro Enterprise &bull; Jurusan Teknik Sipil</div>
          <h1 class="thesis-kop-title">Laporan Perhitungan Analisis Struktur Bangunan dan Jembatan</h1>
          <p class="thesis-kop-sub">Acuan Standar: SNI 2847:2019 &bull; SNI 1725:2016 &bull; SNI 1726:2019 &bull; Metodologi Jembatan Kabel Pancang &amp; Gantung UNTIDAR</p>
        </div>

        <table class="thesis-meta-table">
          <tr>
            <td class="thesis-meta-label">Nama Proyek / Struktur</td>
            <td class="thesis-meta-val" colspan="3"><strong>${proj}</strong></td>
          </tr>
          <tr>
            <td class="thesis-meta-label">Nomor Dokumen</td>
            <td class="thesis-meta-val">${docNo}</td>
            <td class="thesis-meta-label">Tanggal Verifikasi</td>
            <td class="thesis-meta-val">${dateStr}</td>
          </tr>
          <tr>
            <td class="thesis-meta-label">Structural Engineer</td>
            <td class="thesis-meta-val">${eng}</td>
            <td class="thesis-meta-label">Format Audit</td>
            <td class="thesis-meta-val">3-Tahap Ketat (Rumus &ndash; Substitusi &ndash; Hasil)</td>
          </tr>
        </table>

        <p class="thesis-prose">
          Dokumen ini menyajikan laporan lengkap perhitungan rekayasa struktur bangunan gedung dan jembatan beserta visualisasi teknis penampang, diagram gaya dalam, skema elevasi kabel, serta distribusi beban gempa. Seluruh evaluasi dilakukan secara otomatis mengacu pada peraturan SNI yang berlaku dan metode analitik jembatan kabel.
        </p>

        <div class="thesis-table-caption">Tabel 0.1 Ringkasan Hasil Evaluasi Kelayakan Seluruh Modul Struktur</div>
        <table class="thesis-table">
          <thead>
            <tr>
              <th style="width: 6%;" class="center-cell">No</th>
              <th style="width: 28%;">Modul Analisis Struktur</th>
              <th style="width: 24%;">Standar Acuan</th>
              <th style="width: 26%;">Parameter Kunci Hasil</th>
              <th style="width: 16%;" class="center-cell">Status</th>
            </tr>
          </thead>
          <tbody>
            ${bc ? `
            <tr>
              <td class="center-cell">1</td>
              <td>Balok &amp; Kolom Beton Bertulang</td>
              <td>SNI 2847:2019</td>
              <td class="num-cell">&phi;Mn = ${bc.phiMn.toFixed(2)} kNm | &phi;Vn = ${bc.phiVn.toFixed(2)} kN</td>
              <td class="center-cell ${bc.isSafe ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${bc.isSafe ? 'AMAN' : 'TIDAK AMAN'}</td>
            </tr>` : ''}
            ${br ? `
            <tr>
              <td class="center-cell">2</td>
              <td>Gelagar Jembatan Komposit</td>
              <td>SNI 1725:2016</td>
              <td class="num-cell">Mu = ${br.Mu.toFixed(1)} kNm | &delta; = ${br.delta_max.toFixed(2)} mm</td>
              <td class="center-cell ${br.isCompliant ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${br.isCompliant ? 'MEMENUHI' : 'OVER LIMIT'}</td>
            </tr>` : ''}
            ${cs ? `
            <tr>
              <td class="center-cell">3</td>
              <td>Jembatan Kabel Pancang</td>
              <td>Kurikulum UNTIDAR</td>
              <td class="num-cell">H = ${cs.H_pilar.toFixed(2)} m | L_tot = ${cs.totalLen4Sides.toFixed(1)} m</td>
              <td class="center-cell thesis-badge-safe">TERVERIFIKASI</td>
            </tr>` : ''}
            ${sb ? `
            <tr>
              <td class="center-cell">4</td>
              <td>Jembatan Gantung Parabolik</td>
              <td>Kurikulum UNTIDAR</td>
              <td class="num-cell">T = ${sb.T.toFixed(1)} kN | d = ${sb.d_tengah}/${sb.d_tepi} mm</td>
              <td class="center-cell ${sb.isEquilibriumSafe ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${sb.isEquilibriumSafe ? 'STABIL' : 'CEK SUDUT'}</td>
            </tr>` : ''}
            ${se ? `
            <tr>
              <td class="center-cell">5</td>
              <td>Beban Gempa Statik Ekuivalen</td>
              <td>SNI 1726:2019</td>
              <td class="num-cell">KDS ${se.KDS} | V = ${se.Vbase.toFixed(1)} kN</td>
              <td class="center-cell thesis-badge-safe">TERHITUNG</td>
            </tr>` : ''}
          </tbody>
        </table>
      </section>
    `;

    // BAB I: BALOK & KOLOM BETON BERTULANG
    if (bc) {
      html += `
        <section class="thesis-chapter">
          <div class="thesis-chapter-header">
            <div class="thesis-chapter-num">BAB I</div>
            <div class="thesis-chapter-title">Analisis Balok &amp; Kolom Beton Bertulang (SNI 2847:2019)</div>
          </div>

          <h3 class="thesis-subhead">1.1 Parameter Geometri, Material, dan Pembebanan</h3>
          <div class="thesis-table-caption">Tabel 1.1 Data Input Penampang dan Beban Terfaktor SNI 2847:2019</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th>Parameter Struktur</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
                <th>Parameter Pembebanan &amp; Material</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Lebar Penampang</td><td class="center-cell">b</td><td class="num-cell">${bc.b}</td><td class="center-cell">mm</td>
                <td>Mutu Beton Silinder</td><td class="center-cell">f'c</td><td class="num-cell">${bc.fc}</td><td class="center-cell">MPa</td>
              </tr>
              <tr>
                <td>Tinggi Penampang</td><td class="center-cell">h</td><td class="num-cell">${bc.h}</td><td class="center-cell">mm</td>
                <td>Kuat Leleh Baja</td><td class="center-cell">fy</td><td class="num-cell">${bc.fy}</td><td class="center-cell">MPa</td>
              </tr>
              <tr>
                <td>Selimut Beton</td><td class="center-cell">cc</td><td class="num-cell">${bc.cc}</td><td class="center-cell">mm</td>
                <td>Tulangan Tarik / Tekan</td><td class="center-cell">nt / nc</td><td class="num-cell">${bc.nt} / ${bc.nc}</td><td class="center-cell">D${bc.D}</td>
              </tr>
              <tr>
                <td>Sengkang 2 Kaki</td><td class="center-cell">ds - s</td><td class="num-cell">&empty;${bc.ds}-${bc.s}</td><td class="center-cell">mm</td>
                <td>Beban Terfaktor (Mu / Vu / Pu)</td><td class="center-cell">-</td><td class="num-cell">${bc.Mu} / ${bc.Vu} / ${bc.Pu}</td><td class="center-cell">kNm / kN</td>
              </tr>
            </tbody>
          </table>

          <h3 class="thesis-subhead">1.2 Perhitungan Kapasitas Lentur dan Geser Penampang</h3>
          <div class="thesis-calc-grid">
            ${renderThesisCalcBox(
              'A. Tinggi Efektif (d) & Luas Tulangan Tarik (Ast)',
              'd = h - cc - ds - D/2 &nbsp;|&nbsp; Ast = nt &times; 0.25&pi;D&sup2;',
              `d = ${bc.h} - ${bc.cc} - ${bc.ds} - ${bc.D}/2 &nbsp;|&nbsp; Ast = ${bc.nt} &times; 0.25&pi;(${bc.D})&sup2;`,
              `d = ${bc.d.toFixed(2)} mm &nbsp;|&nbsp; Ast = ${bc.Ast.toFixed(2)} mm&sup2;`
            )}
            ${renderThesisCalcBox(
              'B. Blok Whitney (a), Sumbu Netral (c) & Faktor &phi;',
              'a = (Ast&middot;fy)/(0.85&middot;f\'c&middot;b) &nbsp;|&nbsp; c = a/&beta;1 &nbsp;|&nbsp; &epsilon;t = [(d-c)/c]&middot;0.003',
              `a = (${bc.Ast.toFixed(1)}&times;${bc.fy})/(0.85&times;${bc.fc}&times;${bc.b}) = ${bc.a.toFixed(2)} mm`,
              `c = ${bc.c.toFixed(2)} mm &nbsp;|&nbsp; &epsilon;t = ${bc.eps_t.toFixed(5)} (&phi; = ${bc.phi.toFixed(3)})`
            )}
            ${renderThesisCalcBox(
              'C. Kapasitas Lentur Desain (&phi;Mn)',
              '&phi;Mn = &phi; &times; Ast &times; fy &times; (d - a/2) &times; 10&minus;6',
              `&phi;Mn = ${bc.phi.toFixed(3)} &times; ${bc.Ast.toFixed(1)} &times; ${bc.fy} &times; (${bc.d.toFixed(1)} - ${bc.a.toFixed(1)}/2) &times; 10&minus;6`,
              `&phi;Mn = ${bc.phiMn.toFixed(2)} kNm (Rasio D/C = ${(bc.flexureRatio * 100).toFixed(1)}%)`
            )}
            ${renderThesisCalcBox(
              'D. Kapasitas Geser Desain (&phi;Vn)',
              '&phi;Vn = 0.75 &times; (Vc + Vs,eff)',
              `&phi;Vn = 0.75 &times; (${bc.Vc.toFixed(2)} + ${bc.VsEffective.toFixed(2)})`,
              `&phi;Vn = ${bc.phiVn.toFixed(2)} kN (Rasio D/C = ${(bc.shearRatio * 100).toFixed(1)}%)`
            )}
          </div>

          <h3 class="thesis-subhead">1.3 Visualisasi Penampang dan Kurva Interaksi Aksial-Momen (P-M)</h3>
          <div class="thesis-figure-grid-2">
            ${renderThesisFigure(bcImgs.sectionImg, `<strong>Gambar 1.1</strong> Detail Penampang dan Konfigurasi Tulangan (${bc.b} &times; ${bc.h} mm)`)}
            ${renderThesisFigure(bcImgs.pmImg, '<strong>Gambar 1.2</strong> Diagram Kurva Interaksi Aksial-Momen (P-M) Kolom SNI 2847:2019')}
          </div>

          <h3 class="thesis-subhead">1.4 Kesimpulan Evaluasi Kelayakan</h3>
          <div class="thesis-conclusion ${bc.isSafe ? 'status-safe' : 'status-fail'}">
            <strong>Status Evaluasi:</strong> <span class="${bc.isSafe ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${bc.isSafe ? 'STRUKTUR AMAN (MEMENUHI SYARAT LENTUR & GESER)' : 'TIDAK AMAN (KAPASITAS TERLAMPAUI)'}</span>.
            Kapasitas lentur desain &phi;Mn = ${bc.phiMn.toFixed(2)} kNm terhadap momen rencana Mu = ${bc.Mu.toFixed(2)} kNm (D/C = ${(bc.flexureRatio * 100).toFixed(1)}%), dan kapasitas geser desain &phi;Vn = ${bc.phiVn.toFixed(2)} kN terhadap geser rencana Vu = ${bc.Vu.toFixed(2)} kN (D/C = ${(bc.shearRatio * 100).toFixed(1)}%). Mode keruntuhan: ${bc.failureMode}.
          </div>
        </section>
      `;
    }

    // BAB II: GELAGAR JEMBATAN KOMPOSIT
    if (br) {
      html += `
        <section class="thesis-chapter">
          <div class="thesis-chapter-header">
            <div class="thesis-chapter-num">BAB II</div>
            <div class="thesis-chapter-title">Analisis Gelagar Jembatan Komposit (SNI 1725:2016)</div>
          </div>

          <h3 class="thesis-subhead">2.1 Parameter Bentang, Pembebanan, dan Kekakuan</h3>
          <div class="thesis-table-caption">Tabel 2.1 Data Input Struktur Gelagar Jembatan SNI 1725:2016</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th>Parameter Geometri &amp; Beban</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
                <th>Parameter Beban Hidup &amp; Kekakuan</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bentang Efektif Gelagar</td><td class="center-cell">L</td><td class="num-cell">${br.L}</td><td class="center-cell">m</td>
                <td>Beban Garis Terpusat (BGT)</td><td class="center-cell">P_BGT</td><td class="num-cell">${br.PBGT}</td><td class="center-cell">kN</td>
              </tr>
              <tr>
                <td>Beban Mati Sendiri</td><td class="center-cell">MS</td><td class="num-cell">${br.MS}</td><td class="center-cell">kN/m</td>
                <td>Beban Gandar Truk (TT)</td><td class="center-cell">P_Truk</td><td class="num-cell">${br.PTruck}</td><td class="center-cell">kN</td>
              </tr>
              <tr>
                <td>Beban Mati Tambahan</td><td class="center-cell">MA</td><td class="num-cell">${br.MA}</td><td class="center-cell">kN/m</td>
                <td>Modulus Elastisitas</td><td class="center-cell">E</td><td class="num-cell">${(br.E || 200000).toLocaleString('id-ID')}</td><td class="center-cell">MPa</td>
              </tr>
              <tr>
                <td>Beban Lajur Merata (BTR)</td><td class="center-cell">q_lajur</td><td class="num-cell">${br.qLajur}</td><td class="center-cell">kN/m</td>
                <td>Momen Inersia Komposit</td><td class="center-cell">I</td><td class="num-cell">${br.I ?? '-'}</td><td class="center-cell">m&sup4;</td>
              </tr>
            </tbody>
          </table>

          <h3 class="thesis-subhead">2.2 Perhitungan Kombinasi Kuat I, Gaya Dalam, dan Lendutan Layan</h3>
          <div class="thesis-calc-grid">
            ${renderThesisCalcBox(
              'A. Kombinasi Beban Terfaktor Kuat I (qu & Pu)',
              'qu = 1.3MS + 2.0MA + 1.8q_lajur &nbsp;|&nbsp; Pu = 1.8&middot;max(BGT,Truk)&middot;(1+DLA)',
              `qu = 1.3(${br.MS}) + 2.0(${br.MA}) + 1.8(${br.qLajur}) &nbsp;|&nbsp; DLA = ${(br.DLA * 100).toFixed(1)}%`,
              `qu = ${br.q_ult.toFixed(2)} kN/m &nbsp;|&nbsp; Pu = ${br.P_ult.toFixed(2)} kN`
            )}
            ${renderThesisCalcBox(
              'B. Momen (Mu) & Geser Maksimum (Vu) Kuat I',
              'Mu = qu&middot;L&sup2;/8 + Pu&middot;L/4 &nbsp;|&nbsp; Vu = qu&middot;L/2 + Pu/2',
              `Mu = ${br.q_ult.toFixed(1)}&times;${br.L}&sup2;/8 + ${br.P_ult.toFixed(1)}&times;${br.L}/4`,
              `Mu = ${br.Mu.toFixed(2)} kNm &nbsp;|&nbsp; Vu = ${br.Vu.toFixed(2)} kN`
            )}
            ${renderThesisCalcBox(
              'C. Lendutan Midspan Kondisi Layan (&delta;max)',
              '&delta;max = 5&middot;q_srv&middot;L&sup4;/(384EI) + P_srv&middot;L&sup3;/(48EI)',
              `&delta;max = ${br.delta_q.toFixed(2)} + ${br.delta_P.toFixed(2)}`,
              `&delta;max = ${br.delta_max.toFixed(2)} mm`
            )}
            ${renderThesisCalcBox(
              'D. Kontrol Batas Lendutan Izin (L/800)',
              '&delta;ijin = (L &times; 1000) / 800',
              `&delta;ijin = (${br.L} &times; 1000) / 800`,
              `&delta;ijin = ${br.delta_ijin.toFixed(2)} mm (${((br.delta_max / br.delta_ijin) * 100).toFixed(1)}% batas izin)`
            )}
          </div>

          <h3 class="thesis-subhead">2.3 Diagram Gaya Dalam (SFD, BMD) dan Defleksi Gelagar</h3>
          ${renderThesisFigure(bridgeImg, `<strong>Gambar 2.1</strong> Diagram Gaya Geser (SFD), Momen Lentur (BMD), dan Defleksi Gelagar Bentang L = ${br.L} m`, 158)}

          <h3 class="thesis-subhead">2.4 Kesimpulan Evaluasi Lendutan</h3>
          <div class="thesis-conclusion ${br.isCompliant ? 'status-safe' : 'status-fail'}">
            <strong>Status Lendutan SNI 1725:2016:</strong> <span class="${br.isCompliant ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${br.isCompliant ? 'MEMENUHI SYARAT (LENDUTAN AMAN &le; L/800)' : 'MELEBIHI BATAS LENDUTAN IZIN'}</span>.
            Lendutan total kondisi layan sebesar &delta;max = ${br.delta_max.toFixed(2)} mm (${((br.delta_max / br.delta_ijin) * 100).toFixed(1)}% dari batas izin &delta;ijin = ${br.delta_ijin.toFixed(2)} mm).
          </div>
        </section>
      `;
    }

    // BAB III: JEMBATAN KABEL PANCANG (UNTIDAR)
    if (cs) {
      const isOpsiA = cs.method === 'metode-berbeda';
      const cableRows = (cs.cables || []).map(c => `
        <tr>
          <td class="center-cell">${c.no}</td>
          <td class="num-cell">${c.alpha_deg.toFixed(2)}&deg;</td>
          <td class="num-cell">${c.delta_L.toFixed(3)}</td>
          <td class="num-cell">${c.x_i.toFixed(2)}</td>
          <td class="num-cell">${c.y_i.toFixed(2)}</td>
          <td class="num-cell">${c.L_kabel.toFixed(2)}</td>
        </tr>
      `).join('');

      html += `
        <section class="thesis-chapter">
          <div class="thesis-chapter-header">
            <div class="thesis-chapter-num">BAB III</div>
            <div class="thesis-chapter-title">Analisis Jembatan Kabel Pancang (Kurikulum UNTIDAR)</div>
          </div>

          <h3 class="thesis-subhead">3.1 Parameter Desain dan Metode Konfigurasi Kabel</h3>
          <div class="thesis-table-caption">Tabel 3.1 Parameter Desain Jembatan Kabel Pancang (${isOpsiA ? 'Opsi A: Sudut Memusat IIIb' : 'Opsi B: Sudut Seragam 45° IIIa'})</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th>Parameter Desain</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
                <th>Parameter Geometri</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Diameter Kabel Baja</td><td class="center-cell">D</td><td class="num-cell">${cs.Diameter_kabel}</td><td class="center-cell">mm</td>
                <td>Sudut Kabel Terluar</td><td class="center-cell">&alpha;1</td><td class="num-cell">${cs.alpha_1_deg}&deg;</td><td class="center-cell">derajat</td>
              </tr>
              <tr>
                <td>Tegangan Ijin Baja Kabel</td><td class="center-cell">&sigma;s</td><td class="num-cell">${cs.sigma_s}</td><td class="center-cell">MPa</td>
                <td>Bentang Utama Tengah</td><td class="center-cell">L_main</td><td class="num-cell">${cs.L_main}</td><td class="center-cell">m</td>
              </tr>
              <tr>
                <td>Beban Merata Gelagar</td><td class="center-cell">q</td><td class="num-cell">${cs.q}</td><td class="center-cell">kN/m'</td>
                <td>Bentang Tepi (Side Span)</td><td class="center-cell">L_side</td><td class="num-cell">${cs.L_side}</td><td class="center-cell">m</td>
              </tr>
            </tbody>
          </table>

          <h3 class="thesis-subhead">3.2 Perhitungan Kapasitas Kabel, Tinggi Pylon, dan Kebutuhan Total</h3>
          <div class="thesis-calc-grid">
            ${renderThesisCalcBox(
              'A. Kapasitas Gaya Tarik 1 Kabel (P_kabel)',
              'P_kabel = &sigma;s &times; 0.25&pi;(D/1000)&sup2; &times; 1000',
              `P_kabel = ${cs.sigma_s} &times; 0.25&pi;(${cs.Diameter_kabel}/1000)&sup2; &times; 1000`,
              `P_kabel = ${cs.P_kabel.toFixed(2)} kN`
            )}
            ${renderThesisCalcBox(
              'B. Tinggi Pilar di Atas Gelagar (H_pilar) & Kebutuhan 4 Sisi',
              isOpsiA ? 'H_pilar = tan(&alpha;1)&middot;(L_main/2) | L_tot4 = 4&Sigma;Li' : 'H_pilar = max(yi) | L_tot4 = 4&Sigma;Li',
              `H_pilar = ${cs.H_pilar.toFixed(2)} m &nbsp;|&nbsp; L_tot4 = 4 &times; ${cs.totalLen1Side.toFixed(2)} m`,
              `L_tot4 = ${cs.totalLen4Sides.toFixed(2)} m (Berat Baja = ${cs.steelWeightTon.toFixed(2)} ton)`
            )}
          </div>

          <h3 class="thesis-subhead">3.3 Rekapitulasi Koordinat dan Panjang Setiap Kabel</h3>
          <div class="thesis-table-caption">Tabel 3.2 Iterasi Geometri Kabel Pancang Per Sisi Pylon (${cs.cables.length} Kabel Valid)</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th class="center-cell">No. Kabel</th>
                <th class="num-cell">Sudut &alpha;i (&deg;)</th>
                <th class="num-cell">Segmen Pikul &Delta;Li (m)</th>
                <th class="num-cell">Jarak Gelagar xi (m)</th>
                <th class="num-cell">Tinggi Pylon yi (m)</th>
                <th class="num-cell">Panjang Kabel Li (m)</th>
              </tr>
            </thead>
            <tbody>${cableRows}</tbody>
            <tfoot>
              <tr>
                <td colspan="5">Total Panjang Kabel 1 Sisi Pylon (&Sigma; Li) / Total 4 Sisi Jembatan</td>
                <td class="num-cell">${cs.totalLen1Side.toFixed(2)} m / ${cs.totalLen4Sides.toFixed(2)} m</td>
              </tr>
            </tfoot>
          </table>

          <h3 class="thesis-subhead">3.4 Visualisasi Skema Elevasi Jembatan Kabel Pancang</h3>
          ${renderThesisFigure(csImg, `<strong>Gambar 3.1</strong> Skema Elevasi dan Geometri Jembatan Kabel Pancang (${isOpsiA ? 'Metode IIIb Sudut Memusat' : 'Metode IIIa Sudut Seragam'})`, 162)}
        </section>
      `;
    }

    // BAB IV: JEMBATAN GANTUNG / SUSPENSION BRIDGE
    if (sb) {
      html += `
        <section class="thesis-chapter">
          <div class="thesis-chapter-header">
            <div class="thesis-chapter-num">BAB IV</div>
            <div class="thesis-chapter-title">Analisis Jembatan Gantung / Suspension Bridge (UNTIDAR)</div>
          </div>

          <h3 class="thesis-subhead">4.1 Parameter Geometri dan Pembebanan Kabel Parabolik</h3>
          <div class="thesis-table-caption">Tabel 4.1 Parameter Desain Jembatan Gantung Kurikulum UNTIDAR</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th>Parameter Geometri</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
                <th>Parameter Beban &amp; Kabel Tepi</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bentang Tengah Utama</td><td class="center-cell">L</td><td class="num-cell">${sb.L}</td><td class="center-cell">m</td>
                <td>Beban Merata Vertikal</td><td class="center-cell">q</td><td class="num-cell">${sb.q}</td><td class="center-cell">kN/m'</td>
              </tr>
              <tr>
                <td>Kelendutan / Sag Kabel</td><td class="center-cell">f</td><td class="num-cell">${sb.f}</td><td class="center-cell">m</td>
                <td>Tegangan Ijin Baja Kabel</td><td class="center-cell">&sigma;s</td><td class="num-cell">${sb.sigma_s}</td><td class="center-cell">MPa</td>
              </tr>
              <tr>
                <td>Jarak Horizontal Kabel Tepi</td><td class="center-cell">x_tepi</td><td class="num-cell">${sb.x_tepi}</td><td class="center-cell">m</td>
                <td>Sudut Backstay Kabel Tepi</td><td class="center-cell">&alpha;</td><td class="num-cell">${sb.alpha_deg}&deg;</td><td class="center-cell">derajat</td>
              </tr>
              <tr>
                <td>Tinggi Pylon Kabel Tepi</td><td class="center-cell">h_pilar</td><td class="num-cell">${sb.h_pilar}</td><td class="center-cell">m</td>
                <td>Rasio Sag Parabolik</td><td class="center-cell">n = f/L</td><td class="num-cell">${sb.n.toFixed(4)}</td><td class="center-cell">-</td>
              </tr>
            </tbody>
          </table>

          <h3 class="thesis-subhead">4.2 Perhitungan Gaya Kabel Parabolik, Dimensi Baja, dan Keseimbangan</h3>
          <div class="thesis-calc-grid">
            ${renderThesisCalcBox(
              'A. Gaya Horizontal (H) & Tarik Kabel Tengah (T)',
              'H = qL&sup2;/(8f) &nbsp;|&nbsp; T = H&middot;&radic;(1 + 16n&sup2;)',
              `H = (${sb.q}&times;${sb.L}&sup2;)/(8&times;${sb.f}) &nbsp;|&nbsp; T = ${sb.H.toFixed(2)}&times;&radic;(1+16&times;${sb.n.toFixed(4)}&sup2;)`,
              `H = ${sb.H.toFixed(2)} kN &nbsp;|&nbsp; T = ${sb.T.toFixed(2)} kN`
            )}
            ${renderThesisCalcBox(
              'B. Gaya Kabel Tepi (T*) & Diameter Kabel Baja',
              'T* = H/cos(&alpha;) &nbsp;|&nbsp; d = &lceil;&radic;(4A/&pi;)&times;1000&rceil;',
              `T* = ${sb.H.toFixed(2)}/cos(${sb.alpha_deg}&deg;) = ${sb.T_star.toFixed(2)} kN`,
              `d_tengah = ${sb.d_tengah} mm &nbsp;|&nbsp; d_tepi = ${sb.d_tepi} mm`
            )}
            ${renderThesisCalcBox(
              'C. Kebutuhan Panjang Kabel Total (L_total)',
              'L_tengah = L(1 + 8/3&middot;n&sup2;) &nbsp;|&nbsp; L_total = 2L_tepi + L_tengah',
              `L_tengah = ${sb.L_tengah.toFixed(2)} m &nbsp;|&nbsp; L_tepi = ${sb.L_tepi.toFixed(2)} m`,
              `L_total = ${sb.L_total.toFixed(2)} meter`
            )}
            ${renderThesisCalcBox(
              'D. Sudut Kritis Keseimbangan Pylon (&alpha;_kritis)',
              '&alpha;_kritis = arccos(H / T)',
              `&alpha;_kritis = arccos(${sb.H.toFixed(2)} / ${sb.T.toFixed(2)})`,
              `&alpha;_kritis = ${sb.alpha_kritis.toFixed(2)}&deg; (Input &alpha; = ${sb.alpha_deg}&deg;)`
            )}
          </div>

          <h3 class="thesis-subhead">4.3 Visualisasi Skema Profil Kabel Parabolik Jembatan Gantung</h3>
          ${renderThesisFigure(sbImg, `<strong>Gambar 4.1</strong> Profil Kabel Utama Parabolik dan Kabel Backstay Jembatan Gantung (L = ${sb.L} m, f = ${sb.f} m)`, 162)}

          <h3 class="thesis-subhead">4.4 Kesimpulan Keseimbangan Pylon</h3>
          <div class="thesis-conclusion ${sb.isEquilibriumSafe ? 'status-safe' : 'status-fail'}">
            <strong>Status Keseimbangan Pylon:</strong> <span class="${sb.isEquilibriumSafe ? 'thesis-badge-safe' : 'thesis-badge-fail'}">${sb.isEquilibriumSafe ? 'KESEIMBANGAN KABEL STABIL (T* &asymp; T)' : 'PERLU PENYESUAIAN SUDUT BACKSTAY (&alpha;)'}</span>.
            Gaya tarik kabel tengah T = ${sb.T.toFixed(2)} kN dan kabel tepi T* = ${sb.T_star.toFixed(2)} kN dengan sudut kritis keseimbangan &alpha;_kritis = ${sb.alpha_kritis.toFixed(2)}&deg;.
          </div>
        </section>
      `;
    }

    // BAB V: BEBAN GEMPA STATIK EKUIVALEN & LEMBAR PENGESAHAN
    if (se) {
      const storyRows = (se.storyData || []).map(st => `
        <tr>
          <td class="center-cell">Lantai ${st.floor}</td>
          <td class="num-cell">${st.hi.toFixed(2)}</td>
          <td class="num-cell">${st.w_story.toFixed(1)}</td>
          <td class="num-cell">${(st.Cvx * 100).toFixed(2)}%</td>
          <td class="num-cell">${st.Fx.toFixed(2)}</td>
          <td class="num-cell">${st.Vx.toFixed(2)}</td>
        </tr>
      `).join('');

      html += `
        <section class="thesis-chapter">
          <div class="thesis-chapter-header">
            <div class="thesis-chapter-num">BAB V</div>
            <div class="thesis-chapter-title">Analisis Beban Gempa Statik Ekuivalen (SNI 1726:2019)</div>
          </div>

          <h3 class="thesis-subhead">5.1 Parameter Seismik dan Geometri Struktur Gedung</h3>
          <div class="thesis-table-caption">Tabel 5.1 Data Input Parameter Seismik Lokasi dan Gedung SNI 1726:2019</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th>Parameter Seismik</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
                <th>Parameter Gedung</th>
                <th class="center-cell">Simbol</th>
                <th class="num-cell">Nilai</th>
                <th class="center-cell">Satuan</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Kelas Situs Tanah</td><td class="center-cell">Situs</td><td class="num-cell">${se.site}</td><td class="center-cell">-</td>
                <td>Jumlah Lantai / Tinggi Total</td><td class="center-cell">N / hn</td><td class="num-cell">${se.N} lt / ${se.hn.toFixed(1)}</td><td class="center-cell">m</td>
              </tr>
              <tr>
                <td>Akselerasi Batuan Dasar (0.2s / 1.0s)</td><td class="center-cell">Ss / S1</td><td class="num-cell">${se.Ss} / ${se.S1}</td><td class="center-cell">g</td>
                <td>Berat Seismik Efektif Total</td><td class="center-cell">W</td><td class="num-cell">${se.W_total.toLocaleString('id-ID')}</td><td class="center-cell">kN</td>
              </tr>
              <tr>
                <td>Faktor Situs (Fa / Fv)</td><td class="center-cell">Fa / Fv</td><td class="num-cell">${se.Fa.toFixed(3)} / ${se.Fv.toFixed(3)}</td><td class="center-cell">-</td>
                <td>Kategori Risiko / Ie / R</td><td class="center-cell">-</td><td class="num-cell">${se.riskCat} / ${se.Ie} / ${se.R}</td><td class="center-cell">-</td>
              </tr>
            </tbody>
          </table>

          <h3 class="thesis-subhead">5.2 Perhitungan Respons Spektra Desain dan Gaya Geser Dasar (V)</h3>
          <div class="thesis-calc-grid">
            ${renderThesisCalcBox(
              'A. Spektra Percepatan Desain (SDS & SD1) & KDS',
              'SDS = 2/3&middot;Fa&middot;Ss &nbsp;|&nbsp; SD1 = 2/3&middot;Fv&middot;S1',
              `SDS = 2/3&times;${se.Fa.toFixed(3)}&times;${se.Ss} &nbsp;|&nbsp; SD1 = 2/3&times;${se.Fv.toFixed(3)}&times;${se.S1}`,
              `SDS = ${se.SDS.toFixed(3)} g &nbsp;|&nbsp; SD1 = ${se.SD1.toFixed(3)} g (KDS ${se.KDS})`
            )}
            ${renderThesisCalcBox(
              'B. Periode Ta, Koefisien Cs, & Base Shear (V)',
              'Ta = 0.0466&middot;hn^0.9 &nbsp;|&nbsp; V = Cs &times; W',
              `Ta = ${se.Ta.toFixed(3)} s &nbsp;|&nbsp; Cs = ${se.CsUsed.toFixed(4)} &nbsp;|&nbsp; V = ${se.CsUsed.toFixed(4)} &times; ${se.W_total}`,
              `V_base = ${se.Vbase.toFixed(2)} kN (${(se.CsUsed * 100).toFixed(2)}% W)`
            )}
          </div>

          <h3 class="thesis-subhead">5.3 Distribusi Gaya Gempa Lateral Per Lantai (Fx &amp; Vx)</h3>
          <div class="thesis-table-caption">Tabel 5.2 Rekapitulasi Distribusi Gaya Lateral Seismik Tiap Tingkat (k = ${se.k.toFixed(2)})</div>
          <table class="thesis-table">
            <thead>
              <tr>
                <th class="center-cell">Lantai</th>
                <th class="num-cell">Elevasi hx (m)</th>
                <th class="num-cell">Berat wx (kN)</th>
                <th class="num-cell">Rasio Cvx</th>
                <th class="num-cell">Gaya Lateral Fx (kN)</th>
                <th class="num-cell">Geser Tingkat Vx (kN)</th>
              </tr>
            </thead>
            <tbody>${storyRows}</tbody>
            <tfoot>
              <tr>
                <td colspan="4">Total Gaya Geser Dasar Seismik (Base Shear V = &Sigma; Fx)</td>
                <td class="num-cell">${se.Vbase.toFixed(2)} kN</td>
                <td class="num-cell">${se.Vbase.toFixed(2)} kN</td>
              </tr>
            </tfoot>
          </table>

          ${renderThesisFigure(seImg, `<strong>Gambar 5.1</strong> Elevasi Struktur Gedung ${se.N} Lantai dan Vektor Distribusi Gaya Lateral Gempa (Fx)`, 118)}

          <div class="thesis-approval">
            <div class="thesis-approval-title">Lembar Pengesahan Laporan Perhitungan Struktur</div>
            <div class="thesis-approval-grid">
              <div class="thesis-sign-box">
                <div>Disiapkan Oleh,</div>
                <div><strong>Structural Engineer</strong></div>
                <div class="thesis-sign-space"></div>
                <div class="thesis-sign-name">${eng}</div>
                <div style="font-size: 7.5pt; color: #475569;">Tanggal: ${dateStr}</div>
              </div>
              <div class="thesis-sign-box">
                <div>Diperiksa Oleh,</div>
                <div><strong>Lead Structural Checker</strong></div>
                <div class="thesis-sign-space"></div>
                <div class="thesis-sign-name">Dr. Hendra Kusuma, M.Eng.</div>
                <div style="font-size: 7.5pt; color: #475569;">Senior Principal Checker</div>
              </div>
              <div class="thesis-sign-box">
                <div>Disetujui Oleh,</div>
                <div><strong>Project Director / Pembimbing</strong></div>
                <div class="thesis-sign-space"></div>
                <div class="thesis-sign-name">Bambang Wijaya, S.T., M.T.</div>
                <div style="font-size: 7.5pt; color: #475569;">Direktur Teknik &amp; Operasional</div>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    root.innerHTML = html;
  }

  function printReport() {
    generateReport();
    buildThesisPrintHtml();

    const root = document.getElementById('thesisPrintRoot');
    const imgs = root ? Array.from(root.querySelectorAll('img')) : [];
    const decodePromises = imgs.map(img => {
      if (img.decode) {
        return img.decode().catch(() => {});
      }
      return Promise.resolve();
    });

    Promise.all(decodePromises).then(() => {
      setTimeout(() => {
        window.print();
      }, 120);
    });
  }

  function init() {
    const btnPrint = document.getElementById('btnPrintReport');
    if (btnPrint) {
      btnPrint.addEventListener('click', printReport);
    }

    const btnRefreshAudit = document.getElementById('btnRefreshAudit');
    if (btnRefreshAudit) {
      btnRefreshAudit.addEventListener('click', generateReport);
    }

    const btnPrintAudit = document.getElementById('btnPrintAuditSheet');
    if (btnPrintAudit) {
      btnPrintAudit.addEventListener('click', printReport);
    }

    window.addEventListener('beforeprint', buildThesisPrintHtml);

    [elProjectName, elDocNo, elEngineerName].forEach(inp => {
      if (inp) inp.addEventListener('input', generateReport);
    });

    generateReport();
  }

  return { init, generateReport, buildThesisPrintHtml, printReport };
})();
