'use strict';

const el = id => document.getElementById(id);
const storageKey = 'th-buddhist-year.language';
const stateKey = 'th-buddhist-year.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

function makeDefaultState() {
  const now = new Date();
  const ceYear = Math.max(MIN_CE_YEAR, Math.min(MAX_CE_YEAR, now.getFullYear()));
  const month = now.getMonth() + 1;
  const day = now.getDate();
  return {
    schemaVersion: 1,
    dir: 'be',
    ceYear,
    month,
    day,
    activeTab: 'checker',
    birthEra: 'be',
    birthCeYear: 1995,
    birthMonth: 6,
    birthDay: 15,
    docType: 'passport',
    expEra: 'be',
    expCeYear: ceYear + 1,
    expMonth: month,
    expDay: day
  };
}

function normalizeState(raw) {
  const base = makeDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const dir = raw.dir === 'ce' ? 'ce' : 'be';
  const mainNorm = normalizeDateInput({
    era: 'ce',
    year: raw.ceYear ?? base.ceYear,
    month: raw.month ?? base.month,
    day: raw.day ?? base.day
  });

  const birthEra = raw.birthEra === 'ce' ? 'ce' : 'be';
  const birthNorm = normalizeDateInput({
    era: 'ce',
    year: raw.birthCeYear ?? base.birthCeYear,
    month: raw.birthMonth ?? base.birthMonth,
    day: raw.birthDay ?? base.birthDay
  });

  const expEra = raw.expEra === 'ce' ? 'ce' : 'be';
  const expNorm = normalizeDateInput({
    era: 'ce',
    year: raw.expCeYear ?? base.expCeYear,
    month: raw.expMonth ?? base.expMonth,
    day: raw.expDay ?? base.expDay
  });

  return {
    schemaVersion: 1,
    dir,
    ceYear: mainNorm.ceYear,
    month: mainNorm.month,
    day: mainNorm.day,
    activeTab: raw.activeTab === 'months' ? 'months' : 'checker',
    birthEra,
    birthCeYear: birthNorm.ceYear,
    birthMonth: birthNorm.month,
    birthDay: birthNorm.day,
    docType: raw.docType === 'thaiId' ? 'thaiId' : 'passport',
    expEra,
    expCeYear: expNorm.ceYear,
    expMonth: expNorm.month,
    expDay: expNorm.day
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return makeDefaultState();
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return makeDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function populateMonthSelect(selectEl, includeDays) {
  if (!selectEl) return;
  const prev = selectEl.value;
  selectEl.replaceChildren();
  for (const m of THAI_MONTHS) {
    const label = includeDays
      ? `${String(m.num).padStart(2, '0')} · ${m.abbr} · ${m.enShort} (${m.num === 2 ? '28/29' : m.days})`
      : `${String(m.num).padStart(2, '0')} · ${m.abbr} · ${m.enShort}`;
    selectEl.add(new Option(label, String(m.num)));
  }
  if (prev) selectEl.value = prev;
}

populateMonthSelect(el('monthSelect'), true);
populateMonthSelect(el('birthMonth'), false);
populateMonthSelect(el('expMonth'), false);

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'th-buddhist-year', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    showToast(t.shareFailed);
  };
}

function renderMonthTable() {
  const table = el('monthTable');
  if (!table) return;
  const rows = [];
  for (const m of THAI_MONTHS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'month-row';
    btn.dataset.month = String(m.num);
    btn.dataset.active = String(m.num === state.month);

    const numCell = document.createElement('span');
    numCell.className = 'num';
    numCell.textContent = String(m.num).padStart(2, '0');

    const abbrCell = document.createElement('strong');
    abbrCell.textContent = m.abbr;

    const thCell = document.createElement('span');
    thCell.textContent = m.th;

    const enCell = document.createElement('span');
    enCell.className = 'muted';
    enCell.textContent = m.en;

    const daysCell = document.createElement('span');
    daysCell.className = 'num';
    daysCell.textContent = m.num === 2 ? '28/29' : String(m.days);

    btn.append(numCell, abbrCell, thCell, enCell, daysCell);
    btn.onclick = () => {
      state = normalizeState({ ...state, month: m.num });
      saveState();
      render();
      showToast(`${m.th} (${m.en})`, { durationMs: 1200 });
    };
    rows.push(btn);
  }
  table.replaceChildren(...rows);
}

