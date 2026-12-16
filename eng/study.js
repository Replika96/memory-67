// ================== параметры (как дефолты Anki) ==================
const CFG = {
  learnSteps: [1, 10],      // минуты
  relearnSteps: [10],       // минуты
  graduatingIvl: 1,         // дни
  easyIvl: 4,               // дни
  startEase: 2.5, minEase: 1.3,
  easyBonus: 1.3, hardMult: 1.2,
  lapseMult: 0, minLapseIvl: 1,
  maxIvl: 36500,
  learnAheadMin: 20,
  matureIvl: 21,
  knownIvl: 60,
  rolloverHour: 4,
};
const MIN = 60000, HOUR = 3600000, DAY = 86400000;
const isBeginner = document.body?.dataset?.deck === 'beginner';
const deckPrefix = isBeginner ? 'beginner' : 'eng';
const KEY = deckPrefix + '-flashcards-progress-v2';
const EXPORT_FORMAT = isBeginner ? 'beginner-sm2-v1' : 'sm2-v2';
const FILE_DB = isBeginner ? 'beginner-english-cards' : 'english-cards';
const FILE_NAME = 'progress_' + deckPrefix + '.json';
window.cardBookmarks = progressStorage.read(KEY + ':bookmarks', {}) || {};
function bookmarkButton(id){
  const active = !!window.cardBookmarks[id];
  return `<button type="button" class="btn bookmark" data-bookmark="${id}" aria-pressed="${active}" title="${active ? 'Снять флажок' : 'Отложить на потом'}">${active ? '⚑ Отмечено' : '⚐ Отметить'}</button>`;
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-bookmark]');
  if(!button) return;
  event.stopPropagation();
  const id = button.dataset.bookmark;
  const updated = {...window.cardBookmarks, [id]:!window.cardBookmarks[id]};
  if(!progressStorage.write({[KEY + ':bookmarks']:updated})) return;
  window.cardBookmarks = updated;
  saveLocal();
  renderStudy();
  renderList();
}, true);

const SETTINGS_KEY = deckPrefix + '-flashcards-settings-v1';
const STATS_KEY = deckPrefix + '-flashcards-stats-v1';
const words = (window.DECK || []).slice().sort((a,b) => a.id - b.id);
const exerciseNames = {ru:'RU → EN', en:'EN → RU', gap:'Пример с пропуском'};
// Numeric keys retain the original shared schedule and stay compatible with older backups.
const deck = words.flatMap(word => {
  const base = {...word, wordId:word.id};
  const exercises = [{...base, kind:'en'}, {...base, id:'ru-'+word.id, kind:'ru'}];
  if(word.gap && word.ex.includes(word.gap)) exercises.push({...base, id:'gap-'+word.id, kind:'gap'});
  return exercises;
});
const byId = Object.fromEntries(deck.map(c => [c.id, c]));

const store = {
  get: (key, fallback) => progressStorage.read(key, fallback),
  set: (key, value) => progressStorage.write({[key]:value})
};

