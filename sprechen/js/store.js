const KEY = 'b2sprechen';
const DEFAULTS = { hilfe: globalThis.UI?.lang === 'ar' ? 'ar' : 'en', stimme: '', tempo: 0.95, vorlesen: true, code: '', verlauf: [], geuebt: [] };
let data = { ...DEFAULTS };
try { data = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* private mode or damaged data: start fresh */ }

export const get = (k) => data[k];
export function set(k, v) {
  data = { ...data, [k]: v };
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage unavailable: keep in memory */ }
}
export function addResult(entry) { set('verlauf', [entry, ...data.verlauf].slice(0, 60)); }
export function markPractised(id) { if (!data.geuebt.includes(id)) set('geuebt', [...data.geuebt, id]); }
