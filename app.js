(() => {
  'use strict';

  // ============================================================
  // 1. ADMIN CREDENTIALS (Dito mo palitan ang username at password)
  // ============================================================
  const ADMIN_CONFIG = {
    username: 'admin',
    password: 'password123',
  };

  // ============================================================
  // 2. CLOUD DATABASE (Supabase — para makita ang sagot kahit
  //    sa ibang phone/device siya sumagot)
  //    Sundan ang SETUP-ONLINE.md para makuha ang URL at Key.
  //    Kapag blanko, sa localStorage (same device) muna magse-save.
  // ============================================================
  const SUPABASE_CONFIG = {
    url: '', // Hal: 'https://xxxxxxxxxxxx.supabase.co'
    anonKey: '', // Hal: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  };

  // ============================================================
  // STORAGE KEYS
  // ============================================================
  const KEYS = {
    records: 'digital-bouquet-records-v1',
    questions: 'digital-bouquet-questions-v1',
    dedication: 'digital-bouquet-dedication-v1',
    adminSession: 'digital-bouquet-admin-session-v1',
    nudgeSeen: 'digital-bouquet-nudge-seen-v1',
  };

  // ============================================================
  // DEFAULT QUESTIONS (Para sa girlfriend o nililigawan)
  // ============================================================
  const DEFAULT_QUESTIONS = [
    {
      id: 'q_name',
      type: 'text',
      label: 'Anong pangalan mo o nickname?',
      hint: 'Para alam kong galing talaga sa’yo ang mga sagot na ’to.',
      placeholder: 'Hal. Baby, Mahal, o pangalan mo...',
      required: true,
    },
    {
      id: 'q_bouquet',
      type: 'choice',
      label: 'Nagustuhan mo ba ’tong 3D digital bouquet na ginawa ko para sa’yo?',
      hint: 'Maging honest ka lang, hindi ako magtatampo (medyo lang haha).',
      options: [
        'Sobra! Ang ganda at ang sweet',
        'Ang cute! Napangiti ako',
        'Pwede na haha, pero thank you!',
        'Mas gusto ko yung may kasamang hug',
      ],
      required: true,
    },
    {
      id: 'q_day',
      type: 'choice',
      label: 'Kumusta naman ang araw mo ngayon?',
      hint: 'Sana maging mas maganda pa ngayon.',
      options: [
        'Sobrang saya at magaan',
        'Okay lang naman, chill lang',
        'Medyo pagod at busy',
        'Mas gaganda kapag kausap kita',
      ],
      required: true,
    },
    {
      id: 'q_smile',
      type: 'scale',
      label: 'From 1 to 10, gaano ka napangiti ngayon?',
      hint: 'I-slide mo lang kung gaano kataas ang smile meter mo.',
      min: 1,
      max: 10,
      required: true,
    },
    {
      id: 'q_date',
      type: 'choice',
      label: 'Kung yayayain kita sa next date natin, saan mo gusto?',
      hint: 'Tandaan ko ’to para sa susunod nating lakad.',
      options: [
        'Coffee date at mahabang kwentuhan',
        'Dinner date habang nanonood ng sunset',
        'Movie marathon at maraming snacks',
        'Road trip o stargazing sa gabi',
      ],
      required: true,
    },
    {
      id: 'q_fav',
      type: 'text',
      label: 'Anong pinaka-paborito mong bagay tungkol sa akin o sa atin?',
      hint: 'Kahit maliit na bagay lang.',
      placeholder: 'Isulat mo dito...',
      required: true,
    },
    {
      id: 'q_special',
      type: 'choice',
      label: 'Pwede ba kitang laging pasayahin at samahan araw-araw?',
      hint: 'Pinaka-importanteng tanong sa lahat.',
      options: [
        'Oo naman! Walang tanong-tanong',
        'Syempre, walang bawian ha',
        'Pag-iisipan ko... joke, OO!',
        'Libre mo muna ako ng favorite ko',
      ],
      required: true,
    },
    {
      id: 'q_message',
      type: 'textarea',
      label: 'May gusto ka bang sabihin sa akin?',
      hint: 'Optional lang, pero sobrang kikiligin ako kapag may iniwan kang message.',
      placeholder: 'Dito mo isulat yung message mo...',
      required: false,
    },
  ];

  const SMILE_CAPTIONS = {
    1: 'Aww, kailangan pa kitang pasayahin lalo.',
    2: 'Konting ngiti pa, babawi ako!',
    3: 'May konting ngiti na!',
    4: 'Not bad, papalapitin pa natin sa 10.',
    5: 'Halfway smile — sakto lang.',
    6: 'Ayun, medyo kinikilig na.',
    7: 'Nice! Ang ganda ng ngiti mo.',
    8: 'Sobrang saya ko marinig ’yan!',
    9: 'Halos perfect na, konting-konti na lang!',
    10: '10/10! Mission accomplished!',
  };

  // ============================================================
  // HELPERS
  // ============================================================
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getLocalQuestions() {
    const saved = loadJSON(KEYS.questions, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_QUESTIONS.map((q) => ({ ...q, options: q.options ? [...q.options] : undefined }));
  }

  function getLocalRecords() {
    const saved = loadJSON(KEYS.records, []);
    return Array.isArray(saved) ? saved : [];
  }

  function isAdminLoggedIn() {
    try {
      return sessionStorage.getItem(KEYS.adminSession) === '1';
    } catch (_) {
      return false;
    }
  }

  function setAdminLoggedIn(val) {
    try {
      if (val) sessionStorage.setItem(KEYS.adminSession, '1');
      else sessionStorage.removeItem(KEYS.adminSession);
    } catch (_) {}
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    } catch (_) {
      return iso;
    }
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('appToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function syncBodyOverlayClass() {
    const anyOpen =
      $('questionOverlay').classList.contains('open') ||
      $('adminLoginOverlay').classList.contains('open') ||
      $('adminDashOverlay').classList.contains('open') ||
      $('recordDetailOverlay').classList.contains('open');
    document.body.classList.toggle('overlay-open', anyOpen);
  }

  // ============================================================
  // SUPABASE CLOUD STORAGE ADAPTER (REST API via fetch)
  // ============================================================
  let cloudConnected = false;

  function isCloudEnabled() {
    return Boolean(SUPABASE_CONFIG.url.trim() && SUPABASE_CONFIG.anonKey.trim());
  }

  function supabaseBaseUrl() {
    return SUPABASE_CONFIG.url.trim().replace(/\/+$/, '');
  }

  async function sbRequest(path, { method = 'GET', body, prefer } = {}) {
    const headers = {
      apikey: SUPABASE_CONFIG.anonKey.trim(),
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey.trim()}`,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (prefer) headers['Prefer'] = prefer;

    const res = await fetch(`${supabaseBaseUrl()}/rest/v1/${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Supabase ${res.status}: ${text || res.statusText}`);
    }

    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      return res.json();
    }
    return null;
  }

  function updateSyncBadge() {
    const badge = $('syncStatusBadge');
    if (!badge) return;
    if (!isCloudEnabled()) {
      badge.textContent = 'Local Mode (Same Device)';
      badge.className = 'sync-badge local';
    } else if (cloudConnected) {
      badge.textContent = 'Online Sync Active';
      badge.className = 'sync-badge online';
    } else {
      badge.textContent = 'Connecting to Cloud...';
      badge.className = 'sync-badge local';
    }
  }

  function mapRowToRecord(row) {
    return {
      id: row.id,
      createdAt: row.created_at || row.createdAt,
      name: row.name || 'Anonymous',
      smileScore: row.smile_score !== undefined ? row.smile_score : row.smileScore ?? null,
      entries: Array.isArray(row.entries) ? row.entries : [],
    };
  }

  function mapRecordToRow(rec) {
    return {
      id: rec.id,
      created_at: rec.createdAt,
      name: rec.name,
      smile_score: rec.smileScore,
      entries: rec.entries,
    };
  }

  async function syncSettingsFromCloud() {
    if (!isCloudEnabled()) return;
    try {
      const rows = await sbRequest('bouquet_settings?select=key,value');
      cloudConnected = true;
      updateSyncBadge();
      if (!Array.isArray(rows)) return;
      for (const row of rows) {
        if (row.key === 'questions' && Array.isArray(row.value) && row.value.length > 0) {
          saveJSON(KEYS.questions, row.value);
        } else if (row.key === 'dedication' && typeof row.value === 'string' && row.value.trim()) {
          try {
            localStorage.setItem(KEYS.dedication, row.value);
          } catch (_) {}
          if (typeof window.setBouquetDedication === 'function') {
            window.setBouquetDedication(row.value);
          }
        }
      }
    } catch (err) {
      cloudConnected = false;
      updateSyncBadge();
      console.warn('Cloud settings sync failed:', err);
    }
  }

  async function saveSettingToCloud(key, value) {
    if (!isCloudEnabled()) return;
    await sbRequest('bouquet_settings', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: { key, value, updated_at: new Date().toISOString() },
    });
  }

  async function deleteSettingFromCloud(key) {
    if (!isCloudEnabled()) return;
    await sbRequest(`bouquet_settings?key=eq.${encodeURIComponent(key)}`, {
      method: 'DELETE',
    });
  }

  async function fetchRecords() {
    if (!isCloudEnabled()) return getLocalRecords();
    const rows = await sbRequest('bouquet_records?select=*&order=created_at.desc');
    cloudConnected = true;
    updateSyncBadge();
    const records = Array.isArray(rows) ? rows.map(mapRowToRecord) : [];
    saveJSON(KEYS.records, records);
    return records;
  }

  async function insertRecord(record) {
    // Always keep a local copy as safety net
    const local = getLocalRecords();
    local.unshift(record);
    saveJSON(KEYS.records, local);

    if (!isCloudEnabled()) return { savedToCloud: false };
    await sbRequest('bouquet_records', {
      method: 'POST',
      body: mapRecordToRow(record),
    });
    cloudConnected = true;
    updateSyncBadge();
    return { savedToCloud: true };
  }

  async function removeRecordById(id) {
    const local = getLocalRecords().filter((r) => r.id !== id);
    saveJSON(KEYS.records, local);
    if (isCloudEnabled()) {
      await sbRequest(`bouquet_records?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    }
  }

  async function clearAllRecordsStore() {
    saveJSON(KEYS.records, []);
    if (isCloudEnabled()) {
      await sbRequest('bouquet_records?id=neq.__none__', {
        method: 'DELETE',
      });
    }
  }

  // ============================================================
  // USER QUESTIONNAIRE STATE & RENDERING
  // ============================================================
  const qState = {
    step: -1, // -1 = intro, 0..N-1 = questions, N = thank you
    questions: [],
    answers: {},
    lastSavedRecord: null,
    isSubmitting: false,
  };

  async function openQuestionModal() {
    hideNudge();
    await syncSettingsFromCloud();
    qState.questions = getLocalQuestions();
    qState.answers = {};
    qState.step = -1;
    qState.lastSavedRecord = null;
    qState.isSubmitting = false;
    renderQuestionStep();
    $('questionOverlay').classList.add('open');
    syncBodyOverlayClass();
  }

  function closeQuestionModal() {
    $('questionOverlay').classList.remove('open');
    syncBodyOverlayClass();
  }

  function renderQuestionStep() {
    const body = $('qModalContent');
    const total = qState.questions.length;

    // Intro screen
    if (qState.step === -1) {
      body.innerHTML = `
        <div class="q-badge">For You &middot; ${total} Questions</div>
        <h2 class="q-title">May konting mga tanong ako para sa’yo</h2>
        <p class="q-subtitle">
          Bukod sa 3D bouquet na ’to, may mga inihanda akong simpleng tanong.
          Walang maling sagot — piliin o isulat mo lang kung ano yung totoo mong nararamdaman.
        </p>
        <div class="info-note" style="margin-bottom: 20px;">
          Mabilis lang ’to (${total} tanong). Pagkatapos mong sumagot, i-save mo para mabasa ko!
        </div>
        <div class="q-footer">
          <button type="button" class="action-btn" id="qIntroCancel">Mamaya na</button>
          <button type="button" class="action-btn primary" id="qStartBtn">Simulan &rarr;</button>
        </div>
      `;
      $('qIntroCancel').addEventListener('click', closeQuestionModal);
      $('qStartBtn').addEventListener('click', () => {
        qState.step = 0;
        renderQuestionStep();
      });
      return;
    }

    // Thank-you screen
    if (qState.step >= total) {
      const name = qState.lastSavedRecord?.name || 'Special Someone';
      body.innerHTML = `
        <div class="thanks-view">
          <div class="thanks-icon" aria-hidden="true">&#128140;</div>
          <div class="q-badge">Saved &middot; Thank You</div>
          <h2 class="q-title" style="padding-right:0;">Salamat, ${escapeHtml(name)}!</h2>
          <p class="q-subtitle" style="margin-bottom: 8px;">
            Naka-save na lahat ng sagot mo. Promise, babasahin ko ’yan nang nakangiti.
          </p>
          <div class="thanks-actions">
            <button type="button" class="action-btn" id="qCopySummaryBtn">Copy Answers</button>
            <button type="button" class="action-btn" id="qAnswerAgainBtn">Sagot Ulit</button>
            <button type="button" class="action-btn primary" id="qDoneBtn">Balik sa Bouquet</button>
          </div>
        </div>
      `;
      $('qDoneBtn').addEventListener('click', () => {
        closeQuestionModal();
        if (typeof window.bouquetRebloom === 'function') window.bouquetRebloom();
      });
      $('qAnswerAgainBtn').addEventListener('click', () => {
        qState.answers = {};
        qState.step = 0;
        renderQuestionStep();
      });
      $('qCopySummaryBtn').addEventListener('click', copyLastSummary);
      return;
    }

    // Question step
    const q = qState.questions[qState.step];
    const pct = Math.round(((qState.step + 1) / total) * 100);
    const currentVal = qState.answers[q.id];
    const isLast = qState.step === total - 1;

    let inputHtml = '';
    if (q.type === 'text') {
      inputHtml = `
        <input
          type="text"
          id="qActiveInput"
          class="field-input"
          placeholder="${escapeHtml(q.placeholder || 'Isulat ang sagot mo...')}"
          value="${escapeHtml(currentVal || '')}"
          autocomplete="off"
        />
      `;
    } else if (q.type === 'textarea') {
      inputHtml = `
        <textarea
          id="qActiveInput"
          class="field-textarea"
          placeholder="${escapeHtml(q.placeholder || 'Isulat ang message mo...')}"
        >${escapeHtml(currentVal || '')}</textarea>
      `;
    } else if (q.type === 'choice') {
      const opts = Array.isArray(q.options) ? q.options : [];
      inputHtml = `
        <div class="choice-list" id="qChoiceList">
          ${opts
            .map((opt, idx) => {
              const selected = currentVal === opt;
              return `
                <button type="button" class="choice-btn ${selected ? 'selected' : ''}" data-idx="${idx}">
                  <span>${escapeHtml(opt)}</span>
                  <span class="choice-check">${selected ? '&#10003;' : ''}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (q.type === 'scale') {
      const min = Number(q.min ?? 1);
      const max = Number(q.max ?? 10);
      const val = currentVal !== undefined ? Number(currentVal) : Math.min(max, Math.max(min, 8));
      qState.answers[q.id] = val;
      inputHtml = `
        <div class="scale-box">
          <div class="scale-value" id="qScaleVal">${val}</div>
          <div class="scale-caption" id="qScaleCap">${escapeHtml(SMILE_CAPTIONS[val] || '')}</div>
          <input type="range" id="qActiveInput" class="scale-slider" min="${min}" max="${max}" step="1" value="${val}" />
          <div class="scale-labels">
            <span>${min}</span>
            <span>${max}</span>
          </div>
        </div>
      `;
    }

    body.innerHTML = `
      <div class="progress-wrap">
        <div class="progress-meta">
          <span>Question ${qState.step + 1} of ${total}</span>
          <span>${pct}%</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="q-body">
        <div class="q-prompt">${escapeHtml(q.label)}${q.required ? '' : ' <span style="font-size:13px;opacity:0.55;">(optional)</span>'}</div>
        ${q.hint ? `<div class="q-hint">${escapeHtml(q.hint)}</div>` : ''}
        ${inputHtml}
        <div class="form-error" id="qError"></div>
      </div>

      <div class="q-footer">
        <button type="button" class="action-btn" id="qBackBtn">&larr; Back</button>
        <button type="button" class="action-btn primary" id="qNextBtn">${isLast ? 'Submit Answers &#10084;' : 'Next &rarr;'}</button>
      </div>
    `;

    // Bind interactive controls
    if (q.type === 'choice') {
      const list = $('qChoiceList');
      list.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.idx);
          qState.answers[q.id] = q.options[idx];
          list.querySelectorAll('.choice-btn').forEach((b) => {
            b.classList.remove('selected');
            b.querySelector('.choice-check').innerHTML = '';
          });
          btn.classList.add('selected');
          btn.querySelector('.choice-check').innerHTML = '&#10003;';
          $('qError').textContent = '';
        });
      });
    } else if (q.type === 'scale') {
      const slider = $('qActiveInput');
      slider.addEventListener('input', () => {
        const v = Number(slider.value);
        qState.answers[q.id] = v;
        $('qScaleVal').textContent = v;
        $('qScaleCap').textContent = SMILE_CAPTIONS[v] || '';
      });
    } else {
      const input = $('qActiveInput');
      input.focus();
      input.addEventListener('input', () => {
        qState.answers[q.id] = input.value;
        $('qError').textContent = '';
      });
      if (q.type === 'text') {
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleQuestionNext();
          }
        });
      }
    }

    $('qBackBtn').addEventListener('click', () => {
      if (qState.isSubmitting) return;
      qState.step -= 1;
      renderQuestionStep();
    });

    $('qNextBtn').addEventListener('click', handleQuestionNext);
  }

  function handleQuestionNext() {
    if (qState.isSubmitting) return;
    const q = qState.questions[qState.step];
    const val = qState.answers[q.id];

    if (q.type === 'text' || q.type === 'textarea') {
      const trimmed = String(val ?? '').trim();
      qState.answers[q.id] = trimmed;
      if (q.required && !trimmed) {
        $('qError').textContent = 'Pakisagutan muna ito bago magpatuloy.';
        return;
      }
    } else if (q.type === 'choice') {
      if (q.required && !val) {
        $('qError').textContent = 'Pumili muna ng isang sagot.';
        return;
      }
    }

    if (qState.step === qState.questions.length - 1) {
      submitAnswers();
    } else {
      qState.step += 1;
      renderQuestionStep();
    }
  }

  async function submitAnswers() {
    if (qState.isSubmitting) return;
    qState.isSubmitting = true;

    const nextBtn = $('qNextBtn');
    if (nextBtn) {
      nextBtn.disabled = true;
      nextBtn.textContent = 'Sending...';
    }
    $('qError').textContent = '';

    const nameQ = qState.questions.find((q) => q.id === 'q_name') || qState.questions.find((q) => q.type === 'text');
    const smileQ = qState.questions.find((q) => q.type === 'scale');
    const nameVal = nameQ ? String(qState.answers[nameQ.id] || '').trim() : '';

    const entries = qState.questions.map((q) => ({
      questionId: q.id,
      question: q.label,
      type: q.type,
      answer: qState.answers[q.id] !== undefined && qState.answers[q.id] !== '' ? qState.answers[q.id] : '(Walang sagot)',
    }));

    const record = {
      id: generateId('rec'),
      createdAt: new Date().toISOString(),
      name: nameVal || 'Anonymous',
      smileScore: smileQ && qState.answers[smileQ.id] !== undefined ? Number(qState.answers[smileQ.id]) : null,
      entries,
    };

    try {
      const res = await insertRecord(record);
      qState.lastSavedRecord = record;
      qState.step = qState.questions.length;
      qState.isSubmitting = false;
      renderQuestionStep();
      showToast(res.savedToCloud ? 'Na-send na online ang mga sagot mo!' : 'Na-save na ang mga sagot mo!');
      const pulse = $('qPulseDot');
      if (pulse) pulse.classList.add('hidden');
    } catch (err) {
      console.error('Failed to save record:', err);
      qState.isSubmitting = false;
      // Still saved locally as backup, but let user retry or copy
      if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.innerHTML = 'Try Again &#10084;';
      }
      $('qError').textContent = 'Nagkaproblema sa internet habang nagse-send. Pakisubukan ulit.';
    }
  }

  function copyLastSummary() {
    const rec = qState.lastSavedRecord;
    if (!rec) return;
    const lines = [
      `Digital Bouquet Answers — ${rec.name}`,
      `Date: ${formatDate(rec.createdAt)}`,
      '',
      ...rec.entries.map((e, i) => `${i + 1}. ${e.question}\n   Sagot: ${e.answer}`),
    ];
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Na-copy na ang summary ng sagot mo!'),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Na-copy na ang summary ng sagot mo!');
    } catch (_) {
      showToast('Hindi ma-copy automatically.');
    }
    document.body.removeChild(ta);
  }

  // ============================================================
  // INVITE NUDGE
  // ============================================================
  function showNudgeIfNeeded() {
    try {
      if (sessionStorage.getItem(KEYS.nudgeSeen) === '1') return;
    } catch (_) {}
    if (document.body.classList.contains('overlay-open')) return;
    const nudge = $('inviteNudge');
    if (nudge) nudge.classList.add('visible');
  }

  function hideNudge() {
    const nudge = $('inviteNudge');
    if (nudge) nudge.classList.remove('visible');
    try {
      sessionStorage.setItem(KEYS.nudgeSeen, '1');
    } catch (_) {}
  }

  // ============================================================
  // ADMIN LOGIN & DASHBOARD
  // ============================================================
  let activeAdminTab = 'records';
  let searchQuery = '';
  let cachedAdminRecords = [];

  function openAdminEntry() {
    hideNudge();
    closeQuestionModal();
    if (isAdminLoggedIn()) {
      openAdminDashboard();
    } else {
      $('adminUserInput').value = '';
      $('adminPassInput').value = '';
      $('adminLoginError').textContent = '';
      $('adminLoginOverlay').classList.add('open');
      syncBodyOverlayClass();
      setTimeout(() => $('adminUserInput').focus(), 80);
    }
  }

  function closeAdminLogin() {
    $('adminLoginOverlay').classList.remove('open');
    clearAdminHash();
    syncBodyOverlayClass();
  }

  function handleAdminLogin(e) {
    e.preventDefault();
    const u = $('adminUserInput').value.trim();
    const p = $('adminPassInput').value;

    if (u === ADMIN_CONFIG.username && p === ADMIN_CONFIG.password) {
      setAdminLoggedIn(true);
      $('adminLoginOverlay').classList.remove('open');
      openAdminDashboard();
      showToast('Welcome back, Admin!');
    } else {
      $('adminLoginError').textContent = 'Maling username o password.';
      $('adminPassInput').value = '';
      $('adminPassInput').focus();
    }
  }

  async function openAdminDashboard() {
    $('adminDashOverlay').classList.add('open');
    syncBodyOverlayClass();
    updateSyncBadge();
    await refreshAdminData(false);
  }

  async function refreshAdminData(showFeedback = true) {
    const refreshBtn = $('refreshRecordsBtn');
    if (refreshBtn) {
      refreshBtn.disabled = true;
      refreshBtn.textContent = 'Loading...';
    }
    try {
      await syncSettingsFromCloud();
      cachedAdminRecords = await fetchRecords();
      if (showFeedback) {
        showToast(isCloudEnabled() ? 'Na-refresh mula sa cloud!' : 'Na-refresh ang local records.');
      }
    } catch (err) {
      console.error('Failed to refresh records:', err);
      cachedAdminRecords = getLocalRecords();
      cloudConnected = false;
      updateSyncBadge();
      showToast('Hindi makakonekta sa cloud — ipinapakita ang local cache.');
    } finally {
      if (refreshBtn) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = 'Refresh';
      }
      renderAdminDashboard();
    }
  }

  function closeAdminDashboard() {
    $('adminDashOverlay').classList.remove('open');
    closeRecordDetail();
    clearAdminHash();
    syncBodyOverlayClass();
  }

  function logoutAdmin() {
    setAdminLoggedIn(false);
    closeAdminDashboard();
    showToast('Nag-logout ka na.');
  }

  function clearAdminHash() {
    if (window.location.hash === '#admin') {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (_) {}
    }
  }

  function renderAdminDashboard() {
    const records = cachedAdminRecords;
    const questions = getLocalQuestions();

    // Stats
    $('statTotalRecords').textContent = records.length;
    $('statLatestName').textContent = records.length > 0 ? records[0].name : '—';

    const scores = records.map((r) => r.smileScore).filter((s) => typeof s === 'number' && !Number.isNaN(s));
    const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) + ' / 10' : '—';
    $('statAvgSmile').textContent = avgScore;
    $('statTotalQuestions').textContent = questions.length;

    updateSyncBadge();

    // Tabs active state
    document.querySelectorAll('.admin-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.tab === activeAdminTab);
    });

    $('tabRecords').classList.toggle('hidden', activeAdminTab !== 'records');
    $('tabQuestions').classList.toggle('hidden', activeAdminTab !== 'questions');
    $('tabSettings').classList.toggle('hidden', activeAdminTab !== 'settings');

    if (activeAdminTab === 'records') renderRecordsTable(records);
    else if (activeAdminTab === 'questions') renderQuestionsManager(questions);
    else if (activeAdminTab === 'settings') renderAdminSettings();
  }

  function renderRecordsTable(allRecords) {
    const container = $('recordsTableContainer');
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? allRecords.filter((rec) => {
          if (rec.name.toLowerCase().includes(q)) return true;
          return rec.entries.some(
            (e) =>
              String(e.answer).toLowerCase().includes(q) ||
              String(e.question).toLowerCase().includes(q)
          );
        })
      : allRecords;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <strong>${allRecords.length === 0 ? 'Wala pang nagsu-submit' : 'Walang tugmang record'}</strong>
          <span>${
            allRecords.length === 0
              ? 'Kapag sumagot na siya sa mga tanong, dito lalabas lahat ng records.'
              : 'Subukan mong mag-search ng ibang pangalan o sagot.'
          }</span>
        </div>
      `;
      return;
    }

    const rows = filtered
      .map((rec) => {
        const bouquetEntry = rec.entries.find((e) => e.questionId === 'q_bouquet') || rec.entries[1];
        const specialEntry = rec.entries.find((e) => e.questionId === 'q_special') || rec.entries[rec.entries.length - 1];
        const scoreHtml =
          typeof rec.smileScore === 'number'
            ? `<span class="pill-score">${rec.smileScore} / 10</span>`
            : `<span style="opacity:0.45;">—</span>`;

        return `
          <tr>
            <td class="cell-name">${escapeHtml(rec.name)}</td>
            <td class="cell-date">${escapeHtml(formatDate(rec.createdAt))}</td>
            <td class="cell-preview" title="${escapeHtml(bouquetEntry?.answer || '')}">${escapeHtml(bouquetEntry?.answer || '—')}</td>
            <td>${scoreHtml}</td>
            <td class="cell-preview" title="${escapeHtml(specialEntry?.answer || '')}">${escapeHtml(specialEntry?.answer || '—')}</td>
            <td>
              <div class="row-actions">
                <button type="button" class="action-btn sm primary" data-view-id="${escapeHtml(rec.id)}">View</button>
                <button type="button" class="action-btn sm danger" data-del-id="${escapeHtml(rec.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="table-wrap">
        <table class="records-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date &amp; Time</th>
              <th>Bouquet</th>
              <th>Smile</th>
              <th>Special / Last Answer</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;

    container.querySelectorAll('[data-view-id]').forEach((btn) => {
      btn.addEventListener('click', () => openRecordDetail(btn.dataset.viewId));
    });
    container.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', () => deleteRecord(btn.dataset.delId));
    });
  }

  let viewingRecordId = null;

  function openRecordDetail(id) {
    const rec = cachedAdminRecords.find((r) => r.id === id);
    if (!rec) return;
    viewingRecordId = id;

    $('detailName').textContent = rec.name;
    $('detailMeta').textContent = `Submitted on ${formatDate(rec.createdAt)} · ${rec.entries.length} answers`;
    $('detailList').innerHTML = rec.entries
      .map(
        (e, i) => `
          <div class="detail-item">
            <div class="detail-q">${i + 1}. ${escapeHtml(e.question)}</div>
            <div class="detail-a">${escapeHtml(e.answer)}${e.type === 'scale' && !Number.isNaN(Number(e.answer)) ? ' / 10' : ''}</div>
          </div>
        `
      )
      .join('');

    $('recordDetailOverlay').classList.add('open');
    syncBodyOverlayClass();
  }

  function closeRecordDetail() {
    viewingRecordId = null;
    $('recordDetailOverlay').classList.remove('open');
    syncBodyOverlayClass();
  }

  async function deleteRecord(id) {
    if (!confirm('Sigurado ka bang gusto mong i-delete ang record na ito?')) return;
    try {
      await removeRecordById(id);
      cachedAdminRecords = cachedAdminRecords.filter((r) => r.id !== id);
      if (viewingRecordId === id) closeRecordDetail();
      renderAdminDashboard();
      showToast('Na-delete na ang record.');
    } catch (err) {
      console.error(err);
      showToast('Hindi ma-delete sa cloud.');
    }
  }

  async function clearAllRecords() {
    if (cachedAdminRecords.length === 0) {
      showToast('Wala nang records na ide-delete.');
      return;
    }
    if (!confirm(`I-delete lahat ng ${cachedAdminRecords.length} record(s)? Hindi na ito maibabalik.`)) return;
    try {
      await clearAllRecordsStore();
      cachedAdminRecords = [];
      renderAdminDashboard();
      showToast('Na-clear na lahat ng records.');
    } catch (err) {
      console.error(err);
      showToast('Hindi ma-clear ang cloud records.');
    }
  }

  function exportRecordsJSON() {
    if (cachedAdminRecords.length === 0) {
      showToast('Wala pang records na mae-export.');
      return;
    }
    const blob = new Blob([JSON.stringify(cachedAdminRecords, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `bouquet-records-${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Na-export na ang JSON file.');
  }

  function exportRecordsCSV() {
    if (cachedAdminRecords.length === 0) {
      showToast('Wala pang records na mae-export.');
      return;
    }
    const qLabels = [];
    for (const rec of cachedAdminRecords) {
      for (const e of rec.entries) {
        if (!qLabels.includes(e.question)) qLabels.push(e.question);
      }
    }
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Name', 'Submitted At', 'Smile Score', ...qLabels].map(esc).join(',');
    const lines = cachedAdminRecords.map((rec) => {
      const map = new Map(rec.entries.map((e) => [e.question, e.answer]));
      const row = [rec.name, formatDate(rec.createdAt), rec.smileScore ?? '', ...qLabels.map((l) => map.get(l) ?? '')];
      return row.map(esc).join(',');
    });
    const csv = '\uFEFF' + [header, ...lines].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `bouquet-records-${new Date().toISOString().slice(0, 10)}.csv`);
    showToast('Na-export na ang CSV file.');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleImportJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Invalid format');
        const existingIds = new Set(cachedAdminRecords.map((r) => r.id));
        const toAdd = [];
        for (const item of parsed) {
          if (item && Array.isArray(item.entries) && !existingIds.has(item.id)) {
            toAdd.push(item);
            existingIds.add(item.id);
          }
        }
        if (toAdd.length > 0 && isCloudEnabled()) {
          await sbRequest('bouquet_records', {
            method: 'POST',
            prefer: 'resolution=ignore-duplicates',
            body: toAdd.map(mapRecordToRow),
          });
        }
        cachedAdminRecords = [...toAdd, ...cachedAdminRecords].sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        saveJSON(KEYS.records, cachedAdminRecords);
        renderAdminDashboard();
        showToast(`Na-import ang ${toAdd.length} bagong record(s).`);
      } catch (err) {
        console.error(err);
        showToast('Invalid JSON file o error sa cloud import.');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  }

  // ============================================================
  // QUESTION MANAGER (ADMIN TAB)
  // ============================================================
  function renderQuestionsManager(questions) {
    const list = $('qManagerList');
    const typeLabel = {
      text: 'Short Text',
      textarea: 'Long Message',
      choice: 'Multiple Choice',
      scale: '1–10 Scale',
    };

    list.innerHTML = questions
      .map(
        (q, i) => `
          <div class="q-manager-item">
            <div>
              <div class="q-manager-meta">#${i + 1} &middot; ${typeLabel[q.type] || q.type}${q.required ? ' &middot; Required' : ' &middot; Optional'}</div>
              <div class="q-manager-text">${escapeHtml(q.label)}</div>
              ${
                q.type === 'choice' && Array.isArray(q.options)
                  ? `<div class="q-manager-opts">Choices: ${q.options.map(escapeHtml).join(' &bull; ')}</div>`
                  : ''
              }
            </div>
            <div class="row-actions">
              <button type="button" class="action-btn sm danger" data-del-q="${escapeHtml(q.id)}">Remove</button>
            </div>
          </div>
        `
      )
      .join('');

    list.querySelectorAll('[data-del-q]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const current = getLocalQuestions();
        if (current.length <= 1) {
          showToast('Kailangan may matirang kahit 1 tanong.');
          return;
        }
        if (!confirm('Alisin ang tanong na ito?')) return;
        const next = current.filter((q) => q.id !== btn.dataset.delQ);
        saveJSON(KEYS.questions, next);
        try {
          await saveSettingToCloud('questions', next);
          showToast('Na-remove ang tanong.');
        } catch (err) {
          console.error(err);
          showToast('Na-remove locally, pero hindi na-sync sa cloud.');
        }
        renderAdminDashboard();
      });
    });
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    const label = $('newQLabel').value.trim();
    const type = $('newQType').value;
    const hint = $('newQHint').value.trim();
    const required = $('newQRequired').checked;
    const rawOpts = $('newQOptions').value;

    if (!label) {
      showToast('Isulat muna ang tanong.');
      return;
    }

    const newQ = {
      id: generateId('q'),
      type,
      label,
      hint,
      required,
    };

    if (type === 'choice') {
      const opts = rawOpts
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      if (opts.length < 2) {
        showToast('Maglagay ng kahit 2 choices (isang choice kada linya).');
        return;
      }
      newQ.options = opts;
    } else if (type === 'scale') {
      newQ.min = 1;
      newQ.max = 10;
    } else {
      newQ.placeholder = 'Isulat ang sagot mo...';
    }

    const questions = getLocalQuestions();
    questions.push(newQ);
    saveJSON(KEYS.questions, questions);

    try {
      await saveSettingToCloud('questions', questions);
      showToast('Nadagdag na ang bagong tanong!');
    } catch (err) {
      console.error(err);
      showToast('Nadagdag locally, pero hindi na-sync sa cloud.');
    }

    $('addQuestionForm').reset();
    $('newQOptionsWrap').classList.add('hidden');
    renderAdminDashboard();
  }

  async function resetDefaultQuestions() {
    if (!confirm('Ibalik sa original default questions?')) return;
    try {
      localStorage.removeItem(KEYS.questions);
    } catch (_) {}
    try {
      await deleteSettingFromCloud('questions');
      showToast('Naibalik na sa default questions.');
    } catch (err) {
      console.error(err);
      showToast('Naibalik locally, pero hindi na-sync sa cloud.');
    }
    renderAdminDashboard();
  }

  // ============================================================
  // ADMIN SETTINGS
  // ============================================================
  function renderAdminSettings() {
    const dedEl = $('dedication');
    const current = dedEl ? dedEl.textContent.trim() : '';
    $('adminDedicationInput').value = current;
  }

  async function handleSaveDedication(e) {
    e.preventDefault();
    const val = $('adminDedicationInput').value.trim() || 'sending digital flowers that never wilt';
    try {
      localStorage.setItem(KEYS.dedication, val);
    } catch (_) {}
    if (typeof window.setBouquetDedication === 'function') {
      window.setBouquetDedication(val);
    } else {
      const dedEl = $('dedication');
      if (dedEl) dedEl.textContent = val;
    }
    try {
      await saveSettingToCloud('dedication', val);
      showToast('Na-update na ang dedication message!');
    } catch (err) {
      console.error(err);
      showToast('Na-update locally, pero hindi na-sync sa cloud.');
    }
  }

  // ============================================================
  // INIT & EVENT WIRING
  // ============================================================
  function init() {
    // Sync cloud dedication/questions in the background on load
    syncSettingsFromCloud();

    // User buttons
    $('openQuestionsBtn').addEventListener('click', openQuestionModal);
    $('closeQuestionBtn').addEventListener('click', closeQuestionModal);
    $('questionOverlay').addEventListener('click', (e) => {
      if (e.target === $('questionOverlay')) closeQuestionModal();
    });

    // Nudge
    $('nudgeOpenBtn').addEventListener('click', openQuestionModal);
    $('nudgeCloseBtn').addEventListener('click', hideNudge);

    // Admin entry & login
    $('openAdminBtn').addEventListener('click', openAdminEntry);
    $('closeAdminLoginBtn').addEventListener('click', closeAdminLogin);
    $('adminLoginOverlay').addEventListener('click', (e) => {
      if (e.target === $('adminLoginOverlay')) closeAdminLogin();
    });
    $('adminLoginForm').addEventListener('submit', handleAdminLogin);
    $('togglePwBtn').addEventListener('click', () => {
      const inp = $('adminPassInput');
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      $('togglePwBtn').textContent = isPw ? 'Hide' : 'Show';
    });

    // Admin dashboard controls
    $('closeAdminDashBtn').addEventListener('click', closeAdminDashboard);
    $('adminBackBtn').addEventListener('click', closeAdminDashboard);
    $('adminLogoutBtn').addEventListener('click', logoutAdmin);
    $('adminDashOverlay').addEventListener('click', (e) => {
      if (e.target === $('adminDashOverlay')) closeAdminDashboard();
    });

    document.querySelectorAll('.admin-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeAdminTab = tab.dataset.tab;
        renderAdminDashboard();
      });
    });

    // Records toolbar
    $('recordsSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderRecordsTable(cachedAdminRecords);
    });
    $('refreshRecordsBtn').addEventListener('click', () => refreshAdminData(true));
    $('exportCsvBtn').addEventListener('click', exportRecordsCSV);
    $('exportJsonBtn').addEventListener('click', exportRecordsJSON);
    $('importJsonBtn').addEventListener('click', () => $('importJsonInput').click());
    $('importJsonInput').addEventListener('change', handleImportJSON);
    $('clearRecordsBtn').addEventListener('click', clearAllRecords);

    // Record detail modal
    $('closeDetailBtn').addEventListener('click', closeRecordDetail);
    $('detailCloseFooterBtn').addEventListener('click', closeRecordDetail);
    $('detailDeleteBtn').addEventListener('click', () => {
      if (viewingRecordId) deleteRecord(viewingRecordId);
    });
    $('recordDetailOverlay').addEventListener('click', (e) => {
      if (e.target === $('recordDetailOverlay')) closeRecordDetail();
    });

    // Question manager
    $('newQType').addEventListener('change', (e) => {
      $('newQOptionsWrap').classList.toggle('hidden', e.target.value !== 'choice');
    });
    $('addQuestionForm').addEventListener('submit', handleAddQuestion);
    $('resetQuestionsBtn').addEventListener('click', resetDefaultQuestions);

    // Settings
    $('adminDedicationForm').addEventListener('submit', handleSaveDedication);

    // Escape key closes topmost overlay
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if ($('recordDetailOverlay').classList.contains('open')) {
        closeRecordDetail();
      } else if ($('adminDashOverlay').classList.contains('open')) {
        closeAdminDashboard();
      } else if ($('adminLoginOverlay').classList.contains('open')) {
        closeAdminLogin();
      } else if ($('questionOverlay').classList.contains('open')) {
        closeQuestionModal();
      }
    });

    // Check URL hash/query for direct #admin access
    const checkAdminRoute = () => {
      const params = new URLSearchParams(window.location.search);
      if (window.location.hash === '#admin' || params.has('admin')) {
        openAdminEntry();
      }
    };
    window.addEventListener('hashchange', checkAdminRoute);
    checkAdminRoute();

    // Gentle nudge after initial bouquet bloom
    setTimeout(showNudgeIfNeeded, 2400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
