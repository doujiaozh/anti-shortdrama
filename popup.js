/* Copyright (c) 2026 doujiaozh - Apache-2.0 - see LICENSE and NOTICE */
const KEY = `antiShortDrama`;

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,`0`)}-${String(d.getDate()).padStart(2,`0`)}`;
}

async function load() {
  const data = await chrome.storage.local.get(KEY);
  const saved = data[KEY] || {};
  const sameDay = saved.date === today();

  document.getElementById(`enabled`).checked = saved.enabled ?? true;
  document.getElementById(`limit`).value = saved.limitMin ?? 30;
  document.getElementById(`used`).textContent = `${Math.floor((sameDay ? saved.usedSec : 0) / 60)} 分钟`;
}

document.getElementById(`save`).onclick = async () => {
  const data = await chrome.storage.local.get(KEY);
  const saved = data[KEY] || {};

  const enabled = document.getElementById(`enabled`).checked;
  const limitMin = Math.max(5, Math.min(240, Number(document.getElementById(`limit`).value) || 30));
  const usedSec = saved.date === today() ? (saved.usedSec || 0) : 0;

  await chrome.storage.local.set({ [KEY]: { ...saved, enabled, limitMin, usedSec, date: today() } });
  window.close();
};

load();