function render() {
  const code = currentLang();
  const t = messages[code];

  const conv = convertDate({
    era: 'ce',
    year: state.ceYear,
    month: state.month,
    day: state.day
  });

  // Hero output
  el('beYearOut').textContent = String(conv.beYear);
  el('beDateOut').textContent = conv.thDateShort;
  el('ceYearOut').textContent = String(conv.ceYear);
  el('ceDateOut').textContent = conv.enDateShort;

  const beBox = document.querySelector('.era-be');
  const ceBox = document.querySelector('.era-ce');
  if (beBox) beBox.classList.toggle('active-era', state.dir === 'be');
  if (ceBox) ceBox.classList.toggle('active-era', state.dir === 'ce');

  const leapPill = el('leapPill');
  leapPill.dataset.status = conv.isLeap ? 'valid' : 'common';
  leapPill.textContent = conv.isLeap ? t.leapBadge : t.commonBadge;

  el('thaiFullOut').textContent = `${conv.thDateFull} · ${code === 'th' ? conv.thWeekday : conv.enWeekday}`;
  el('formatsOut').textContent = `${conv.numericBE} · ${conv.numericCE} · ${conv.isoDate}`;
  el('pre1941Hint').hidden = !conv.pre1941Note;

  // Converter controls sync
  for (const btn of document.querySelectorAll('[data-dir]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.dir === state.dir));
  }

  const yearInput = el('yearInput');
  const displayYear = state.dir === 'be' ? conv.beYear : conv.ceYear;
  yearInput.min = String(state.dir === 'be' ? MIN_CE_YEAR + BE_OFFSET : MIN_CE_YEAR);
  yearInput.max = String(state.dir === 'be' ? MAX_CE_YEAR + BE_OFFSET : MAX_CE_YEAR);
  if (document.activeElement !== yearInput) yearInput.value = String(displayYear);

  el('monthSelect').value = String(conv.month);
  const dayInput = el('dayInput');
  dayInput.max = String(conv.maxDay);
  if (document.activeElement !== dayInput) dayInput.value = String(conv.day);

  // Tabs
  const showChecker = state.activeTab !== 'months';
  el('tabChecker').setAttribute('aria-selected', String(showChecker));
  el('tabMonths').setAttribute('aria-selected', String(!showChecker));
  el('panelChecker').hidden = !showChecker;
  el('panelMonths').hidden = showChecker;

  // Birth / Age checker
  el('birthEraBtn').textContent = state.birthEra === 'be' ? t.eraToggleBe : t.eraToggleCe;
  const birthYearEl = el('birthYear');
  const birthDisplayYear = state.birthEra === 'be' ? ceToBe(state.birthCeYear) : state.birthCeYear;
  birthYearEl.min = String(state.birthEra === 'be' ? MIN_CE_YEAR + BE_OFFSET : MIN_CE_YEAR);
  birthYearEl.max = String(state.birthEra === 'be' ? MAX_CE_YEAR + BE_OFFSET : MAX_CE_YEAR);
  if (document.activeElement !== birthYearEl) birthYearEl.value = String(birthDisplayYear);
  el('birthMonth').value = String(state.birthMonth);
  const birthDayEl = el('birthDay');
  birthDayEl.max = String(daysInMonth(state.birthCeYear, state.birthMonth));
  if (document.activeElement !== birthDayEl) birthDayEl.value = String(state.birthDay);

  const ageRes = evaluateAgeAndMilestones({
    era: 'ce',
    year: state.birthCeYear,
    month: state.birthMonth,
    day: state.birthDay
  });
  if (ageRes.isFuture) {
    el('ageOut').textContent = t.ageFuture;
    el('idRuleOut').textContent = t.idCardRuleFuture;
    el('nextBdayOut').textContent = '';
  } else {
    el('ageOut').textContent = t.ageSummary
      .replace('{y}', String(ageRes.years))
      .replace('{m}', String(ageRes.months))
      .replace('{d}', String(ageRes.days));
    const idRuleMap = {
      under7: t.idCardRuleUnder7,
      active: t.idCardRuleActive,
      lifetime: t.idCardRuleLifetime
    };
    el('idRuleOut').textContent = idRuleMap[ageRes.idStatus] || '';
    el('nextBdayOut').textContent = ageRes.daysUntilBirthday === 0
      ? t.nextBirthdayToday.replace('{ce}', ageRes.nextBirthdayCE).replace('{be}', ageRes.nextBirthdayBE)
      : t.nextBirthday
          .replace('{ce}', ageRes.nextBirthdayCE)
          .replace('{be}', ageRes.nextBirthdayBE)
          .replace('{days}', String(ageRes.daysUntilBirthday));
  }
  el('ms15').dataset.reached = String(ageRes.reached15);
  el('ms18').dataset.reached = String(ageRes.reached18);
  el('ms20').dataset.reached = String(ageRes.reached20);

  // Expiry checker
  for (const btn of document.querySelectorAll('[data-doc]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.doc === state.docType));
  }
  el('expEraBtn').textContent = state.expEra === 'be' ? t.eraToggleBe : t.eraToggleCe;
  const expYearEl = el('expYear');
  const expDisplayYear = state.expEra === 'be' ? ceToBe(state.expCeYear) : state.expCeYear;
  expYearEl.min = String(state.expEra === 'be' ? MIN_CE_YEAR + BE_OFFSET : MIN_CE_YEAR);
  expYearEl.max = String(state.expEra === 'be' ? MAX_CE_YEAR + BE_OFFSET : MAX_CE_YEAR);
  if (document.activeElement !== expYearEl) expYearEl.value = String(expDisplayYear);
  el('expMonth').value = String(state.expMonth);
  const expDayEl = el('expDay');
  expDayEl.max = String(daysInMonth(state.expCeYear, state.expMonth));
  if (document.activeElement !== expDayEl) expDayEl.value = String(state.expDay);

  const expRes = evaluateExpiry({
    era: 'ce',
    year: state.expCeYear,
    month: state.expMonth,
    day: state.expDay
  }, state.docType);

  const expPill = el('expStatusPill');
  expPill.dataset.status = expRes.status;
  expPill.textContent = expRes.status === 'valid' ? t.statusValid
    : expRes.status === 'warn' ? t.statusWarn : t.statusExpired;
  el('expDatesOut').textContent = `${expRes.numericBE} BE · ${expRes.numericCE} CE`;

  const msgKey = state.docType === 'passport'
    ? (expRes.status === 'valid' ? 'passportValidMsg' : expRes.status === 'warn' ? 'passportWarnMsg' : 'passportExpiredMsg')
    : (expRes.status === 'valid' ? 'thaiIdValidMsg' : expRes.status === 'warn' ? 'thaiIdWarnMsg' : 'thaiIdExpiredMsg');
  el('expMsgOut').textContent = t[msgKey]
    .replace('{days}', String(Math.abs(expRes.daysRemaining)))
    .replace('{be}', expRes.numericBE)
    .replace('{ce}', expRes.numericCE);

  renderMonthTable();
}

// Event wiring
for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, dir: btn.dataset.dir });
    saveState();
    render();
  };
}

