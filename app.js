/* ==================== LUMO AI — APPLICATION LOGIC ==================== */
(() => {
  const DATA = window.APP_DATA;
  const STORAGE_KEY = 'lumo_ai_state_v1';

  const DEFAULT_STATE = {
    theme: 'light',
    mode: 'adults', // 'adults' | 'kids'
    activeTab: 'dashboard',
    streak: 7,
    dailyMinutes: 20,
    dailyGoal: 30,
    stars: 140,
    badges: { start: true, bookworm: true, listener: false, writer: false },
    scores: {
      reading: 7.5,
      listening: 7.0,
      writing: 6.0,
      speaking: 6.5
    },
    kidsScores: {
      reading: 85,
      listening: 80,
      writing: 72,
      speaking: 78
    },
    readingIdx: 0,
    listeningIdx: 0,
    writingIdx: 0,
    speakingPartIdx: 0,
    speakingQuestionIdx: 0,
    vocab: JSON.parse(JSON.stringify(DATA.initialVocab)),
    vocabFilter: 'all',
    vocabIndex: 0,
    lastReadingMistake: null,
    lastListeningMistake: null,
    lastWritingReport: null,
    lastSpeakingInput: null
  };

  let state = loadState();

  // Ephemeral runtime state (timers, audio playback, speech recognition)
  const runtime = {
    readingTimerId: null,
    readingSeconds: 1200,
    readingRunning: false,
    writingTimerId: null,
    writingSeconds: 2400,
    writingRunning: false,
    prepTimerId: null,
    prepSeconds: 60,
    audioPlaying: false,
    audioTimerId: null,
    audioLineIdx: 0,
    audioSpeed: 1,
    transcriptVisible: true,
    recognition: null,
    isRecording: false,
    lastPopoverWord: null
  };

  /* ==================== PERSISTENCE & HELPERS ==================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        scores: { ...DEFAULT_STATE.scores, ...(parsed.scores || {}) },
        kidsScores: { ...DEFAULT_STATE.kidsScores, ...(parsed.kidsScores || {}) },
        badges: { ...DEFAULT_STATE.badges, ...(parsed.badges || {}) },
        vocab: Array.isArray(parsed.vocab) && parsed.vocab.length ? parsed.vocab : structuredClone(DATA.initialVocab)
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore quota errors */ }
  }

  function $(id) { return document.getElementById(id); }

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speakText(text, lang = 'en-GB', rate = 1) {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase())) ||
                  voices.find(v => v.lang.toLowerCase().startsWith('en'));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
    return true;
  }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function addDailyProgress(minutes, starsBonus = 10) {
    state.dailyMinutes = Math.min(state.dailyGoal + 30, state.dailyMinutes + minutes);
    if (state.mode === 'kids') state.stars += starsBonus;
    saveState();
    renderHeaderStats();
  }

  /* ==================== THEME & AGE MODE ==================== */
  function applyThemeAndMode() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-mode', state.mode);

    $('themeIcon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
    $('btnModeAdults').classList.toggle('active', state.mode === 'adults');
    $('btnModeKids').classList.toggle('active', state.mode === 'kids');

    const isKids = state.mode === 'kids';
    $('brandSubtitle').textContent = isKids ? 'Kids & Teens Adventure' : 'IELTS Pro Studio';
    $('brandLogo').textContent = isKids ? '🦊' : 'L';

    $('aiMentorAvatar').textContent = isKids ? '🦊' : '🤖';
    $('aiMentorName').textContent = isKids ? 'Луи — ИИ-друг' : 'IELTS Mentor AI';

    updateAiContextBadge();
    renderHeaderStats();
    renderAllModules();
  }

  function renderHeaderStats() {
    $('streakValue').textContent = state.streak;
    $('dailyGoalText').textContent = `${state.dailyMinutes}/${state.dailyGoal}м`;
    $('starsValue').textContent = state.stars;
    $('vocabCountBadge').textContent = state.vocab.length;
    $('badgeListener').classList.toggle('locked', !state.badges.listener);
  }

  function switchTab(tab) {
    state.activeTab = tab;
    saveState();
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.classList.toggle('active', p.id === `tab-${tab}`);
    });
    updateAiContextBadge();
    if (tab === 'dashboard') renderDashboard();
  }

  function updateAiContextBadge() {
    const labels = {
      dashboard: 'Прогресс и стратегия',
      reading: 'Reading (Чтение)',
      listening: 'Listening (Аудирование)',
      writing: 'Writing (Письмо)',
      speaking: 'Speaking (Говорение)',
      vocab: 'Словарь (Flashcards)'
    };
    const modeLabel = state.mode === 'kids' ? 'Дети' : 'IELTS Pro';
    $('aiContextBadge').textContent = `Контекст: ${labels[state.activeTab] || state.activeTab} • ${modeLabel}`;
  }

  /* ==================== DASHBOARD & RADAR CHART ==================== */
  function renderDashboard() {
    const isKids = state.mode === 'kids';
    const scores = isKids ? state.kidsScores : state.scores;

    $('dashKicker').textContent = isKids ? 'KIDS & TEENS ENGLISH QUEST • 5–10 МИН В ДЕНЬ' : 'IELTS ACADEMIC & GENERAL TRAINING';
    $('dashTitle').textContent = isKids ? 'Привет, чемпион! Готов к новым звёздам?' : 'Твой персональный путь к Band 8.0+';
    $('dashDesc').textContent = isKids
      ? 'Выбирай короткие игровые уроки по 5–10 минут, собирай звёзды за верные ответы и болтай с лисёнком Луи!'
      : 'Отслеживай прогресс по каждому из 4 навыков, закрывай слабые места с умным ИИ-наставником и закрепляй лексику в карточках.';

    const vals = Object.values(scores);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    $('overallScoreLabel').textContent = isKids ? 'Общий уровень' : 'Текущий Band';
    $('overallScoreVal').textContent = isKids ? `${Math.round(avg)}%` : avg.toFixed(1);
    $('dashGoalVal').textContent = `${state.dailyMinutes} / ${state.dailyGoal} мин`;
    $('dashGoalBar').style.width = `${Math.min(100, Math.round((state.dailyMinutes / state.dailyGoal) * 100))}%`;
    $('dashWordsVal').textContent = state.vocab.filter(v => v.mastered).length + ' / ' + state.vocab.length;
    $('dashStreakVal').textContent = state.streak;

    $('radarTitle').textContent = isKids ? 'Твои суперсилы (%)' : 'Баланс навыков (IELTS Band)';
    $('radarTarget').textContent = isKids ? 'Цель: 90%' : 'Цель: 7.5+';

    renderRadarChart(scores, isKids ? 100 : 9);
    renderWeakSpotRecommendation(scores, isKids);
    renderSkillCards(scores, isKids);
    renderMissions(isKids);
  }

  function renderRadarChart(scores, maxVal) {
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const r = 82;
    const axes = [
      { key: 'reading', label: 'Reading', angle: -Math.PI / 2 },
      { key: 'listening', label: 'Listening', angle: 0 },
      { key: 'writing', label: 'Writing', angle: Math.PI / 2 },
      { key: 'speaking', label: 'Speaking', angle: Math.PI }
    ];

    const pointAt = (angle, ratio) => [
      (cx + Math.cos(angle) * r * ratio).toFixed(1),
      (cy + Math.sin(angle) * r * ratio).toFixed(1)
    ];

    const rings = [0.33, 0.66, 1].map(ratio => {
      const pts = axes.map(a => pointAt(a.angle, ratio).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1" />`;
    }).join('');

    const axisLines = axes.map(a => {
      const [x, y] = pointAt(a.angle, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--border)" stroke-width="1" />`;
    }).join('');

    const dataPts = axes.map(a => pointAt(a.angle, Math.min(1, scores[a.key] / maxVal)).join(',')).join(' ');

    const dots = axes.map(a => {
      const [x, y] = pointAt(a.angle, Math.min(1, scores[a.key] / maxVal));
      const lx = cx + Math.cos(a.angle) * (r + 22);
      const ly = cy + Math.sin(a.angle) * (r + 18);
      const valText = maxVal === 100 ? `${scores[a.key]}%` : scores[a.key].toFixed(1);
      return `
        <circle cx="${x}" cy="${y}" r="4.5" fill="var(--primary)" stroke="#fff" stroke-width="1.5" />
        <text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="var(--text)">${a.label}</text>
        <text x="${lx}" y="${ly + 12}" text-anchor="middle" dominant-baseline="middle" font-size="10.5" font-weight="800" fill="var(--primary)">${valText}</text>
      `;
    }).join('');

    $('radarChartContainer').innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-label="Радар прогресса по 4 навыкам">
        ${rings}
        ${axisLines}
        <polygon points="${dataPts}" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2.5" />
        ${dots}
      </svg>
    `;
  }

  function renderWeakSpotRecommendation(scores, isKids) {
    const entries = Object.entries(scores).sort((a, b) => a[1] - b[1]);
    const [weakSkill, weakVal] = entries[0];
    const recoMap = isKids ? {
      writing: { title: 'Давай потренируем мини-историю! ✨', body: 'Напиши 4 весёлых предложения о секретной дверце в рюкзаке — Луи подарит +20 звёзд!' },
      speaking: { title: 'Пора поболтать на английском! 🎙️', body: 'Расскажи Луи о своём роботе-помощнике и получи крутые фразы в копилку.' },
      listening: { title: 'Включай детектив-слух! 🎧', body: 'Послушай историю про котёнка Pixel и поймай хитрую ловушку в диалоге.' },
      reading: { title: 'Новая сказка про лисёнка Лео! 📖', body: 'Прочитай короткую историю за 5 минут и узнай новые английские слова.' }
    } : {
      writing: { title: `Твой Writing отстает (${weakVal.toFixed(1)}) — пройди 15-минутный тренажёр связок`, body: 'Анализ профиля показывает разрыв между Reading/Listening и Writing. Пройди Task 2 и используй кнопку «Проверить с ИИ» для апгрейда лексики до C1.' },
      speaking: { title: `Твой Speaking требует практики (${weakVal.toFixed(1)}) — отработай Cue Card`, body: 'Запусти симулятор Part 2 с 1-минутным таймером и замени базовые выражения на идиомы уровня Band 8.0.' },
      listening: { title: `Прокачай Listening (${weakVal.toFixed(1)}) — разбери слова-ловушки`, body: 'Потренируй Part 1–4 со скрытыми субтитрами, чтобы уверенно слышать самоисправления дикторов (distractors).' },
      reading: { title: `Удерживай высокий Reading (${weakVal.toFixed(1)}) на текстах Band 8.0+`, body: 'Отработай вопросы True / False / Not Given с таймером, чтобы не терять баллы на крайних словах (always, only).' }
    };

    const rec = recoMap[weakSkill];
    $('recoTitle').textContent = rec.title;
    $('recoBody').textContent = rec.body;
    $('recoActionBtn').dataset.goTab = weakSkill;
  }

  function renderSkillCards(scores, isKids) {
    const items = [
      { key: 'reading', ico: '📖', title: 'Reading', desc: isKids ? 'Весёлые истории с кликом по словам' : 'Academic & General тексты, T/F/NG, разбор ИИ' },
      { key: 'listening', ico: '🎧', title: 'Listening', desc: isKids ? 'Диалоги с озвучкой и загадками' : 'Parts 1–4, акценты (UK/AU/US) и ловушки' },
      { key: 'writing', ico: '✍️', title: 'Writing', desc: isKids ? 'Мини-истории с подсказками Луи' : 'Task 1 & 2, 4 критерия IELTS и C1 апгрейд' },
      { key: 'speaking', ico: '🎙️', title: 'Speaking', desc: isKids ? 'Игровой диалог и крутые фразы' : 'Part 1–3 симулятор, микрофон и идиомы' }
    ];
    $('dashboardSkillCards').innerHTML = items.map(it => {
      const val = scores[it.key];
      const pct = isKids ? val : Math.round((val / 9) * 100);
      const label = isKids ? `${val}%` : `Band ${val.toFixed(1)}`;
      return `
        <div class="card skill-card" data-go-tab="${it.key}">
          <div class="skill-card-top">
            <span class="skill-ico">${it.ico}</span>
            <span class="skill-band">${label}</span>
          </div>
          <h4>${it.title}</h4>
          <p>${it.desc}</p>
          <div class="skill-bar"><div style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');
  }

  function renderMissions(isKids) {
    const masteredCount = state.vocab.filter(v => v.mastered).length;
    const missions = [
      { done: state.dailyMinutes >= 20, title: isKids ? 'Урок на 5–10 минут' : 'Дневная цель 30 мин', sub: `${state.dailyMinutes}/${state.dailyGoal} минут выполнено` },
      { done: masteredCount >= 3, title: isKids ? 'Покоритель слов' : 'Словарь Flashcards', sub: `Выучено слов: ${masteredCount}` },
      { done: Boolean(state.lastWritingReport), title: isKids ? 'Напиши мини-историю' : 'Проверка эссе с ИИ', sub: state.lastWritingReport ? 'Отлично! Разбор получен' : 'Ожидает выполнения' }
    ];
    $('missionsTitle').textContent = isKids ? '🌟 Игровые миссии и бейджи' : 'Ежедневный план и прогресс';
    $('missionsGrid').innerHTML = missions.map(m => `
      <div class="mission-item ${m.done ? 'done' : ''}">
        <span class="mission-check">${m.done ? '✅' : '⏳'}</span>
        <div>
          <strong>${m.title}</strong>
          <span>${m.sub}</span>
        </div>
      </div>
    `).join('');
  }

  /* ==================== TAB 1: READING ==================== */
  function getReadingList() {
    return DATA.reading[state.mode];
  }

  function renderReading() {
    const list = getReadingList();
    if (state.readingIdx >= list.length) state.readingIdx = 0;
    const passage = list[state.readingIdx];

    $('readingModuleTitle').textContent = state.mode === 'kids' ? '📖 Reading Quest (Истории)' : '📖 Reading Studio';
    $('readingTrackSelect').innerHTML = list.map((p, idx) => `
      <button class="pill-btn ${idx === state.readingIdx ? 'active' : ''}" data-read-idx="${idx}">${p.tabLabel}</button>
    `).join('');

    $('readingLevelTag').textContent = passage.levelTag;
    $('readingEstTime').textContent = passage.estTime;
    $('readingPassageTitle').textContent = passage.title;
    $('readingPassageSubtitle').textContent = passage.subtitle;

    // Reset reading timer to passage duration if not running
    if (!runtime.readingRunning) {
      runtime.readingSeconds = passage.durationSec;
      $('readingTimer').textContent = formatMMSS(runtime.readingSeconds);
    }

    // Render paragraphs with clickable words & sentence spans for evidence highlighting
    $('readingPassageBody').innerHTML = passage.paragraphs.map(para => {
      const sentencesHtml = para.sentences.map(sent => {
        const tokens = sent.text.split(/(\s+)/).map(tok => {
          const clean = tok.toLowerCase().replace(/[^a-z']/g, '');
          if (!clean) return escapeHtml(tok);
          const isKey = Boolean(DATA.dictionary[clean]);
          return `<span class="clickable-word ${isKey ? 'key-vocab' : ''}" data-word="${clean}">${escapeHtml(tok)}</span>`;
        }).join('');
        return `<span class="passage-sentence" id="sent-${sent.id}">${tokens}</span> `;
      }).join('');
      return `<p class="passage-para"><span class="para-label">[${para.label}]</span>${sentencesHtml}</p>`;
    }).join('');

    // Render questions
    $('readingScorePill').textContent = 'Не проверено';
    $('readingAiReview').classList.add('hidden');
    $('readingAiReview').innerHTML = '';

    $('readingQuestionsList').innerHTML = passage.questions.map((q, qIdx) => `
      <div class="q-card" id="rq-card-${q.id}">
        <div class="q-type-tag">${q.type}</div>
        <div class="q-text">${q.prompt}</div>
        <div class="q-options">
          ${q.options.map((opt, oIdx) => `
            <label class="q-option">
              <input type="radio" name="rq_${qIdx}" value="${escapeHtml(opt)}" />
              <span>${escapeHtml(opt)}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function checkReadingAnswers() {
    const passage = getReadingList()[state.readingIdx];
    let correct = 0;
    const reviewItems = [];
    state.lastReadingMistake = null;

    passage.questions.forEach((q, idx) => {
      const chosenEl = document.querySelector(`input[name="rq_${idx}"]:checked`);
      const chosen = chosenEl ? chosenEl.value : null;
      const card = $(`rq-card-${q.id}`);
      card.classList.remove('correct', 'wrong');

      const isOk = chosen === q.answer;
      if (isOk) {
        correct++;
        card.classList.add('correct');
      } else {
        card.classList.add('wrong');
        if (!state.lastReadingMistake) {
          state.lastReadingMistake = { question: q.prompt, chosen: chosen || 'Не выбран', answer: q.answer, explanation: q.explanation };
        }
      }

      reviewItems.push(`
        <div class="ai-review-item">
          <div><strong>${isOk ? '✅ Верно' : '❌ Ошибка'}</strong> — Вопрос ${idx + 1} (Ответ: <em>${escapeHtml(q.answer)}</em>)</div>
          <div>${q.explanation}</div>
          <button class="evidence-btn" data-evidence="${q.evidenceId}">🔍 Подсветить предложение в тексте</button>
        </div>
      `);
    });

    const total = passage.questions.length;
    const pct = Math.round((correct / total) * 100);
    const estBand = (5.5 + (correct / total) * 3.0).toFixed(1);
    $('readingScorePill').textContent = state.mode === 'kids'
      ? `${correct}/${total} (${pct}%) ⭐`
      : `${correct}/${total} • Band ~${estBand}`;

    $('readingAiReview').innerHTML = `
      <strong>🤖 Разбор от ИИ (${correct} из ${total}):</strong>
      ${reviewItems.join('')}
    `;
    $('readingAiReview').classList.remove('hidden');

    if (state.mode === 'kids') {
      state.kidsScores.reading = Math.min(100, Math.max(state.kidsScores.reading, pct));
      showToast(`Здорово! +15 ⭐ за чтение!`);
    } else {
      state.scores.reading = Number(Math.max(state.scores.reading, Number(estBand)).toFixed(1));
    }
    addDailyProgress(5, 15);
    saveState();
  }

  function highlightEvidenceSentence(sentId) {
    document.querySelectorAll('.passage-sentence').forEach(el => el.classList.remove('evidence-highlight'));
    const target = $(`sent-${sentId}`);
    if (target) {
      target.classList.add('evidence-highlight');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function openWordPopover(word, clientX, clientY) {
    const clean = word.trim().toLowerCase().replace(/[^a-z\s'-]/g, '');
    if (!clean) return;
    const entry = DATA.dictionary[clean] || {
      pos: clean.includes(' ') ? 'phrase' : 'word',
      trans: generateFallbackTranslation(clean),
      note: state.mode === 'kids'
        ? 'Нажми «+ В словарь», чтобы запомнить это слово и тренировать его в карточках!'
        : 'Академический контекст: сохраните в Flashcards для интервального повторения.'
    };
    runtime.lastPopoverWord = { word: clean, ...entry };

    $('wpWord').textContent = clean;
    $('wpPos').textContent = entry.pos;
    $('wpTranslation').textContent = entry.trans;
    $('wpNote').textContent = entry.note;

    const pop = $('wordPopover');
    pop.classList.remove('hidden');
    const left = Math.min(window.innerWidth - 295, Math.max(12, clientX - 40));
    const top = Math.min(window.innerHeight - 190, Math.max(12, clientY + 14));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  function generateFallbackTranslation(w) {
    const mini = {
      temperature: 'температура', temperatures: 'температуры', solar: 'солнечный',
      city: 'город', cities: 'города', tree: 'дерево', trees: 'деревья',
      energy: 'энергия', heat: 'тепло, жара', forest: 'лес', robot: 'робот',
      shiny: 'блестящий', magic: 'магия', magical: 'волшебный', branch: 'ветка',
      remote: 'удалённый', productivity: 'продуктивность', stress: 'стресс',
      hours: 'часы', office: 'офис', cooling: 'охлаждение', rooftops: 'крыши'
    };
    return mini[w] || `перевод (ИИ-разбор слова "${w}")`;
  }

  /* ==================== TAB 2: LISTENING ==================== */
  function getListeningList() {
    return DATA.listening[state.mode];
  }

  function renderListening() {
    const list = getListeningList();
    if (state.listeningIdx >= list.length) state.listeningIdx = 0;
    const track = list[state.listeningIdx];

    stopListeningAudio();
    $('listeningModuleTitle').textContent = state.mode === 'kids' ? '🎧 Listening Stories' : '🎧 Listening Lab';
    $('listeningPartSelect').innerHTML = list.map((t, idx) => `
      <button class="pill-btn ${idx === state.listeningIdx ? 'active' : ''}" data-listen-idx="${idx}">${t.tabLabel}</button>
    `).join('');

    $('listeningAccentBadge').textContent = track.accent;
    $('audioTrackTitle').textContent = track.title;
    $('audioCurTime').textContent = '0:00';
    $('audioTotTime').textContent = track.lines[track.lines.length - 1].time;
    $('audioScrubber').value = 0;

    $('transcriptLines').innerHTML = track.lines.map((line, i) => {
      let htmlText = escapeHtml(line.text);
      if (line.distractor) {
        const dEsc = escapeHtml(line.distractor);
        htmlText = htmlText.replace(dEsc, `<span class="distractor-mark" title="${escapeHtml(line.note || 'Слово-ловушка')}">${dEsc}</span>`);
      }
      return `
        <div class="t-line" data-line-idx="${i}">
          <span class="t-time">${line.time}</span>
          <span class="t-speaker">${escapeHtml(line.speaker)}:</span>
          <span>${htmlText}</span>
        </div>
      `;
    }).join('');

    $('listeningScorePill').textContent = 'Не проверено';
    $('listeningAiBox').innerHTML = `<strong>🤖 Подсказка по акценту и ловушкам:</strong><br/>${escapeHtml(track.distractorSummary)}`;

    $('listeningQuestionsList').innerHTML = track.questions.map((q, qIdx) => `
      <div class="q-card" id="lq-card-${q.id}">
        <div class="q-type-tag">${q.type}</div>
        <div class="q-text">${q.prompt}</div>
        <div class="q-options">
          ${q.options.map(opt => `
            <label class="q-option">
              <input type="radio" name="lq_${qIdx}" value="${escapeHtml(opt)}" />
              <span>${escapeHtml(opt)}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function playListeningFrom(idx = 0) {
    const track = getListeningList()[state.listeningIdx];
    if (idx >= track.lines.length) {
      stopListeningAudio();
      return;
    }
    runtime.audioPlaying = true;
    runtime.audioLineIdx = idx;
    $('audioPlayBtn').textContent = '⏸';
    highlightTranscriptLine(idx);

    const line = track.lines[idx];
    $('audioCurTime').textContent = line.time;
    $('audioScrubber').value = Math.round(((idx + 1) / track.lines.length) * 100);
    $('audioStatusText').textContent = `Воспроизводится: ${line.speaker} (${runtime.audioSpeed}x)`;

    const estMs = Math.max(2600, Math.round((line.text.length * 65) / runtime.audioSpeed));
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(line.text);
      u.lang = track.lang;
      u.rate = runtime.audioSpeed;
      const voices = window.speechSynthesis.getVoices();
      const v = voices.find(x => x.lang.toLowerCase().includes(track.lang.toLowerCase())) || voices.find(x => x.lang.startsWith('en'));
      if (v) u.voice = v;
      u.onend = () => {
        if (runtime.audioPlaying && runtime.audioLineIdx === idx) {
          playListeningFrom(idx + 1);
        }
      };
      window.speechSynthesis.speak(u);
    } else {
      clearTimeout(runtime.audioTimerId);
      runtime.audioTimerId = setTimeout(() => {
        if (runtime.audioPlaying) playListeningFrom(idx + 1);
      }, estMs);
    }
  }

  function stopListeningAudio() {
    runtime.audioPlaying = false;
    clearTimeout(runtime.audioTimerId);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    $('audioPlayBtn').textContent = '▶';
    $('audioStatusText').textContent = 'Пауза / Готово к воспроизведению';
  }

  function highlightTranscriptLine(idx) {
    document.querySelectorAll('.t-line').forEach(el => {
      el.classList.toggle('active-line', Number(el.dataset.lineIdx) === idx);
    });
  }

  function checkListeningAnswers() {
    const track = getListeningList()[state.listeningIdx];
    let correct = 0;
    const notes = [];
    state.lastListeningMistake = null;

    track.questions.forEach((q, idx) => {
      const chosenEl = document.querySelector(`input[name="lq_${idx}"]:checked`);
      const chosen = chosenEl ? chosenEl.value : null;
      const card = $(`lq-card-${q.id}`);
      card.classList.remove('correct', 'wrong');
      const ok = chosen === q.answer;
      if (ok) {
        correct++;
        card.classList.add('correct');
      } else {
        card.classList.add('wrong');
        state.lastListeningMistake = { prompt: q.prompt, chosen: chosen || 'Нет ответа', answer: q.answer, explanation: q.explanation };
      }
      notes.push(`<div class="ai-review-item"><strong>${ok ? '✅' : '❌'} Вопрос ${idx + 1}:</strong> ${escapeHtml(q.explanation)}</div>`);
    });

    const total = track.questions.length;
    const pct = Math.round((correct / total) * 100);
    const band = (5.5 + (correct / total) * 3.0).toFixed(1);
    $('listeningScorePill').textContent = state.mode === 'kids' ? `${correct}/${total} ⭐` : `${correct}/${total} • Band ~${band}`;
    $('listeningAiBox').innerHTML = `<strong>🤖 Разбор ответов и ловушек:</strong>${notes.join('')}`;

    state.badges.listener = true;
    if (state.mode === 'kids') {
      state.kidsScores.listening = Math.min(100, Math.max(state.kidsScores.listening, pct));
      showToast('Бейдж «Супер-слух» открыт! +15 ⭐');
    } else {
      state.scores.listening = Number(Math.max(state.scores.listening, Number(band)).toFixed(1));
    }
    addDailyProgress(5, 15);
    saveState();
  }

  /* ==================== TAB 3: WRITING ==================== */
  function getWritingList() {
    return DATA.writing[state.mode];
  }

  function renderWriting() {
    const list = getWritingList();
    if (state.writingIdx >= list.length) state.writingIdx = 0;
    const task = list[state.writingIdx];

    $('writingModuleTitle').textContent = state.mode === 'kids' ? '✍️ Creative Writing Game' : '✍️ Writing Studio';
    $('writingTaskSelect').innerHTML = list.map((t, idx) => `
      <button class="pill-btn ${idx === state.writingIdx ? 'active' : ''}" data-write-idx="${idx}">${t.tabLabel}</button>
    `).join('');

    $('writingTypeTag').textContent = task.typeTag;
    $('wordTargetVal').textContent = task.targetWords;
    $('writingPromptTitle').textContent = task.title;
    $('writingPromptDesc').textContent = task.prompt;

    if (!runtime.writingRunning) {
      runtime.writingSeconds = task.durationSec;
      $('writingTimer').textContent = formatMMSS(runtime.writingSeconds);
    }

    // Visual chart for Task 1
    if (task.hasChart) {
      $('writingVisualBox').classList.remove('hidden');
      $('writingVisualBox').innerHTML = renderTask1ChartSvg();
    } else {
      $('writingVisualBox').classList.add('hidden');
      $('writingVisualBox').innerHTML = '';
    }

    // Kids starters
    if (task.starters && state.mode === 'kids') {
      $('kidsSentenceStarters').classList.remove('hidden');
      $('kidsSentenceStarters').innerHTML = task.starters.map(s => `<button type="button" class="starter-chip" data-starter="${escapeHtml(s)}">+ ${escapeHtml(s)}</button>`).join('');
    } else {
      $('kidsSentenceStarters').classList.add('hidden');
      $('kidsSentenceStarters').innerHTML = '';
    }

    $('writingLiveTip').textContent = state.mode === 'kids'
      ? 'Подсказка Луи: нажимай на цветные фразы выше, чтобы начать историю!'
      : 'Совет: используй чёткие абзацы и связки (However, Furthermore, Consequently).';

    updateWritingWordCount();
  }

  function renderTask1ChartSvg() {
    const groups = [
      { name: 'Nordia', vals: [42, 58, 74] },
      { name: 'Solaria', vals: [18, 33, 49] },
      { name: 'Veridia', vals: [12, 20, 31] }
    ];
    const colors = ['#3b82f6', '#8b5cf6', '#10b981'];
    const years = ['2015', '2020', '2025'];
    let bars = '';
    groups.forEach((g, gi) => {
      const baseX = 45 + gi * 110;
      g.vals.forEach((v, vi) => {
        const h = (v / 80) * 105;
        const x = baseX + vi * 24;
        const y = 125 - h;
        bars += `<rect x="${x}" y="${y}" width="18" height="${h}" rx="3" fill="${colors[vi]}" />`;
        bars += `<text x="${x + 9}" y="${y - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--text)">${v}%</text>`;
      });
      bars += `<text x="${baseX + 32}" y="142" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text)">${g.name}</text>`;
    });

    const legend = years.map((yr, i) => `
      <rect x="${60 + i * 95}" y="6" width="10" height="10" rx="2" fill="${colors[i]}" />
      <text x="${74 + i * 95}" y="14" font-size="10" font-weight="600" fill="var(--text-muted)">${yr}</text>
    `).join('');

    return `
      <svg viewBox="0 0 360 152" width="100%" height="150" aria-label="График возобновляемой энергетики">
        ${legend}
        <line x1="28" y1="125" x2="345" y2="125" stroke="var(--border)" stroke-width="1.2" />
        ${bars}
      </svg>
    `;
  }

  function updateWritingWordCount() {
    const txt = $('writingTextarea').value.trim();
    const words = txt ? txt.split(/\s+/).length : 0;
    $('wordCountVal').textContent = words;
  }

  function analyzeWritingWithAI() {
    const text = $('writingTextarea').value.trim();
    if (!text || text.split(/\s+/).length < 10) {
      showToast('Напиши хотя бы 10 слов (или нажми «Вставить пример ответа»).');
      return;
    }

    const task = getWritingList()[state.writingIdx];
    const words = text.split(/\s+/);
    const wordCount = words.length;
    const paragraphs = text.split(/\n\s*\n/).filter(Boolean).length;
    const lower = text.toLowerCase();

    const linkingWords = ['however', 'furthermore', 'moreover', 'consequently', 'nevertheless', 'although', 'while', 'overall', 'therefore', 'in conclusion', 'suddenly', 'in the end'];
    const usedLinkers = linkingWords.filter(l => lower.includes(l));

    const weakPhrases = [
      { bad: /\bvery good\b/gi, tip: 'Слабая связка "very good" → лучше "outstanding" / "beneficial" (C1)' },
      { bad: /\bvery bad\b/gi, tip: 'Слабая связка "very bad" → лучше "detrimental" / "adverse" (C1)' },
      { bad: /\ba lot of\b/gi, tip: 'Разговорное "a lot of" → в эссе лучше "a substantial number of" / "considerable"' },
      { bad: /\bi think\b/gi, tip: 'Базовое "I think" → лучше "I firmly contend that" / "From my perspective"' },
      { bad: /\bthings\b/gi, tip: 'Слишком общее слово "things" → уточните: "factors" / "aspects" / "phenomena"' },
      { bad: /\bteh\b/gi, tip: 'Опечатка "teh" → исправьте на "the"' },
      { bad: /\bi\b/g, tip: 'Местоимение "I" в английском всегда пишется с заглавной буквы!' }
    ];

    // Build annotated HTML
    let annotated = escapeHtml(text);
    const findings = [];
    weakPhrases.forEach(rule => {
      if (rule.bad.test(text)) {
        findings.push(rule.tip);
        const cls = rule.tip.includes('Опечатка') || rule.tip.includes('заглавной') ? 'err-highlight' : 'upgrade-highlight';
        annotated = annotated.replace(rule.bad, m => `<span class="${cls}" title="${escapeHtml(rule.tip)}">${m}</span>`);
      }
    });

    $('writingAnnotatedView').innerHTML = annotated;
    switchWritingEditorView('annotated');

    // Compute dynamic scores
    const lenRatio = Math.min(1, wordCount / task.targetWords);
    const ta = Math.min(8.5, Math.max(5.0, 5.0 + lenRatio * 2.3 + (paragraphs >= 3 ? 0.5 : 0)));
    const cc = Math.min(8.5, Math.max(5.0, 5.0 + Math.min(4, usedLinkers.length) * 0.55 + (paragraphs >= 3 ? 0.5 : 0)));
    const uniqueRatio = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, ''))).size / wordCount;
    const lr = Math.min(8.5, Math.max(5.0, 5.2 + uniqueRatio * 3.0 - Math.min(1.0, findings.length * 0.25)));
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 3);
    const avgSentLen = wordCount / Math.max(1, sentences.length);
    const gr = Math.min(8.5, Math.max(5.0, 5.4 + (avgSentLen >= 13 && avgSentLen <= 26 ? 1.4 : 0.6) - (findings.some(f => f.includes('заглавной')) ? 0.5 : 0)));

    const roundHalf = v => (Math.round(v * 2) / 2);
    const sTA = roundHalf(ta), sCC = roundHalf(cc), sLR = roundHalf(lr), sGR = roundHalf(gr);
    const overall = roundHalf((sTA + sCC + sLR + sGR) / 4);

    const isKids = state.mode === 'kids';
    $('writingOverallBand').textContent = isKids ? `⭐ Супер! ${Math.round((overall / 9) * 100)}%` : `Band ${overall.toFixed(1)}`;

    const criteria = [
      { name: isKids ? '1. Идея и сюжет (Task)' : '1. Task Achievement / Response', score: sTA, note: wordCount < task.targetWords ? `Слов: ${wordCount}/${task.targetWords}. Добавь ещё деталей для полного раскрытия.` : `Отличный объём (${wordCount} слов) и чёткий ответ на тему.` },
      { name: isKids ? '2. Логика и связки' : '2. Coherence & Cohesion', score: sCC, note: usedLinkers.length ? `Найдены связки: ${usedLinkers.join(', ')}.` : 'Добавь связки (However, Furthermore, In conclusion) и разбей текст на абзацы.' },
      { name: isKids ? '3. Яркие слова' : '3. Lexical Resource', score: sLR, note: `Лексическое разнообразие: ${Math.round(uniqueRatio * 100)}%. ${findings.length ? 'Есть слова для апгрейда (подсвечены в редакторе).' : 'Хороший подбор академической лексики!'}` },
      { name: isKids ? '4. Грамматика' : '4. Grammatical Range & Accuracy', score: sGR, note: `Средняя длина предложения: ${Math.round(avgSentLen)} слов. Старайся чередовать простые и сложные конструкции.` }
    ];

    const c1Rewrite = generateC1Upgrade(text, task, isKids);

    $('writingCriteriaResults').innerHTML = `
      ${criteria.map(c => `
        <div class="criterion-row">
          <div class="criterion-top">
            <span>${c.name}</span>
            <span class="criterion-score">${isKids ? Math.round((c.score / 9) * 100) + '%' : c.score.toFixed(1)}</span>
          </div>
          <div class="criterion-bar"><div style="width:${Math.round((c.score / 9) * 100)}%"></div></div>
          <div class="criterion-note">${c.note}</div>
        </div>
      `).join('')}
      ${findings.length ? `<div class="criterion-row"><strong>🔎 Найденные замечания:</strong><ul style="margin:6px 0 0;padding-left:18px;font-size:12px;">${findings.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul></div>` : ''}
      <div class="c1-rewrite-box">
        <h5>✨ ${isKids ? 'Волшебный апгрейд от Луи:' : 'Вариант улучшения на уровень C1 (Band 8.0+):'}</h5>
        <p style="margin:0 0 6px;">${escapeHtml(c1Rewrite)}</p>
        <small>${escapeHtml(task.c1Upgrade)}</small>
      </div>
    `;

    state.lastWritingReport = { overall, findings, wordCount };
    state.badges.writer = true;
    if (isKids) {
      state.kidsScores.writing = Math.min(100, Math.max(state.kidsScores.writing, Math.round((overall / 9) * 100)));
      showToast('История проверена! +20 ⭐');
    } else {
      state.scores.writing = Math.max(state.scores.writing, overall);
      showToast(`Проверка завершена: примерный Band ${overall.toFixed(1)}`);
    }
    addDailyProgress(10, 20);
    saveState();
  }

  function generateC1Upgrade(text, task, isKids) {
    if (isKids) {
      return text
        .replace(/\bvery good\b/gi, 'extraordinary')
        .replace(/\bbig\b/gi, 'enormous')
        .replace(/\bhappy\b/gi, 'overjoyed') + ' — Попробуй добавить ещё звук или цвет: "sparkled like starlight"!';
    }
    const firstSentence = text.split(/[.!?]/)[0] || '';
    if (task.id === 'task1') {
      return 'Overall, a pronounced upward trajectory was observed across all three nations, with Nordia consistently outpacing its counterparts throughout the decade.';
    }
    return `Academic C1 upgrade для твоего вступления: "Notwithstanding the undeniable efficiency of automated instruction, seasoned human mentorship remains an indispensable catalyst for critical inquiry." (Исходное предложение: "${firstSentence.slice(0, 75)}...")`;
  }

  function switchWritingEditorView(view) {
    const isWrite = view === 'write';
    $('tabWriteMode').classList.toggle('active', isWrite);
    $('tabAnnotatedMode').classList.toggle('active', !isWrite);
    $('writingTextarea').classList.toggle('hidden', !isWrite);
    $('writingAnnotatedView').classList.toggle('hidden', isWrite);
  }

  /* ==================== TAB 4: SPEAKING ==================== */
  function getSpeakingList() {
    return DATA.speaking[state.mode];
  }

  function renderSpeaking() {
    const parts = getSpeakingList();
    if (state.speakingPartIdx >= parts.length) state.speakingPartIdx = 0;
    const part = parts[state.speakingPartIdx];
    if (state.speakingQuestionIdx >= part.questions.length) state.speakingQuestionIdx = 0;
    const question = part.questions[state.speakingQuestionIdx];

    $('speakingModuleTitle').textContent = state.mode === 'kids' ? '🎙️ Speaking Club с Луи' : '🎙️ Speaking Simulator';
    $('speakingPartSelect').innerHTML = parts.map((p, idx) => `
      <button class="pill-btn ${idx === state.speakingPartIdx ? 'active' : ''}" data-speak-part="${idx}">${p.tabLabel}</button>
    `).join('');

    $('examinerAvatar').textContent = state.mode === 'kids' ? '🦊' : '👩‍🏫';
    $('speakingPartTag').textContent = part.partTag;
    $('speakingQuestionText').textContent = question;

    if (part.isCueCard && part.cuePoints) {
      $('speakingCueCard').classList.remove('hidden');
      $('speakingCueCard').innerHTML = `<strong>You should say:</strong><ul>${part.cuePoints.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>`;
      $('speakingPrepBar').classList.remove('hidden');
      runtime.prepSeconds = 60;
      $('speakingPrepTimer').textContent = '01:00';
    } else {
      $('speakingCueCard').classList.add('hidden');
      $('speakingPrepBar').classList.add('hidden');
    }

    $('speakingChatLog').innerHTML = `
      <div class="speech-bubble examiner">
        <strong>${state.mode === 'kids' ? 'Луи' : 'Examiner'}:</strong> ${escapeHtml(question)}
      </div>
    `;

    renderSpeakingCoachInitial(part);
  }

  function renderSpeakingCoachInitial(part) {
    $('speakingBandEst').textContent = 'Готов к оценке';
    $('speakingAiCoachBody').innerHTML = `
      <div class="coach-block">
        <h5>🔥 Полезные идиомы и фразовые глаголы</h5>
        <div>${part.idioms.map(i => `<span class="idiom-pill" title="${escapeHtml(i.meaning)}">${escapeHtml(i.phrase)}</span>`).join('')}</div>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:12px;">
          ${part.idioms.map(i => `<li><strong>${escapeHtml(i.phrase)}</strong> — ${escapeHtml(i.meaning)}</li>`).join('')}
        </ul>
      </div>
      <div class="coach-block">
        <h5>🧩 Готовые шаблоны ответа (Band 8.0+)</h5>
        ${part.templates.map(t => `<p style="margin:4px 0;font-style:italic;">“${escapeHtml(t)}”</p>`).join('')}
      </div>
    `;
  }

  function submitSpeakingResponse(text) {
    const clean = text.trim();
    if (!clean) return;
    state.lastSpeakingInput = clean;

    const log = $('speakingChatLog');
    log.insertAdjacentHTML('beforeend', `<div class="speech-bubble user">${escapeHtml(clean)}</div>`);

    const parts = getSpeakingList();
    const part = parts[state.speakingPartIdx];
    const words = clean.split(/\s+/).length;
    const isKids = state.mode === 'kids';

    // Smart grammar & vocabulary checks
    const fixes = [];
    if (/\bi am agree\b/i.test(clean)) fixes.push('Ошибка: "I am agree" → правильно говорить <strong>"I agree"</strong> (глагол agree не требует am).');
    if (/\bmore better\b/i.test(clean)) fixes.push('Ошибка: "more better" → используйте просто <strong>"much better"</strong>.');
    if (/\bpeoples\b/i.test(clean)) fixes.push('Ошибка: "peoples" → множественное число от person — <strong>"people"</strong>.');
    if (/\bvery good\b/i.test(clean)) fixes.push('Апгрейд лексики: вместо "very good" скажите <strong>"second to none"</strong> или <strong>"tremendous"</strong>.');
    if (/\bi like\b/i.test(clean)) fixes.push('Для Band 7.5+ замените "I like" на <strong>"I’m particularly keen on..."</strong> или <strong>"I gravitate toward..."</strong>.');
    if (words < 12 && !isKids) fixes.push('Ответ коротковат! На IELTS старайтесь давать 2–4 развёрнутых предложения с примером ("For instance...").');

    const estBand = Math.min(8.5, Math.max(5.5, 5.8 + Math.min(2.0, words / 18) - fixes.filter(f => f.startsWith('Ошибка')).length * 0.4));
    const rounded = (Math.round(estBand * 2) / 2).toFixed(1);
    $('speakingBandEst').textContent = isKids ? `⭐ Супер!` : `Band ~${rounded}`;

    const followUp = isKids
      ? 'Вау, какая классная идея! 🌟 А расскажи ещё: что бы вы делали вместе в субботу?'
      : 'Thank you. That’s an interesting perspective—could you give a concrete example from your own experience?';

    log.insertAdjacentHTML('beforeend', `<div class="speech-bubble examiner"><strong>${isKids ? 'Луи' : 'Examiner'}:</strong> ${followUp}</div>`);
    log.scrollTop = log.scrollHeight;

    if ($('speakingVoiceOutToggle').checked) {
      speakText(followUp, 'en-GB', 1);
    }

    $('speakingAiCoachBody').innerHTML = `
      <div class="coach-block">
        <h5>🤖 Персональный разбор твоей реплики (${words} слов)</h5>
        ${fixes.length
          ? `<ul style="margin:4px 0 0;padding-left:18px;">${fixes.map(f => `<li>${f}</li>`).join('')}</ul>`
          : `<p style="margin:0;">Чистая грамматика и уверенная длина ответа! Продолжай добавлять связки вроде <em>"To put it another way"</em>.</p>`}
      </div>
      <div class="coach-block">
        <h5>✨ Попробуй вставить в следующий ответ:</h5>
        ${part.idioms.map(i => `<span class="idiom-pill">${escapeHtml(i.phrase)}</span>`).join('')}
      </div>
      <div class="coach-block">
        <h5>🧩 Шаблон Band 8.0+:</h5>
        <p style="margin:0;font-style:italic;">“${escapeHtml(part.templates[0])}”</p>
      </div>
    `;

    if (isKids) {
      state.kidsScores.speaking = Math.min(100, Math.max(state.kidsScores.speaking, 86));
    } else {
      state.scores.speaking = Math.max(state.scores.speaking, Number(rounded));
    }
    addDailyProgress(5, 10);
    saveState();
  }

  function toggleSpeakingMic() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (runtime.isRecording) {
      stopSpeakingMic();
      return;
    }

    if (!SpeechRec) {
      // Graceful fallback simulation if Web SpeechRecognition is unavailable
      runtime.isRecording = true;
      $('speakingMicBtn').classList.add('recording');
      $('speakingWaveBars').classList.add('recording');
      $('micBtnLabel').textContent = 'Стоп';
      $('speakingMicStatus').textContent = 'Имитация записи... Говорите или нажмите «Стоп», чтобы вставить тестовую фразу.';
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    runtime.recognition = rec;
    runtime.isRecording = true;
    $('speakingMicBtn').classList.add('recording');
    $('speakingWaveBars').classList.add('recording');
    $('micBtnLabel').textContent = 'Слушаю...';
    $('speakingMicStatus').textContent = 'Говорите на английском — текст появится автоматически.';

    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join(' ');
      $('speakingTextInput').value = transcript;
    };
    rec.onerror = () => {
      $('speakingMicStatus').textContent = 'Не удалось получить доступ к микрофону — используйте текстовое поле рядом.';
      stopSpeakingMic(false);
    };
    rec.onend = () => stopSpeakingMic(false);
    rec.start();
  }

  function stopSpeakingMic(insertDemoIfEmpty = true) {
    if (runtime.recognition) {
      try { runtime.recognition.stop(); } catch { /* ignore */ }
    }
    runtime.isRecording = false;
    $('speakingMicBtn').classList.remove('recording');
    $('speakingWaveBars').classList.remove('recording');
    $('micBtnLabel').textContent = 'Говорить';
    $('speakingMicStatus').textContent = 'Запись завершена. Нажмите «Отправить» для проверки ИИ.';
    if (insertDemoIfEmpty && !$('speakingTextInput').value.trim()) {
      $('speakingTextInput').value = state.mode === 'kids'
        ? 'If I had a robot helper, I would name it Sparky and it could help me tidy my room and practice English!'
        : 'To be honest, I like studying in a quiet library because it helps me stay in the zone and avoid distractions.';
    }
  }

  /* ==================== TAB 5: VOCABULARY FLASHCARDS ==================== */
  function getFilteredVocab() {
    if (state.vocabFilter === 'learning') return state.vocab.filter(v => !v.mastered);
    if (state.vocabFilter === 'mastered') return state.vocab.filter(v => v.mastered);
    return state.vocab;
  }

  function renderVocab() {
    const list = getFilteredVocab();
    if (state.vocabIndex >= list.length) state.vocabIndex = 0;

    $('vocabMasteredStat').textContent = `${state.vocab.filter(v => v.mastered).length} / ${state.vocab.length} выучено`;
    $('vocabCountBadge').textContent = state.vocab.length;

    const cardEl = $('flashcardCard');
    cardEl.classList.remove('flipped');

    if (!list.length) {
      $('flashcardCounter').textContent = '0 карточек';
      $('fcWord').textContent = 'Пусто';
      $('fcPhonetic').textContent = '';
      $('fcTranslation').textContent = 'Нет слов в этом фильтре';
      $('fcDefinition').textContent = '';
      $('fcExample').textContent = '';
    } else {
      const card = list[state.vocabIndex];
      $('flashcardCounter').textContent = `Карточка ${state.vocabIndex + 1} из ${list.length}`;
      $('flashcardSourceTag').textContent = card.source || 'My Vocab';
      $('fcWord').textContent = card.word;
      $('fcPhonetic').textContent = card.phonetic || '';
      $('fcTranslation').textContent = card.translation;
      $('fcDefinition').textContent = card.definition || '';
      $('fcExample').textContent = card.example ? `"${card.example}"` : '';
    }

    $('vocabListContainer').innerHTML = list.map((item, idx) => `
      <div class="vocab-row ${idx === state.vocabIndex ? 'active-card' : ''}" data-vidx="${idx}">
        <div>
          <strong>${escapeHtml(item.word)}</strong>
          <div style="font-size:12px;color:var(--text-muted)">${escapeHtml(item.translation)}</div>
        </div>
        <span class="vocab-status-dot">${item.mastered ? '✅ Выучено' : '🔄 Учу'}</span>
      </div>
    `).join('');
  }

  function saveWordToVocab(wordObj) {
    const exists = state.vocab.some(v => v.word.toLowerCase() === wordObj.word.toLowerCase());
    if (exists) {
      showToast(`"${wordObj.word}" уже есть в твоём словаре!`);
      return;
    }
    state.vocab.unshift({
      id: 'v_' + Date.now(),
      word: wordObj.word,
      phonetic: '',
      translation: wordObj.trans || wordObj.translation,
      definition: wordObj.note || 'Сохранено из практики.',
      example: wordObj.example || '',
      source: state.activeTab.toUpperCase(),
      mode: state.mode,
      mastered: false
    });
    saveState();
    renderHeaderStats();
    renderVocab();
    showToast(`Добавлено в словарь: "${wordObj.word}"`);
  }

  /* ==================== PERSISTENT CONTEXT-AWARE AI MENTOR ==================== */
  function appendAiMessage(sender, htmlContent) {
    const box = $('aiChatMessages');
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}`;
    div.innerHTML = htmlContent;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function initAiGreeting() {
    $('aiChatMessages').innerHTML = '';
    const msg = state.mode === 'kids'
      ? 'Привет! Я <strong>Луи</strong> 🦊. Я вижу, в каком задании ты сейчас находишься, и всегда готов подсказать слово, пошутить или устроить мини-викторину!'
      : 'Здравствуйте! Я ваш <strong>IELTS Mentor AI</strong>. Я отслеживаю ваш текущий раздел и могу разобрать ошибки, перефразировать ответ на Band 8.5 или составить мини-тест по теме.';
    appendAiMessage('bot', msg);
  }

  function handleQuickAiAction(action) {
    const tab = state.activeTab;
    const isKids = state.mode === 'kids';

    if (action === 'explain_error') {
      appendAiMessage('user', '🔍 Объясни мою ошибку');
      if (tab === 'reading' && state.lastReadingMistake) {
        const m = state.lastReadingMistake;
        appendAiMessage('bot', `В Reading ты выбрал(а) <em>"${escapeHtml(m.chosen)}"</em>, но верный ответ: <strong>${escapeHtml(m.answer)}</strong>.<br/>${escapeHtml(m.explanation)}`);
      } else if (tab === 'listening' && state.lastListeningMistake) {
        const m = state.lastListeningMistake;
        appendAiMessage('bot', `В Listening сработал distractor! Верно: <strong>${escapeHtml(m.answer)}</strong>.<br/>${escapeHtml(m.explanation)}`);
      } else if (tab === 'writing' && state.lastWritingReport) {
        const r = state.lastWritingReport;
        appendAiMessage('bot', `Твой последний текст набрал ~${r.overall.toFixed(1)} (${r.wordCount} слов). ${r.findings[0] || 'Обрати внимание на разнообразие сложных союзов (Although, Whereas) и точные коллокации.'}`);
      } else {
        appendAiMessage('bot', isKids
          ? 'Пока ошибок нет — ты молодец! Пройди тест в Reading или Listening, и если что-то пойдёт не так, я сразу объясню почему! 🦊'
          : 'Пока не зафиксировано проверенных ошибок в текущем разделе. Нажми «Проверить» в тесте или «Проверить с ИИ» в Writing, и я разберу каждый пункт.');
      }
      return;
    }

    if (action === 'hint') {
      appendAiMessage('user', '💡 Дай подсказку');
      const hints = {
        dashboard: isKids ? 'Выбери навык, где меньше всего процентов, и заработай +15 звёзд за 5 минут!' : 'Сфокусируйся на самом слабом навыке на радаре — именно он быстрее всего поднимет твой общий Band.',
        reading: isKids ? 'Сначала прочитай вопрос, найди ключевое слово и поищи его в тексте!' : 'Стратегия IELTS Reading: для True/False/Not Given ищи "крайние" слова (always, never, only) — на них чаще всего строятся ответы FALSE.',
        listening: isKids ? 'Слушай до конца фразы: иногда герои сначала говорят одно, а потом передумывают!' : 'В IELTS Listening спикеры часто называют неверную цифру/дату и тут же поправляют себя после слов "actually", "oh sorry", "instead".',
        writing: isKids ? 'Используй минимум 3 ярких прилагательных (sparkling, enormous, brave) и связки First, Suddenly, In the end!' : 'В Task 2 обязательно дай чёткую позицию во вступлении и выдели по 1 главной идее на каждый body-абзац.',
        speaking: isKids ? 'Не бойся делать паузу — скажи "Hmm, let me think!" и расскажи смешную деталь!' : 'Если нужно время подумать, используй естественный филлер: "That’s an intriguing question—I suppose..." вместо тишины.',
        vocab: 'Произноси слово вслух кнопкой 🔊 и придумывай с ним 1 личное предложение — так оно запоминается в 3 раза быстрее.'
      };
      appendAiMessage('bot', `💡 <strong>Подсказка (${tab}):</strong> ${hints[tab]}`);
      return;
    }

    if (action === 'paraphrase') {
      appendAiMessage('user', '✨ Перефразируй красиво (Band 8.5)');
      const sample = state.activeTab === 'writing' && $('writingTextarea').value.trim()
        ? $('writingTextarea').value.trim().split(/[.!?]/)[0]
        : (state.lastSpeakingInput || 'Technology is very good for students because it helps them learn fast.');
      appendAiMessage('bot', `<strong>Исходник:</strong> <em>"${escapeHtml(sample)}"</em><br/><br/><strong>Band 8.5 перефраз:</strong><br/>“Digital technologies serve as a transformative catalyst in education, enabling learners to assimilate complex concepts at an accelerated pace.”`);
      return;
    }

    if (action === 'miniquiz') {
      appendAiMessage('user', '🎯 Составь мини-тест по этой теме');
      renderInChatMiniQuiz(tab, isKids);
    }
  }

  function renderInChatMiniQuiz(tab, isKids) {
    const quizzes = {
      reading: {
        q: isKids ? 'Что значит слово "curious"?' : 'Что означает "mitigate" в академическом тексте?',
        opts: ['Усиливать проблему', 'Смягчать, уменьшать вред', 'Полностью игнорировать'],
        ans: 1
      },
      listening: {
        q: 'Какое слово обычно сигнализирует о самоисправлении (ловушке) диктора?',
        opts: ['"Actually, wait..."', '"Good morning"', '"Thank you"'],
        ans: 0
      },
      writing: {
        q: 'Какая связка лучше всего подходит для контраста на Band 8.0?',
        opts: ['And also', 'Nevertheless', 'Very big'],
        ans: 1
      },
      speaking: {
        q: 'Чем лучше заменить простое "very happy"?',
        opts: ['Over the moon', 'Very sad', 'In the box'],
        ans: 0
      }
    };
    const qz = quizzes[tab] || quizzes.reading;
    const quizId = 'qz_' + Date.now();
    const html = `
      <div><strong>🎯 Мини-тест (${tab}):</strong><br/>${escapeHtml(qz.q)}</div>
      <div class="chat-quiz-opts" id="${quizId}">
        ${qz.opts.map((o, i) => `<button type="button" class="chat-quiz-btn" data-qans="${qz.ans}" data-idx="${i}">${escapeHtml(o)}</button>`).join('')}
      </div>
    `;
    appendAiMessage('bot', html);
  }

  function handleUserAiChat(text) {
    const q = text.trim();
    if (!q) return;
    appendAiMessage('user', escapeHtml(q));

    const lower = q.toLowerCase();
    const isKids = state.mode === 'kids';

    // Check if user asks for translation of a specific word
    const dictHit = Object.keys(DATA.dictionary).find(w => lower.includes(w));
    if (dictHit) {
      const d = DATA.dictionary[dictHit];
      appendAiMessage('bot', `📖 <strong>${dictHit}</strong> (${d.pos}) — <strong>${d.trans}</strong>.<br/>${d.note}`);
      return;
    }

    if (lower.includes('band') || lower.includes('оцен') || lower.includes('балл')) {
      appendAiMessage('bot', `Твои текущие показатели: Reading ${state.scores.reading}, Listening ${state.scores.listening}, Writing ${state.scores.writing}, Speaking ${state.scores.speaking}. Чтобы быстрее всего поднять общий балл, сфокусируйся на <strong>Writing</strong> и <strong>Speaking</strong>.`);
      return;
    }

    if (lower.includes('совет') || lower.includes('как') || lower.includes('помог')) {
      handleQuickAiAction('hint');
      return;
    }

    appendAiMessage('bot', isKids
      ? `Отличный вопрос! Сейчас мы в разделе <strong>${state.activeTab}</strong>. Попробуй нажать быстрые кнопки выше («Дай подсказку» или «Мини-тест») — и я помогу шаг за шагом! 🦊`
      : `Принял ваш запрос по разделу <strong>${state.activeTab}</strong>. Используйте контекстные кнопки («Объясни мою ошибку», «Перефразируй Band 8.5», «Мини-тест») или кликните любое слово в тексте для разбора.`);
  }

  /* ==================== TIMERS ==================== */
  function toggleReadingTimer() {
    if (runtime.readingRunning) {
      clearInterval(runtime.readingTimerId);
      runtime.readingRunning = false;
      $('readingTimerToggle').textContent = 'Старт';
    } else {
      runtime.readingRunning = true;
      $('readingTimerToggle').textContent = 'Пауза';
      runtime.readingTimerId = setInterval(() => {
        runtime.readingSeconds--;
        $('readingTimer').textContent = formatMMSS(runtime.readingSeconds);
        if (runtime.readingSeconds <= 0) {
          clearInterval(runtime.readingTimerId);
          runtime.readingRunning = false;
          showToast('Время Reading вышло!');
        }
      }, 1000);
    }
  }

  function toggleWritingTimer() {
    if (runtime.writingRunning) {
      clearInterval(runtime.writingTimerId);
      runtime.writingRunning = false;
      $('writingTimerToggle').textContent = 'Старт';
    } else {
      runtime.writingRunning = true;
      $('writingTimerToggle').textContent = 'Пауза';
      runtime.writingTimerId = setInterval(() => {
        runtime.writingSeconds--;
        $('writingTimer').textContent = formatMMSS(runtime.writingSeconds);
        if (runtime.writingSeconds <= 0) {
          clearInterval(runtime.writingTimerId);
          runtime.writingRunning = false;
          showToast('Время Writing вышло!');
        }
      }, 1000);
    }
  }

  function startSpeakingPrepTimer() {
    clearInterval(runtime.prepTimerId);
    runtime.prepSeconds = 60;
    $('speakingPrepTimer').textContent = '01:00';
    $('speakingStartPrepBtn').textContent = 'Идёт подготовка...';
    runtime.prepTimerId = setInterval(() => {
      runtime.prepSeconds--;
      $('speakingPrepTimer').textContent = formatMMSS(runtime.prepSeconds);
      if (runtime.prepSeconds <= 0) {
        clearInterval(runtime.prepTimerId);
        $('speakingStartPrepBtn').textContent = 'Говорите! (2 мин)';
        showToast('Время на подготовку вышло — начинай говорить!');
      }
    }, 1000);
  }

  /* ==================== EVENT BINDINGS ==================== */
  function bindEvents() {
    // Nav tabs & brand
    $('brandBtn').addEventListener('click', () => switchTab('dashboard'));
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Delegate go-tab clicks (skill cards & recommendation button)
    document.addEventListener('click', (e) => {
      const goEl = e.target.closest('[data-go-tab]');
      if (goEl) switchTab(goEl.dataset.goTab);
    });

    // Age Mode toggle
    $('btnModeAdults').addEventListener('click', () => {
      state.mode = 'adults';
      saveState();
      applyThemeAndMode();
      initAiGreeting();
      showToast('Режим: Взрослые (IELTS Pro)');
    });
    $('btnModeKids').addEventListener('click', () => {
      state.mode = 'kids';
      saveState();
      applyThemeAndMode();
      initAiGreeting();
      showToast('Режим: Дети (Kids & Teens) 🦊');
    });

    // Theme toggle
    $('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      saveState();
      applyThemeAndMode();
    });

    // AI Drawer toggle
    $('aiDrawerToggle').addEventListener('click', () => {
      document.querySelector('.workspace-layout').classList.toggle('ai-collapsed');
    });
    $('aiCloseBtn').addEventListener('click', () => {
      document.querySelector('.workspace-layout').classList.add('ai-collapsed');
    });

    // Reset progress
    $('resetProgressBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(DEFAULT_STATE);
      applyThemeAndMode();
      initAiGreeting();
      showToast('Прогресс сброшен к начальному состоянию.');
    });

    // READING events
    $('readingTrackSelect').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-read-idx]');
      if (!btn) return;
      state.readingIdx = Number(btn.dataset.readIdx);
      runtime.readingRunning = false;
      clearInterval(runtime.readingTimerId);
      $('readingTimerToggle').textContent = 'Старт';
      renderReading();
    });

    $('readingPassageBody').addEventListener('click', (e) => {
      const w = e.target.closest('.clickable-word');
      if (w) {
        openWordPopover(w.dataset.word, e.clientX, e.clientY);
      }
    });

    $('readingPassageBody').addEventListener('mouseup', (e) => {
      const sel = window.getSelection().toString().trim();
      if (sel && sel.split(/\s+/).length <= 3 && /[a-zA-Z]/.test(sel)) {
        openWordPopover(sel, e.clientX, e.clientY);
      }
    });

    $('readingCheckBtn').addEventListener('click', checkReadingAnswers);
    $('readingRetryBtn').addEventListener('click', renderReading);
    $('readingAiReview').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-evidence]');
      if (btn) highlightEvidenceSentence(btn.dataset.evidence);
    });
    $('readingTimerToggle').addEventListener('click', toggleReadingTimer);
    $('readingTimerReset').addEventListener('click', () => {
      clearInterval(runtime.readingTimerId);
      runtime.readingRunning = false;
      $('readingTimerToggle').textContent = 'Старт';
      runtime.readingSeconds = getReadingList()[state.readingIdx].durationSec;
      $('readingTimer').textContent = formatMMSS(runtime.readingSeconds);
    });

    // Popover events
    $('wpCloseBtn').addEventListener('click', () => $('wordPopover').classList.add('hidden'));
    $('wpSpeakBtn').addEventListener('click', () => {
      if (runtime.lastPopoverWord) speakText(runtime.lastPopoverWord.word, 'en-GB', 0.95);
    });
    $('wpSaveVocabBtn').addEventListener('click', () => {
      if (runtime.lastPopoverWord) saveWordToVocab(runtime.lastPopoverWord);
      $('wordPopover').classList.add('hidden');
    });
    $('wpAskAiBtn').addEventListener('click', () => {
      if (runtime.lastPopoverWord) {
        document.querySelector('.workspace-layout').classList.remove('ai-collapsed');
        handleUserAiChat(`Объясни слово ${runtime.lastPopoverWord.word}`);
      }
      $('wordPopover').classList.add('hidden');
    });

    // LISTENING events
    $('listeningPartSelect').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-listen-idx]');
      if (!btn) return;
      state.listeningIdx = Number(btn.dataset.listenIdx);
      renderListening();
    });
    $('audioPlayBtn').addEventListener('click', () => {
      if (runtime.audioPlaying) stopListeningAudio();
      else playListeningFrom(runtime.audioLineIdx || 0);
    });
    document.querySelectorAll('.speed-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        runtime.audioSpeed = Number(btn.dataset.speed);
        if (runtime.audioPlaying) playListeningFrom(runtime.audioLineIdx);
      });
    });
    $('transcriptLines').addEventListener('click', (e) => {
      const line = e.target.closest('.t-line');
      if (line) playListeningFrom(Number(line.dataset.lineIdx));
    });
    $('audioScrubber').addEventListener('input', (e) => {
      const lines = getListeningList()[state.listeningIdx].lines;
      const idx = Math.min(lines.length - 1, Math.floor((Number(e.target.value) / 100) * lines.length));
      playListeningFrom(idx);
    });
    $('toggleTranscriptBtn').addEventListener('click', () => {
      runtime.transcriptVisible = !runtime.transcriptVisible;
      $('transcriptHiddenOverlay').classList.toggle('hidden', runtime.transcriptVisible);
      $('toggleTranscriptBtn').textContent = runtime.transcriptVisible ? '👁️ Скрыть транскрипт' : '👁️ Показать транскрипт';
    });
    $('revealTranscriptBtn').addEventListener('click', () => {
      runtime.transcriptVisible = true;
      $('transcriptHiddenOverlay').classList.add('hidden');
      $('toggleTranscriptBtn').textContent = '👁️ Скрыть транскрипт';
    });
    $('listeningCheckBtn').addEventListener('click', checkListeningAnswers);
    $('listeningAiExplainBtn').addEventListener('click', () => {
      const track = getListeningList()[state.listeningIdx];
      $('listeningAiBox').innerHTML = `<strong>🤖 Разбор акцента (${escapeHtml(track.accent)}) и ловушек:</strong><br/>${escapeHtml(track.distractorSummary)}`;
    });

    // WRITING events
    $('writingTaskSelect').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-write-idx]');
      if (!btn) return;
      state.writingIdx = Number(btn.dataset.writeIdx);
      runtime.writingRunning = false;
      clearInterval(runtime.writingTimerId);
      $('writingTimerToggle').textContent = 'Старт';
      renderWriting();
    });
    $('writingTextarea').addEventListener('input', updateWritingWordCount);
    $('writingSampleBtn').addEventListener('click', () => {
      $('writingTextarea').value = getWritingList()[state.writingIdx].sampleText;
      switchWritingEditorView('write');
      updateWritingWordCount();
    });
    $('writingClearBtn').addEventListener('click', () => {
      $('writingTextarea').value = '';
      switchWritingEditorView('write');
      updateWritingWordCount();
    });
    $('kidsSentenceStarters').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-starter]');
      if (!chip) return;
      const ta = $('writingTextarea');
      ta.value = (ta.value ? ta.value + ' ' : '') + chip.dataset.starter;
      updateWritingWordCount();
      ta.focus();
    });
    $('tabWriteMode').addEventListener('click', () => switchWritingEditorView('write'));
    $('tabAnnotatedMode').addEventListener('click', () => switchWritingEditorView('annotated'));
    $('writingCheckAiBtn').addEventListener('click', analyzeWritingWithAI);
    $('writingTimerToggle').addEventListener('click', toggleWritingTimer);
    $('writingTimerReset').addEventListener('click', () => {
      clearInterval(runtime.writingTimerId);
      runtime.writingRunning = false;
      $('writingTimerToggle').textContent = 'Старт';
      runtime.writingSeconds = getWritingList()[state.writingIdx].durationSec;
      $('writingTimer').textContent = formatMMSS(runtime.writingSeconds);
    });

    // SPEAKING events
    $('speakingPartSelect').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-speak-part]');
      if (!btn) return;
      state.speakingPartIdx = Number(btn.dataset.speakPart);
      state.speakingQuestionIdx = 0;
      renderSpeaking();
    });
    $('speakingNextPromptBtn').addEventListener('click', () => {
      const part = getSpeakingList()[state.speakingPartIdx];
      state.speakingQuestionIdx = (state.speakingQuestionIdx + 1) % part.questions.length;
      renderSpeaking();
    });
    $('speakingHearQuestionBtn').addEventListener('click', () => {
      speakText($('speakingQuestionText').textContent, 'en-GB', 0.96);
    });
    $('speakingStartPrepBtn').addEventListener('click', startSpeakingPrepTimer);
    $('speakingMicBtn').addEventListener('click', toggleSpeakingMic);
    $('speakingSendBtn').addEventListener('click', () => {
      submitSpeakingResponse($('speakingTextInput').value);
      $('speakingTextInput').value = '';
    });
    $('speakingTextInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        submitSpeakingResponse($('speakingTextInput').value);
        $('speakingTextInput').value = '';
      }
    });

    // VOCAB events
    $('vocabFilterSelect').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-vfilter]');
      if (!btn) return;
      document.querySelectorAll('#vocabFilterSelect .pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.vocabFilter = btn.dataset.vfilter;
      state.vocabIndex = 0;
      renderVocab();
    });
    $('flashcardCard').addEventListener('click', (e) => {
      if (e.target.closest('#flashcardSpeakBtn')) return;
      $('flashcardCard').classList.toggle('flipped');
    });
    $('flashcardSpeakBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      speakText($('fcWord').textContent, 'en-GB', 0.95);
    });
    $('fcPrevBtn').addEventListener('click', () => {
      const len = getFilteredVocab().length;
      if (!len) return;
      state.vocabIndex = (state.vocabIndex - 1 + len) % len;
      renderVocab();
    });
    $('fcNextBtn').addEventListener('click', () => {
      const len = getFilteredVocab().length;
      if (!len) return;
      state.vocabIndex = (state.vocabIndex + 1) % len;
      renderVocab();
    });
    $('fcKnowBtn').addEventListener('click', () => {
      const list = getFilteredVocab();
      if (!list.length) return;
      list[state.vocabIndex].mastered = true;
      saveState();
      addDailyProgress(1, 5);
      state.vocabIndex = (state.vocabIndex + 1) % Math.max(1, getFilteredVocab().length);
      renderVocab();
      showToast('Слово отмечено как выученное! ✅');
    });
    $('fcRepeatBtn').addEventListener('click', () => {
      const list = getFilteredVocab();
      if (!list.length) return;
      list[state.vocabIndex].mastered = false;
      saveState();
      state.vocabIndex = (state.vocabIndex + 1) % list.length;
      renderVocab();
    });
    $('vocabListContainer').addEventListener('click', (e) => {
      const row = e.target.closest('[data-vidx]');
      if (!row) return;
      state.vocabIndex = Number(row.dataset.vidx);
      renderVocab();
    });

    // Custom word modal
    $('vocabAddCustomBtn').addEventListener('click', () => $('customWordModal').classList.remove('hidden'));
    $('closeCustomWordModal').addEventListener('click', () => $('customWordModal').classList.add('hidden'));
    $('customWordForm').addEventListener('submit', (e) => {
      e.preventDefault();
      saveWordToVocab({
        word: $('cwWord').value.trim(),
        trans: $('cwTrans').value.trim(),
        example: $('cwExample').value.trim()
      });
      $('customWordForm').reset();
      $('customWordModal').classList.add('hidden');
    });

    // AI Chat events
    document.querySelectorAll('.quick-chip').forEach(btn => {
      btn.addEventListener('click', () => handleQuickAiAction(btn.dataset.quick));
    });
    $('aiChatForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('aiChatInput');
      handleUserAiChat(inp.value);
      inp.value = '';
    });
    $('aiChatMessages').addEventListener('click', (e) => {
      const qBtn = e.target.closest('.chat-quiz-btn');
      if (!qBtn) return;
      const parent = qBtn.parentElement;
      if (parent.dataset.answered) return;
      parent.dataset.answered = '1';
      const correctIdx = Number(qBtn.dataset.qans);
      const chosenIdx = Number(qBtn.dataset.idx);
      Array.from(parent.children).forEach((b, i) => {
        if (i === correctIdx) b.classList.add('ok');
        else if (i === chosenIdx) b.classList.add('bad');
      });
      if (chosenIdx === correctIdx) {
        addDailyProgress(1, 5);
        showToast('Верно! +5 ⭐');
      }
    });
  }

  function renderAllModules() {
    renderDashboard();
    renderReading();
    renderListening();
    renderWriting();
    renderSpeaking();
    renderVocab();
  }

  // Initialize app
  bindEvents();
  applyThemeAndMode();
  switchTab(state.activeTab);
  initAiGreeting();
})();
