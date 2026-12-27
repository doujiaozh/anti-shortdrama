/* Copyright (c) 2026 doujiaozh - Apache-2.0 - see LICENSE and NOTICE */
(() => {
  const D = 30, K = `antiShortDrama`;
  let c = { limitMin: D, enabled: true, usedSec: 0, date: today(), snoozeUntil: 0 };
  let ov = null, sc = 0, ly = window.scrollY, t = null;
  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,`0`)}-${String(d.getDate()).padStart(2,`0`)}`;
  }
  function load() {
    return chrome.storage.local.get(K).then(r => {
      const s = r[K];
      if (s && s.date === today()) c = Object.assign({}, c, s);
      else c = { limitMin: s && s.limitMin != null ? s.limitMin : D, enabled: s ? s.enabled !== false : true, usedSec: 0, date: today(), snoozeUntil: 0 };
      if (c.enabled && c.usedSec >= c.limitMin * 60) enforce();
    });
  }
  function save() {
    chrome.storage.local.set({ [K]: Object.assign({}, c, { date: today() }) });
  }
  function enforce() {
    if (!c.enabled || Date.now() < c.snoozeUntil || c.usedSec < c.limitMin * 60) return;
    document.querySelectorAll(`video`).forEach(v => { try { v.pause(); } catch (e) {} });
    show(`limit`);
  }
  function show(kind) {
    if (ov) return;
    ov = document.createElement(`div`);
    ov.id = `anti-shortdrama-overlay`;
    const m = Math.floor(c.usedSec / 60);
    ov.innerHTML = `<div class=asd-card><h2>${kind === `limit` ? `今日短剧/短视频额度已用完` : `你已连续滑动很多次`}</h2><p>今日已观看约 <b>${m}</b> 分钟，限额 <b>${c.limitMin}</b> 分钟。</p><p class=asd-sub>${kind === `limit` ? `现在停下来，比再看一集更有价值。` : `确定还要继续刷吗？`}</p><div class=asd-actions><button id=asd-pause>暂停并关闭</button><button id=asd-snooze>再给 5 分钟</button></div></div>`;
    document.documentElement.appendChild(ov);
    document.getElementById(`asd-pause`).onclick = () => { document.querySelectorAll(`video`).forEach(v => { try { v.pause(); } catch (e) {} }); hide(); };
    document.getElementById(`asd-snooze`).onclick = () => { c.snoozeUntil = Date.now() + 300000; save(); hide(); };
  }
  function hide() { if (ov) { ov.remove(); ov = null; } }
  function tick() {
    if (!c.enabled) return;
    const playing = Array.from(document.querySelectorAll(`video`)).some(v => !v.paused && !v.ended && v.readyState > 2);
    if (playing && document.visibilityState === `visible`) { c.usedSec += 1; if (c.usedSec % 10 === 0) save(); enforce(); }
  }
  function onPlay(e) {
    if (!c.enabled) return;
    if (c.usedSec >= c.limitMin * 60 && Date.now() >= c.snoozeUntil) { try { e.target.pause(); } catch (err) {} enforce(); }
  }
  function reset() { sc = 0; ly = window.scrollY; }
  function onScroll() {
    if (!c.enabled) return;
    const d = window.scrollY - ly; ly = window.scrollY;
    if (d > 50) { sc += 1; clearTimeout(t); t = setTimeout(reset, 3000); if (sc >= 25) { show(`scroll`); sc = 0; } }
  }
  load().then(() => {
    document.addEventListener(`play`, onPlay, true);
    window.addEventListener(`scroll`, onScroll, { passive: true });
    document.addEventListener(`click`, reset, true);
    document.addEventListener(`keydown`, reset, true);
    document.addEventListener(`touchstart`, reset, true);
    setInterval(tick, 1000);
    setInterval(save, 10000);
    window.addEventListener(`beforeunload`, save);
  });
})();