el('swapBtn').onclick = () => {
  state = normalizeState({ ...state, dir: state.dir === 'be' ? 'ce' : 'be' });
  saveState();
  render();
};

el('todayBtn').onclick = () => {
  const now = new Date();
  state = normalizeState({
    ...state,
    ceYear: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  });
  saveState();
  render();
};

el('yearDown').onclick = () => {
  state = normalizeState({ ...state, ceYear: state.ceYear - 1 });
  saveState();
  render();
};

el('yearUp').onclick = () => {
  state = normalizeState({ ...state, ceYear: state.ceYear + 1 });
  saveState();
  render();
};

el('yearInput').oninput = () => {
  const raw = Number(el('yearInput').value);
  if (!Number.isFinite(raw)) return;
  const ce = state.dir === 'be' ? beToCe(raw) : raw;
  if (ce >= MIN_CE_YEAR && ce <= MAX_CE_YEAR) {
    state = normalizeState({ ...state, ceYear: ce });
    saveState();
    render();
  }
};
el('yearInput').onblur = () => {
  el('yearInput').value = String(state.dir === 'be' ? ceToBe(state.ceYear) : state.ceYear);
};

el('monthSelect').onchange = () => {
  state = normalizeState({ ...state, month: Number(el('monthSelect').value) });
  saveState();
  render();
};