// ================== время ==================
const startOfDay = ts => { const d = new Date(ts - CFG.rolloverHour*HOUR); d.setHours(0,0,0,0); return d.getTime() + CFG.rolloverHour*HOUR; };
const dayKey = ts => { const d = new Date(startOfDay(ts)); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

// ================== миграция со старой версии (коробки Лейтнера) ==================
function migrate(old){
  const out = {};
  for(const [id, p] of Object.entries(old || {})){
    if(!p) continue;
    if(p.state){ out[id] = p; continue; }           // уже новый формат
    if(!p.seen) continue;
    const base = { ease: CFG.startEase, reps: p.seen, lapses: 0, step: 0, last: p.last || Date.now() };
    if(!p.box) out[id] = { ...base, state: 'learning', ivl: 0, due: Date.now() };
    else {
      const ivl = p.box >= 5 ? 30 : [0,1,2,4,8][p.box];
      out[id] = { ...base, state: 'review', ivl, due: p.due || startOfDay(Date.now()) + ivl*DAY };
    }
  }
  return out;
}

let progress = store.get(KEY, null);
if(!progress){
  progress = isBeginner ? {} : migrate(store.get('eng-flashcards-progress-v1', {}));
  store.set(KEY, progress);
}
const defaultPractice = isBeginner
  ? {batch:'1', exerciseMode:'en', newLimit:5}
  : {batch:'all', exerciseMode:'mixed', newLimit:10};
let settings = Object.assign({ ...defaultPractice, newDay:{date:'', count:0} }, store.get(SETTINGS_KEY, {}));
let stats = store.get(STATS_KEY, {});   // 'YYYY-MM-DD' -> {reviews, again, new}
const saveLocal = () => {
  const saved = progressStorage.write({[KEY]:progress, [SETTINGS_KEY]:settings, [STATS_KEY]:stats});
  window.dispatchEvent(new CustomEvent('progress-saved', {detail:{localSaved:saved}}));
  return saved;
};
const save = () => { saveLocal(); scheduleWrite(); };

// ================== планировщик SM-2 (Anki) ==================
function fuzzIvl(i){
  if(i < 2.5) return i;
  const r = Math.max(1, Math.round(i * 0.05));
  return i + Math.floor(Math.random() * (2*r + 1)) - r;
}

// Возвращает новое состояние карточки после оценки rating (1 снова, 2 трудно, 3 хорошо, 4 легко)
function schedule(prev, rating, now, fuzz){
  const s = prev ? { ...prev } : { state:'new', step:0, ease:CFG.startEase, ivl:0, due:0, reps:0, lapses:0 };
  const today = startOfDay(now);
  s.reps = (s.reps || 0) + 1; s.last = now;
  const toReview = ivl => {
    ivl = Math.min(CFG.maxIvl, Math.max(1, Math.round(fuzz ? fuzzIvl(ivl) : ivl)));
    Object.assign(s, { state:'review', step:0, ivl, due: today + ivl*DAY });
  };
  if(s.state === 'new') { s.state = 'learning'; s.step = 0; }

  if(s.state === 'learning' || s.state === 'relearning'){
    const relearn = s.state === 'relearning';
    const steps = relearn ? CFG.relearnSteps : CFG.learnSteps;
    s.step = Math.min(s.step || 0, steps.length - 1);
    if(rating === 1){ s.step = 0; s.due = now + steps[0]*MIN; }
    else if(rating === 2){
      const m = s.step === 0 ? (steps.length > 1 ? (steps[0] + steps[1]) / 2 : Math.min(steps[0]*1.5, steps[0] + 1440)) : steps[s.step];
      s.due = now + m*MIN;
    }
    else if(rating === 3){
      if(s.step + 1 >= steps.length) toReview(relearn ? Math.max(CFG.minLapseIvl, s.ivl) : CFG.graduatingIvl);
      else { s.step++; s.due = now + steps[s.step]*MIN; }
    }
    else toReview(relearn ? Math.max(CFG.minLapseIvl, s.ivl) + 1 : CFG.easyIvl);
    return s;
  }

  // review
  if(rating === 1){
    s.lapses = (s.lapses || 0) + 1;
    s.ease = Math.max(CFG.minEase, s.ease - 0.2);
    s.ivl = Math.max(CFG.minLapseIvl, Math.round(s.ivl * CFG.lapseMult));
    Object.assign(s, { state:'relearning', step:0, due: now + CFG.relearnSteps[0]*MIN });
    return s;
  }
  const late = Math.max(0, Math.round((today - s.due) / DAY));
  const hard = Math.max(s.ivl + 1, s.ivl * CFG.hardMult);
  const good = Math.max(hard + 1, (s.ivl + late/2) * s.ease);
  const easy = Math.max(good + 1, (s.ivl + late) * s.ease * CFG.easyBonus);
  if(rating === 2){ s.ease = Math.max(CFG.minEase, s.ease - 0.15); toReview(hard); }
  else if(rating === 3) toReview(good);
  else { s.ease = s.ease + 0.15; toReview(easy); }
  return s;
}

// ================== статусы и очередь ==================
const isLrn = p => p && (p.state === 'learning' || p.state === 'relearning');
function statusOf(id){
  const p = progress[id];
  if(!p || p.state === 'new') return 'new';
  if(isLrn(p)) return 'learning';
  return p.ivl >= CFG.matureIvl ? 'mature' : 'young';
}
const statusRu = { new:'Новое', learning:'Учу', young:'Повторяю', mature:'Изучено' };
const inBatch = c => settings.batch === 'all' || String(c.batch) === String(settings.batch);
const inMode = c => settings.exerciseMode === 'mixed' || c.kind === settings.exerciseMode;
function newDoneToday(){ return settings.newDay.date === dayKey(Date.now()) ? settings.newDay.count : 0; }
function newLeft(){ return Math.max(0, (Number(settings.newLimit) || 0) - newDoneToday()); }

function queues(now = Date.now()){
  const cards = deck.filter(c => inBatch(c) && inMode(c));
  const lrnAll = cards.filter(c => isLrn(progress[c.id])).sort((a,b) => progress[a.id].due - progress[b.id].due);
  const lrnNow = lrnAll.filter(c => progress[c.id].due <= now);
  const lrnAhead = lrnAll.filter(c => progress[c.id].due <= now + CFG.learnAheadMin*MIN);
  const rev = cards.filter(c => { const s = statusOf(c.id); return (s === 'young' || s === 'mature') && progress[c.id].due <= now; });
  const fresh = cards.filter(c => statusOf(c.id) === 'new');
  const newAvailable = Math.min(fresh.length, newLeft());
  return { lrnAll, lrnNow, lrnAhead, rev, fresh, newAvailable };
}

let current = null, flipped = false, lastId = null, undoStack = [], sessionDone = 0;

function pickNext(q = queues()){
  // 1) карточки на шагах изучения, срок которых наступил
  const due = q.lrnNow.find(c => c.id !== lastId);
  if(due) return due;
  // 2) повторения и новые вперемешку
  const reviews = q.rev.filter(c => c.id !== lastId);
  const nRev = reviews.length, nNew = q.newAvailable;
  if(nRev || nNew){
    const takeNew = nNew && (!nRev || Math.random() < nNew / (nNew + nRev));
    if(takeNew){
      const cycle = ['ru','en','gap','ru','en'];
      const preferred = cycle[newDoneToday() % cycle.length];
      const otherWords = q.fresh.filter(c => c.wordId !== byId[lastId]?.wordId);
      const choices = otherWords.length ? otherWords : q.fresh;
      return choices.find(c => c.kind === preferred) || choices[0];
    }
    return reviews[Math.floor(Math.random() * nRev)];
  }
  // 3) если больше ничего нет — учим наперёд (до 20 мин)
  const early = q.lrnAhead.filter(c => c.id !== lastId)
    .sort((a,b) => (progress[a.id].last || 0) - (progress[b.id].last || 0));
  return early[0] || q.lrnNow[0] || q.rev[0] || null;
}

function next(){ current = pickNext(); flipped = false; renderStudy(); }

function countNewToday(day){
  if(settings.newDay.date !== day) settings.newDay = {date:day, count:0};
  settings.newDay.count++;
  stats[day].new = (stats[day].new || 0) + 1;
}

function answer(rating){
  if(!current || !flipped) return;
  const id = current.id, now = Date.now(), before = progress[id] ? { ...progress[id] } : undefined;
  const wasNew = statusOf(id) === 'new';
  progress[id] = schedule(before, rating, now, true);
  const dk = dayKey(now);
  const st = stats[dk] || (stats[dk] = { reviews:0, again:0, new:0 });
  st.reviews = (st.reviews || 0) + 1;
  if(rating === 1) st.again = (st.again || 0) + 1;
  if(wasNew) countNewToday(dk);
  undoStack.push({ id, before, wasNew, dk, rating });
  if(undoStack.length > 30) undoStack.shift();
  lastId = id; sessionDone++;
  save(); renderStats(); next();
}

function markKnown(id){
  const now = Date.now(), before = progress[id] ? { ...progress[id] } : undefined;
  const wasNew = statusOf(id) === 'new', dk = dayKey(now);
  if(wasNew){
    stats[dk] ||= {reviews:0, again:0, new:0};
    countNewToday(dk);
  }
  const ivl = CFG.knownIvl;
  progress[id] = { ...(before || {}), state:'review', step:0, ease: Math.max(before?.ease || CFG.startEase, CFG.startEase), ivl,
                   due: startOfDay(now) + ivl*DAY, reps: (before?.reps || 0) + 1, lapses: before?.lapses || 0, last: now };
  undoStack.push({ id, before, wasNew, dk, rating:0 });
  lastId = id; save(); renderStats();
}

function undo(){
  const u = undoStack.pop(); if(!u) return;
  if(u.before) progress[u.id] = u.before; else delete progress[u.id];
  if(u.dk){
    const st = stats[u.dk];
    if(st){ if(u.rating) st.reviews = Math.max(0, st.reviews-1); if(u.rating === 1) st.again = Math.max(0, st.again-1); if(u.wasNew) st.new = Math.max(0, st.new-1); }
    if(u.wasNew && settings.newDay.date === u.dk) settings.newDay.count = Math.max(0, settings.newDay.count-1);
    if(u.rating) sessionDone = Math.max(0, sessionDone-1);
  }
  save(); renderStats();
  current = byId[u.id]; flipped = false; lastId = null;
  if(current && inMode(current) && inBatch(current)) renderStudy(); else next();
}

// ================== форматирование ==================
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
const trim1 = x => x.toFixed(1).replace(/\.0$/, '');
function fmtDays(d){ return d < 30 ? `${d} д` : d < 365 ? `${trim1(d/30)} мес` : `${trim1(d/365)} г`; }
function fmtMs(ms){ const m = Math.round(ms / MIN); if(m < 1) return '<1 мин'; if(m < 60) return `${m} мин`; const h = m/60; return h < 24 ? `${trim1(h)} ч` : fmtDays(Math.round(h/24)); }
function preview(id, rating){
  const now = Date.now(), s = schedule(progress[id], rating, now, false);
  return s.state === 'review' ? fmtDays(s.ivl) : fmtMs(s.due - now);
}

// ================== отрисовка ==================
function renderStats(){
  const cards = deck.filter(c => inBatch(c) && inMode(c));
  const c = { new:0, learning:0, young:0, mature:0 };
  cards.forEach(x => c[statusOf(x.id)]++);
  document.getElementById('stats').innerHTML =
    `<div class="stat"><b>${cards.length}</b><span>всего заданий</span></div>
     <div class="stat"><b style="color:var(--c-mature)">${c.mature}</b><span>изучено (≥21 д)</span></div>
     <div class="stat"><b style="color:var(--c-young)">${c.young}</b><span>повторяю</span></div>
     <div class="stat"><b style="color:var(--c-lrn)">${c.learning}</b><span>учу</span></div>
     <div class="stat"><b style="color:var(--c-gray)">${c.new}</b><span>новых в выборке</span></div>`;
  const t = cards.length || 1;
  document.getElementById('bar').innerHTML =
    `<i style="width:${c.mature/t*100}%;background:var(--c-mature)"></i><i style="width:${c.young/t*100}%;background:var(--c-young)"></i><i style="width:${c.learning/t*100}%;background:var(--c-lrn)"></i>`;
  const st = stats[dayKey(Date.now())] || { reviews:0, again:0 };
  const acc = st.reviews ? Math.round((1 - (st.again || 0)/st.reviews) * 100) : null;
  document.getElementById('today').textContent =
    `Сегодня: ${st.reviews || 0} ответов${acc !== null ? ` · верно ${acc}%` : ''} · новых ${newDoneToday()} из ${settings.newLimit}`;
}

let waitTimer = null;
function renderStudy(){
  clearTimeout(waitTimer);
  const area = document.getElementById('studyArea');
  const q = queues();
  // A changed limit or a sync can use up the quota while a new exercise is open.
  if(current && statusOf(current.id) === 'new' && !q.newAvailable){
    current = pickNext(q);
    flipped = false;
  }
  const cur = current ? (statusOf(current.id) === 'new' ? 'n' : isLrn(progress[current.id]) ? 'l' : 'r') : '';
  const limitReached = q.fresh.length > 0 && !q.newAvailable;
  const counts = `<div class="counts">
      <span style="color:var(--c-new)" class="${cur==='n'?'cur':''}" title="Новые задания в пределах дневного лимита">Новых сегодня · ${q.newAvailable}</span>
      <span style="color:var(--c-lrn)" class="${cur==='l'?'cur':''}" title="на изучении">${q.lrnAhead.length}</span>
      <span style="color:var(--c-rev)" class="${cur==='r'?'cur':''}" title="к повторению">${q.rev.length}</span></div>
      ${limitReached ? '<p class="small quota-note">Лимит новых на сегодня исчерпан. ' +
        (isBeginner ? 'Он общий для всех тем и обоих направлений.' : 'Он общий для всех партий и режимов английской колоды.') + '</p>' : ''}`;

  if(!current){
    const nextLrn = q.lrnAll[0];
    const waitMs = q.lrnAll.length ? Math.min(...q.lrnAll.map(c =>
      progress[c.id].due - (c.id === lastId ? 0 : CFG.learnAheadMin*MIN))) - Date.now() : null;
    area.innerHTML = `${counts}<div class="card done">
      <div class="word" style="font-size:28px">${nextLrn ? 'Пауза до повторения' : sessionDone ? 'На сегодня всё 🎉' : 'Сейчас нечего повторять'}</div>
      <p class="small">${nextLrn ? `Следующая карточка на изучении — через ${fmtMs(progress[nextLrn.id].due - Date.now())}.` : 'Повторения придут по расписанию.'}</p>
      <div class="row" style="justify-content:center">${undoStack.length ? '<button class="btn" id="undoBtn">Отменить последний ответ</button>' : ''}</div></div>`;
    const ub = document.getElementById('undoBtn'); if(ub) ub.onclick = undo;
    waitTimer = setTimeout(() => { if(!current) next(); },
                           waitMs !== null && waitMs > 0 ? Math.min(waitMs + 500, 60000) : 30000);
    return;
  }

  const c = current, st = statusOf(c.id);
  const front = c.kind === 'gap'
    ? `<div class="word" style="font-size:26px">${esc(c.ex.replace(c.gap, '_____'))}</div><div class="exru">${esc(c.exRu)}</div>`
    : c.kind === 'en'
    ? `<div class="word">${esc(c.en)}</div><div class="tr">${esc(c.tr)}</div>`
    : `<div class="word" style="font-size:30px">${esc(c.ru)}</div>`;
  const back = c.kind === 'gap'
    ? `<div class="ru">${esc(c.gap)}</div>`
    : c.kind === 'en'
    ? `<div class="ru">${esc(c.ru)}</div>`
    : `<div class="ru">${esc(c.en)}</div><div class="tr">${esc(c.tr)}</div>`;
  const labels = ['Снова','Трудно','Хорошо','Легко'];
  const buttons = flipped
    ? `<div class="actions">${labels.map((l,i) => `<button class="r${i+1}" data-r="${i+1}"><small>${preview(c.id, i+1)}</small>${l}</button>`).join('')}</div>`
    : `<div class="actions single"><button class="show" id="showBtn">Показать ответ</button></div>`;

  area.innerHTML = `${counts}
    <div class="card ${flipped ? 'flipped' : ''}" id="card">
      <span class="tag">${exerciseNames[c.kind]} · ${statusRu[st]}${progress[c.id]?.lapses ? ` · провалов: ${progress[c.id].lapses}` : ''}</span>
      <button ${c.kind !== 'en' && !flipped ? 'hidden' : ''} class="speak" id="speakBtn" title="Произнести (S)">🔊</button>
      ${front}
      <div class="ans ${flipped ? '' : 'hidden'}">
        ${back}
        <div class="ex">${esc(c.ex)}</div>
        <div class="exru">${esc(c.exRu)}</div>
        ${c.note ? `<div class="note">💡 ${esc(c.note)}</div>` : ''}
      </div>
    </div>
    ${buttons}
    <div class="bookmark-row">${bookmarkButton(c.wordId)}</div>
    <div class="sub">
      <button class="link" id="undoBtn" ${undoStack.length ? '' : 'disabled'}>↶ Отменить (Z)</button>
      <span>Пробел · 1–4 · S</span>
      <button class="link" id="knownBtn">Уже знаю →</button>
    </div>`;
  document.getElementById('card').onclick = e => { if(e.target.id === 'speakBtn') return; if(!flipped) flip(); };
  document.getElementById('speakBtn').onclick = speak;
  document.getElementById('undoBtn').onclick = undo;
  document.getElementById('knownBtn').onclick = () => { markKnown(c.id); next(); };
  const sb = document.getElementById('showBtn'); if(sb) sb.onclick = flip;
  area.querySelectorAll('[data-r]').forEach(b => b.onclick = () => answer(Number(b.dataset.r)));
}

function flip(){ if(!current || flipped) return; flipped = true; renderStudy(); if(current.kind === 'ru') speak(); }
function speak(){
  if(!current || !window.speechSynthesis || (!flipped && current.kind !== 'en')) return;
  const u = new SpeechSynthesisUtterance(current.kind === 'gap' ? current.ex : current.en); u.lang = 'en-GB'; u.rate = .9;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}

function renderList(){
  const q = document.getElementById('search').value.trim().toLowerCase();
  const f = document.getElementById('statusFilter').value;
  const now = Date.now();
  const when = p => { if(isLrn(p)) return p.due <= now ? 'сейчас' : `через ${fmtMs(p.due - now)}`;
                      const d = Math.round((p.due - startOfDay(now)) / DAY); return d <= 0 ? 'сегодня' : d === 1 ? 'завтра' : `через ${fmtDays(d)}`; };
  const rows = deck.filter(c => inMode(c) && (f === 'bookmarked' || inBatch(c)))
    .filter(c => f === 'bookmarked' ? !!window.cardBookmarks[c.wordId] : !f || statusOf(c.id) === f)
    .filter(c => !q || c.en.toLowerCase().includes(q) || c.ru.toLowerCase().includes(q))
    .map(c => { const st = statusOf(c.id), p = progress[c.id];
      return `<tr><td><b>${esc(c.en)}</b><br><span class="muted">${exerciseNames[c.kind]}</span><br><span class="muted">${esc(c.tr)}</span></td>
        <td>${esc(c.ru)}</td><td><span class="pill p-${st}">${statusRu[st]}</span></td>
        <td>${st === 'new' ? '—' : `${isLrn(p) ? 'шаги' : fmtDays(p.ivl)} · ${Math.round(p.ease*100)}%`}</td>
        <td>${st === 'new' ? '—' : when(p)}</td>
        <td>${bookmarkButton(c.wordId)} ${st === 'new' ? `<button class="link" data-known="${c.id}">знаю</button>` : `<button class="link" data-reset="${c.id}">сбросить</button>`}</td></tr>`; });
  document.getElementById('listBody').innerHTML = rows.join('') || '<tr><td colspan="6" class="muted">Ничего не найдено</td></tr>';
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => { delete progress[b.dataset.reset]; save(); renderStats(); renderList(); if(!current) next(); });
  document.querySelectorAll('[data-known]').forEach(b => b.onclick = () => {
    const id = byId[b.dataset.known].id; markKnown(id); renderList();
    if(!current || current.id === id) next(); else renderStudy(); });
}

