const PATIENT_STRIP_OPTIONS = [
  { key: 'noRm', label: 'No. RM' },
  { key: 'nama', label: 'Nama' },
  { key: 'jkUmur', label: 'JK / Umur' },
  { key: 'nik', label: 'NIK' },
  { key: 'tanggalLahir', label: 'Tgl Lahir' },
  { key: 'telepon', label: 'Telepon' },
  { key: 'alamat', label: 'Alamat' },
];

const DEFAULT_STRIP_KEYS = PATIENT_STRIP_OPTIONS.map((o) => o.key);

const state = {
  patients: [],
  visits: [],
  formsByKey: {},
  formOverrides: {},
  editorFields: [],
  editorStaticSections: [],
  editorTableCols: [],
  editorTableMeta: null,
  editorShowSigLeft: true,
  editorShowSigRight: true,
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
  // Margin kiri 2.5 cm (25mm) untuk pembolong kertas saat cetak/PDF
  el('dynamicPageStyle').textContent = `@media print { @page { size: ${sizeRule}; margin: 14mm 14mm 14mm 25mm; } }`;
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

function renderPatientStripForSchema(p, schema) {
  if (!p) return;
  const keys = Array.isArray(schema.patientStripFields) ? schema.patientStripFields : DEFAULT_STRIP_KEYS;
  const map = {
    noRm: `<div><strong>No. RM:</strong> ${escapeHtml(p.noRm)}</div>`,
    nama: `<div><strong>Nama:</strong> ${escapeHtml(p.nama)}</div>`,
    jkUmur: `<div><strong>JK / Umur:</strong> ${p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'} / ${calcAge(p.tanggalLahir)}</div>`,
    nik: `<div><strong>NIK:</strong> ${escapeHtml(p.nik || '-')}</div>`,
    tanggalLahir: `<div><strong>Tgl Lahir:</strong> ${escapeHtml(p.tanggalLahir || '-')}</div>`,
    telepon: `<div><strong>Telepon:</strong> ${escapeHtml(p.telepon || '-')}</div>`,
    alamat: `<div style="grid-column: span 3;"><strong>Alamat:</strong> ${escapeHtml(p.alamat || '-')}</div>`,
  };
  const html = keys.map((k) => map[k]).filter(Boolean).join('');
  el('docPatientStrip').innerHTML = html;
  el('docPatientStrip').classList.toggle('hidden', !html);
}

function renderPatientDetail(p) {
  el('detailNoRm').textContent = p.noRm;
  el('detailNama').textContent = p.nama;

  const alergiBadge = el('detailAlergiBadge');
  if (p.alergi && p.alergi.toLowerCase() !== 'tidak ada') {
    alergiBadge.textContent = `Alergi: ${p.alergi}`;
    alergiBadge.classList.remove('hidden');
  } else {
    alergiBadge.classList.add('hidden');
  }

  renderPatientStripForSchema(p, getActiveSchema(state.activeFormKey));
}

async function loadPatientForms() {
  if (!state.selectedPatientId) return;
  const res = await api(`/api/forms?patientId=${encodeURIComponent(state.selectedPatientId)}`);
  state.formsByKey = {};
  for (const f of res.forms || []) {
    state.formsByKey[f.formKey] = f;
  }
}

function renderStaticSectionsHtml(sections) {
  if (!sections || !sections.length) return '';
  return `
    <div class="static-legal-box">
      ${sections
        .map(
          (sec) => `
          <h4>${escapeHtml(sec.heading)}</h4>
          <ol>${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ol>
        `
        )
        .join('')}
    </div>
  `;
}

function renderTableHtml(tableCfg, savedData) {
  if (!tableCfg) return '';
  let rows = Array.isArray(savedData[tableCfg.id]) ? savedData[tableCfg.id] : [];
  if (tableCfg.fixedRows) {
    rows = Array.from({ length: tableCfg.fixedRows }, (_, i) => ({
      pertemuan: `${tableCfg.rowPrefix || ''}${i + 1}`,
      ...(rows[i] || {}),
    }));
  } else if (rows.length === 0) {
    rows = [{}];
  }

  const head = tableCfg.columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('');
  const body = rows
    .map((row, idx) => {
      const cells = tableCfg.columns
        .map((col) => {
          const val = row[col.key] || '';
          if (col.readonly) {
            return `<td><strong>${escapeHtml(val)}</strong><input type="hidden" data-table-row="${idx}" data-table-col="${escapeHtml(col.key)}" value="${escapeHtml(val)}" /></td>`;
          }
          if (col.type === 'textarea') {
            return `<td><textarea class="input" rows="2" data-table-row="${idx}" data-table-col="${escapeHtml(col.key)}">${escapeHtml(val)}</textarea></td>`;
          }
          return `<td><input class="input" type="${escapeHtml(col.type || 'text')}" data-table-row="${idx}" data-table-col="${escapeHtml(col.key)}" value="${escapeHtml(val)}" /></td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  return `
    <div class="doc-table-wrap">
      <table class="doc-table" id="dynamicDocTable" data-table-id="${escapeHtml(tableCfg.id)}">
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
      ${tableCfg.dynamicRows ? '<button type="button" id="btnAddTableRow" class="btn btn-secondary btn-xs no-print" style="margin-top:6px;">+ Tambah Baris</button>' : ''}
    </div>
  `;
}

const MORSE_ROWS = [
  { no: 1, label: 'Riwayat jatuh: apakah pasien pernah jatuh dalam 3 bulan terakhir?', opts: [{ t: 'Tidak (0)', v: 0 }, { t: 'Ya (25)', v: 25 }] },
  { no: 2, label: 'Diagnosa sekunder: apakah pasien memiliki lebih dari satu penyakit?', opts: [{ t: 'Tidak (0)', v: 0 }, { t: 'Ya (15)', v: 15 }] },
  { no: 3, label: 'Alat bantu jalan', opts: [{ t: 'Bed rest / Dibantu Perawat (0)', v: 0 }, { t: 'Kruk / Tongkat / Walker (15)', v: 15 }, { t: 'Berpegangan benda sekitar (30)', v: 30 }] },
  { no: 4, label: 'Terapi intravena: apakah saat ini pasien terpasang infus?', opts: [{ t: 'Tidak (0)', v: 0 }, { t: 'Ya (20)', v: 20 }] },
  { no: 5, label: 'Gaya berjalan / cara berpindah', opts: [{ t: 'Normal / Bed Rest / Immobile (0)', v: 0 }, { t: 'Lemah / tidak bertenaga (10)', v: 10 }, { t: 'Gangguan / Pincang / Diseret (20)', v: 20 }] },
  { no: 6, label: 'Status Mental', opts: [{ t: 'Menyadari kondisi dirinya (0)', v: 0 }, { t: 'Keterbatasan daya ingat (15)', v: 15 }] },
];

function morseRiskLabel(total) {
  if (total > 50) return 'Risiko Tinggi (>50) — Intervensi Pencegahan Jatuh Risiko Tinggi';
  if (total >= 25) return 'Risiko Rendah (25–50) — Intervensi Pencegahan Jatuh Standar';
  return 'Tidak Berisiko (0–24) — Perawatan Dasar';
}

function renderMorseHtml(savedData) {
  const mData = savedData.morse || {};
  const rowsHtml = MORSE_ROWS.map((item) => {
    const cols = [1, 2, 3]
      .map((s) => {
        const key = `m_${item.no}_s${s}`;
        const cur = mData[key] ?? '';
        const opts = item.opts.map((o) => `<option value="${o.v}" ${String(cur) === String(o.v) ? 'selected' : ''}>${escapeHtml(o.t)}</option>`).join('');
        return `<td><select class="input morse-select" data-morse-col="${s}" name="${key}"><option value="">-</option>${opts}</select></td>`;
      })
      .join('');
    return `<tr><td class="center">${item.no}</td><td>${escapeHtml(item.label)}</td>${cols}</tr>`;
  }).join('');

  return `
    <div class="doc-table-wrap">
      <table class="doc-table">
        <thead>
          <tr><th class="center">No</th><th>Pengkajian Morse Scale</th><th>Skoring 1 (Saat Masuk)</th><th>Skoring 2</th><th>Skoring 3</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div id="morseSummary" class="score-summary-box"></div>
  `;
}

function updateMorseSummary(formEl) {
  const box = el('morseSummary');
  if (!box) return;
  const totals = [1, 2, 3].map((col) => {
    let sum = 0;
    formEl.querySelectorAll(`[data-morse-col="${col}"]`).forEach((sel) => {
      sum += Number(sel.value || 0);
    });
    return `<div><strong>Skoring ${col}:</strong> ${sum} (${morseRiskLabel(sum)})</div>`;
  });
  box.innerHTML = totals.join('');
}

function renderUricaHtml(savedData) {
  const uData = savedData.urica || {};
  const rows = URICA_ITEMS.map((text, idx) => {
    const no = idx + 1;
    const cur = String(uData[`u_${no}`] || '');
    const radios = [1, 2, 3, 4, 5]
      .map((val) => `<label><input type="radio" class="urica-radio" name="u_${no}" value="${val}" ${cur === String(val) ? 'checked' : ''} /> ${val}</label>`)
      .join('');
    return `<tr><td class="center">${no}</td><td>${escapeHtml(text)}</td><td><div class="likert-radios">${radios}</div></td></tr>`;
  }).join('');

  return `
    <div class="doc-table-wrap">
      <table class="doc-table">
        <thead><tr><th class="center">No</th><th>Pernyataan (1=Sangat tdk setuju, 5=Sangat setuju)</th><th class="center">Skor (1–5)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div id="uricaSummary" class="score-summary-box"></div>
  `;
}

function updateUricaSummary(formEl) {
  const box = el('uricaSummary');
  if (!box) return;
  const getVal = (n) => {
    const checked = formEl.querySelector(`input[name="u_${n}"]:checked`);
    return checked ? Number(checked.value) : 0;
  };
  const groups = {
    pre: [1, 5, 11, 13, 23, 26, 29],
    kon: [2, 8, 12, 15, 19, 21, 24],
    aks: [3, 7, 10, 14, 17, 25, 30],
    pem: [6, 16, 18, 22, 27, 28, 32],
  };
  const avg = (arr) => arr.reduce((a, b) => a + getVal(b), 0) / 7;
  const p = avg(groups.pre);
  const k = avg(groups.kon);
  const a = avg(groups.aks);
  const m = avg(groups.pem);
  const kesiapan = k + a + m - p;
  let stage = 'Pre kontemplasi (< 8)';
  if (kesiapan > 14) stage = 'Pemeliharaan (> 14)';
  else if (kesiapan >= 11) stage = 'Aksi (11 – 14)';
  else if (kesiapan >= 8) stage = 'Kontemplasi (8 – 11)';

  box.innerHTML = `
    <div><strong>Prekontemplasi (÷7):</strong> ${p.toFixed(2)}</div>
    <div><strong>Kontemplasi (÷7):</strong> ${k.toFixed(2)}</div>
    <div><strong>Aksi (÷7):</strong> ${a.toFixed(2)}</div>
    <div><strong>Pemeliharaan (÷7):</strong> ${m.toFixed(2)}</div>
    <div><strong>Skor Kesiapan:</strong> ${kesiapan.toFixed(2)} — <strong>${stage}</strong></div>
  `;
}

function renderWhoqolHtml(savedData) {
  const wData = savedData.whoqol || {};
  const rows = WHOQOL_ITEMS.map((item, idx) => {
    const key = `w_${idx + 1}`;
    const cur = String(wData[key] || '');
    const opts = item.labels
      .map((lbl, i) => {
        const scoreVal = item.reverse ? 5 - i : i + 1;
        return `<option value="${scoreVal}" ${cur === String(scoreVal) ? 'selected' : ''}>${scoreVal} - ${escapeHtml(lbl)}</option>`;
      })
      .join('');
    return `<tr><td class="center">${escapeHtml(item.no)}</td><td>${escapeHtml(item.text)}</td><td><select class="input whoqol-select" name="${key}"><option value="">-- Pilih --</option>${opts}</select></td></tr>`;
  }).join('');

  return `
    <div class="doc-table-wrap">
      <table class="doc-table">
        <thead><tr><th class="center">No</th><th>Pertanyaan WHOQOL-BREF</th><th>Jawaban (1–5)</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div id="whoqolSummary" class="score-summary-box"></div>
  `;
}

function updateWhoqolSummary(formEl) {
  const box = el('whoqolSummary');
  if (!box) return;
  const val = (qNum) => {
    const sel = formEl.querySelector(`select[name="w_${qNum}"]`);
    return sel && sel.value ? Number(sel.value) : 0;
  };
  const raw1 = [3, 4, 10, 15, 16, 17, 18].reduce((a, q) => a + val(q), 0);
  const raw2 = [5, 6, 7, 11, 19, 26].reduce((a, q) => a + val(q), 0);
  const raw3 = [20, 21, 22].reduce((a, q) => a + val(q), 0);
  const raw4 = [8, 9, 12, 13, 14, 23, 24, 25].reduce((a, q) => a + val(q), 0);

  const fmt = (tbl, raw) => {
    const t = tbl[raw];
    return t ? `Raw ${raw} | 4-20: ${t[0]} | 0-100: ${t[1]}%` : `Raw ${raw} (belum lengkap)`;
  };
  box.innerHTML = `
    <div><strong>Domain 1 (Fisik):</strong> ${fmt(WHOQOL_DOMAIN_TABLES.d1, raw1)}</div>
    <div><strong>Domain 2 (Psikologis):</strong> ${fmt(WHOQOL_DOMAIN_TABLES.d2, raw2)}</div>
    <div><strong>Domain 3 (Sosial):</strong> ${fmt(WHOQOL_DOMAIN_TABLES.d3, raw3)}</div>
    <div><strong>Domain 4 (Lingkungan):</strong> ${fmt(WHOQOL_DOMAIN_TABLES.d4, raw4)}</div>
  `;
}

async function loadFormOverrides() {
  try {
    const res = await api('/api/form-overrides');
    state.formOverrides = res.overrides || {};
  } catch {
    state.formOverrides = {};
  }
}

function getActiveSchema(formKey) {
  const base = ERM_FORMS.find((f) => f.key === formKey) || ERM_FORMS[0];
  const ov = state.formOverrides[base.key];
  if (!ov) return base;
  return {
    ...base,
    docTitle: ov.docTitle || base.docTitle,
    patientStripFields: Array.isArray(ov.patientStripFields) ? ov.patientStripFields : base.patientStripFields,
    fields: Array.isArray(ov.fields) ? ov.fields : base.fields,
    staticSections: Array.isArray(ov.staticSections) ? ov.staticSections : base.staticSections,
    table: ov.table && ov.table.columns && ov.table.columns.length ? ov.table : base.table,
    showSigLeft: ov.showSigLeft !== undefined ? ov.showSigLeft : base.showSigLeft,
    showSigRight: ov.showSigRight !== undefined ? ov.showSigRight : base.showSigRight,
    signatureLeft: ov.signatureLeft !== undefined ? ov.signatureLeft : base.signatureLeft,
    signatureRight: ov.signatureRight !== undefined ? ov.signatureRight : base.signatureRight,
  };
}

function renderCoverHtml(patient) {
  if (!patient) return '';
  const isFemale = patient.jenisKelamin === 'P';
  const coverCls = isFemale ? 'erm-cover-visual cover-female' : 'erm-cover-visual cover-male';
  return `
    <div class="cover-gender-switch no-print">
      <strong style="font-size:12.5px;">Pilih Warna Cover:</strong>
      <button type="button" class="btn btn-sm ${!isFemale ? 'btn-primary' : 'btn-ghost'}" data-set-gender="L">L (Laki-laki — Hijau)</button>
      <button type="button" class="btn btn-sm ${isFemale ? 'btn-primary' : 'btn-ghost'}" style="${isFemale ? 'background:#db2777;border-color:#db2777;' : ''}" data-set-gender="P">P (Perempuan — Pink)</button>
    </div>
    <div class="${coverCls}">
      <div class="erm-cover-ribbon">
        REKAM MEDIS KLINIK PRATAMA BNNK CIAMIS
      </div>
      <div class="erm-cover-name-card">
        <span>NAMA KLIEN / PASIEN</span>
        <h2>${escapeHtml(patient.nama || '-')}</h2>
      </div>
      <div class="erm-cover-clinic-info">
        <strong>KLINIK PRATAMA "BNNK CIAMIS"</strong>
        <div>Jalan Mr. Iwa Kusumasumantri Blok. 12 Kertasari Ciamis 46213</div>
        <div>Telepon : (0265) 771899 / Faximili : (0265) 775093 • e-mail : klinikpratamabnnkciamis@gmail.com</div>
      </div>
    </div>
  `;
}

function renderActiveForm() {
  if (!state.selectedPatientId) return;
  const schema = getActiveSchema(state.activeFormKey);
  const activePatient = state.patients.find((p) => p.id === state.selectedPatientId);
  const isCover = schema.specialType === 'cover';

  const kopEl = document.querySelector('.doc-kop');
  const formHeaderEl = document.querySelector('.doc-form-header');
  if (kopEl) kopEl.classList.toggle('hidden', isCover);
  if (formHeaderEl) formHeaderEl.classList.toggle('hidden', isCover);

  renderPatientStripForSchema(activePatient, schema);
  const savedRecord = state.formsByKey[schema.key];
  const savedData = (savedRecord && savedRecord.data) || {};

  el('activeFormTitle').textContent = `${schema.num}. ${schema.docTitle || schema.title}`;
  el('activeFormSavedAt').textContent = savedRecord
    ? `Tersimpan: ${formatDateTime(savedRecord.updatedAt)}`
    : 'Belum disimpan';

  const getPatientAutoVal = (field) => {
    if (!activePatient || !field.patientField) return '';
    if (field.patientField === 'jenisKelaminLabel') {
      return activePatient.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki';
    }
    return activePatient[field.patientField] || '';
  };

  const buildControl = (field) => {
    if (field.type === 'blank') {
      return `<input class="input input-blank" type="text" name="${escapeHtml(field.id)}" value="" />`;
    }
    const val = savedData[field.id] ?? getPatientAutoVal(field);
    if (field.type === 'textarea') {
      return `<textarea class="input" name="${escapeHtml(field.id)}" rows="3" placeholder="${escapeHtml(field.placeholder || '')}">${escapeHtml(val)}</textarea>`;
    }
    if (field.type === 'select') {
      const opts = (field.options || [])
        .map((opt) => `<option value="${escapeHtml(opt)}" ${val === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`)
        .join('');
      return `<select class="input" name="${escapeHtml(field.id)}"><option value="">-- Pilih --</option>${opts}</select>`;
    }
    return `<input class="input" type="${escapeHtml(field.type || 'text')}" name="${escapeHtml(field.id)}" value="${escapeHtml(val)}" placeholder="${escapeHtml(field.placeholder || '')}" />`;
  };

  let fieldsHtml = '';
  if (schema.layout === 'official-lines') {
    fieldsHtml = `<div class="official-lines-list">${(schema.fields || [])
      .map((field) => `<div class="official-line-row"><label>${escapeHtml(field.label)}</label><span>:</span>${buildControl(field)}</div>`)
      .join('')}</div>`;
  } else {
    fieldsHtml = (schema.fields || [])
      .map((field) => {
        const cls = field.full ? 'erm-field full' : 'erm-field';
        return `<div class="${cls}"><label>${escapeHtml(field.label)}</label>${buildControl(field)}</div>`;
      })
      .join('');
  }

  let specialHtml = '';
  if (schema.specialType === 'cover') specialHtml = renderCoverHtml(activePatient);
  else if (schema.specialType === 'morse') specialHtml = renderMorseHtml(savedData);
  else if (schema.specialType === 'urica') specialHtml = renderUricaHtml(savedData);
  else if (schema.specialType === 'whoqol') specialHtml = renderWhoqolHtml(savedData);

  const staticHtml = renderStaticSectionsHtml(schema.staticSections);
  const tableHtml = renderTableHtml(schema.table, savedData);

  const showLeft = schema.showSigLeft !== false;
  const showRight = schema.showSigRight !== false;
  const sigLeftHtml = showLeft
    ? `<div class="signature-box"><div>${escapeHtml(schema.signatureLeft || 'Klien / Orang Tua / Wali')}</div><div class="signature-space"></div><div>( ........................................ )</div></div>`
    : '<div class="signature-box"></div>';
  const sigRightHtml = showRight
    ? `<div class="signature-box"><div>Ciamis, .................... 20...${schema.signatureRight ? `<br/>${escapeHtml(schema.signatureRight)}` : ''}</div><div class="signature-space"></div><div>( ........................................ )</div></div>`
    : '<div class="signature-box"></div>';
  const sigHtml = !showLeft && !showRight ? '' : `<div class="signature-row">${sigLeftHtml}${sigRightHtml}</div>`;
  const footerNoteHtml = schema.footerNote ? `<div class="doc-footer-note">${escapeHtml(schema.footerNote)}</div>` : '';

  el('formBody').innerHTML = `
    <form id="activeErmForm" class="erm-form-fields">
      ${schema.specialType === 'cover' ? specialHtml : ''}
      ${fieldsHtml}
      ${staticHtml}
      ${tableHtml}
      ${schema.specialType === 'cover' ? '' : specialHtml}
      ${sigHtml}
      ${footerNoteHtml}
      <div class="erm-form-actions no-print">
        <button type="button" id="btnEditFormSchema" class="btn btn-secondary">Edit Full Form</button>
        <button type="submit" class="btn btn-primary">Simpan Formulir</button>
      </div>
    </form>
  `;

  const formEl = el('activeErmForm');

  const btnEditSchema = el('btnEditFormSchema');
  if (btnEditSchema) {
    btnEditSchema.addEventListener('click', () => openFormEditor());
  }

  formEl.querySelectorAll('input[type="date"], input[type="time"]').forEach((inp) => {
    const syncEmpty = () => inp.classList.toggle('is-empty', !inp.value);
    syncEmpty();
    inp.addEventListener('input', syncEmpty);
    inp.addEventListener('change', syncEmpty);
  });

  if (schema.table && schema.table.dynamicRows) {
    const addBtn = el('btnAddTableRow');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const tbody = el('dynamicDocTable').querySelector('tbody');
        const idx = tbody.querySelectorAll('tr').length;
        const cells = schema.table.columns
          .map((col) => {
            if (col.type === 'textarea') {
              return `<td><textarea class="input" rows="2" data-table-row="${idx}" data-table-col="${escapeHtml(col.key)}"></textarea></td>`;
            }
            return `<td><input class="input" type="${escapeHtml(col.type || 'text')}" data-table-row="${idx}" data-table-col="${escapeHtml(col.key)}" /></td>`;
          })
          .join('');
        tbody.insertAdjacentHTML('beforeend', `<tr>${cells}</tr>`);
      });
    }
  }

  if (schema.specialType === 'cover') {
    formEl.querySelectorAll('[data-set-gender]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!activePatient) return;
        const newGender = btn.dataset.setGender;
        try {
          const res = await api(`/api/patients/${encodeURIComponent(activePatient.id)}`, {
            method: 'PUT',
            body: JSON.stringify({ ...activePatient, jenisKelamin: newGender }),
          });
          const idx = state.patients.findIndex((p) => p.id === activePatient.id);
          if (idx !== -1) state.patients[idx] = res.patient;
          renderPatientDetail(res.patient);
          renderActiveForm();
          showToast(newGender === 'P' ? 'Cover diubah ke Perempuan (Pink).' : 'Cover diubah ke Laki-laki (Hijau).');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  } else if (schema.specialType === 'morse') {
    updateMorseSummary(formEl);
    formEl.querySelectorAll('.morse-select').forEach((s) => s.addEventListener('change', () => updateMorseSummary(formEl)));
  } else if (schema.specialType === 'urica') {
    updateUricaSummary(formEl);
    formEl.querySelectorAll('.urica-radio').forEach((r) => r.addEventListener('change', () => updateUricaSummary(formEl)));
  } else if (schema.specialType === 'whoqol') {
    updateWhoqolSummary(formEl);
    formEl.querySelectorAll('.whoqol-select').forEach((s) => s.addEventListener('change', () => updateWhoqolSummary(formEl)));
  }

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {};

    (schema.fields || []).forEach((f) => {
      const inp = formEl.elements[f.id];
      if (inp) data[f.id] = String(inp.value || '');
    });

    if (schema.table) {
      const tbody = el('dynamicDocTable').querySelector('tbody');
      data[schema.table.id] = Array.from(tbody.querySelectorAll('tr')).map((tr) => {
        const rowObj = {};
        tr.querySelectorAll('[data-table-col]').forEach((inp) => {
          rowObj[inp.dataset.tableCol] = String(inp.value || '');
        });
        return rowObj;
      });
    }

    if (schema.specialType === 'cover') {
    formEl.querySelectorAll('[data-set-gender]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!activePatient) return;
        const newGender = btn.dataset.setGender;
        try {
          const res = await api(`/api/patients/${encodeURIComponent(activePatient.id)}`, {
            method: 'PUT',
            body: JSON.stringify({ ...activePatient, jenisKelamin: newGender }),
          });
          const idx = state.patients.findIndex((p) => p.id === activePatient.id);
          if (idx !== -1) state.patients[idx] = res.patient;
          renderPatientDetail(res.patient);
          renderActiveForm();
          showToast(newGender === 'P' ? 'Cover diubah ke Perempuan (Pink).' : 'Cover diubah ke Laki-laki (Hijau).');
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  } else if (schema.specialType === 'morse') {
      data.morse = {};
      formEl.querySelectorAll('.morse-select').forEach((s) => {
        data.morse[s.name] = s.value;
      });
    } else if (schema.specialType === 'urica') {
      data.urica = {};
      formEl.querySelectorAll('.urica-radio:checked').forEach((r) => {
        data.urica[r.name] = r.value;
      });
    } else if (schema.specialType === 'whoqol') {
      data.whoqol = {};
      formEl.querySelectorAll('.whoqol-select').forEach((s) => {
        data.whoqol[s.name] = s.value;
      });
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

function renderEditorFields() {
  const list = el('editorFieldsList');
  if (!state.editorFields.length) {
    list.innerHTML = '<p style="color:#64748b;font-size:12.5px;margin:8px 0;">Belum ada kolom isian. Klik + Tambah Kolom.</p>';
    return;
  }
  list.innerHTML = state.editorFields
    .map((f, idx) => {
      const showOpts = f.type === 'select' ? '' : 'hidden';
      const optsVal = Array.isArray(f.options) ? f.options.join(', ') : '';
      return `
        <div class="editor-field-row" data-ed-idx="${idx}">
          <input class="input ed-label" value="${escapeHtml(f.label)}" placeholder="Nama kolom" />
          <select class="input ed-type">
            <option value="text" ${f.type === 'text' ? 'selected' : ''}>Teks</option>
            <option value="textarea" ${f.type === 'textarea' ? 'selected' : ''}>Paragraf</option>
            <option value="date" ${f.type === 'date' ? 'selected' : ''}>Tanggal</option>
            <option value="time" ${f.type === 'time' ? 'selected' : ''}>Jam</option>
            <option value="select" ${f.type === 'select' ? 'selected' : ''}>Pilihan</option>
            <option value="blank" ${f.type === 'blank' ? 'selected' : ''}>Blank (Kosong)</option>
          </select>
          <select class="input ed-full">
            <option value="0" ${!f.full ? 'selected' : ''}>1/2 Baris</option>
            <option value="1" ${f.full ? 'selected' : ''}>1 Baris Penuh</option>
          </select>
          <div class="editor-row-btns">
            <button type="button" class="btn btn-ghost btn-xs ed-up" title="Geser naik" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="btn btn-ghost btn-xs ed-down" title="Geser turun" ${idx === state.editorFields.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" class="btn btn-danger-ghost btn-xs ed-del" title="Hapus kolom">✕</button>
          </div>
          <input class="input editor-field-options ed-options ${showOpts}" value="${escapeHtml(optsVal)}" placeholder="Opsi pilihan pisahkan dengan koma (contoh: Ya, Tidak)" />
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('.editor-field-row').forEach((row) => {
    const idx = Number(row.dataset.edIdx);
    row.querySelector('.ed-label').addEventListener('input', (e) => {
      state.editorFields[idx].label = e.target.value;
    });
    row.querySelector('.ed-type').addEventListener('change', (e) => {
      state.editorFields[idx].type = e.target.value;
      renderEditorFields();
    });
    row.querySelector('.ed-full').addEventListener('change', (e) => {
      state.editorFields[idx].full = e.target.value === '1';
    });
    row.querySelector('.ed-options').addEventListener('input', (e) => {
      state.editorFields[idx].options = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
    });
    row.querySelector('.ed-up').addEventListener('click', () => {
      if (idx <= 0) return;
      const tmp = state.editorFields[idx - 1];
      state.editorFields[idx - 1] = state.editorFields[idx];
      state.editorFields[idx] = tmp;
      renderEditorFields();
    });
    row.querySelector('.ed-down').addEventListener('click', () => {
      if (idx >= state.editorFields.length - 1) return;
      const tmp = state.editorFields[idx + 1];
      state.editorFields[idx + 1] = state.editorFields[idx];
      state.editorFields[idx] = tmp;
      renderEditorFields();
    });
    row.querySelector('.ed-del').addEventListener('click', () => {
      state.editorFields.splice(idx, 1);
      renderEditorFields();
    });
  });
}

function renderEditorStaticSections() {
  const box = el('editorStaticList');
  if (!state.editorStaticSections.length) {
    box.innerHTML = '<p style="color:#64748b;font-size:12px;margin:4px 0;">Tidak ada blok teks pernyataan. Klik + Tambah Blok Teks jika perlu.</p>';
    return;
  }
  box.innerHTML = state.editorStaticSections
    .map((sec, idx) => `
      <div class="editor-static-card" data-st-idx="${idx}">
        <div style="display:flex;gap:6px;align-items:center;">
          <input class="input ed-st-head" value="${escapeHtml(sec.heading || '')}" placeholder="Judul blok (contoh: MENYATAKAN)" />
          <button type="button" class="btn btn-danger-ghost btn-xs ed-st-del">Hapus</button>
        </div>
        <textarea class="input ed-st-items" rows="3" placeholder="Satu poin per baris...">${escapeHtml((sec.items || []).join('\n'))}</textarea>
      </div>
    `)
    .join('');

  box.querySelectorAll('.editor-static-card').forEach((card) => {
    const idx = Number(card.dataset.stIdx);
    card.querySelector('.ed-st-head').addEventListener('input', (e) => {
      state.editorStaticSections[idx].heading = e.target.value;
    });
    card.querySelector('.ed-st-items').addEventListener('input', (e) => {
      state.editorStaticSections[idx].items = e.target.value.split('\n').map((s) => s.trim()).filter(Boolean);
    });
    card.querySelector('.ed-st-del').addEventListener('click', () => {
      state.editorStaticSections.splice(idx, 1);
      renderEditorStaticSections();
    });
  });
}

function renderEditorTableCols() {
  const wrap = el('editorTableWrap');
  if (!state.editorTableMeta) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  el('editorTableRows').value = state.editorTableMeta.fixedRows || 0;
  const list = el('editorTableColsList');
  list.innerHTML = state.editorTableCols
    .map((col, idx) => `
      <div class="editor-field-row" data-tc-idx="${idx}">
        <input class="input ed-tc-label" value="${escapeHtml(col.label)}" placeholder="Judul kolom tabel" />
        <select class="input ed-tc-type" ${col.readonly ? 'disabled' : ''}>
          <option value="text" ${col.type === 'text' ? 'selected' : ''}>Teks</option>
          <option value="textarea" ${col.type === 'textarea' ? 'selected' : ''}>Paragraf</option>
          <option value="date" ${col.type === 'date' ? 'selected' : ''}>Tanggal</option>
        </select>
        <span style="font-size:11.5px;color:#64748b;">${col.readonly ? 'Otomatis' : 'Isian'}</span>
        <div class="editor-row-btns">
          <button type="button" class="btn btn-danger-ghost btn-xs ed-tc-del" ${col.readonly ? 'disabled' : ''}>✕</button>
        </div>
      </div>
    `)
    .join('');

  list.querySelectorAll('.editor-field-row').forEach((row) => {
    const idx = Number(row.dataset.tcIdx);
    row.querySelector('.ed-tc-label').addEventListener('input', (e) => {
      state.editorTableCols[idx].label = e.target.value;
    });
    row.querySelector('.ed-tc-type').addEventListener('change', (e) => {
      state.editorTableCols[idx].type = e.target.value;
    });
    row.querySelector('.ed-tc-del').addEventListener('click', () => {
      state.editorTableCols.splice(idx, 1);
      renderEditorTableCols();
    });
  });
}

function syncSigToggleUI() {
  const btnL = el('btnToggleSigLeft');
  const inpL = el('editorSigLeft');
  btnL.textContent = state.editorShowSigLeft ? '✕' : '+';
  btnL.className = state.editorShowSigLeft ? 'btn btn-danger-ghost btn-xs' : 'btn btn-primary btn-xs';
  btnL.title = state.editorShowSigLeft ? 'Sembunyikan tanda tangan kiri' : 'Munculkan tanda tangan kiri';
  inpL.disabled = !state.editorShowSigLeft;

  const btnR = el('btnToggleSigRight');
  const inpR = el('editorSigRight');
  btnR.textContent = state.editorShowSigRight ? '✕' : '+';
  btnR.className = state.editorShowSigRight ? 'btn btn-danger-ghost btn-xs' : 'btn btn-primary btn-xs';
  btnR.title = state.editorShowSigRight ? 'Sembunyikan tanda tangan kanan' : 'Munculkan tanda tangan kanan';
  inpR.disabled = !state.editorShowSigRight;
}

function openFormEditor() {
  const schema = getActiveSchema(state.activeFormKey);
  el('formEditorTitle').textContent = `Edit Full Formulir: ${schema.num}. ${schema.title}`;
  el('editorDocTitle').value = schema.docTitle || schema.title;

  const activeStrip = Array.isArray(schema.patientStripFields) ? schema.patientStripFields : DEFAULT_STRIP_KEYS;
  el('editorStripChecks').innerHTML = PATIENT_STRIP_OPTIONS.map((opt) => `
    <label>
      <input type="checkbox" class="ed-strip-chk" value="${escapeHtml(opt.key)}" ${activeStrip.includes(opt.key) ? 'checked' : ''} />
      ${escapeHtml(opt.label)}
    </label>
  `).join('');

  state.editorFields = (schema.fields || []).map((f) => ({
    ...f,
    options: Array.isArray(f.options) ? [...f.options] : undefined,
  }));
  state.editorStaticSections = (schema.staticSections || []).map((s) => ({
    heading: s.heading || '',
    items: Array.isArray(s.items) ? [...s.items] : [],
  }));
  state.editorTableMeta = schema.table ? { ...schema.table } : null;
  state.editorTableCols = schema.table ? schema.table.columns.map((c) => ({ ...c })) : [];

  state.editorShowSigLeft = schema.showSigLeft !== false;
  state.editorShowSigRight = schema.showSigRight !== false;
  el('editorSigLeft').value = schema.signatureLeft || 'Klien / Orang Tua / Wali';
  el('editorSigRight').value = schema.signatureRight || 'Petugas / Pemeriksa';
  syncSigToggleUI();

  renderEditorFields();
  renderEditorStaticSections();
  renderEditorTableCols();
  openModal('formEditorModal');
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

  el('btnSirenaModal').addEventListener('click', () => openModal('sirenaModal'));

  el('btnAddEditorField').addEventListener('click', () => {
    state.editorFields.push({
      id: `kolom_${Date.now().toString(36)}`,
      label: 'Kolom Baru',
      type: 'text',
      full: false,
    });
    renderEditorFields();
  });

  el('btnToggleSigLeft').addEventListener('click', () => {
    state.editorShowSigLeft = !state.editorShowSigLeft;
    syncSigToggleUI();
  });

  el('btnToggleSigRight').addEventListener('click', () => {
    state.editorShowSigRight = !state.editorShowSigRight;
    syncSigToggleUI();
  });

  el('btnAddStaticSection').addEventListener('click', () => {
    state.editorStaticSections.push({ heading: 'PERNYATAAN', items: ['Poin pernyataan baru...'] });
    renderEditorStaticSections();
  });

  el('btnSaveFormSchema').addEventListener('click', async () => {
    try {
      const stripKeys = Array.from(el('editorStripChecks').querySelectorAll('.ed-strip-chk:checked')).map((c) => c.value);
      const tablePayload = state.editorTableMeta
        ? {
            ...state.editorTableMeta,
            fixedRows: Number(el('editorTableRows').value) || undefined,
            columns: state.editorTableCols.filter((c) => c.label && c.label.trim()),
          }
        : undefined;
      const payload = {
        docTitle: el('editorDocTitle').value.trim(),
        patientStripFields: stripKeys,
        fields: state.editorFields.filter((f) => f.label && f.label.trim()),
        staticSections: state.editorStaticSections,
        table: tablePayload,
        showSigLeft: state.editorShowSigLeft,
        showSigRight: state.editorShowSigRight,
        signatureLeft: el('editorSigLeft').value.trim(),
        signatureRight: el('editorSigRight').value.trim(),
      };
      const res = await api(`/api/form-overrides/${encodeURIComponent(state.activeFormKey)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      state.formOverrides[state.activeFormKey] = res.override;
      closeModal('formEditorModal');
      renderActiveForm();
      showToast('Perubahan full formulir disimpan (aman saat Update).');
    } catch (err) {
      showToast(`Gagal menyimpan: ${err.message}`);
    }
  });

  el('btnResetFormSchema').addEventListener('click', async () => {
    if (!confirm('Kembalikan kolom formulir ini ke pengaturan bawaan?')) return;
    try {
      await api(`/api/form-overrides/${encodeURIComponent(state.activeFormKey)}`, { method: 'DELETE' });
      delete state.formOverrides[state.activeFormKey];
      closeModal('formEditorModal');
      renderActiveForm();
      showToast('Formulir dikembalikan ke default.');
    } catch (err) {
      showToast(`Gagal reset: ${err.message}`);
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
loadFormOverrides().then(() => {
  loadPatients();
  loadStats();
});
