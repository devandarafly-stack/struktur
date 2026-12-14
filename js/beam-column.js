/**
 * CivilStruct Pro Enterprise - Modul 1: Analisis Balok & Kolom Beton Bertulang (SNI 2847:2019)
 * Dilengkapi Perhitungan Lentur Dinamis (phi variatif), Analisis Geser (Vc + Vs),
 * Visualisasi Penampang Lintang & Kurva Interaksi P-M Kolom Real-Time.
 */

const BeamColumnModule = (() => {
  // DOM Inputs
  const elB = document.getElementById('input_b');
  const elH = document.getElementById('input_h');
  const elCc = document.getElementById('input_cc');
  const elDs = document.getElementById('input_ds');
  const elS = document.getElementById('input_s');
  const elFc = document.getElementById('input_fc');
  const elFy = document.getElementById('input_fy');
  const elNt = document.getElementById('input_nt');
  const elNc = document.getElementById('input_nc');
  const elD = document.getElementById('input_d');
  const elMu = document.getElementById('input_mu');
  const elVu = document.getElementById('input_vu');
  const elPu = document.getElementById('input_pu');

  // DOM Outputs
  const elPhiMn = document.getElementById('res_phiMn');
  const elPhiVn = document.getElementById('res_phiVn');
  const elVc = document.getElementById('res_vc');
  const elVs = document.getElementById('res_vs');
  const elEffD = document.getElementById('res_d');
  const elWhitneyA = document.getElementById('res_a');
  const elNeutralC = document.getElementById('res_c');
  const elPhiVal = document.getElementById('res_phi');
  const elRho = document.getElementById('res_rho');
  const elEpsT = document.getElementById('res_epst');

  // Status & Progress Cards
  const elStatusCard = document.getElementById('beamStatusCard');
  const elStatusBadge = document.getElementById('beamStatusBadge');
  const elStatusDetail = document.getElementById('beamStatusDetail');
  const elDCRatio = document.getElementById('beamDCRatio');
  const elDCBar = document.getElementById('beamDCBar');
  const elShearRatio = document.getElementById('beamShearRatio');
  const elStepCalc = document.getElementById('beamStepCalc');

  // Canvas
  const canvasSection = document.getElementById('beamSectionCanvas');
  const ctxSection = canvasSection ? canvasSection.getContext('2d') : null;

  const canvasPM = document.getElementById('beamPMCanvas');
  const ctxPM = canvasPM ? canvasPM.getContext('2d') : null;

  let currentResults = null;
  let lastSectionData = null;
  let lastPMData = null;

  function isLightTheme(forceLight) {
    if (typeof forceLight === 'boolean') return forceLight;
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  // Presets
  const presets = {
    'balok-gedung': { b: 350, h: 650, cc: 40, ds: 10, s: 150, fc: 30, fy: 420, nt: 5, nc: 2, d: 22, mu: 260, vu: 110, pu: 0 },
    'kolom-lantai-1': { b: 500, h: 500, cc: 40, ds: 12, s: 100, fc: 35, fy: 420, nt: 4, nc: 4, d: 25, mu: 210, vu: 95, pu: 1450 },
    'gelagar-box': { b: 450, h: 900, cc: 50, ds: 13, s: 120, fc: 40, fy: 420, nt: 8, nc: 3, d: 28, mu: 880, vu: 320, pu: 150 },
    'kolom-portal': { b: 400, h: 600, cc: 40, ds: 10, s: 125, fc: 28, fy: 420, nt: 5, nc: 5, d: 22, mu: 180, vu: 85, pu: 950 }
  };

  /**
   * Menghitung beta1 SNI 2847:2019
   */
  function getBeta1(fc) {
    if (fc <= 28) return 0.85;
    let b1 = 0.85 - (0.05 * (fc - 28)) / 7;
    return Math.max(0.65, Math.min(0.85, b1));
  }

  /**
   * Kalkulasi Utama
   */
  function calculate() {
    const b = Math.max(100, parseFloat(elB?.value) || 350);
    const h = Math.max(100, parseFloat(elH?.value) || 650);
    const cc = Math.max(20, parseFloat(elCc?.value) || 40);
    const ds = Math.max(6, parseFloat(elDs?.value) || 10);
    const s = Math.max(40, parseFloat(elS?.value) || 150);
    const fc = Math.max(15, parseFloat(elFc?.value) || 30);
    const fy = Math.max(240, parseFloat(elFy?.value) || 420);
    const nt = Math.max(1, parseInt(elNt?.value) || 4);
    const nc = Math.max(0, parseInt(elNc?.value) || 2);
    const D = Math.max(10, parseFloat(elD?.value) || 22);
    const Mu = Math.max(0, parseFloat(elMu?.value) || 0);
    const Vu = Math.max(0, parseFloat(elVu?.value) || 0);
    const Pu = Math.max(0, parseFloat(elPu?.value) || 0); // kN tekan

    const Ag = b * h;
    const beta1 = getBeta1(fc);
    const Es = 200000; // MPa
    const eps_y = fy / Es;

    // Tinggi efektif d dan d'
    const d = h - cc - ds - (D / 2);
    const dPrime = cc + ds + (D / 2);

    // Luas tulangan tarik dan tekan
    const barArea = (Math.PI / 4) * Math.pow(D, 2);
    const Ast = nt * barArea;
    const Asc = nc * barArea;
    const AsTotal = Ast + Asc;

    // 1. KEDALAMAM BLOK WHITNEY & SUMBU NETRAL LENTUR
    // a = (Ast * fy - Asc * f's) / (0.85 * fc * b)
    // Sederhana dengan tulangan tarik leleh (desain under-reinforced)
    let a = (Ast * fy) / (0.85 * fc * b);
    let c = a / beta1;

    // Cek regangan tarik baja ekstrim
    const eps_cu = 0.003;
    const eps_t = c > 0 ? ((d - c) / c) * eps_cu : 0.01;

    // 2. FAKTOR REDUKSI PHI DINAMIS (SNI 2847:2019 Pasal 21.2)
    let phi = 0.90;
    let failureMode = 'Terkontrol Tarik (Daktail)';
    if (eps_t <= eps_y) {
      phi = 0.65; // Compression-controlled (sengkang pengikat biasa)
      failureMode = 'Terkontrol Tekan (Getas)';
    } else if (eps_t < 0.005) {
      phi = 0.65 + (eps_t - eps_y) * (0.25 / (0.005 - eps_y));
      failureMode = 'Zona Transisi';
    }

    // 3. KAPASITAS LENTUR NOMINAL & TERFAKTOR
    const armZ = d - (a / 2);
    const Mn = (Ast * fy * armZ) / 1e6; // kNm
    const phiMn = phi * Mn; // kNm

    // 4. ANALISIS GESER (SNI 2847:2019 Pasal 22.5)
    // Pengaruh gaya aksial tekan Pu pada beton: Vc = 0.17 * (1 + Nu / (14*Ag)) * sqrt(f'c) * b * d
    const axialEnhance = 1 + (Pu * 1000) / (14 * Ag);
    const Vc_N = 0.17 * axialEnhance * Math.sqrt(fc) * b * d;
    const Vc = Vc_N / 1000; // kN

    // Tulangan geser sengkang 2 kaki: Av = 2 * (pi/4 * ds^2)
    const Av = 2 * (Math.PI / 4) * Math.pow(ds, 2);
    const Vs_N = (Av * fy * d) / s;
    const Vs = Vs_N / 1000; // kN
    const VsMax = (0.66 * Math.sqrt(fc) * b * d) / 1000;
    const VsEffective = Math.min(Vs, VsMax);

    const phi_v = 0.75; // Faktor reduksi geser SNI
    const Vn = Vc + VsEffective;
    const phiVn = phi_v * Vn; // kN

    // Rasio Tulangan
    const rho = Ast / (b * d);
    const rhoMin = Math.max((0.25 * Math.sqrt(fc)) / fy, 1.4 / fy);

    // Evaluasi Keselamatan Struktur
    const flexureRatio = phiMn > 0 ? (Mu / phiMn) : 999;
    const shearRatio = phiVn > 0 ? (Vu / phiVn) : 999;
    const maxDemandCapacity = Math.max(flexureRatio, shearRatio);
    const isSafe = (Mu <= phiMn) && (Vu <= phiVn);

    // Update Output DOM
    if (elPhiMn) elPhiMn.innerText = phiMn.toFixed(2);
    if (elPhiVn) elPhiVn.innerText = phiVn.toFixed(2);
    if (elVc) elVc.innerText = (phi_v * Vc).toFixed(2);
    if (elVs) elVs.innerText = (phi_v * VsEffective).toFixed(2);
    if (elEffD) elEffD.innerText = d.toFixed(1);
    if (elWhitneyA) elWhitneyA.innerText = a.toFixed(1);
    if (elNeutralC) elNeutralC.innerText = c.toFixed(1);
    if (elPhiVal) elPhiVal.innerText = phi.toFixed(3);
    if (elRho) elRho.innerText = (rho * 100).toFixed(2) + ' %';
    if (elEpsT) elEpsT.innerText = eps_t.toFixed(4);

    // Update Status Badge & Bar
    if (elDCRatio) elDCRatio.innerText = `${(flexureRatio * 100).toFixed(1)} %`;
    if (elShearRatio) elShearRatio.innerText = `${(shearRatio * 100).toFixed(1)} %`;
    if (elDCBar) elDCBar.style.width = `${Math.min(100, Math.max(5, maxDemandCapacity * 100))}%`;

    if (isSafe) {
      if (elStatusBadge) {
        elStatusBadge.className = 'text-lg sm:text-2xl font-black px-4 py-1.5 rounded-xl tracking-wide flex items-center space-x-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 glow-emerald';
        elStatusBadge.innerHTML = `
          <svg class="w-6 h-6 text-emerald-400 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span>STRUKTUR AMAN (LENTUR & GESER OKE)</span>
        `;
      }
      if (elStatusCard) elStatusCard.className = 'p-5 rounded-2xl border transition-all duration-300 bg-slate-900 border-emerald-500/30 shadow-xl';
      if (elStatusDetail) {
        elStatusDetail.innerHTML = `Kapasitas lentur &phi;Mn = <strong class="text-emerald-400">${phiMn.toFixed(1)} kNm</strong> (&ge; ${Mu} kNm) &amp; Kapasitas geser &phi;Vn = <strong class="text-emerald-400">${phiVn.toFixed(1)} kN</strong> (&ge; ${Vu} kN). Kondisi: ${failureMode}.`;
      }
      if (elDCBar) elDCBar.className = 'h-full bg-emerald-500 rounded-full transition-all duration-500';
    } else {
      if (elStatusBadge) {
        elStatusBadge.className = 'text-lg sm:text-2xl font-black px-4 py-1.5 rounded-xl tracking-wide flex items-center space-x-2 bg-rose-500/20 text-rose-400 border border-rose-500/40 glow-rose';
        elStatusBadge.innerHTML = `
          <svg class="w-6 h-6 text-rose-400 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          <span>TIDAK AMAN (OVERLOAD / KAPASITAS KURANG)</span>
        `;
      }
      if (elStatusCard) elStatusCard.className = 'p-5 rounded-2xl border transition-all duration-300 bg-slate-900 border-rose-500/40 shadow-xl';
      if (elStatusDetail) {
        const failReasons = [];
        if (Mu > phiMn) failReasons.push(`Lentur terlampaui (Mu/&phi;Mn = ${(flexureRatio*100).toFixed(1)}%)`);
        if (Vu > phiVn) failReasons.push(`Geser terlampaui (Vu/&phi;Vn = ${(shearRatio*100).toFixed(1)}%)`);
        elStatusDetail.innerHTML = `<span class="text-rose-400 font-semibold">${failReasons.join(' & ')}</span>. Disarankan perbesar ukuran penampang atau tambah tulangan.`;
      }
      if (elDCBar) elDCBar.className = 'h-full bg-rose-500 rounded-full transition-all duration-500';
    }

    currentResults = {
      b, h, cc, ds, s, fc, fy, nt, nc, D, Mu, Vu, Pu,
      d, dPrime, barArea, Ast, Asc, AsTotal, Ag, beta1,
      a, c, eps_t, eps_y, phi, failureMode,
      Mn, phiMn, Vc, Av, Vs, VsEffective, phiVn,
      flexureRatio, shearRatio, maxDCRatio: maxDemandCapacity, isSafe
    };

    // Step-by-Step Calculation Breakdown (Format 3-Tahap Ketat)
    if (elStepCalc) {
      elStepCalc.innerHTML = `
        <div class="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 font-mono text-xs">
          <div class="flex items-center justify-between pb-1 mb-1 border-b border-slate-800/60 font-sans">
            <span class="font-bold text-white text-xs">1. Kedalaman Efektif Penampang (d) & Luas Baja Tarik (Ast)</span>
            <span class="text-[10px] text-blue-400">SNI 2847:2019</span>
          </div>
          <div class="text-amber-400 text-[11px] font-sans font-semibold">1. RUMUS SIMBOLIS:</div>
          <div class="pl-2 border-l-2 border-amber-500/60 text-sky-300">d = h - cc - ds - (D / 2) &nbsp;|&nbsp; Ast = nt &times; [0.25 &times; &pi; &times; D&sup2;]</div>
          <div class="text-purple-400 text-[11px] font-sans font-semibold pt-1">2. SUBSTITUSI ANGKA:</div>
          <div class="pl-2 border-l-2 border-purple-500/60 text-slate-300">d = ${h} - ${cc} - ${ds} - (${D} / 2) &nbsp;|&nbsp; Ast = ${nt} &times; [0.25 &times; &pi; &times; ${D}&sup2;]</div>
          <div class="text-emerald-400 text-[11px] font-sans font-semibold pt-1">3. HASIL AKHIR:</div>
          <div class="pl-2 border-l-2 border-emerald-500/60 text-emerald-400 font-bold">d = ${d.toFixed(2)} mm &nbsp;|&nbsp; Ast = ${Ast.toFixed(2)} mm&sup2;</div>
        </div>

        <div class="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 font-mono text-xs">
          <div class="flex items-center justify-between pb-1 mb-1 border-b border-slate-800/60 font-sans">
            <span class="font-bold text-white text-xs">2. Blok Whitney (a), Sumbu Netral (c), & Regangan Tarik (&epsilon;t)</span>
            <span class="text-[10px] text-blue-400">SNI 2847 Pasal 21.2</span>
          </div>
          <div class="text-amber-400 text-[11px] font-sans font-semibold">1. RUMUS SIMBOLIS:</div>
          <div class="pl-2 border-l-2 border-amber-500/60 text-sky-300">a = (Ast &times; fy) / (0.85 &times; f'c &times; b) &nbsp;|&nbsp; c = a / &beta;1 &nbsp;|&nbsp; &epsilon;t = [(d - c) / c] &times; 0.003</div>
          <div class="text-purple-400 text-[11px] font-sans font-semibold pt-1">2. SUBSTITUSI ANGKA:</div>
          <div class="pl-2 border-l-2 border-purple-500/60 text-slate-300">a = (${Ast.toFixed(1)} &times; ${fy}) / (0.85 &times; ${fc} &times; ${b}) = ${a.toFixed(2)} mm &nbsp;|&nbsp; c = ${a.toFixed(2)} / ${beta1.toFixed(3)} &nbsp;|&nbsp; &epsilon;t = [(${d.toFixed(1)} - ${c.toFixed(1)}) / ${c.toFixed(1)}] &times; 0.003</div>
          <div class="text-emerald-400 text-[11px] font-sans font-semibold pt-1">3. HASIL AKHIR:</div>
          <div class="pl-2 border-l-2 border-emerald-500/60 text-emerald-400 font-bold">a = ${a.toFixed(2)} mm &nbsp;|&nbsp; c = ${c.toFixed(2)} mm &nbsp;|&nbsp; &epsilon;t = ${eps_t.toFixed(5)} &rarr; &phi; = ${phi.toFixed(3)} (${failureMode})</div>
        </div>

        <div class="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 font-mono text-xs">
          <div class="flex items-center justify-between pb-1 mb-1 border-b border-slate-800/60 font-sans">
            <span class="font-bold text-white text-xs">3. Kapasitas Momen Nominal Terfaktor (&phi;Mn)</span>
            <span class="text-[10px] text-emerald-400">Kapasitas Lentur</span>
          </div>
          <div class="text-amber-400 text-[11px] font-sans font-semibold">1. RUMUS SIMBOLIS:</div>
          <div class="pl-2 border-l-2 border-amber-500/60 text-sky-300">&phi;Mn = &phi; &times; Ast &times; fy &times; [d - (a / 2)] &times; 10&minus;6</div>
          <div class="text-purple-400 text-[11px] font-sans font-semibold pt-1">2. SUBSTITUSI ANGKA:</div>
          <div class="pl-2 border-l-2 border-purple-500/60 text-slate-300">&phi;Mn = ${phi.toFixed(3)} &times; ${Ast.toFixed(1)} &times; ${fy} &times; [${d.toFixed(1)} - (${a.toFixed(1)} / 2)] &times; 10&minus;6</div>
          <div class="text-emerald-400 text-[11px] font-sans font-semibold pt-1">3. HASIL AKHIR:</div>
          <div class="pl-2 border-l-2 border-emerald-500/60 text-emerald-400 font-bold">&phi;Mn = ${phiMn.toFixed(2)} kNm &nbsp; (Mu = ${Mu.toFixed(2)} kNm &rarr; D/C Lentur: ${(flexureRatio*100).toFixed(1)}% &rarr; ${phiMn >= Mu ? 'AMAN' : 'TIDAK AMAN'})</div>
        </div>

        <div class="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1.5 font-mono text-xs">
          <div class="flex items-center justify-between pb-1 mb-1 border-b border-slate-800/60 font-sans">
            <span class="font-bold text-white text-xs">4. Kapasitas Geser Terfaktor (&phi;Vn = &phi; [Vc + Vs])</span>
            <span class="text-[10px] text-emerald-400">Kapasitas Geser</span>
          </div>
          <div class="text-amber-400 text-[11px] font-sans font-semibold">1. RUMUS SIMBOLIS:</div>
          <div class="pl-2 border-l-2 border-amber-500/60 text-sky-300">Vc = 0.17 &times; [1 + Pu&times;10&sup3; / (14Ag)] &times; &radic;f'c &times; b &times; d &times; 10&minus;&sup3; &nbsp;|&nbsp; Vs = (Av &times; fy &times; d) / s &times; 10&minus;&sup3; &nbsp;|&nbsp; &phi;Vn = 0.75 &times; (Vc + Vs)</div>
          <div class="text-purple-400 text-[11px] font-sans font-semibold pt-1">2. SUBSTITUSI ANGKA:</div>
          <div class="pl-2 border-l-2 border-purple-500/60 text-slate-300">Vc = 0.17 &times; [1 + (${Pu}&times;10&sup3;)/(14&times;${Ag})] &times; &radic;${fc} &times; ${b} &times; ${d.toFixed(0)} &times; 10&minus;&sup3; = ${Vc.toFixed(2)} kN <br> Vs = (${Av.toFixed(0)} &times; ${fy} &times; ${d.toFixed(0)}) / (${s}) &times; 10&minus;&sup3; = ${VsEffective.toFixed(2)} kN <br> &phi;Vn = 0.75 &times; (${Vc.toFixed(2)} + ${VsEffective.toFixed(2)})</div>
          <div class="text-emerald-400 text-[11px] font-sans font-semibold pt-1">3. HASIL AKHIR:</div>
          <div class="pl-2 border-l-2 border-emerald-500/60 text-emerald-400 font-bold">&phi;Vc = ${(0.75 * Vc).toFixed(2)} kN &nbsp;|&nbsp; &phi;Vs = ${(0.75 * VsEffective).toFixed(2)} kN &nbsp;|&nbsp; &phi;Vn = ${phiVn.toFixed(2)} kN (Vu = ${Vu.toFixed(2)} kN &rarr; ${phiVn >= Vu ? 'AMAN' : 'TIDAK AMAN'})</div>
        </div>
      `;
    }

    lastSectionData = { b, h, cc, ds, s, nt, nc, D, d, dPrime, a, c, isSafe };
    lastPMData = { b, h, fc, fy, Ast, Asc, d, dPrime, Ag, beta1, Mu, Pu };

    // Gambar Canvas Penampang & Kurva Interaksi P-M Kolom
    drawBeamSection(lastSectionData);
    drawPMDiagram(lastPMData);
  }

  function renderCanvasFallback(ctx, cw, ch, message) {
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Visualisasi gagal dimuat', cw / 2, ch / 2 - 8);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText(message || 'Periksa nilai input parameter', cw / 2, ch / 2 + 12);
  }

  /**
   * VISUALIZER 1: Gambar Penampang Lintang Balok/Kolom
   */
  function drawBeamSection(data = lastSectionData, forceLight) {
    if (!ctxSection || !canvasSection || !data) return;

    const parentW = canvasSection.parentElement ? canvasSection.parentElement.clientWidth : 0;
    const rect = canvasSection.getBoundingClientRect();
    const cw = forceLight === true ? 480 : Math.max(280, rect.width || parentW || 400);
    const ch = forceLight === true ? 360 : Math.max(240, rect.height || 300);
    const dpr = forceLight === true ? 2.5 : (window.devicePixelRatio || 1);

    canvasSection.width = cw * dpr;
    canvasSection.height = ch * dpr;
    ctxSection.resetTransform ? ctxSection.resetTransform() : ctxSection.setTransform(1, 0, 0, 1, 0, 0);
    ctxSection.scale(dpr, dpr);

    try {
      const light = isLightTheme(forceLight);
      const bgCol = forceLight === true ? '#ffffff' : (light ? '#f8fafc' : '#020617');
      const concFill = light ? '#cbd5e1' : '#334155';
      const concStroke = light ? '#475569' : '#64748b';
      const aggCol = light ? 'rgba(71, 85, 105, 0.16)' : 'rgba(226, 232, 240, 0.09)';
      const stirrupCol = light ? '#334155' : '#94a3b8';
      const dimTextCol = light ? '#0f172a' : '#e2e8f0';
      const dimLineCol = light ? '#64748b' : '#64748b';

      // Canvas Background
      ctxSection.fillStyle = bgCol;
      ctxSection.fillRect(0, 0, cw, ch);

      // Dimensi gambar proporsional
      const margin = 46;
      const maxW = cw - margin * 2;
      const maxH = ch - margin * 2;
      const bVal = Math.max(50, Number(data.b) || 350);
      const hVal = Math.max(50, Number(data.h) || 650);
      const scale = Math.min(maxW / bVal, maxH / hVal);

      const drawW = bVal * scale;
      const drawH = hVal * scale;
      const ox = (cw - drawW) / 2;
      const oy = (ch - drawH) / 2;

      // 1. Badan Beton (Abu-abu beton + garis tepi slate)
      ctxSection.fillStyle = concFill;
      ctxSection.strokeStyle = concStroke;
      ctxSection.lineWidth = 2.2;
      ctxSection.fillRect(ox, oy, drawW, drawH);
      ctxSection.strokeRect(ox, oy, drawW, drawH);

      // Tekstur agregat beton halus
      ctxSection.fillStyle = aggCol;
      for (let i = 0; i < 28; i++) {
        const rx = ox + 6 + ((i * 41) % Math.max(10, drawW - 12));
        const ry = oy + 6 + ((i * 59) % Math.max(10, drawH - 12));
        ctxSection.beginPath();
        ctxSection.arc(rx, ry, 1.3, 0, Math.PI * 2);
        ctxSection.fill();
      }

      // 2. Blok Tekan Whitney (a) di zona tekan atas
      const drawA = Math.min(drawH, Math.max(0, (Number(data.a) || 0) * scale));
      ctxSection.fillStyle = light ? 'rgba(147, 51, 234, 0.16)' : 'rgba(168, 85, 247, 0.28)';
      ctxSection.fillRect(ox, oy, drawW, drawA);

      // 3. Sengkang (Begel) di bagian dalam penampang
      const pad = Math.min(drawW * 0.25, Math.max(5, (Number(data.cc) || 40) * scale));
      const stirW = Math.max(10, drawW - 2 * pad);
      const stirH = Math.max(10, drawH - 2 * pad);
      const sx = ox + pad;
      const sy = oy + pad;

      ctxSection.strokeStyle = stirrupCol;
      ctxSection.lineWidth = Math.max(1.8, (Number(data.ds) || 10) * scale * 0.45);
      ctxSection.strokeRect(sx, sy, stirW, stirH);

      // Kait sengkang 135 deg di sudut kanan atas
      ctxSection.beginPath();
      ctxSection.moveTo(sx + stirW - 2, sy + 2);
      ctxSection.lineTo(sx + stirW - 10, sy + 10);
      ctxSection.stroke();

      // 4. Garis Sumbu Netral (c)
      const drawC = Math.min(drawH, Math.max(0, (Number(data.c) || 0) * scale));
      ctxSection.strokeStyle = light ? '#db2777' : '#ec4899';
      ctxSection.lineWidth = 1.5;
      ctxSection.setLineDash([4, 3]);
      ctxSection.beginPath();
      ctxSection.moveTo(ox - 10, oy + drawC);
      ctxSection.lineTo(ox + drawW + 10, oy + drawC);
      ctxSection.stroke();
      ctxSection.setLineDash([]);

      // 5. Titik-Titik Lingkaran Tulangan Tarik & Tekan
      const barR = Math.max(3.5, Math.min(11, ((Number(data.D) || 22) / 2) * scale));
      const dsOff = Math.max(2, (Number(data.ds) || 10) * scale * 0.55);
      const botY = sy + stirH - dsOff - barR;
      const topY = sy + dsOff + barR;

      const startX = sx + dsOff + barR;
      const endX = sx + stirW - dsOff - barR;
      const nt = Math.max(1, parseInt(data.nt) || 1);
      const nc = Math.max(0, parseInt(data.nc) || 0);

      // Tulangan Tarik Bawah (Merah-Oranye Terang)
      for (let i = 0; i < nt; i++) {
        const bx = nt === 1 ? (sx + stirW / 2) : startX + (i * (endX - startX)) / (nt - 1);
        drawRebarPoint(ctxSection, bx, botY, barR, '#ef4444', light);
      }

      // Tulangan Tekan Atas (Biru)
      if (nc > 0) {
        for (let i = 0; i < nc; i++) {
          const bx = nc === 1 ? (sx + stirW / 2) : startX + (i * (endX - startX)) / (nc - 1);
          drawRebarPoint(ctxSection, bx, topY, barR, '#2563eb', light);
        }
      }

      // 6. Garis Dimensi & Label Ukuran
      ctxSection.fillStyle = dimTextCol;
      ctxSection.strokeStyle = dimLineCol;
      ctxSection.lineWidth = 1;
      ctxSection.font = 'bold 10px JetBrains Mono, monospace';
      ctxSection.textAlign = 'center';

      // Lebar b (atas)
      ctxSection.beginPath();
      ctxSection.moveTo(ox, oy - 16); ctxSection.lineTo(ox + drawW, oy - 16);
      ctxSection.moveTo(ox, oy - 20); ctxSection.lineTo(ox, oy - 12);
      ctxSection.moveTo(ox + drawW, oy - 20); ctxSection.lineTo(ox + drawW, oy - 12);
      ctxSection.stroke();
      ctxSection.fillText(`b = ${bVal} mm`, ox + drawW / 2, oy - 22);

      // Tinggi h (kiri)
      ctxSection.beginPath();
      ctxSection.moveTo(ox - 16, oy); ctxSection.lineTo(ox - 16, oy + drawH);
      ctxSection.moveTo(ox - 20, oy); ctxSection.lineTo(ox - 12, oy);
      ctxSection.moveTo(ox - 20, oy + drawH); ctxSection.lineTo(ox - 12, oy + drawH);
      ctxSection.stroke();

      ctxSection.save();
      ctxSection.translate(ox - 24, oy + drawH / 2);
      ctxSection.rotate(-Math.PI / 2);
      ctxSection.fillText(`h = ${hVal} mm`, 0, 0);
      ctxSection.restore();

      // Label Sumbu Netral c & Blok Whitney a
      ctxSection.fillStyle = light ? '#db2777' : '#f472b6';
      ctxSection.font = 'bold 9px JetBrains Mono, monospace';
      ctxSection.textAlign = 'left';
      ctxSection.fillText(`c = ${(Number(data.c) || 0).toFixed(0)}`, ox + drawW + 6, oy + drawC + 3);

      ctxSection.fillStyle = light ? '#7e22ce' : '#c084fc';
      ctxSection.fillText(`a = ${(Number(data.a) || 0).toFixed(0)}`, ox + drawW + 6, Math.max(oy + 10, oy + drawA / 2));

      // Legend Mini Bawah
      ctxSection.font = '9px Inter, sans-serif';
      ctxSection.textAlign = 'center';
      ctxSection.fillStyle = light ? '#334155' : '#94a3b8';
      ctxSection.fillText(`Tarik: ${nt}D${data.D} (Merah)  |  Tekan: ${nc}D${data.D} (Biru)  |  Sengkang: \u2300${data.ds}-${data.s}`, cw / 2, ch - 8);
    } catch (err) {
      renderCanvasFallback(ctxSection, cw, ch, err.message);
    }
  }

  function drawRebarPoint(ctx, x, y, r, color, light) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = light ? '#0f172a' : '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  /**
   * VISUALIZER 2: Kurva Interaksi P-M Kolom Real-Time (SNI 2847:2019)
   */
  function drawPMDiagram(data = lastPMData, forceLight) {
    if (!ctxPM || !canvasPM || !data) return;

    const parentW = canvasPM.parentElement ? canvasPM.parentElement.clientWidth : 0;
    const rect = canvasPM.getBoundingClientRect();
    const cw = forceLight === true ? 480 : Math.max(280, rect.width || parentW || 400);
    const ch = forceLight === true ? 360 : Math.max(240, rect.height || 300);
    const dpr = forceLight === true ? 2.5 : (window.devicePixelRatio || 1);

    canvasPM.width = cw * dpr;
    canvasPM.height = ch * dpr;
    ctxPM.resetTransform ? ctxPM.resetTransform() : ctxPM.setTransform(1, 0, 0, 1, 0, 0);
    ctxPM.scale(dpr, dpr);

    try {
      const light = isLightTheme(forceLight);
      const bgCol = forceLight === true ? '#ffffff' : (light ? '#f8fafc' : '#020617');
      const gridCol = light ? '#e2e8f0' : '#1e293b';
      const axisCol = light ? '#334155' : '#64748b';
      const textMuted = light ? '#475569' : '#94a3b8';
      const titleCol = light ? '#0284c7' : '#38bdf8';
      const nomCurveCol = light ? '#d97706' : '#f59e0b';
      const desCurveCol = light ? '#0284c7' : '#38bdf8';

      // Background
      ctxPM.fillStyle = bgCol;
      ctxPM.fillRect(0, 0, cw, ch);

      const { b, h, fc, fy, Ast, Asc, d, dPrime, Ag, beta1, Mu, Pu } = data;
      const AsTotal = Ast + Asc;

      // 1. Hitung Titik-titik Kunci Kurva Interaksi Kolom
      // Titik A: Tekan Murni P0 & PnMax
      const P0 = (0.85 * fc * (Ag - AsTotal) + fy * AsTotal) / 1000; // kN
      const PnMax = 0.80 * P0;
      const phi_comp = 0.65;
      const phiPnMax = phi_comp * PnMax;

      // Titik Tarik Murni Pt
      const Pt = (-fy * AsTotal) / 1000; // kN
      const phiPt = 0.90 * Pt;

      // Titik Seimbang (Balanced Condition)
      const cb = (600 / (600 + fy)) * d;
      const ab = beta1 * cb;
      const eps_s_prime_b = ((cb - dPrime) / cb) * 0.003;
      const fs_prime_b = Math.min(fy, Math.max(-fy, eps_s_prime_b * 200000));

      const Cc_b = 0.85 * fc * beta1 * cb * b / 1000; // kN
      const Cs_b = Asc * (fs_prime_b - 0.85 * fc) / 1000;
      const Ts_b = Ast * fy / 1000;
      const Pb = Cc_b + Cs_b - Ts_b;
      const Mb = Math.max(10, (Cc_b * (h / 2 - ab / 2) + Cs_b * (h / 2 - dPrime) + Ts_b * (d - h / 2)) / 1000);
      const phiPb = 0.65 * Pb;
      const phiMb = 0.65 * Mb;

      // Generate Titik Envelope P-M diskret (Nominal & Terfaktor)
      const nominalCurve = [{ M: 0, P: PnMax }];
      const designCurve = [{ M: 0, P: phiPnMax }];
      const steps = 36;

      for (let i = 0; i <= steps; i++) {
        const c_val = h * (1.25 - (i / steps) * 1.20);
        if (c_val <= 0) continue;

        const a_val = Math.min(h, beta1 * c_val);
        const eps_s = ((d - c_val) / c_val) * 0.003;
        const fs = Math.min(fy, Math.max(-fy, eps_s * 200000));

        const eps_sc = ((c_val - dPrime) / c_val) * 0.003;
        const fsc = Math.min(fy, Math.max(-fy, eps_sc * 200000));

        const Cc = (0.85 * fc * a_val * b) / 1000;
        const Cs = (Asc * (fsc - 0.85 * fc)) / 1000;
        const Ts = (Ast * fs) / 1000;

        const Pn = Cc + Cs - Ts;
        const Mn = Math.max(0, (Cc * (h / 2 - a_val / 2) + Cs * (h / 2 - dPrime) + Ts * (d - h / 2)) / 1000);

        let phi_local = 0.65;
        const eps_y = fy / 200000;
        if (eps_s >= 0.005) {
          phi_local = 0.90;
        } else if (eps_s > eps_y) {
          phi_local = 0.65 + (eps_s - eps_y) * (0.25 / (0.005 - eps_y));
        }

        nominalCurve.push({ M: Mn, P: Math.min(Pn, PnMax) });
        designCurve.push({ M: Mn * phi_local, P: Math.min(Pn * phi_local, phiPnMax) });
      }
      nominalCurve.push({ M: 0, P: Pt });
      designCurve.push({ M: 0, P: phiPt });

      // Skala Plot P-M (menyertakan sisi tarik Pt sampai P0)
      const plotPadLeft = 52;
      const plotPadBottom = 34;
      const plotPadTop = 38;
      const plotPadRight = 18;

      const maxNomM = Math.max(...nominalCurve.map(pt => pt.M), Mb);
      const maxM_val = Math.max(maxNomM * 1.18, Mu * 1.25, 100);
      const minP_val = Math.min(Pt * 1.15, -100);
      const maxP_val = Math.max(P0 * 1.12, Pu * 1.2, 500);

      const plotW = cw - plotPadLeft - plotPadRight;
      const plotH = ch - plotPadTop - plotPadBottom;

      const toPxX = (m) => plotPadLeft + (m / maxM_val) * plotW;
      const toPxY = (p) => plotPadTop + ((maxP_val - p) / (maxP_val - minP_val)) * plotH;

      // Grid Horizontal & Angka Sumbu P
      ctxPM.font = '8px JetBrains Mono, monospace';
      for (let g = 0; g <= 4; g++) {
        const pVal = minP_val + (g / 4) * (maxP_val - minP_val);
        const y = toPxY(pVal);
        ctxPM.strokeStyle = gridCol;
        ctxPM.lineWidth = 1;
        ctxPM.beginPath();
        ctxPM.moveTo(plotPadLeft, y);
        ctxPM.lineTo(cw - plotPadRight, y);
        ctxPM.stroke();

        ctxPM.fillStyle = textMuted;
        ctxPM.textAlign = 'right';
        ctxPM.fillText(Math.round(pVal).toString(), plotPadLeft - 5, y + 3);
      }

      // Grid Vertikal & Angka Sumbu M
      for (let g = 1; g <= 4; g++) {
        const mVal = (g / 4) * maxM_val;
        const x = toPxX(mVal);
        ctxPM.strokeStyle = gridCol;
        ctxPM.lineWidth = 1;
        ctxPM.beginPath();
        ctxPM.moveTo(x, plotPadTop);
        ctxPM.lineTo(x, ch - plotPadBottom);
        ctxPM.stroke();

        ctxPM.fillStyle = textMuted;
        ctxPM.textAlign = 'center';
        ctxPM.fillText(Math.round(mVal).toString(), x, ch - plotPadBottom + 11);
      }

      // Sumbu Utama (M=0 & P=0)
      const zeroY = toPxY(0);
      ctxPM.strokeStyle = axisCol;
      ctxPM.lineWidth = 1.5;
      ctxPM.beginPath();
      ctxPM.moveTo(plotPadLeft, zeroY);
      ctxPM.lineTo(cw - plotPadRight, zeroY);
      ctxPM.moveTo(plotPadLeft, plotPadTop);
      ctxPM.lineTo(plotPadLeft, ch - plotPadBottom);
      ctxPM.stroke();

      // 2. Plot Kurva Nominal (Pn - Mn) Putus-putus
      ctxPM.save();
      ctxPM.strokeStyle = nomCurveCol;
      ctxPM.lineWidth = 1.5;
      ctxPM.setLineDash([4, 3]);
      ctxPM.beginPath();
      nominalCurve.forEach((pt, idx) => {
        const px = toPxX(pt.M);
        const py = toPxY(pt.P);
        if (idx === 0) ctxPM.moveTo(px, py);
        else ctxPM.lineTo(px, py);
      });
      ctxPM.stroke();
      ctxPM.restore();

      // 3. Plot Kurva Terfaktor (phi Pn - phi Mn) Solid + Fill
      ctxPM.save();
      ctxPM.strokeStyle = desCurveCol;
      ctxPM.lineWidth = 2.4;
      ctxPM.beginPath();
      designCurve.forEach((pt, idx) => {
        const px = toPxX(pt.M);
        const py = toPxY(pt.P);
        if (idx === 0) ctxPM.moveTo(px, py);
        else ctxPM.lineTo(px, py);
      });
      ctxPM.closePath();
      ctxPM.fillStyle = light ? 'rgba(2, 132, 199, 0.12)' : 'rgba(56, 189, 248, 0.12)';
      ctxPM.fill();
      ctxPM.stroke();
      ctxPM.restore();

      // 4. Cek Apakah Titik (Mu, Pu) Berada Di Dalam Kurva Desain
      let maxAllowedM_at_Pu = 0;
      for (let idx = 0; idx < designCurve.length - 1; idx++) {
        const p1 = designCurve[idx];
        const p2 = designCurve[idx + 1];
        if ((Pu <= p1.P && Pu >= p2.P) || (Pu >= p1.P && Pu <= p2.P)) {
          const denom = p2.P - p1.P;
          const t = Math.abs(denom) > 1e-6 ? (Pu - p1.P) / denom : 0;
          const mAtP = p1.M + t * (p2.M - p1.M);
          if (mAtP > maxAllowedM_at_Pu) maxAllowedM_at_Pu = mAtP;
        }
      }
      const isPMInside = Pu <= phiPnMax && Pu >= phiPt && Mu <= maxAllowedM_at_Pu;

      // Plot Titik Beban Aktual (Mu, Pu)
      const workPtX = toPxX(Mu);
      const workPtY = toPxY(Pu);
      const markerCol = isPMInside ? '#10b981' : '#f43f5e';

      drawStarMarker(ctxPM, workPtX, workPtY, 6.5, markerCol, light ? '#0f172a' : '#ffffff');

      // Anotasi Teks Titik Kerja
      ctxPM.fillStyle = light ? '#0f172a' : '#ffffff';
      ctxPM.font = 'bold 8.5px JetBrains Mono, monospace';
      ctxPM.textAlign = 'left';
      ctxPM.fillText(`(${Mu}, ${Pu})`, Math.min(cw - 75, workPtX + 8), Math.max(plotPadTop + 20, workPtY - 6));

      // Label Sumbu
      ctxPM.fillStyle = textMuted;
      ctxPM.font = 'bold 9.5px Inter, sans-serif';
      ctxPM.textAlign = 'center';
      ctxPM.fillText('Momen Lentur, M (kNm)', plotPadLeft + plotW / 2, ch - 8);

      ctxPM.save();
      ctxPM.translate(13, plotPadTop + plotH / 2);
      ctxPM.rotate(-Math.PI / 2);
      ctxPM.fillText('Gaya Aksial, P (kN)', 0, 0);
      ctxPM.restore();

      // Judul & Legend Mini (2 baris agar tidak bertabrakan)
      ctxPM.fillStyle = titleCol;
      ctxPM.font = 'bold 10px Inter, sans-serif';
      ctxPM.textAlign = 'left';
      ctxPM.fillText('KURVA INTERAKSI P-M KOLOM', plotPadLeft, 14);

      ctxPM.font = '8.5px Inter, sans-serif';
      ctxPM.textAlign = 'left';
      ctxPM.fillStyle = nomCurveCol;
      ctxPM.fillText('--- Nominal (Pn-Mn)', plotPadLeft, 26);
      ctxPM.fillStyle = desCurveCol;
      ctxPM.fillText('\u2014 Rencana (\u03A6Pn-\u03A6Mn)', plotPadLeft + 110, 26);
    } catch (err) {
      renderCanvasFallback(ctxPM, cw, ch, err.message);
    }
  }

  function drawStarMarker(ctx, cx, cy, outerR, fill, stroke) {
    const spikes = 5;
    const innerR = outerR * 0.45;
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function getPrintImages() {
    if (!lastSectionData || !lastPMData) return { sectionImg: '', pmImg: '' };
    drawBeamSection(lastSectionData, true);
    const sectionImg = canvasSection ? canvasSection.toDataURL('image/png') : '';
    drawPMDiagram(lastPMData, true);
    const pmImg = canvasPM ? canvasPM.toDataURL('image/png') : '';
    // Restore active UI theme
    drawBeamSection(lastSectionData);
    drawPMDiagram(lastPMData);
    return { sectionImg, pmImg };
  }

  function redraw(forceLight) {
    drawBeamSection(lastSectionData, forceLight);
    drawPMDiagram(lastPMData, forceLight);
  }

  function init() {
    const inputs = [elB, elH, elCc, elDs, elS, elFc, elFy, elNt, elNc, elD, elMu, elVu, elPu];
    inputs.forEach(inp => {
      if (inp) {
        inp.addEventListener('input', calculate);
        inp.addEventListener('change', calculate);
      }
    });

    const presetSelect = document.getElementById('beamPresetSelect');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (presets[val]) {
          const p = presets[val];
          if (elB) elB.value = p.b;
          if (elH) elH.value = p.h;
          if (elCc) elCc.value = p.cc;
          if (elDs) elDs.value = p.ds;
          if (elS) elS.value = p.s;
          if (elFc) elFc.value = p.fc;
          if (elFy) elFy.value = p.fy;
          if (elNt) elNt.value = p.nt;
          if (elNc) elNc.value = p.nc;
          if (elD) elD.value = p.d;
          if (elMu) elMu.value = p.mu;
          if (elVu) elVu.value = p.vu;
          if (elPu) elPu.value = p.pu;
          calculate();
        }
      });
    }

    const btnReset = document.getElementById('btnResetBeam');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        const p = presets['balok-gedung'];
        if (elB) elB.value = p.b;
        if (elH) elH.value = p.h;
        if (elCc) elCc.value = p.cc;
        if (elDs) elDs.value = p.ds;
        if (elS) elS.value = p.s;
        if (elFc) elFc.value = p.fc;
        if (elFy) elFy.value = p.fy;
        if (elNt) elNt.value = p.nt;
        if (elNc) elNc.value = p.nc;
        if (elD) elD.value = p.d;
        if (elMu) elMu.value = p.mu;
        if (elVu) elVu.value = p.vu;
        if (elPu) elPu.value = p.pu;
        calculate();
      });
    }

    calculate();
    window.addEventListener('resize', calculate);
  }

  return {
    init,
    calculate,
    redraw,
    drawBeamSection,
    drawPMDiagram,
    getPrintImages,
    getResults: () => currentResults
  };
})();

