const ERM_FORMS = [
  {
    key: 'form-01',
    num: 1,
    title: 'Absen Rawat Jalan',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Kunjungan', type: 'date' },
      { id: 'jamDatang', label: 'Jam Datang', type: 'time' },
      { id: 'poli', label: 'Unit / Poli Tujuan', type: 'text', placeholder: 'Poli Umum / Rehabilitasi' },
      { id: 'statusKunjungan', label: 'Status Kunjungan', type: 'select', options: ['Baru', 'Lama / Kontrol', 'Rujukan'] },
      { id: 'petugasPendaftaran', label: 'Petugas Pendaftaran', type: 'text' },
      { id: 'keterangan', label: 'Keterangan Kehadiran', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-02',
    num: 2,
    title: 'Form Hak Dan Kewajiban',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Penjelasan', type: 'date' },
      { id: 'penerimaInformasi', label: 'Nama Penerima Informasi (Klien/Wali)', type: 'text' },
      { id: 'hubungan', label: 'Hubungan dengan Klien', type: 'text', placeholder: 'Diri sendiri / Orang tua / Wali' },
      { id: 'petugasPemberi', label: 'Petugas Pemberi Informasi', type: 'text' },
      { id: 'ringkasanHak', label: 'Poin Hak Pasien yang Disampaikan', type: 'textarea', full: true, placeholder: 'Mendapat layanan bermutu, kerahasiaan data medis, informasi tindakan...' },
      { id: 'ringkasanKewajiban', label: 'Poin Kewajiban Pasien yang Disepakati', type: 'textarea', full: true, placeholder: 'Memberi informasi jujur, mematuhi aturan klinik & rencana terapi...' },
    ],
  },
  {
    key: 'form-03',
    num: 3,
    title: 'Form Registrasi',
    showVisits: false,
    fields: [
      { id: 'tanggalRegistrasi', label: 'Tanggal Registrasi', type: 'date' },
      { id: 'sumberRujukan', label: 'Asal / Sumber Rujukan', type: 'select', options: ['Datang Sendiri (Voluntary)', 'Keluarga', 'Kepolisian / BNN', 'Puskesmas / RS', 'Lainnya'] },
      { id: 'pendidikan', label: 'Pendidikan Terakhir', type: 'text' },
      { id: 'pekerjaan', label: 'Pekerjaan', type: 'text' },
      { id: 'statusPerkawinan', label: 'Status Perkawinan', type: 'select', options: ['Belum Menikah', 'Menikah', 'Cerai'] },
      { id: 'penanggungJawab', label: 'Nama Wali / Penanggung Jawab', type: 'text' },
      { id: 'teleponWali', label: 'No. HP Wali / Keluarga', type: 'text' },
      { id: 'catatanRegistrasi', label: 'Catatan Registrasi', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-04',
    num: 4,
    title: 'Surat Pernyataan Klien',
    showVisits: false,
    fields: [
      { id: 'nomorSurat', label: 'Nomor Surat', type: 'text' },
      { id: 'tanggal', label: 'Tanggal Pernyataan', type: 'date' },
      { id: 'isiPernyataan', label: 'Isi Pernyataan Klien', type: 'textarea', full: true, placeholder: 'Menyatakan bersedia mengikuti program layanan/rehabilitasi di Klinik Pratama BNNK Ciamis...' },
      { id: 'saksi', label: 'Nama Saksi / Petugas', type: 'text' },
      { id: 'catatan', label: 'Keterangan Tambahan', type: 'text' },
    ],
  },
  {
    key: 'form-05',
    num: 5,
    title: 'Surat Pernyataan Klien',
    showVisits: false,
    fields: [
      { id: 'nomorSurat', label: 'Nomor Surat', type: 'text' },
      { id: 'tanggal', label: 'Tanggal Pernyataan', type: 'date' },
      { id: 'namaWali', label: 'Nama Keluarga / Wali (jika diwakili)', type: 'text' },
      { id: 'isiPernyataan', label: 'Isi Pernyataan Lanjutan / Persetujuan', type: 'textarea', full: true, placeholder: 'Pernyataan kesediaan mematuhi tata tertib dan jadwal kontrol...' },
      { id: 'petugas', label: 'Petugas Pendamping', type: 'text' },
      { id: 'catatan', label: 'Keterangan Tambahan', type: 'text' },
    ],
  },
  {
    key: 'form-06',
    num: 6,
    title: 'Form Rekam Medis',
    showVisits: true,
    fields: [
      { id: 'tanggal', label: 'Tanggal Pemeriksaan', type: 'date' },
      { id: 'dokter', label: 'Dokter Pemeriksa', type: 'text' },
      { id: 'riwayatPenyakitDahulu', label: 'Riwayat Penyakit Dahulu', type: 'textarea' },
      { id: 'riwayatZat', label: 'Riwayat Penggunaan Zat / Obat', type: 'textarea' },
      { id: 'pemeriksaanUmum', label: 'Status Generalis / Pemeriksaan Umum', type: 'textarea', full: true },
      { id: 'rencanaLayanan', label: 'Rencana Penatalaksanaan Awal', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-07',
    num: 7,
    title: 'Form Risiko Jatuh',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Penilaian', type: 'date' },
      { id: 'petugas', label: 'Petugas Penilai', type: 'text' },
      { id: 'caraBerjalan', label: 'Cara Berjalan (Tidak seimbang / sempoyongan)', type: 'select', options: ['Tidak', 'Ya'] },
      { id: 'alatBantu', label: 'Menggunakan Alat Bantu Jalan', type: 'select', options: ['Tidak', 'Ya'] },
      { id: 'menopang', label: 'Menopang Saat Akan Duduk', type: 'select', options: ['Tidak', 'Ya'] },
      { id: 'tingkatRisiko', label: 'Hasil Kategori Risiko Jatuh', type: 'select', options: ['Tidak Berisiko', 'Risiko Rendah', 'Risiko Tinggi'] },
      { id: 'tindakanPencegahan', label: 'Edukasi & Tindakan Pencegahan', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-08',
    num: 8,
    title: 'Catatan Perkembangan',
    showVisits: true,
    fields: [
      { id: 'tanggal', label: 'Tanggal Evaluasi', type: 'date' },
      { id: 'petugas', label: 'Dokter / Konselor / Perawat', type: 'text' },
      { id: 'ringkasanPerkembangan', label: 'Ringkasan Perkembangan Klien', type: 'textarea', full: true },
      { id: 'rencanaTindakLanjut', label: 'Rencana Tindak Lanjut', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-09',
    num: 9,
    title: 'Form Resume Skrining',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Skrining', type: 'date' },
      { id: 'instrumen', label: 'Instrumen Skrining', type: 'text', placeholder: 'ASSIST / DAST-10 / Lainnya' },
      { id: 'skorTotal', label: 'Skor Total', type: 'text' },
      { id: 'tingkatRisiko', label: 'Kategori Risiko', type: 'select', options: ['Rendah', 'Sedang', 'Tinggi'] },
      { id: 'zatDominan', label: 'Zat / Keluhan Utama Teridentifikasi', type: 'textarea', full: true },
      { id: 'rekomendasi', label: 'Rekomendasi Intervensi / Layanan', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-10',
    num: 10,
    title: 'Form Torehan Pena Raja',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal', type: 'date' },
      { id: 'pembimbing', label: 'Pembimbing / Konselor', type: 'text' },
      { id: 'topikRefleksi', label: 'Topik / Tema Torehan', type: 'text', full: true },
      { id: 'isiTorehan', label: 'Isi Catatan / Refleksi Klien', type: 'textarea', full: true },
      { id: 'tanggapanPetugas', label: 'Catatan Umpan Balik Petugas', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-11',
    num: 11,
    title: 'BARC',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Penilaian BARC-10', type: 'date' },
      { id: 'penilai', label: 'Petugas / Konselor', type: 'text' },
      { id: 'skorBarc', label: 'Total Skor BARC-10', type: 'text', placeholder: 'Skala 10 - 60' },
      { id: 'kategori', label: 'Interpretasi Modalitas Pemulihan', type: 'select', options: ['Rendah', 'Sedang', 'Baik / Tinggi'] },
      { id: 'catatanBarc', label: 'Catatan Hasil & Dukungan Pemulihan', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-12',
    num: 12,
    title: 'Form Pencatatan Konseling',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Konseling', type: 'date' },
      { id: 'sesiKe', label: 'Sesi Ke-', type: 'text', placeholder: 'Contoh: Sesi 1' },
      { id: 'konselor', label: 'Nama Konselor', type: 'text' },
      { id: 'jenisKonseling', label: 'Jenis Konseling', type: 'select', options: ['Individu', 'Keluarga', 'Kelompok'] },
      { id: 'masalahUtama', label: 'Topik / Masalah yang Dibahas', type: 'textarea', full: true },
      { id: 'hasilKonseling', label: 'Hasil Konseling & Komitmen Klien', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-13',
    num: 13,
    title: 'Pemeriksaan urine',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Pemeriksaan', type: 'date' },
      { id: 'petugasLab', label: 'Petugas Pemeriksa', type: 'text' },
      { id: 'amp', label: 'AMP (Amphetamine)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'met', label: 'MET (Methamphetamine)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'thc', label: 'THC (Cannabis / Ganja)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'mop', label: 'MOP (Morphine / Opiat)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'bzo', label: 'BZO (Benzodiazepine)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'coc', label: 'COC (Cocaine)', type: 'select', options: ['Negatif (-)', 'Positif (+)'] },
      { id: 'catatanLab', label: 'Catatan Hasil Pemeriksaan Urine', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-14',
    num: 14,
    title: 'surat keterangan Rehab',
    showVisits: false,
    fields: [
      { id: 'nomorSurat', label: 'Nomor Surat', type: 'text' },
      { id: 'tanggal', label: 'Tanggal Terbit', type: 'date' },
      { id: 'periodeRehab', label: 'Periode Rehabilitasi', type: 'text', placeholder: 'Contoh: Jan - Mar 2026' },
      { id: 'statusRehab', label: 'Status Layanan', type: 'select', options: ['Sedang Menjalani Rawat Jalan', 'Selesai Program Rawat Jalan', 'Rujuk Rawat Inap'] },
      { id: 'dokterPenanggungJawab', label: 'Dokter / Kepala Klinik', type: 'text' },
      { id: 'keterangan', label: 'Keperluan / Keterangan Surat', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-15',
    num: 15,
    title: 'URICA',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Penilaian URICA', type: 'date' },
      { id: 'petugas', label: 'Konselor / Petugas', type: 'text' },
      { id: 'precontemplation', label: 'Skor Precontemplation', type: 'text' },
      { id: 'contemplation', label: 'Skor Contemplation', type: 'text' },
      { id: 'action', label: 'Skor Action', type: 'text' },
      { id: 'maintenance', label: 'Skor Maintenance', type: 'text' },
      { id: 'tahapKesiapan', label: 'Tahap Kesiapan Berubah Dominan', type: 'select', options: ['Precontemplation', 'Contemplation', 'Action', 'Maintenance'] },
      { id: 'catatanUrica', label: 'Catatan Interpretasi URICA', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-16',
    num: 16,
    title: 'Whoqol',
    showVisits: false,
    fields: [
      { id: 'tanggal', label: 'Tanggal Penilaian WHOQOL-BREF', type: 'date' },
      { id: 'petugas', label: 'Petugas / Konselor', type: 'text' },
      { id: 'domainFisik', label: 'Domain 1: Kesehatan Fisik', type: 'text' },
      { id: 'domainPsikologis', label: 'Domain 2: Psikologis', type: 'text' },
      { id: 'domainSosial', label: 'Domain 3: Hubungan Sosial', type: 'text' },
      { id: 'domainLingkungan', label: 'Domain 4: Lingkungan', type: 'text' },
      { id: 'catatanWhoqol', label: 'Kesimpulan Kualitas Hidup', type: 'textarea', full: true },
    ],
  },
  {
    key: 'form-17',
    num: 17,
    title: 'surat keteragan rehab',
    showVisits: false,
    fields: [
      { id: 'nomorSurat', label: 'Nomor Surat', type: 'text' },
      { id: 'tanggal', label: 'Tanggal Terbit', type: 'date' },
      { id: 'tujuanSurat', label: 'Ditujukan Kepada', type: 'text' },
      { id: 'statusKeterangan', label: 'Status Keterangan', type: 'select', options: ['Aktif Mengikuti Rehabilitasi', 'Telah Menyelesaikan Program', 'Dalam Masa Pemantauan'] },
      { id: 'penandatangan', label: 'Pejabat / Dokter Penandatangan', type: 'text' },
      { id: 'keterangan', label: 'Isi Keterangan Tambahan', type: 'textarea', full: true },
    ],
  },
];

const state = {
  patients: [],
  visits: [],
  formsByKey: {},
  selectedPatientId: null,
  activeFormKey: 'form-01',
  paperSize: 'A4',
  reviewMode: false,
};

const el = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const toast = el('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add('hidden'), 3200);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function calcAge(dob) {
  if (!dob) return '-';
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return '-';
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age -= 1;
  return `${age} thn`;
}

function formatDateTime(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function localDateTimeNow() {
  const d = new Date();
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

function applyPaperSize() {
  const sheet = el('paperSheet');
  sheet.classList.remove('paper-a4', 'paper-f4');
  sheet.classList.add(state.paperSize === 'F4' ? 'paper-f4' : 'paper-a4');
  el('docPaperLabel').textContent = state.paperSize === 'F4' ? 'F4 (215×330 mm)' : 'A4 (210×297 mm)';

  const sizeRule = state.paperSize === 'F4' ? '215mm 330mm' : '210mm 297mm';
  // Margin kanan 2.5 cm (25mm) untuk pembolong kertas saat cetak/PDF
  el('dynamicPageStyle').textContent = `@media print { @page { size: ${sizeRule}; margin: 14mm 25mm 14mm 14mm; } }`;
}

function renderFormNav() {
  const nav = el('formNav');
  nav.innerHTML = ERM_FORMS.map((f) => {
    const active = f.key === state.activeFormKey ? 'active' : '';
    return `
      <button type="button" class="form-nav-item ${active}" data-form-key="${escapeHtml(f.key)}">
        <span class="form-nav-num">${f.num}</span>
        <span>${escapeHtml(f.title)}</span>
      </button>
    `;
  }).join('');

  nav.querySelectorAll('.form-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFormKey = btn.dataset.formKey;
      renderFormNav();
      renderActiveForm();
    });
  });
}

async function loadStats() {
  try {
    const s = await api('/api/stats');
    el('statPatients').textContent = s.totalPatients;
    el('statToday').textContent = s.visitsToday;
    el('statVisits').textContent = s.totalVisits;
  } catch {
    // ignore
  }
}

async function loadPatients() {
  const q = encodeURIComponent(el('searchPatient').value.trim());
  const data = await api(`/api/patients?q=${q}`);
  state.patients = data.patients;
  renderPatientSelect();

  if (state.selectedPatientId) {
    const stillExists = state.patients.find((p) => p.id === state.selectedPatientId);
    if (stillExists) {
      renderPatientDetail(stillExists);
    } else {
      state.selectedPatientId = null;
      el('patientWorkspace').classList.add('hidden');
      el('emptyState').classList.remove('hidden');
    }
  } else if (state.patients.length > 0) {
    await selectPatient(state.patients[0].id);
  }
}

function renderPatientSelect() {
  const sel = el('patientSelect');
  if (!state.patients.length) {
    sel.innerHTML = '<option value="">-- Belum ada pasien --</option>';
    return;
  }
  sel.innerHTML = state.patients
    .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.noRm)} - ${escapeHtml(p.nama)}</option>`)
    .join('');
  if (state.selectedPatientId) {
    sel.value = state.selectedPatientId;
  }
}

async function selectPatient(id) {
  if (!id) return;
  state.selectedPatientId = id;
  el('patientSelect').value = id;
  const patient = state.patients.find((p) => p.id === id);
  if (!patient) return;

  el('emptyState').classList.add('hidden');
  el('patientWorkspace').classList.remove('hidden');
  renderPatientDetail(patient);
  await Promise.all([loadPatientForms(), loadVisits()]);
  renderActiveForm();
}

function renderPatientDetail(p) {
  el('detailNoRm').textContent = p.noRm;
  el('detailNama').textContent = p.nama;
  el('docNoRm').textContent = p.noRm;

  const alergiBadge = el('detailAlergiBadge');
  if (p.alergi && p.alergi.toLowerCase() !== 'tidak ada') {
    alergiBadge.textContent = `Alergi: ${p.alergi}`;
    alergiBadge.classList.remove('hidden');
  } else {
    alergiBadge.classList.add('hidden');
  }

  el('docPatientStrip').innerHTML = `
    <div><strong>Nama:</strong> ${escapeHtml(p.nama)}</div>
    <div><strong>JK / Umur:</strong> ${p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'} / ${calcAge(p.tanggalLahir)}</div>
    <div><strong>NIK:</strong> ${escapeHtml(p.nik || '-')}</div>
    <div><strong>Tgl Lahir:</strong> ${escapeHtml(p.tanggalLahir || '-')}</div>
    <div><strong>Telepon:</strong> ${escapeHtml(p.telepon || '-')}</div>
    <div><strong>Alergi:</strong> ${escapeHtml(p.alergi || 'Tidak ada')}</div>
  `;
}

async function loadPatientForms() {
  if (!state.selectedPatientId) return;
  const res = await api(`/api/forms?patientId=${encodeURIComponent(state.selectedPatientId)}`);
  state.formsByKey = {};
  for (const f of res.forms || []) {
    state.formsByKey[f.formKey] = f;
  }
}

function renderActiveForm() {
  if (!state.selectedPatientId) return;
  const schema = ERM_FORMS.find((f) => f.key === state.activeFormKey) || ERM_FORMS[0];
  const savedRecord = state.formsByKey[schema.key];
  const savedData = (savedRecord && savedRecord.data) || {};

  el('activeFormTitle').textContent = `${schema.num}. ${schema.title}`;
  el('activeFormSavedAt').textContent = savedRecord
    ? `Tersimpan: ${formatDateTime(savedRecord.updatedAt)}`
    : 'Belum disimpan';

  const fieldsHtml = schema.fields
    .map((field) => {
      const val = savedData[field.id] ?? '';
      const cls = field.full ? 'erm-field full' : 'erm-field';
      let control = '';
      if (field.type === 'textarea') {
        control = `<textarea class="input" name="${escapeHtml(field.id)}" rows="3" placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(val)}</textarea>`;
      } else if (field.type === 'select') {
        const opts = (field.options || [])
          .map((opt) => `<option value="${escapeHtml(opt)}" ${val === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`)
          .join('');
        control = `<select class="input" name="${escapeHtml(field.id)}"><option value="">-- Pilih --</option>${opts}</select>`;
      } else {
        control = `<input class="input" type="${escapeHtml(field.type || 'text')}" name="${escapeHtml(field.id)}" value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || '')}" />`;
      }
      return `<div class="${cls}"><label>${escapeHtml(field.label)}</label>${control}</div>`;
    })
    .join('');

  el('formBody').innerHTML = `
    <form id="activeErmForm" class="erm-form-fields">
      ${fieldsHtml}
      <div class="signature-row">
        <div class="signature-box">
          <div>Klien / Wali</div>
          <div class="signature-space"></div>
          <div>( ........................................ )</div>
        </div>
        <div class="signature-box">
          <div>Ciamis, ....................<br/>Petugas / Pemeriksa</div>
          <div class="signature-space"></div>
          <div>( ........................................ )</div>
        </div>
      </div>
      <div class="erm-form-actions no-print">
        <button type="submit" class="btn btn-primary">Simpan Formulir</button>
      </div>
    </form>
  `;

  el('activeErmForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {};
    for (const [k, v] of formData.entries()) {
      data[k] = String(v);
    }
    try {
      const res = await api('/api/forms', {
        method: 'PUT',
        body: JSON.stringify({
          patientId: state.selectedPatientId,
          formKey: schema.key,
          data,
        }),
      });
      state.formsByKey[schema.key] = res.form;
      el('activeFormSavedAt').textContent = `Tersimpan: ${formatDateTime(res.form.updatedAt)}`;
      showToast(`${schema.num}. ${schema.title} disimpan.`);
    } catch (err) {
      showToast(`Gagal menyimpan: ${err.message}`);
    }
  });

  if (schema.showVisits) {
    el('visitSection').classList.remove('hidden');
  } else {
    el('visitSection').classList.add('hidden');
  }
}

async function loadVisits() {
  if (!state.selectedPatientId) return;
  const q = encodeURIComponent(el('searchVisit').value.trim());
  const data = await api(`/api/visits?patientId=${encodeURIComponent(state.selectedPatientId)}&q=${q}`);
  state.visits = data.visits;
  renderVisits();
}

function renderVisits() {
  const container = el('visitList');
  if (!state.visits.length) {
    container.innerHTML = '<div class="visit-card"><p style="margin:0;color:#64748b;font-size:12.5px;">Belum ada catatan kunjungan SOAP.</p></div>';
    return;
  }

  container.innerHTML = state.visits
    .map((v) => {
      const tv = v.tandaVital || {};
      const vitals = [
        tv.tekananDarah ? `TD: ${tv.tekananDarah} mmHg` : null,
        tv.nadi ? `Nadi: ${tv.nadi} x/mnt` : null,
        tv.suhu ? `Suhu: ${tv.suhu} °C` : null,
        tv.respirasi ? `RR: ${tv.respirasi} x/mnt` : null,
        tv.beratBadan ? `BB: ${tv.beratBadan} kg` : null,
        tv.tinggiBadan ? `TB: ${tv.tinggiBadan} cm` : null,
      ].filter(Boolean);

      return `
        <article class="visit-card">
          <div class="visit-header">
            <div class="visit-meta">
              <strong>${escapeHtml(formatDateTime(v.tanggalKunjungan))}</strong>
              <span class="poli-badge">${escapeHtml(v.poli || 'Umum')}</span>
              ${v.dokter ? `<span style="font-size:12px;color:#64748b;">Pemeriksa: ${escapeHtml(v.dokter)}</span>` : ''}
            </div>
            <div class="no-print" style="display:flex;gap:6px;">
              <button class="btn btn-ghost btn-xs" data-edit-visit="${escapeHtml(v.id)}">Edit</button>
              <button class="btn btn-danger-ghost btn-xs" data-del-visit="${escapeHtml(v.id)}">Hapus</button>
            </div>
          </div>
          ${vitals.length ? `<div class="vitals-chips">${vitals.map((x) => `<span class="vital-chip">${escapeHtml(x)}</span>`).join('')}</div>` : ''}
          <div class="soap-grid">
            <div class="soap-item"><strong>S (Keluhan Utama)</strong><p>${escapeHtml(v.keluhanUtama || '-')}</p></div>
            <div class="soap-item"><strong>O (Pemeriksaan Fisik)</strong><p>${escapeHtml(v.pemeriksaanFisik || '-')}</p></div>
            <div class="soap-item"><strong>A (Diagnosa)</strong><p>${escapeHtml(v.diagnosa || '-')}</p></div>
            <div class="soap-item"><strong>P (Terapi / Tindakan)</strong><p>${escapeHtml(v.terapi || '-')}</p></div>
          </div>
          ${v.catatan ? `<p style="margin:6px 0 0;font-size:12px;color:#64748b;"><strong>Catatan:</strong> ${escapeHtml(v.catatan)}</p>` : ''}
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('[data-edit-visit]').forEach((btn) => {
    btn.addEventListener('click', () => openVisitModal(btn.dataset.editVisit));
  });
  container.querySelectorAll('[data-del-visit]').forEach((btn) => {
    btn.addEventListener('click', () => deleteVisit(btn.dataset.delVisit));
  });
}

function openModal(id) {
  el(id).classList.remove('hidden');
}

function closeModal(id) {
  el(id).classList.add('hidden');
}

function openPatientModal(patient = null) {
  el('patientForm').reset();
  el('pId').value = patient ? patient.id : '';
  el('patientModalTitle').textContent = patient ? 'Edit Data Pasien' : 'Pasien Baru';
  if (patient) {
    el('pNoRm').value = patient.noRm || '';
    el('pNik').value = patient.nik || '';
    el('pNama').value = patient.nama || '';
    el('pTanggalLahir').value = patient.tanggalLahir || '';
    el('pJenisKelamin').value = patient.jenisKelamin || 'L';
    el('pTelepon').value = patient.telepon || '';
    el('pGolonganDarah').value = patient.golonganDarah || '';
    el('pAlergi').value = patient.alergi || '';
    el('pAlamat').value = patient.alamat || '';
  }
  openModal('patientModal');
}

function openVisitModal(visitId = null) {
  el('visitForm').reset();
  const visit = visitId ? state.visits.find((v) => v.id === visitId) : null;
  el('vId').value = visit ? visit.id : '';
  el('visitModalTitle').textContent = visit ? 'Edit Kunjungan (SOAP)' : 'Catat Kunjungan (SOAP)';
  if (visit) {
    const tv = visit.tandaVital || {};
    el('vTanggal').value = (visit.tanggalKunjungan || '').slice(0, 16);
    el('vPoli').value = visit.poli || 'Umum';
    el('vDokter').value = visit.dokter || '';
    el('vTd').value = tv.tekananDarah || '';
    el('vNadi').value = tv.nadi || '';
    el('vSuhu').value = tv.suhu || '';
    el('vRr').value = tv.respirasi || '';
    el('vBb').value = tv.beratBadan || '';
    el('vTb').value = tv.tinggiBadan || '';
    el('vKeluhan').value = visit.keluhanUtama || '';
    el('vFisik').value = visit.pemeriksaanFisik || '';
    el('vDiagnosa').value = visit.diagnosa || '';
    el('vTerapi').value = visit.terapi || '';
    el('vCatatan').value = visit.catatan || '';
  } else {
    el('vTanggal').value = localDateTimeNow();
  }
  openModal('visitModal');
}

async function deletePatient() {
  const p = state.patients.find((x) => x.id === state.selectedPatientId);
  if (!p) return;
  if (!confirm(`Hapus data pasien "${p.nama}" beserta seluruh riwayat formulir & kunjungannya?`)) return;
  await api(`/api/patients/${encodeURIComponent(p.id)}`, { method: 'DELETE' });
  state.selectedPatientId = null;
  el('patientWorkspace').classList.add('hidden');
  el('emptyState').classList.remove('hidden');
  showToast('Data pasien dihapus.');
  await Promise.all([loadPatients(), loadStats()]);
}

async function deleteVisit(id) {
  if (!confirm('Hapus catatan kunjungan ini?')) return;
  await api(`/api/visits/${encodeURIComponent(id)}`, { method: 'DELETE' });
  showToast('Catatan kunjungan dihapus.');
  await Promise.all([loadVisits(), loadStats()]);
}

function bindEvents() {
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });

  el('btnNewPatient').addEventListener('click', () => openPatientModal());
  el('btnEmptyNewPatient').addEventListener('click', () => openPatientModal());
  el('btnEditPatient').addEventListener('click', () => {
    const p = state.patients.find((x) => x.id === state.selectedPatientId);
    if (p) openPatientModal(p);
  });
  el('btnDeletePatient').addEventListener('click', () => deletePatient().catch((e) => showToast(e.message)));
  el('btnNewVisit').addEventListener('click', () => openVisitModal());

  el('patientSelect').addEventListener('change', (e) => {
    if (e.target.value) selectPatient(e.target.value);
  });
  el('searchPatient').addEventListener('input', () => loadPatients().catch(() => {}));
  el('searchVisit').addEventListener('input', () => loadVisits().catch(() => {}));

  el('paperSizeSelect').addEventListener('change', (e) => {
    state.paperSize = e.target.value;
    applyPaperSize();
  });

  el('btnReviewPaper').addEventListener('click', () => {
    state.reviewMode = !state.reviewMode;
    el('paperContainer').classList.toggle('review-mode', state.reviewMode);
    el('btnReviewPaper').classList.toggle('active', state.reviewMode);
    el('btnReviewPaper').textContent = state.reviewMode ? 'Mode Edit' : 'Review Kertas';
  });

  el('btnPdf').addEventListener('click', () => {
    applyPaperSize();
    window.print();
  });

  el('patientForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = el('pId').value;
    const payload = {
      noRm: el('pNoRm').value,
      nik: el('pNik').value,
      nama: el('pNama').value,
      tanggalLahir: el('pTanggalLahir').value,
      jenisKelamin: el('pJenisKelamin').value,
      telepon: el('pTelepon').value,
      golonganDarah: el('pGolonganDarah').value,
      alergi: el('pAlergi').value,
      alamat: el('pAlamat').value,
    };
    try {
      const res = id
        ? await api(`/api/patients/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await api('/api/patients', { method: 'POST', body: JSON.stringify(payload) });
      closeModal('patientModal');
      showToast(id ? 'Data pasien diperbarui.' : 'Pasien baru ditambahkan.');
      await Promise.all([loadPatients(), loadStats()]);
      await selectPatient(res.patient.id);
    } catch (err) {
      showToast(err.message);
    }
  });

  el('visitForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = el('vId').value;
    const payload = {
      patientId: state.selectedPatientId,
      tanggalKunjungan: el('vTanggal').value,
      poli: el('vPoli').value,
      dokter: el('vDokter').value,
      tandaVital: {
        tekananDarah: el('vTd').value,
        nadi: el('vNadi').value,
        suhu: el('vSuhu').value,
        respirasi: el('vRr').value,
        beratBadan: el('vBb').value,
        tinggiBadan: el('vTb').value,
      },
      keluhanUtama: el('vKeluhan').value,
      pemeriksaanFisik: el('vFisik').value,
      diagnosa: el('vDiagnosa').value,
      terapi: el('vTerapi').value,
      catatan: el('vCatatan').value,
    };
    try {
      if (id) {
        await api(`/api/visits/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/api/visits', { method: 'POST', body: JSON.stringify(payload) });
      }
      closeModal('visitModal');
      showToast(id ? 'Kunjungan diperbarui.' : 'Kunjungan dicatat.');
      await Promise.all([loadVisits(), loadStats()]);
    } catch (err) {
      showToast(err.message);
    }
  });

  el('btnExport').addEventListener('click', () => {
    window.location.href = '/api/export';
  });

  el('inputImport').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await api('/api/import', { method: 'POST', body: JSON.stringify(json) });
      showToast(`Restore berhasil: ${res.importedPatients} pasien, ${res.importedVisits} kunjungan, ${res.importedForms || 0} formulir.`);
      state.selectedPatientId = null;
      el('patientWorkspace').classList.add('hidden');
      el('emptyState').classList.remove('hidden');
      await Promise.all([loadPatients(), loadStats()]);
    } catch (err) {
      showToast(`Gagal restore: ${err.message}`);
    } finally {
      e.target.value = '';
    }
  });

  el('btnUpdate').addEventListener('click', async () => {
    try {
      showToast('Mengecek pembaruan dari GitHub...');
      const res = await api('/api/system/update', { method: 'POST' });
      showToast(`Update: ${res.output}`);
    } catch (err) {
      showToast(`Gagal update: ${err.message}`);
    }
  });
}

renderFormNav();
applyPaperSize();
bindEvents();
loadPatients();
loadStats();
