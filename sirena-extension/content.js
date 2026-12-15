(function () {
  if (window.__sirenaErmSyncLoaded) return;
  window.__sirenaErmSyncLoaded = true;

  function norm(str) {
    return String(str || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function findFieldValue(keywords) {
    const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
    for (const inp of inputs) {
      if (['checkbox', 'radio', 'button', 'submit', 'hidden', 'file'].includes(inp.type)) continue;
      let labelText = '';
      if (inp.id) {
        const lbl = document.querySelector(`label[for="${CSS.escape(inp.id)}"]`);
        if (lbl) labelText = lbl.textContent;
      }
      if (!labelText) {
        const parentBox = inp.closest('.MuiFormControl-root, .form-group, div');
        if (parentBox) {
          const lbl = parentBox.querySelector('label, legend, span');
          if (lbl) labelText = lbl.textContent;
        }
      }
      const candidate = norm(
        [labelText, inp.getAttribute('aria-label'), inp.getAttribute('placeholder'), inp.name, inp.id].join(' ')
      );
      if (keywords.some((kw) => candidate.includes(kw))) {
        const val = (inp.value || '').trim();
        if (val) return val;
      }
    }
    return '';
  }

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : el.tagName === 'SELECT'
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function fillField(keywords, value) {
    if (!value) return false;
    const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
    for (const inp of inputs) {
      if (inp.disabled || inp.readOnly) continue;
      if (['checkbox', 'radio', 'button', 'submit', 'hidden', 'file'].includes(inp.type)) continue;
      let labelText = '';
      if (inp.id) {
        const lbl = document.querySelector(`label[for="${CSS.escape(inp.id)}"]`);
        if (lbl) labelText = lbl.textContent;
      }
      if (!labelText) {
        const parentBox = inp.closest('.MuiFormControl-root, .form-group, div');
        if (parentBox) {
          const lbl = parentBox.querySelector('label, legend');
          if (lbl) labelText = lbl.textContent;
        }
      }
      const candidate = norm(
        [labelText, inp.getAttribute('aria-label'), inp.getAttribute('placeholder'), inp.name].join(' ')
      );
      if (keywords.some((kw) => candidate.includes(kw))) {
        setNativeValue(inp, value);
        return true;
      }
    }
    return false;
  }

  function toIsoDate(raw) {
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    const parts = raw.split(/[/-]/);
    if (parts.length === 3 && parts[2].length === 4) {
      const a = Number(parts[0]);
      const b = Number(parts[1]);
      const y = parts[2];
      // Tangani format MM/DD/YYYY (seperti 05/26/1999 di SIRENA) maupun DD/MM/YYYY
      const month = a > 12 ? b : a;
      const day = a > 12 ? a : b;
      return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
    return raw;
  }

  function readSirenaPatient() {
    const nama = findFieldValue(['nama lengkap']);
    const noRm = findFieldValue(['no rekam medis', 'rekam medis']);
    const nik = findFieldValue(['nik (ktp)', 'nik']);
    const tempatLahir = findFieldValue(['tempat lahir']);
    const tanggalLahir = toIsoDate(findFieldValue(['tanggal lahir']));
    const jenisKelamin = findFieldValue(['jenis kelamin']);
    const golonganDarah = findFieldValue(['golongan darah']);
    const agama = findFieldValue(['agama']);
    const statusMenikah = findFieldValue(['status nikah']);
    const pekerjaan = findFieldValue(['pekerjaan']);
    const suku = findFieldValue(['suku']);
    const telepon = findFieldValue(['no handphone', 'no telpon']);
    const alamat = findFieldValue(['alamat']);
    const namaAyah = findFieldValue(['nama ayah']);
    const namaIbu = findFieldValue(['nama ibu']);
    const namaKeluarga = findFieldValue(['nama keluarga yang bisa dihubungi']);
    const hubunganKeluarga = findFieldValue(['hubungan keluarga']);

    return {
      nama,
      noRm,
      nik,
      tempatLahir,
      tanggalLahir,
      jenisKelamin,
      golonganDarah,
      agama,
      statusMenikah,
      pekerjaan,
      suku,
      telepon,
      alamat,
      namaAyah,
      namaIbu,
      namaKeluarga,
      hubunganKeluarga,
    };
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'READ_SIRENA') {
      sendResponse({ ok: true, data: readSirenaPatient() });
      return true;
    }
    if (msg.type === 'FILL_SIRENA') {
      const p = msg.patient || {};
      let filled = 0;
      if (fillField(['nama lengkap'], p.nama)) filled++;
      if (fillField(['no rekam medis'], p.noRm)) filled++;
      if (fillField(['nik (ktp)', 'nik'], p.nik)) filled++;
      if (fillField(['tanggal lahir'], p.tanggalLahir)) filled++;
      if (fillField(['no handphone', 'no telpon'], p.telepon)) filled++;
      if (fillField(['alamat'], p.alamat)) filled++;
      sendResponse({ ok: true, filled });
      return true;
    }
    return false;
  });
})();