// ================== экспорт / импорт ==================
function buildExport(){
  const label = c => c.en + ' · ' + exerciseNames[c.kind];
  const summary = { new:0, learning:0, young:0, mature:0 };
  deck.forEach(c => summary[statusOf(c.id)]++);
  return {
    resetAt: settings.resetAt || 0, format: EXPORT_FORMAT, exportedAt: new Date().toISOString(), totalCards: deck.length, totalWords: words.length, summary,
    mature: deck.filter(c => statusOf(c.id) === 'mature').map(label),
    young: deck.filter(c => statusOf(c.id) === 'young').map(label),
    learning: deck.filter(c => statusOf(c.id) === 'learning').map(label),
    hardest: deck.filter(c => progress[c.id]?.lapses).sort((a,b) => progress[b.id].lapses - progress[a.id].lapses).slice(0, 15)
                 .map(c => ({ en: label(c), lapses: progress[c.id].lapses, ease: progress[c.id].ease })),
    progress, stats,
  };
}
document.getElementById('exportBtn').onclick = () => {
  const data = buildExport();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type:'application/json' }));
  a.download = FILE_NAME; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
document.getElementById('importInput').onchange = e => {
  const file = e.target.files[0]; if(!file) return;
  file.text().then(t => {
    try{
      const d = JSON.parse(t);
      if(isBeginner || d.format) checkFormat(d);
      settings.resetAt = d.resetAt || 0;
      progress = migrate(d.progress || d);
      if(d.stats) stats = d.stats;
      save(); renderStats(); renderList(); undoStack = []; next();
      document.getElementById('ioMsg').textContent = 'Прогресс загружен ✔';
    }catch(err){ document.getElementById('ioMsg').textContent = 'Не удалось прочитать файл: ' + err.message; }
  });
  e.target.value = '';
};
let resetArmed = false;
document.getElementById('resetBtn').onclick = e => {
  if(!resetArmed){ resetArmed = true; e.target.textContent = 'Точно сбросить? Нажми ещё раз';
    setTimeout(() => { resetArmed = false; e.target.textContent = 'Сбросить весь прогресс'; }, 4000); return; }
  progress = {}; stats = {}; settings.resetAt = Date.now(); settings.newDay = { date:'', count:0 }; undoStack = [];
  save(); renderStats(); renderList(); next(); e.target.textContent = 'Сброшено'; resetArmed = false;
};

