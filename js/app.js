/**
 * CivilStruct Pro - Application Master Controller
 * Menghubungkan dan mengorkestrasi 6 Modul Utama Teknik Sipil:
 * 1. Balok & Kolom Beton (SNI 2847:2019)
 * 2. Gelagar Jembatan Komposit (SNI 1725:2016)
 * 3. Jembatan Kabel Pancang (UNTIDAR Metode IIIa & IIIb)
 * 4. Jembatan Gantung (UNTIDAR Mekanika Kabel Parabolik)
 * 5. Beban Gempa Statik Ekuivalen (SNI 1726:2019)
 * 6. Konverter Satuan & Formularium Teknik Sipil
 */

// Fungsi Global untuk Navigasi Tab
function switchTab(tabId) {
  // Sembunyikan semua tab content
  const contents = document.querySelectorAll('.tab-content');
  contents.forEach(content => {
    content.classList.add('hidden');
    content.classList.remove('block');
  });

  // Tampilkan tab yang dipilih
  const activeContent = document.getElementById(tabId);
  if (activeContent) {
    activeContent.classList.remove('hidden');
    activeContent.classList.add('block');
  }

  // Update styling tombol tab
  const tabButtons = document.querySelectorAll('.nav-tab');
  tabButtons.forEach(btn => {
    btn.classList.remove('active', 'text-white', 'text-blue-400');
    btn.classList.add('text-slate-400');
  });

  const activeBtn = document.getElementById(`tabBtn-${tabId}`);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.classList.remove('text-slate-400');
  }

  // Trigger recalculate & re-render canvas saat tab dibuka
  setTimeout(() => {
    if (tabId === 'modul-balok-kolom' && typeof BeamColumnModule !== 'undefined') {
      BeamColumnModule.calculate();
    } else if (tabId === 'modul-jembatan' && typeof BridgeEnterpriseModule !== 'undefined') {
      BridgeEnterpriseModule.calculate();
    } else if (tabId === 'modul-kabel-pancang' && typeof CableStayedModule !== 'undefined') {
      CableStayedModule.calculate();
    } else if (tabId === 'modul-jembatan-gantung' && typeof SuspensionBridgeModule !== 'undefined') {
      SuspensionBridgeModule.calculate();
    } else if (tabId === 'modul-gempa' && typeof SeismicModule !== 'undefined') {
      SeismicModule.calculate();
    } else if (tabId === 'modul-audit-sheet' && typeof CalcSheetModule !== 'undefined') {
      CalcSheetModule.generateReport();
    }
  }, 40);
}

// Fungsi Global untuk Mengatur Tema Gelap / Terang
function applyTheme(theme) {
  const isLight = theme === 'light';
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
  document.documentElement.classList.toggle('dark', !isLight);
  localStorage.setItem('civilstruct_theme', isLight ? 'light' : 'dark');

  const icon = document.getElementById('themeToggleIcon');
  const label = document.getElementById('themeToggleLabel');
  if (icon) {
    icon.className = isLight
      ? 'fa-solid fa-moon text-indigo-400'
      : 'fa-solid fa-sun text-amber-400';
  }
  if (label) {
    label.innerText = isLight ? 'Mode Gelap' : 'Mode Terang';
  }

  // Re-render seluruh canvas agar menyesuaikan warna tema aktif
  if (typeof BeamColumnModule !== 'undefined' && BeamColumnModule.redraw) {
    BeamColumnModule.redraw();
  }
  if (typeof BridgeEnterpriseModule !== 'undefined' && BridgeEnterpriseModule.redraw) {
    BridgeEnterpriseModule.redraw();
  }
  if (typeof CableStayedModule !== 'undefined' && CableStayedModule.redraw) {
    CableStayedModule.redraw();
  }
  if (typeof SuspensionBridgeModule !== 'undefined' && SuspensionBridgeModule.redraw) {
    SuspensionBridgeModule.redraw();
  }
  if (typeof SeismicModule !== 'undefined' && SeismicModule.redraw) {
    SeismicModule.redraw();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Inisialisasi Tema Gelap / Terang
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(initialTheme);

  const btnThemeToggle = document.getElementById('btnThemeToggle');
  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  // Inisialisasi Tanggal Cetak
  const elPrintDate = document.getElementById('printHeaderDate');
  if (elPrintDate) {
    const now = new Date();
    elPrintDate.innerText = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  // Inisialisasi 6 Modul Teknik Sipil (btnPrintReport dikelola penuh oleh CalcSheetModule)
  if (typeof BeamColumnModule !== 'undefined') {
    BeamColumnModule.init();
  }

  if (typeof BridgeEnterpriseModule !== 'undefined') {
    BridgeEnterpriseModule.init();
  }

  if (typeof CableStayedModule !== 'undefined') {
    CableStayedModule.init();
  }

  if (typeof SuspensionBridgeModule !== 'undefined') {
    SuspensionBridgeModule.init();
  }

  if (typeof SeismicModule !== 'undefined') {
    SeismicModule.init();
  }

  if (typeof CalcSheetModule !== 'undefined') {
    CalcSheetModule.init();
  }

  if (typeof ConverterModule !== 'undefined') {
    ConverterModule.init();
  }

  if (typeof ExcelExportModule !== 'undefined') {
    ExcelExportModule.init();
  }

  console.log('CivilStruct Pro Suite (SNI 2847, SNI 1725, SNI 1726, UNTIDAR Bridges) Ready.');
});