el('dayInput').oninput = () => {
  const raw = Number(el('dayInput').value);
  if (Number.isFinite(raw) && raw >= 1) {
    state = normalizeState({ ...state, day: raw });
    saveState();
    render();
  }
};
el('dayInput').onblur = () => {
  el('dayInput').value = String(state.day);
};

for (const btn of document.querySelectorAll('[data-preset-ce]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, ceYear: Number(btn.dataset.presetCe) });
    saveState();
    render();
  };
}

el('tabChecker').onclick = () => {
  state = normalizeState({ ...state, activeTab: 'checker' });
  saveState();
  render();
};

el('tabMonths').onclick = () => {
  state = normalizeState({ ...state, activeTab: 'months' });
  saveState();
  render();
};

el('birthEraBtn').onclick = () => {
  state = normalizeState({ ...state, birthEra: state.birthEra === 'be' ? 'ce' : 'be' });
  saveState();
  render();
};

el('birthYear').oninput = () => {
  const raw = Number(el('birthYear').value);
  if (!Number.isFinite(raw)) return;
  const ce = state.birthEra === 'be' ? beToCe(raw) : raw;
  if (ce >= MIN_CE_YEAR && ce <= MAX_CE_YEAR) {
    state = normalizeState({ ...state, birthCeYear: ce });
    saveState();
    render();
  }
};
el('birthYear').onblur = () => {
  el('birthYear').value = String(state.birthEra === 'be' ? ceToBe(state.birthCeYear) : state.birthCeYear);
};

el('birthMonth').onchange = () => {
  state = normalizeState({ ...state, birthMonth: Number(el('birthMonth').value) });
  saveState();
  render();
};

el('birthDay').oninput = () => {
  const raw = Number(el('birthDay').value);
  if (Number.isFinite(raw) && raw >= 1) {
    state = normalizeState({ ...state, birthDay: raw });
    saveState();
    render();
  }
};
el('birthDay').onblur = () => {
  el('birthDay').value = String(state.birthDay);
};

for (const btn of document.querySelectorAll('[data-doc]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, docType: btn.dataset.doc });
    saveState();
    render();
  };
}

el('expEraBtn').onclick = () => {
  state = normalizeState({ ...state, expEra: state.expEra === 'be' ? 'ce' : 'be' });
  saveState();
  render();
};

el('expYear').oninput = () => {
  const raw = Number(el('expYear').value);
  if (!Number.isFinite(raw)) return;
  const ce = state.expEra === 'be' ? beToCe(raw) : raw;
  if (ce >= MIN_CE_YEAR && ce <= MAX_CE_YEAR) {
    state = normalizeState({ ...state, expCeYear: ce });
    saveState();
    render();
  }
};
el('expYear').onblur = () => {
  el('expYear').value = String(state.expEra === 'be' ? ceToBe(state.expCeYear) : state.expCeYear);
};

el('expMonth').onchange = () => {
  state = normalizeState({ ...state, expMonth: Number(el('expMonth').value) });
  saveState();
  render();
};

el('expDay').oninput = () => {
  const raw = Number(el('expDay').value);
  if (Number.isFinite(raw) && raw >= 1) {
    state = normalizeState({ ...state, expDay: raw });
    saveState();
    render();
  }
};
el('expDay').onblur = () => {
  el('expDay').value = String(state.expDay);
};

el('copyResult').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const conv = convertDate({ era: 'ce', year: state.ceYear, month: state.month, day: state.day });
  const text = t.copyTemplate
    .replace('{thFull}', conv.thDateFull)
    .replace('{thDay}', code === 'th' ? conv.thWeekday : conv.enWeekday)
    .replace('{numBE}', conv.numericBE)
    .replace('{numCE}', conv.numericCE)
    .replace('{iso}', conv.isoDate);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = makeDefaultState();
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeState(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
