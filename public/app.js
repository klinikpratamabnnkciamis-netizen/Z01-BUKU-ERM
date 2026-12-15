const state = {
  patients: [],
  visits: [],
  selectedPatientId: null,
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
  renderPatientList();

  if (state.selectedPatientId) {
    const stillExists = state.patients.find((p) => p.id === state.selectedPatientId);
    if (stillExists) {
      renderPatientDetail(stillExists);
    } else {
      state.selectedPatientId = null;
      el('patientWorkspace').classList.add('hidden');
      el('emptyState').classList.remove('hidden');
    }
  }
}

function renderPatientList() {
  const list = el('patientList');
  if (!state.patients.length) {
    list.innerHTML = '<p style="padding:12px;color:#64748b;font-size:13px;text-align:center;">Belum ada data pasien.</p>';
    return;
  }
  list.innerHTML = state.patients
    .map((p) => {
      const active = p.id === state.selectedPatientId ? 'active' : '';
      return `
        <button class="patient-item ${active}" data-patient-id="${escapeHtml(p.id)}">
          <div class="patient-item-top">
            <strong>${escapeHtml(p.nama)}</strong>
            <small>${escapeHtml(p.noRm)}</small>
          </div>
          <small>${p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'} • ${calcAge(p.tanggalLahir)}${p.telepon ? ' • ' + escapeHtml(p.telepon) : ''}</small>
        </button>
      `;
    })
    .join('');

  list.querySelectorAll('.patient-item').forEach((btn) => {
    btn.addEventListener('click', () => selectPatient(btn.dataset.patientId));
  });
}

async function selectPatient(id) {
  state.selectedPatientId = id;
  renderPatientList();
  const patient = state.patients.find((p) => p.id === id);
  if (!patient) return;

  el('emptyState').classList.add('hidden');
  el('patientWorkspace').classList.remove('hidden');
  renderPatientDetail(patient);
  await loadVisits();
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

  const metaParts = [
    `JK: ${p.jenisKelamin === 'P' ? 'Perempuan' : 'Laki-laki'}`,
    `Umur: ${calcAge(p.tanggalLahir)}`,
    p.tanggalLahir ? `Tgl Lahir: ${p.tanggalLahir}` : null,
    p.nik ? `NIK: ${p.nik}` : null,
    p.golonganDarah ? `Gol. Darah: ${p.golonganDarah}` : null,
    p.telepon ? `HP: ${p.telepon}` : null,
    p.alamat ? `Alamat: ${p.alamat}` : null,
  ].filter(Boolean);

  el('detailMeta').innerHTML = metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join('');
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
    container.innerHTML = '<div class="visit-card"><p style="margin:0;color:#64748b;">Belum ada catatan kunjungan. Klik <strong>+ Catat Kunjungan (SOAP)</strong> untuk menambah.</p></div>';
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
              ${v.dokter ? `<span style="font-size:13px;color:#64748b;">Pemeriksa: ${escapeHtml(v.dokter)}</span>` : ''}
            </div>
            <div class="no-print" style="display:flex;gap:6px;">
              <button class="btn btn-ghost btn-sm" data-edit-visit="${escapeHtml(v.id)}">Edit</button>
              <button class="btn btn-danger-ghost btn-sm" data-del-visit="${escapeHtml(v.id)}">Hapus</button>
            </div>
          </div>
          ${vitals.length ? `<div class="vitals-chips">${vitals.map((x) => `<span class="vital-chip">${escapeHtml(x)}</span>`).join('')}</div>` : ''}
          <div class="soap-grid">
            <div class="soap-item"><strong>S (Keluhan Utama)</strong><p>${escapeHtml(v.keluhanUtama || '-')}</p></div>
            <div class="soap-item"><strong>O (Pemeriksaan Fisik)</strong><p>${escapeHtml(v.pemeriksaanFisik || '-')}</p></div>
            <div class="soap-item"><strong>A (Diagnosa)</strong><p>${escapeHtml(v.diagnosa || '-')}</p></div>
            <div class="soap-item"><strong>P (Terapi / Tindakan)</strong><p>${escapeHtml(v.terapi || '-')}</p></div>
          </div>
          ${v.catatan ? `<p style="margin:10px 0 0;font-size:13px;color:#64748b;"><strong>Catatan:</strong> ${escapeHtml(v.catatan)}</p>` : ''}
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
  if (!confirm(`Hapus data pasien "${p.nama}" beserta seluruh riwayat kunjungannya?`)) return;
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
  el('btnPrint').addEventListener('click', () => window.print());

  el('searchPatient').addEventListener('input', () => loadPatients().catch(() => {}));
  el('searchVisit').addEventListener('input', () => loadVisits().catch(() => {}));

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
      showToast(`Restore berhasil: ${res.importedPatients} pasien, ${res.importedVisits} kunjungan.`);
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

bindEvents();
loadPatients();
loadStats();
