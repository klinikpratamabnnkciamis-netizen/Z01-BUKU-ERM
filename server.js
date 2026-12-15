const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { exec } = require('child_process');

const PORT = Number(process.env.PORT) || 3697;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PID_FILE = path.join(ROOT_DIR, '.server.pid');
const PATIENTS_FILE = path.join(DATA_DIR, 'patients.json');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');
const FORMS_FILE = path.join(DATA_DIR, 'forms.json');
const OVERRIDES_FILE = path.join(DATA_DIR, 'form-overrides.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(PATIENTS_FILE)) {
    fs.writeFileSync(PATIENTS_FILE, '[]', 'utf8');
  }
  if (!fs.existsSync(VISITS_FILE)) {
    fs.writeFileSync(VISITS_FILE, '[]', 'utf8');
  }
  if (!fs.existsSync(FORMS_FILE)) {
    fs.writeFileSync(FORMS_FILE, '[]', 'utf8');
  }
  if (!fs.existsSync(OVERRIDES_FILE)) {
    fs.writeFileSync(OVERRIDES_FILE, '{}', 'utf8');
  }
}

function readJson(filePath, fallback = []) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, data) {
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 10 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function generateNextNoRm(patients) {
  let maxNum = 0;
  for (const p of patients) {
    const match = String(p.noRm || '').match(/(\d+)$/);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `RM-${String(maxNum + 1).padStart(4, '0')}`;
}

function sanitizeText(val) {
  return typeof val === 'string' ? val.trim() : '';
}

function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    return sendJson(res, 204, {});
  }

  if (method === 'POST' && pathname === '/api/sync/sirena') {
    return parseBody(req)
      .then((body) => {
        const nama = sanitizeText(body.nama);
        if (!nama) {
          return sendJson(res, 400, { error: 'Nama pasien dari SIRENA tidak terbaca.' });
        }
        const patients = readJson(PATIENTS_FILE);
        const noRmInput = sanitizeText(body.noRm);
        const nikInput = sanitizeText(body.nik);
        const now = new Date().toISOString();

        let idx = -1;
        if (noRmInput) {
          idx = patients.findIndex((p) => String(p.noRm).toLowerCase() === noRmInput.toLowerCase());
        }
        if (idx === -1 && nikInput) {
          idx = patients.findIndex((p) => String(p.nik) === nikInput);
        }

        const patientPayload = {
          noRm: noRmInput || (idx !== -1 ? patients[idx].noRm : generateNextNoRm(patients)),
          nik: nikInput,
          nama,
          tanggalLahir: sanitizeText(body.tanggalLahir),
          jenisKelamin: sanitizeText(body.jenisKelamin).toLowerCase().includes('perempuan') ? 'P' : 'L',
          telepon: sanitizeText(body.telepon),
          alamat: sanitizeText(body.alamat),
          golonganDarah: sanitizeText(body.golonganDarah),
          alergi: sanitizeText(body.alergi),
          updatedAt: now,
        };

        let patient;
        if (idx === -1) {
          patient = { id: crypto.randomUUID(), ...patientPayload, createdAt: now };
          patients.push(patient);
        } else {
          patient = { ...patients[idx], ...patientPayload };
          patients[idx] = patient;
        }
        writeJson(PATIENTS_FILE, patients);

        // Sinkronkan juga field tambahan ke Form Registrasi (form-03)
        const forms = readJson(FORMS_FILE);
        const regIdx = forms.findIndex((f) => f.patientId === patient.id && f.formKey === 'form-03');
        const regData = {
          ...(regIdx !== -1 ? forms[regIdx].data : {}),
          noId: nikInput,
          namaIbu: sanitizeText(body.namaIbu),
          namaAyah: sanitizeText(body.namaAyah),
          tempatTglLahir: [sanitizeText(body.tempatLahir), sanitizeText(body.tanggalLahir)].filter(Boolean).join(', '),
          agama: sanitizeText(body.agama),
          suku: sanitizeText(body.suku),
          statusMenikah: sanitizeText(body.statusMenikah),
          pekerjaan: sanitizeText(body.pekerjaan),
          penanggungJawab: sanitizeText(body.hubunganKeluarga),
          namaPenanggungJawab: sanitizeText(body.namaKeluarga),
        };
        if (regIdx === -1) {
          forms.push({
            id: crypto.randomUUID(),
            patientId: patient.id,
            formKey: 'form-03',
            data: regData,
            createdAt: now,
            updatedAt: now,
          });
        } else {
          forms[regIdx] = { ...forms[regIdx], data: regData, updatedAt: now };
        }
        writeJson(FORMS_FILE, forms);

        return sendJson(res, 200, {
          ok: true,
          action: idx === -1 ? 'created' : 'updated',
          patient,
        });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, {
      status: 'ok',
      app: 'Z01-BUKU-ERM',
      version: '1.0.0',
      pid: process.pid,
    });
  }

  if (method === 'GET' && pathname === '/api/stats') {
    const patients = readJson(PATIENTS_FILE);
    const visits = readJson(VISITS_FILE);
    const today = new Date().toISOString().slice(0, 10);
    const visitsToday = visits.filter((v) => String(v.tanggalKunjungan || '').startsWith(today)).length;
    return sendJson(res, 200, {
      totalPatients: patients.length,
      totalVisits: visits.length,
      visitsToday,
    });
  }

  if (method === 'GET' && pathname === '/api/patients') {
    const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
    let patients = readJson(PATIENTS_FILE);
    if (q) {
      patients = patients.filter((p) =>
        [p.noRm, p.nik, p.nama, p.telepon, p.alamat]
          .some((field) => String(field || '').toLowerCase().includes(q))
      );
    }
    patients.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return sendJson(res, 200, { patients });
  }

  if (method === 'POST' && pathname === '/api/patients') {
    return parseBody(req)
      .then((body) => {
        const nama = sanitizeText(body.nama);
        if (!nama) {
          return sendJson(res, 400, { error: 'Nama pasien wajib diisi.' });
        }
        const patients = readJson(PATIENTS_FILE);
        const noRmInput = sanitizeText(body.noRm);
        const noRm = noRmInput || generateNextNoRm(patients);

        if (patients.some((p) => String(p.noRm).toLowerCase() === noRm.toLowerCase())) {
          return sendJson(res, 409, { error: `No. RM ${noRm} sudah terdaftar.` });
        }

        const now = new Date().toISOString();
        const patient = {
          id: crypto.randomUUID(),
          noRm,
          nik: sanitizeText(body.nik),
          nama,
          tanggalLahir: sanitizeText(body.tanggalLahir),
          jenisKelamin: sanitizeText(body.jenisKelamin) || 'L',
          telepon: sanitizeText(body.telepon),
          alamat: sanitizeText(body.alamat),
          golonganDarah: sanitizeText(body.golonganDarah),
          alergi: sanitizeText(body.alergi),
          createdAt: now,
          updatedAt: now,
        };
        patients.push(patient);
        writeJson(PATIENTS_FILE, patients);
        return sendJson(res, 201, { patient });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  const patientMatch = pathname.match(/^\/api\/patients\/([^/]+)$/);
  if (patientMatch) {
    const id = decodeURIComponent(patientMatch[1]);
    const patients = readJson(PATIENTS_FILE);
    const idx = patients.findIndex((p) => p.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { error: 'Pasien tidak ditemukan.' });
    }

    if (method === 'PUT') {
      return parseBody(req)
        .then((body) => {
          const nama = sanitizeText(body.nama);
          if (!nama) {
            return sendJson(res, 400, { error: 'Nama pasien wajib diisi.' });
          }
          const noRm = sanitizeText(body.noRm) || patients[idx].noRm;
          if (patients.some((p) => p.id !== id && String(p.noRm).toLowerCase() === noRm.toLowerCase())) {
            return sendJson(res, 409, { error: `No. RM ${noRm} sudah digunakan pasien lain.` });
          }
          patients[idx] = {
            ...patients[idx],
            noRm,
            nik: sanitizeText(body.nik),
            nama,
            tanggalLahir: sanitizeText(body.tanggalLahir),
            jenisKelamin: sanitizeText(body.jenisKelamin) || patients[idx].jenisKelamin,
            telepon: sanitizeText(body.telepon),
            alamat: sanitizeText(body.alamat),
            golonganDarah: sanitizeText(body.golonganDarah),
            alergi: sanitizeText(body.alergi),
            updatedAt: new Date().toISOString(),
          };
          writeJson(PATIENTS_FILE, patients);
          return sendJson(res, 200, { patient: patients[idx] });
        })
        .catch((err) => sendJson(res, 400, { error: err.message }));
    }

    if (method === 'DELETE') {
      const removed = patients.splice(idx, 1)[0];
      writeJson(PATIENTS_FILE, patients);
      const visits = readJson(VISITS_FILE).filter((v) => v.patientId !== id);
      writeJson(VISITS_FILE, visits);
      const forms = readJson(FORMS_FILE).filter((f) => f.patientId !== id);
      writeJson(FORMS_FILE, forms);
      return sendJson(res, 200, { deleted: removed.id });
    }
  }

  if (method === 'GET' && pathname === '/api/visits') {
    const patientId = urlObj.searchParams.get('patientId') || '';
    const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
    let visits = readJson(VISITS_FILE);
    if (patientId) {
      visits = visits.filter((v) => v.patientId === patientId);
    }
    if (q) {
      visits = visits.filter((v) =>
        [v.keluhanUtama, v.diagnosa, v.terapi, v.dokter, v.poli, v.catatan]
          .some((field) => String(field || '').toLowerCase().includes(q))
      );
    }
    visits.sort((a, b) => String(b.tanggalKunjungan || '').localeCompare(String(a.tanggalKunjungan || '')));
    return sendJson(res, 200, { visits });
  }

  if (method === 'POST' && pathname === '/api/visits') {
    return parseBody(req)
      .then((body) => {
        const patientId = sanitizeText(body.patientId);
        const patients = readJson(PATIENTS_FILE);
        if (!patients.some((p) => p.id === patientId)) {
          return sendJson(res, 400, { error: 'Pasien tidak valid.' });
        }
        const now = new Date().toISOString();
        const tv = body.tandaVital && typeof body.tandaVital === 'object' ? body.tandaVital : {};
        const visit = {
          id: crypto.randomUUID(),
          patientId,
          tanggalKunjungan: sanitizeText(body.tanggalKunjungan) || now.slice(0, 16),
          poli: sanitizeText(body.poli) || 'Umum',
          dokter: sanitizeText(body.dokter),
          keluhanUtama: sanitizeText(body.keluhanUtama),
          tandaVital: {
            tekananDarah: sanitizeText(tv.tekananDarah),
            nadi: sanitizeText(tv.nadi),
            suhu: sanitizeText(tv.suhu),
            respirasi: sanitizeText(tv.respirasi),
            beratBadan: sanitizeText(tv.beratBadan),
            tinggiBadan: sanitizeText(tv.tinggiBadan),
          },
          pemeriksaanFisik: sanitizeText(body.pemeriksaanFisik),
          diagnosa: sanitizeText(body.diagnosa),
          terapi: sanitizeText(body.terapi),
          catatan: sanitizeText(body.catatan),
          createdAt: now,
          updatedAt: now,
        };
        const visits = readJson(VISITS_FILE);
        visits.push(visit);
        writeJson(VISITS_FILE, visits);
        return sendJson(res, 201, { visit });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  const visitMatch = pathname.match(/^\/api\/visits\/([^/]+)$/);
  if (visitMatch) {
    const id = decodeURIComponent(visitMatch[1]);
    const visits = readJson(VISITS_FILE);
    const idx = visits.findIndex((v) => v.id === id);
    if (idx === -1) {
      return sendJson(res, 404, { error: 'Catatan kunjungan tidak ditemukan.' });
    }

    if (method === 'PUT') {
      return parseBody(req)
        .then((body) => {
          const tv = body.tandaVital && typeof body.tandaVital === 'object' ? body.tandaVital : {};
          visits[idx] = {
            ...visits[idx],
            tanggalKunjungan: sanitizeText(body.tanggalKunjungan) || visits[idx].tanggalKunjungan,
            poli: sanitizeText(body.poli) || visits[idx].poli,
            dokter: sanitizeText(body.dokter),
            keluhanUtama: sanitizeText(body.keluhanUtama),
            tandaVital: {
              tekananDarah: sanitizeText(tv.tekananDarah),
              nadi: sanitizeText(tv.nadi),
              suhu: sanitizeText(tv.suhu),
              respirasi: sanitizeText(tv.respirasi),
              beratBadan: sanitizeText(tv.beratBadan),
              tinggiBadan: sanitizeText(tv.tinggiBadan),
            },
            pemeriksaanFisik: sanitizeText(body.pemeriksaanFisik),
            diagnosa: sanitizeText(body.diagnosa),
            terapi: sanitizeText(body.terapi),
            catatan: sanitizeText(body.catatan),
            updatedAt: new Date().toISOString(),
          };
          writeJson(VISITS_FILE, visits);
          return sendJson(res, 200, { visit: visits[idx] });
        })
        .catch((err) => sendJson(res, 400, { error: err.message }));
    }

    if (method === 'DELETE') {
      const removed = visits.splice(idx, 1)[0];
      writeJson(VISITS_FILE, visits);
      return sendJson(res, 200, { deleted: removed.id });
    }
  }

  if (method === 'GET' && pathname === '/api/forms') {
    const patientId = urlObj.searchParams.get('patientId') || '';
    const formKey = urlObj.searchParams.get('formKey') || '';
    let forms = readJson(FORMS_FILE);
    if (patientId) {
      forms = forms.filter((f) => f.patientId === patientId);
    }
    if (formKey) {
      forms = forms.filter((f) => f.formKey === formKey);
    }
    return sendJson(res, 200, { forms });
  }

  if (method === 'PUT' && pathname === '/api/forms') {
    return parseBody(req)
      .then((body) => {
        const patientId = sanitizeText(body.patientId);
        const formKey = sanitizeText(body.formKey);
        if (!patientId || !formKey) {
          return sendJson(res, 400, { error: 'patientId dan formKey wajib diisi.' });
        }
        const forms = readJson(FORMS_FILE);
        const now = new Date().toISOString();
        const idx = forms.findIndex((f) => f.patientId === patientId && f.formKey === formKey);
        const payloadData = body.data && typeof body.data === 'object' ? body.data : {};
        if (idx === -1) {
          const record = {
            id: crypto.randomUUID(),
            patientId,
            formKey,
            data: payloadData,
            createdAt: now,
            updatedAt: now,
          };
          forms.push(record);
          writeJson(FORMS_FILE, forms);
          return sendJson(res, 200, { form: record });
        }
        forms[idx] = {
          ...forms[idx],
          data: payloadData,
          updatedAt: now,
        };
        writeJson(FORMS_FILE, forms);
        return sendJson(res, 200, { form: forms[idx] });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === 'GET' && pathname === '/api/form-overrides') {
    const overrides = readJson(OVERRIDES_FILE, {});
    return sendJson(res, 200, { overrides });
  }

  const overrideMatch = pathname.match(/^\/api\/form-overrides\/([^/]+)$/);
  if (overrideMatch) {
    const formKey = decodeURIComponent(overrideMatch[1]);
    const overrides = readJson(OVERRIDES_FILE, {});

    if (method === 'PUT') {
      return parseBody(req)
        .then((body) => {
          const fields = Array.isArray(body.fields) ? body.fields : [];
          const staticSections = Array.isArray(body.staticSections)
            ? body.staticSections
                .filter((s) => s && (sanitizeText(s.heading) || Array.isArray(s.items)))
                .map((s) => ({
                  heading: sanitizeText(s.heading),
                  items: Array.isArray(s.items) ? s.items.map((x) => sanitizeText(x)).filter(Boolean) : [],
                }))
            : undefined;
          const patientStripFields = Array.isArray(body.patientStripFields)
            ? body.patientStripFields.map((x) => sanitizeText(x)).filter(Boolean)
            : undefined;
          const table = body.table && typeof body.table === 'object'
            ? {
                id: sanitizeText(body.table.id),
                fixedRows: body.table.fixedRows ? Number(body.table.fixedRows) : undefined,
                dynamicRows: Boolean(body.table.dynamicRows),
                rowPrefix: sanitizeText(body.table.rowPrefix),
                columns: Array.isArray(body.table.columns)
                  ? body.table.columns
                      .filter((c) => c && sanitizeText(c.key) && sanitizeText(c.label))
                      .map((c) => ({
                        key: sanitizeText(c.key),
                        label: sanitizeText(c.label),
                        type: sanitizeText(c.type) || 'text',
                        readonly: Boolean(c.readonly),
                        placeholder: sanitizeText(c.placeholder),
                      }))
                  : [],
              }
            : undefined;

          overrides[formKey] = {
            docTitle: sanitizeText(body.docTitle),
            patientStripFields,
            fields: fields
              .filter((f) => f && sanitizeText(f.id) && sanitizeText(f.label))
              .map((f) => ({
                id: sanitizeText(f.id),
                label: sanitizeText(f.label),
                type: sanitizeText(f.type) || 'text',
                full: Boolean(f.full),
                placeholder: sanitizeText(f.placeholder),
                options: Array.isArray(f.options)
                  ? f.options.map((o) => sanitizeText(o)).filter(Boolean)
                  : undefined,
              })),
            staticSections,
            table,
            showSigLeft: body.showSigLeft !== undefined ? Boolean(body.showSigLeft) : true,
            showSigRight: body.showSigRight !== undefined ? Boolean(body.showSigRight) : true,
            signatureLeft: body.signatureLeft !== undefined ? sanitizeText(body.signatureLeft) : undefined,
            signatureRight: body.signatureRight !== undefined ? sanitizeText(body.signatureRight) : undefined,
            updatedAt: new Date().toISOString(),
          };
          writeJson(OVERRIDES_FILE, overrides);
          return sendJson(res, 200, { ok: true, override: overrides[formKey] });
        })
        .catch((err) => sendJson(res, 400, { error: err.message }));
    }

    if (method === 'DELETE') {
      delete overrides[formKey];
      writeJson(OVERRIDES_FILE, overrides);
      return sendJson(res, 200, { ok: true, reset: formKey });
    }
  }

  if (method === 'GET' && pathname === '/api/export') {
    const patients = readJson(PATIENTS_FILE);
    const visits = readJson(VISITS_FILE);
    const forms = readJson(FORMS_FILE);
    const formOverrides = readJson(OVERRIDES_FILE, {});
    const filename = `backup-erm-${new Date().toISOString().slice(0, 10)}.json`;
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    });
    return res.end(JSON.stringify({ exportedAt: new Date().toISOString(), patients, visits, forms, formOverrides }, null, 2));
  }

  if (method === 'POST' && pathname === '/api/import') {
    return parseBody(req)
      .then((body) => {
        if (!Array.isArray(body.patients) || !Array.isArray(body.visits)) {
          return sendJson(res, 400, { error: 'Format backup tidak valid.' });
        }
        writeJson(PATIENTS_FILE, body.patients);
        writeJson(VISITS_FILE, body.visits);
        if (Array.isArray(body.forms)) {
          writeJson(FORMS_FILE, body.forms);
        }
        if (body.formOverrides && typeof body.formOverrides === 'object') {
          writeJson(OVERRIDES_FILE, body.formOverrides);
        }
        return sendJson(res, 200, {
          importedPatients: body.patients.length,
          importedVisits: body.visits.length,
          importedForms: Array.isArray(body.forms) ? body.forms.length : 0,
        });
      })
      .catch((err) => sendJson(res, 400, { error: err.message }));
  }

  if (method === 'POST' && pathname === '/api/system/update') {
    return exec('git pull --ff-only', { cwd: ROOT_DIR, timeout: 15000 }, (err, stdout, stderr) => {
      if (err) {
        return sendJson(res, 500, {
          ok: false,
          error: stderr || err.message,
        });
      }
      return sendJson(res, 200, {
        ok: true,
        output: (stdout || stderr || 'Sudah versi terbaru.').trim(),
      });
    });
  }

  return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
}

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';

  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(500);
      return res.end('Server error');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(content);
  });
}

ensureDataFiles();

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj);
  }
  return serveStatic(req, res, urlObj);
});

server.listen(PORT, HOST, () => {
  fs.writeFileSync(PID_FILE, String(process.pid), 'utf8');
  console.log(`Z01-BUKU-ERM berjalan di http://${HOST}:${PORT} (PID ${process.pid})`);
});

function cleanupPid() {
  try {
    if (fs.existsSync(PID_FILE)) {
      const saved = fs.readFileSync(PID_FILE, 'utf8').trim();
      if (saved === String(process.pid)) {
        fs.unlinkSync(PID_FILE);
      }
    }
  } catch {
    // ignore cleanup error
  }
}

process.on('SIGINT', () => {
  cleanupPid();
  process.exit(0);
});

process.on('SIGTERM', () => {
  cleanupPid();
  process.exit(0);
});
