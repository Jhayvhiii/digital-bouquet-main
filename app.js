(() => {
  'use strict';

  // ============================================================
  // 1. SUPABASE CONFIG (Para sa online database + Supabase Auth)
  //    Sa Vercel, automatic itong kinukuha mula sa Environment Variables:
  //      - SUPABASE_URL
  //      - SUPABASE_PUBLISHABLE_KEY
  //    (Binu-build ng build-config.js -> config.js sa deploy time.)
  //    HUWAG kailanman ilagay ang service_role / secret key dito!
  //    Kapag blanko, sa Local Mode (same device) muna ito gagana.
  // ============================================================
  const ENV = window.__ENV__ || {};
  const SUPABASE_CONFIG = {
    url: ENV.SUPABASE_URL || '',
    publishableKey: ENV.SUPABASE_PUBLISHABLE_KEY || '',
  };

  // ============================================================
  // 2. LOCAL FALLBACK CREDENTIALS (Offline / Local Mode LANG)
  //    Hindi ito ginagamit kapag may laman ang SUPABASE_CONFIG.
  //    Sa online mode, Supabase Auth (email & password) ang gamit.
  // ============================================================
  const LOCAL_ADMIN_FALLBACK = {
    username: 'admin',
    password: 'password123',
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
      id: 'q_date_ask',
      type: 'date_ask',
      label: 'Pumapayag ka bang makipag-date sa akin?',
      hint: 'Piliin mo nang mabuti ang sagot mo (ingat, medyo mailap yung Hindi).',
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

  const DODGE_MESSAGES = [
    'Ay, umiilag yung Hindi!',
    'Bakit mo hinahabol yung Hindi? Nandito yung Oo oh!',
    'Hindi ka makakatakas haha, try again!',
    'Lumalaki na yung Oo, sign na ’yan!',
    'Pati yung button alam na dapat Oo ang sagot!',
  ];

  const PERSUADE_STEPS = [
    {
      question: 'Sigurado ka bang tatanggihan mo yung date na libre ko ang favorite food mo?',
      yes: 'Sige na nga, OO na!',
      no: 'Hmm, pag-iisipan ko pa',
      chance: '99%',
    },
    {
      question: 'Paano kung may kasamang coffee / milk tea at unli kwentuhan?',
      yes: 'Oo na, game ako!',
      no: 'Hindi pa rin haha',
      chance: '99.5%',
    },
    {
      question: 'Promise, gagawin kong sobrang saya at memorable yung araw na ’yon. One chance?',
      yes: 'Okay, sige OO!',
      no: 'Kulang pa sa lambing',
      chance: '99.9%',
    },
    {
      question: 'Tignan mo naman yung 3D bouquet na ginawa ko para sa’yo... payag ka na ba?',
      yes: 'Sige na nga, payag na!',
      no: 'Last na, ayaw ko talaga',
      chance: '100%',
    },
    {
      question: 'Haha naubos na yung "Hindi" button — ibig sabihin tadhana na talagang mag-date tayo!',
      yes: 'OO NAMAN! Date na tayo',
      no: null,
      chance: '∞',
    },
  ];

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
      $('recordDetailOverlay').classList.contains('open') ||
      $('persuadeOverlay').classList.contains('open');
    document.body.classList.toggle('overlay-open', anyOpen);
  }

  // ============================================================
  // SUPABASE CLIENT, AUTH & CLOUD STORAGE ADAPTER
  // ============================================================
  let sbClient = null;
  let cloudConnected = false;
  let currentAdminEmail = '';

  function getSupabaseKey() {
    return (SUPABASE_CONFIG.publishableKey || SUPABASE_CONFIG.anonKey || '').trim();
  }

  function isCloudEnabled() {
    return Boolean(SUPABASE_CONFIG.url.trim() && getSupabaseKey());
  }

  function getSupabase() {
    if (!isCloudEnabled()) return null;
    if (sbClient) return sbClient;
    if (typeof window.supabase === 'undefined' || typeof window.supabase.createClient !== 'function') {
      return null;
    }
    sbClient = window.supabase.createClient(
      SUPABASE_CONFIG.url.trim().replace(/\/+$/, ''),
      getSupabaseKey(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      }
    );
    return sbClient;
  }

  function updateSyncBadge() {
    const badge = $('syncStatusBadge');
    if (!badge) return;
    if (!isCloudEnabled()) {
      badge.textContent = 'Local Mode (Same Device)';
      badge.className = 'sync-badge local';
    } else if (cloudConnected) {
      badge.textContent = 'Supabase Auth & Sync';
      badge.className = 'sync-badge online';
    } else {
      badge.textContent = 'Connecting to Supabase...';
      badge.className = 'sync-badge local';
    }
  }

  function configureLoginFormUI() {
    const cloud = isCloudEnabled();
    const userInput = $('adminUserInput');
    $('adminLoginBadge').textContent = cloud ? 'Supabase Auth · Admin' : 'Local Mode · Admin';
    $('adminLoginSubtitle').textContent = cloud
      ? 'Mag-sign in gamit ang iyong Supabase Admin email at password.'
      : 'Local mode: ilagay ang username at password mula sa LOCAL_ADMIN_FALLBACK.';
    $('adminUserLabel').textContent = cloud ? 'Admin Email' : 'Username';
    userInput.type = cloud ? 'email' : 'text';
    userInput.autocomplete = cloud ? 'email' : 'username';
    userInput.placeholder = cloud ? 'admin@example.com' : 'Enter username';
  }

  // Server-verified session + app_metadata.role check (never trusts user_metadata)
  async function verifyAdminSession() {
    if (!isCloudEnabled()) {
      return isAdminLoggedIn() ? { ok: true, email: LOCAL_ADMIN_FALLBACK.username } : { ok: false };
    }
    const sb = getSupabase();
    if (!sb) return { ok: false, error: 'Hindi na-load ang Supabase SDK. I-check ang internet connection.' };

    const { data, error } = await sb.auth.getUser();
    if (error || !data?.user) {
      currentAdminEmail = '';
      return { ok: false };
    }
    const role = data.user.app_metadata?.role;
    if (role !== 'admin') {
      currentAdminEmail = '';
      await sb.auth.signOut();
      return { ok: false, error: 'Walang admin permission ang account na ito (kailangan ng app_metadata.role = "admin").' };
    }
    currentAdminEmail = data.user.email || '';
    return { ok: true, email: currentAdminEmail, user: data.user };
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
    const sb = getSupabase();
    if (!sb) return;
    try {
      const { data: rows, error } = await sb.from('bouquet_settings').select('key,value');
      if (error) throw error;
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
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase SDK not loaded');
    const { error } = await sb
      .from('bouquet_settings')
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) throw error;
  }

  async function deleteSettingFromCloud(key) {
    if (!isCloudEnabled()) return;
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase SDK not loaded');
    const { error } = await sb.from('bouquet_settings').delete().eq('key', key);
    if (error) throw error;
  }

  async function fetchRecords() {
    if (!isCloudEnabled()) return getLocalRecords();
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase SDK not loaded');
    const { data: rows, error } = await sb
      .from('bouquet_records')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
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
    const sb = getSupabase();
    if (!sb) throw new Error('Supabase SDK not loaded');
    // Note: Do NOT chain .select() because anon role only has INSERT permission under RLS
    const { error } = await sb.from('bouquet_records').insert(mapRecordToRow(record));
    if (error) throw error;
    cloudConnected = true;
    updateSyncBadge();
    return { savedToCloud: true };
  }

  async function removeRecordById(id) {
    if (isCloudEnabled()) {
      const sb = getSupabase();
      if (!sb) throw new Error('Supabase SDK not loaded');
      const { error } = await sb.from('bouquet_records').delete().eq('id', id);
      if (error) throw error;
    }
    const local = getLocalRecords().filter((r) => r.id !== id);
    saveJSON(KEYS.records, local);
  }

  async function clearAllRecordsStore() {
    if (isCloudEnabled()) {
      const sb = getSupabase();
      if (!sb) throw new Error('Supabase SDK not loaded');
      const { error } = await sb.from('bouquet_records').delete().neq('id', '__none__');
      if (error) throw error;
    }
    saveJSON(KEYS.records, []);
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
    dateAskState.dodges = 0;
    dateAskState.noClicks = 0;
    dateAskState.persuadeIdx = 0;
    renderQuestionStep();
    $('questionOverlay').classList.add('open');
    syncBodyOverlayClass();
  }

  function closeQuestionModal() {
    $('questionOverlay').classList.remove('open');
    closePersuadeModal();
    syncBodyOverlayClass();
  }

  // Track playful "Hindi" dodge/click stats per session
  const dateAskState = {
    questionId: null,
    dodges: 0,
    noClicks: 0,
    persuadeIdx: 0,
  };

  function openPersuadeModal(questionId) {
    dateAskState.questionId = questionId;
    dateAskState.noClicks += 1;
    renderPersuadeStep();
    $('persuadeOverlay').classList.add('open');
    syncBodyOverlayClass();
  }

  function closePersuadeModal() {
    const el = $('persuadeOverlay');
    if (el) el.classList.remove('open');
    syncBodyOverlayClass();
  }

  function renderPersuadeStep() {
    const step = PERSUADE_STEPS[Math.min(dateAskState.persuadeIdx, PERSUADE_STEPS.length - 1)];
    const total = PERSUADE_STEPS.length;
    $('persuadeBadge').textContent = `Wait Lang · ${Math.min(dateAskState.persuadeIdx + 1, total)}/${total}`;
    $('persuadeTries').textContent = dateAskState.noClicks + dateAskState.dodges;
    $('persuadeChance').textContent = step.chance;
    $('persuadeQuestion').textContent = step.question;

    const yesBtn = $('persuadeYesBtn');
    const noBtn = $('persuadeNoBtn');
    const scale = 1 + Math.min(dateAskState.persuadeIdx * 0.06, 0.22);
    yesBtn.textContent = step.yes;
    yesBtn.style.transform = `scale(${scale.toFixed(2)})`;

    if (step.no) {
      noBtn.classList.remove('hidden');
      noBtn.textContent = step.no;
    } else {
      noBtn.classList.add('hidden');
    }
  }

  function acceptDateAsk(questionId) {
    const tries = dateAskState.noClicks + dateAskState.dodges;
    qState.answers[questionId] =
      tries > 0 ? `Oo naman! (sinubukang mag-Hindi ng ${tries}x)` : 'Oo naman!';
    closePersuadeModal();
    renderQuestionStep();
    showToast('Yay! Date confirmed!');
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
        dateAskState.dodges = 0;
        dateAskState.noClicks = 0;
        dateAskState.persuadeIdx = 0;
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
    } else if (q.type === 'date_ask') {
      const accepted = Boolean(currentVal);
      inputHtml = `
        <div class="magnetic-arena" id="magArena">
          <button type="button" id="magYesBtn" class="mag-btn mag-btn-yes ${accepted ? 'accepted' : ''}">
            ${accepted ? 'Yay! Oo naman!' : 'Oo naman!'}
          </button>
          <button type="button" id="magNoBtn" class="mag-btn mag-btn-no ${accepted ? 'hidden' : ''}">
            Hindi muna...
          </button>
        </div>
        <div class="mag-status" id="magStatus">
          ${accepted ? escapeHtml(currentVal) : 'I-click ang "Oo naman!" para makapagpatuloy.'}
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
    } else if (q.type === 'date_ask') {
      const arena = $('magArena');
      const yesBtn = $('magYesBtn');
      const noBtn = $('magNoBtn');
      const status = $('magStatus');
      const accepted = Boolean(currentVal);

      yesBtn.addEventListener('click', () => {
        if (!qState.answers[q.id]) {
          acceptDateAsk(q.id);
        }
      });

      if (!accepted) {
        const getYesScale = () => 1 + Math.min((dateAskState.dodges + dateAskState.noClicks) * 0.055, 0.34);

        const dodgeNoButton = (pointerX, pointerY) => {
          const rect = arena.getBoundingClientRect();
          const padX = Math.max(58, noBtn.offsetWidth / 2 + 12);
          const padY = Math.max(28, noBtn.offsetHeight / 2 + 12);
          const minX = padX;
          const maxX = Math.max(padX, rect.width - padX);
          const minY = padY;
          const maxY = Math.max(padY, rect.height - padY);

          const yesRect = yesBtn.getBoundingClientRect();
          const yesCx = yesRect.left - rect.left + yesRect.width / 2;
          const yesCy = yesRect.top - rect.top + yesRect.height / 2;

          let bestX = maxX;
          let bestY = minY;
          let bestScore = -1;

          for (let i = 0; i < 14; i++) {
            const cx = minX + Math.random() * (maxX - minX);
            const cy = minY + Math.random() * (maxY - minY);
            const dPointer = pointerX !== null ? Math.hypot(cx - pointerX, cy - pointerY) : 120;
            const dYes = Math.hypot(cx - yesCx, cy - yesCy);
            const score = Math.min(dPointer, 160) + (dYes > 95 ? 100 : dYes * 0.4);
            if (score > bestScore) {
              bestScore = score;
              bestX = cx;
              bestY = cy;
            }
          }

          noBtn.style.left = `${bestX}px`;
          noBtn.style.top = `${bestY}px`;
          dateAskState.dodges += 1;
          yesBtn.style.transform = `translate(-50%, -50%) scale(${getYesScale().toFixed(2)})`;
          status.textContent = DODGE_MESSAGES[(dateAskState.dodges - 1) % DODGE_MESSAGES.length];
        };

        // Magnetic pull toward "Oo" + repel away from "Hindi"
        arena.addEventListener('pointermove', (e) => {
          if (e.pointerType !== 'mouse') return;
          const rect = arena.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;

          // Pull "Oo" gently toward cursor when nearby
          const yesRect = yesBtn.getBoundingClientRect();
          const yCx = yesRect.left - rect.left + yesRect.width / 2;
          const yCy = yesRect.top - rect.top + yesRect.height / 2;
          const dyx = px - yCx;
          const dyy = py - yCy;
          const dYes = Math.hypot(dyx, dyy);
          const baseScale = getYesScale();
          if (dYes < 130) {
            const strength = (1 - dYes / 130) * 18;
            const tx = (dyx / (dYes || 1)) * strength;
            const ty = (dyy / (dYes || 1)) * strength;
            yesBtn.style.transform = `translate(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px)) scale(${baseScale.toFixed(2)})`;
          } else {
            yesBtn.style.transform = `translate(-50%, -50%) scale(${baseScale.toFixed(2)})`;
          }

          // Dodge "Hindi" when cursor gets close
          const noRect = noBtn.getBoundingClientRect();
          const nCx = noRect.left - rect.left + noRect.width / 2;
          const nCy = noRect.top - rect.top + noRect.height / 2;
          if (Math.hypot(px - nCx, py - nCy) < 76) {
            dodgeNoButton(px, py);
          }
        });

        arena.addEventListener('pointerleave', () => {
          yesBtn.style.transform = `translate(-50%, -50%) scale(${getYesScale().toFixed(2)})`;
        });

        // If she still manages to click/tap "Hindi", show the mini persuasion dashboard
        noBtn.addEventListener('click', (e) => {
          e.preventDefault();
          openPersuadeModal(q.id);
        });
      }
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
    } else if (q.type === 'date_ask') {
      if (q.required && !val) {
        $('qError').textContent = 'Pindutin muna ang "Oo naman!" bago magpatuloy.';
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

  async function openAdminEntry() {
    hideNudge();
    closeQuestionModal();
    configureLoginFormUI();

    const check = await verifyAdminSession();
    if (check.ok) {
      openAdminDashboard();
    } else {
      $('adminDashOverlay').classList.remove('open');
      $('adminUserInput').value = '';
      $('adminPassInput').value = '';
      $('adminLoginError').textContent = check.error || '';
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

  async function handleAdminLogin(e) {
    e.preventDefault();
    const u = $('adminUserInput').value.trim();
    const p = $('adminPassInput').value;
    const submitBtn = $('adminLoginSubmitBtn');
    $('adminLoginError').textContent = '';

    if (!isCloudEnabled()) {
      if (u === LOCAL_ADMIN_FALLBACK.username && p === LOCAL_ADMIN_FALLBACK.password) {
        setAdminLoggedIn(true);
        currentAdminEmail = u;
        $('adminLoginOverlay').classList.remove('open');
        openAdminDashboard();
        showToast('Welcome back, Admin (Local Mode)!');
      } else {
        $('adminLoginError').textContent = 'Maling username o password.';
        $('adminPassInput').value = '';
        $('adminPassInput').focus();
      }
      return;
    }

    const sb = getSupabase();
    if (!sb) {
      $('adminLoginError').textContent = 'Hindi na-load ang Supabase SDK. I-check ang internet connection.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email: u, password: p });
      if (error || !data?.user) {
        $('adminLoginError').textContent = error?.message || 'Maling email o password.';
        $('adminPassInput').value = '';
        $('adminPassInput').focus();
        return;
      }

      if (data.user.app_metadata?.role !== 'admin') {
        await sb.auth.signOut();
        $('adminLoginError').textContent = 'Walang admin permission ang account na ito.';
        $('adminPassInput').value = '';
        return;
      }

      currentAdminEmail = data.user.email || u;
      $('adminLoginOverlay').classList.remove('open');
      openAdminDashboard();
      showToast('Welcome back, Admin!');
    } catch (err) {
      console.error('Login error:', err);
      $('adminLoginError').textContent = 'Nagkaproblema habang nagla-login. Pakisubukan ulit.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Login to Admin';
    }
  }

  async function openAdminDashboard() {
    // Protected route guard: verify session before rendering dashboard
    const check = await verifyAdminSession();
    if (!check.ok) {
      openAdminEntry();
      return;
    }
    const sub = $('adminSubheading');
    if (sub) {
      sub.textContent = isCloudEnabled()
        ? `Signed in as ${check.email} · Digital Bouquet`
        : 'Records ng mga sagot · Local Mode';
    }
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

  async function logoutAdmin() {
    setAdminLoggedIn(false);
    currentAdminEmail = '';
    cachedAdminRecords = [];
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.auth.signOut();
      } catch (err) {
        console.warn('Sign out error:', err);
      }
    }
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
          const sb = getSupabase();
          if (!sb) throw new Error('Supabase SDK not loaded');
          const { error } = await sb
            .from('bouquet_records')
            .upsert(toAdd.map(mapRecordToRow), { onConflict: 'id', ignoreDuplicates: true });
          if (error) throw error;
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
      date_ask: 'Date Invite (Magnetic)',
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
    configureLoginFormUI();
    syncSettingsFromCloud();

    // Listen for auth state changes (auto-close protected dashboard on sign-out)
    const sb = getSupabase();
    if (sb) {
      sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') {
          currentAdminEmail = '';
          cachedAdminRecords = [];
          if ($('adminDashOverlay').classList.contains('open')) {
            closeAdminDashboard();
            showToast('Nag-expire o nag-sign out ang session mo.');
          }
        }
      });
    }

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

    // Persuasion mini-dashboard buttons
    $('persuadeYesBtn').addEventListener('click', () => {
      if (dateAskState.questionId) {
        acceptDateAsk(dateAskState.questionId);
      } else {
        closePersuadeModal();
      }
    });
    $('persuadeNoBtn').addEventListener('click', () => {
      dateAskState.noClicks += 1;
      dateAskState.persuadeIdx = Math.min(dateAskState.persuadeIdx + 1, PERSUADE_STEPS.length - 1);
      renderPersuadeStep();
    });

    // Escape key closes topmost overlay
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if ($('persuadeOverlay').classList.contains('open')) {
        closePersuadeModal();
      } else if ($('recordDetailOverlay').classList.contains('open')) {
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