// ================== управление ==================
const batches = [...new Set(deck.map(c => c.batch))].sort((a,b) => a - b);
document.getElementById('batchSel').innerHTML = '<option value="all">Все</option>' + batches.map(b => `<option value="${b}">${esc(window.DECK_TOPICS?.[b] ?? 'Партия '+b)}</option>`).join('');
document.getElementById('batchSel').value = settings.batch;
document.getElementById('dirSel').value = settings.exerciseMode;
document.getElementById('newLimit').value = settings.newLimit;
document.getElementById('batchSel').onchange = e => { settings.batch = e.target.value; save(); renderStats(); renderList(); next(); };
document.getElementById('dirSel').onchange = e => { settings.exerciseMode = e.target.value; save(); renderStats(); renderList(); next(); };
document.getElementById('newLimit').onchange = e => { settings.newLimit = Math.max(0, Number(e.target.value) || 0); save(); renderStats(); if(!current) next(); else renderStudy(); };
document.getElementById('search').oninput = renderList;
document.getElementById('statusFilter').onchange = renderList;

document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('active', x === b));
  ['study','list','settings'].forEach(t => document.getElementById('tab-'+t).classList.toggle('hidden', t !== b.dataset.tab));
  if(b.dataset.tab === 'list') renderList();
  if(b.dataset.tab === 'study') renderStudy();
});

document.addEventListener('keydown', e => {
  if(e.target.closest?.('[data-bookmark]')) return;
  if (e.target.closest?.('.study-tools, #finishMistakes')) return;
  if(document.getElementById('tab-study').classList.contains('hidden') || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if(e.code === 'Space' || e.key === 'Enter'){ e.preventDefault(); if(!flipped) flip(); else answer(3); }
  else if(['1','2','3','4'].includes(e.key)) answer(Number(e.key));
  else if(k === 'z' || k === 'я'){ e.preventDefault(); undo(); }
  else if(k === 's' || k === 'ы') speak();
});

renderStats();
next();
function checkFormat(d){
  if(d?.format !== EXPORT_FORMAT || !d.progress || typeof d.progress !== 'object')
    throw new Error(isBeginner ? 'Выбери файл прогресса колоды «Английский A2»' : 'Выбери файл прогресса английской колоды');
}
function refreshAll({preserveCard = false} = {}){
  renderStats();
  renderList();
  if(current && (preserveCard || flipped)) renderStudy(); else next();
}
