// h('button.primary', { onclick }, 'Text'): strings always become text nodes, never HTML.
export function h(sel, props, ...kids) {
  if (props === null || typeof props !== 'object' || props instanceof Node || Array.isArray(props)) { kids.unshift(props); props = {}; }
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') || k === 'value' || (k in el && typeof v !== 'string')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const { UI } = window; // ui/ui.js, loaded in the head
export function icon(name, cls) {
  const t = document.createElement('template');
  t.innerHTML = UI.icon(name, cls);
  return t.content.firstChild;
}
// A memory picture from ui/bilder.js
export function bild(name) {
  const t = document.createElement('template');
  t.innerHTML = window.MERK.bild(name);
  return t.content.firstChild;
}
export const mmss = (s) => `${s < 0 ? '+' : ''}${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, '0')}`;
