const ERM_BASE = 'http://127.0.0.1:3697';

function setStatus(msg, isError = false) {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = isError ? 'err' : 'ok';
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function sendToTab(tabId, message) {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    await chrome.scripting.executeScript({ target: { tabId }, files: ['content.js'] });
    return await chrome.tabs.sendMessage(tabId, message);
  }
}

async function loadErmPatients() {
  const sel = document.getElementById('ermPatients');
  try {
    const res = await fetch(`${ERM_BASE}/api/patients`);
    const data = await res.json();
    const list = data.patients || [];
    if (!list.length) {
      sel.innerHTML = '<option value="">Belum ada pasien di ERM</option>';
      return [];
    }
    sel.innerHTML = list
      .map((p) => `<option value="${p.id}">${p.noRm} - ${p.nama}</option>`)
      .join('');
    return list;
  } catch {
    sel.innerHTML = '<option value="">Buku ERM belum berjalan (port 3697)</option>';
    return [];
  }
}

let cachedPatients = [];
loadErmPatients().then((list) => {
  cachedPatients = list;
});

document.getElementById('btnPull').addEventListener('click', async () => {
  try {
    const tab = await getActiveTab();
    if (!tab || !String(tab.url || '').includes('sirena.bnn.go.id')) {
      return setStatus('Buka halaman Data Pasien di sirena.bnn.go.id terlebih dahulu.', true);
    }
    const readRes = await sendToTab(tab.id, { type: 'READ_SIRENA' });
    if (!readRes || !readRes.ok || !readRes.data.nama) {
      return setStatus('Data pasien tidak terbaca. Pastikan halaman Edit/Detail Pasien terbuka.', true);
    }
    const syncRes = await fetch(`${ERM_BASE}/api/sync/sirena`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(readRes.data),
    });
    const out = await syncRes.json();
    if (!syncRes.ok) {
      return setStatus(out.error || 'Gagal menyimpan ke Buku ERM.', true);
    }
    setStatus(`Berhasil (${out.action}): ${out.patient.noRm} - ${out.patient.nama} masuk ke Buku ERM.`);
    cachedPatients = await loadErmPatients();
  } catch (err) {
    setStatus(`Error: ${err.message}`, true);
  }
});

document.getElementById('btnPush').addEventListener('click', async () => {
  try {
    const tab = await getActiveTab();
    if (!tab || !String(tab.url || '').includes('sirena.bnn.go.id')) {
      return setStatus('Buka halaman Edit/Tambah Pasien di sirena.bnn.go.id terlebih dahulu.', true);
    }
    const id = document.getElementById('ermPatients').value;
    const patient = cachedPatients.find((p) => p.id === id);
    if (!patient) {
      return setStatus('Pilih pasien dari daftar Buku ERM terlebih dahulu.', true);
    }
    const res = await sendToTab(tab.id, { type: 'FILL_SIRENA', patient });
    setStatus(`Berhasil mengisi ${res?.filled || 0} kolom di halaman SIRENA. Cek kembali lalu klik Simpan di SIRENA.`);
  } catch (err) {
    setStatus(`Error: ${err.message}`, true);
  }
});
