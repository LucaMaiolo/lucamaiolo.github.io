// LM/OS runtime: everything that moves on the page.
//   - home: a dithered USB stick that splits into three as you scroll
//   - projects: a 3D DJ deck; loading a USB plays it and lifts its card out as a hologram
//   - the boot loader, the TV channel switch between views, and the curved CRT glass
// The HTML it drives is rendered by the React components in /components; this file only
// wires behaviour onto it. startLmos() returns a function that stops everything.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import Lenis from 'lenis';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PROJECTS, CHANNELS, BIOS, SCAN_LINES, CONTACT } from '@/data/site';
import { unlockAudio, playJingle } from '@/lib/jingle';

export function startLmos(){
  document.documentElement.classList.add('js'); // CSS hides script-driven layers only once the script is here
const lifetime = new AbortController();
const timers = [];
let rafId = 0;
const on = (target, type, fn, opts) => target.addEventListener(type, fn, { ...(typeof opts === 'object' ? opts : { capture: opts === true }), signal: lifetime.signal });
const every = (fn, ms) => { const id = setInterval(fn, ms); timers.push(id); return id; };



const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = t => t<.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
const smooth = (a, b, v) => clamp01((v - a)/(b - a));


/* ---------- small HUD bits ---------- */
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone:'America/Toronto', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false });
const tickClock = () => { $('#clock').textContent = 'MTL ' + fmt.format(new Date()); }; tickClock(); every(tickClock, 1000);
const SCAN = SCAN_LINES;
let scanShown = -1;
function setScan(n){ if (n === scanShown) return; scanShown = n;
  $('#scanlog').innerHTML = SCAN.slice(0, n).map(([a,b,h]) => `${a} <span class="${h?'hot':'ok'}">[${b}]</span>`).join('\n'); }
let toastT; function toast(msg){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2200); }
/* ---------- the curved tube ----------
   One SVG displacement map bends #screen (3D view, text, scrolling pages and the bottom bar) together.
   The curve is normalised so the corners stay put: it fills the whole window with no black rim. */
const SC = $('#scroller'), screenEl = $('#screen');
const CURVE = 0.05;
// the bulge fades out toward the bottom so the bottom bar stays almost straight
const bendFill = (u, v) => { const cx = u - .5, cy = v - .5, f = (1 + CURVE*(cx*cx + cy*cy)) / (1 + CURVE*0.5);
  const b = clamp01((v - 0.45)/0.55), w = 1 - 0.75*b*b*(3 - 2*b), g = 1 + (f - 1)*w; return [.5 + cx*g, .5 + cy*g]; };
let curved = false;
// Safari and browsers built on it (WebKit) don't draw the SVG bend on page content, so the glass stays flat there;
// leave the curve off so clicks, hovers and the 3D aren't shifted to match a bend nobody sees
const webkitOnly = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR|CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
// where a point on the glass really sits on the flat page underneath
const toPage = (x, y) => { if (!curved) return [x, y]; const [u, v] = bendFill(x/innerWidth, y/innerHeight); return [u*innerWidth, v*innerHeight]; };
// the other way: where a point on the flat page shows up on the glass (a few fixed-point steps; the bend is gentle)
const toGlass = (x, y) => { if (!curved) return [x, y]; const pu = x/innerWidth, pv = y/innerHeight; let u = pu, v = pv;
  for (let i = 0; i < 4; i++){ const [bu, bv] = bendFill(u, v); u -= bu - pu; v -= bv - pv; } return [u*innerWidth, v*innerHeight]; };
function buildCurve(){
  curved = matchMedia('(hover: hover) and (pointer: fine)').matches && innerWidth >= 860 && !reduce && !webkitOnly;
  screenEl.classList.toggle('curved', curved); if (!curved) return;
  const W = innerWidth, H = innerHeight, MW = Math.min(720, Math.ceil(W/2)), MH = Math.min(450, Math.ceil(H/2)), dx = new Float32Array(MW*MH), dy = new Float32Array(MW*MH); let m = 0;
  for (let j=0;j<MH;j++) for (let i=0;i<MW;i++){ const u = (i+.5)/MW, v = (j+.5)/MH, [su, sv] = bendFill(u, v), k = j*MW+i;
    dx[k] = (su - u)*W; dy[k] = (sv - v)*H; m = Math.max(m, Math.abs(dx[k]), Math.abs(dy[k])); }
  const S = m*2.1, c = document.createElement('canvas'); c.width = MW; c.height = MH; const x = c.getContext('2d'), img = x.createImageData(MW, MH);
  for (let k=0;k<MW*MH;k++){ img.data[k*4] = Math.round(255*(.5 + dx[k]/S)); img.data[k*4+1] = Math.round(255*(.5 + dy[k]/S)); img.data[k*4+2] = 128; img.data[k*4+3] = 255; }
  x.putImageData(img, 0, 0);
  const f = $('#crtf'), map = $('#crtmap');
  for (const el of [f, map]){ el.setAttribute('width', W); el.setAttribute('height', H); }
  map.setAttribute('href', c.toDataURL()); f.querySelector('feDisplacementMap').setAttribute('scale', S.toFixed(2));
}
// rebuilding the map is a 720x450 pixel loop plus a PNG encode, so wait until the resize settles
let curveT; buildCurve(); on(window, 'resize', () => { clearTimeout(curveT); curveT = setTimeout(() => { buildCurve(); resize(); }, 150); });
SC.focus({ preventScroll:true });
/* smooth scroll: Lenis eases mouse-wheel steps into one glide. It still moves the real scroll position, so sticky
   panels and the keyboard keep working. Phones keep their own touch scrolling (already smooth). It is driven from
   the 3D frame loop below (one loop for everything); only if WebGL is missing does it run its own. */
const lenis = new Lenis({ wrapper: SC, content: $('#scrollContent'), eventsTarget: SC, lerp: 0.1, smoothWheel: true, syncTouch: false, anchors: false });
const jumpTop = () => lenis.scrollTo(0, { immediate:true, force:true });
const navEl = document.querySelector('.bar nav');
const navEnd = () => navEl.classList.toggle('end', navEl.scrollLeft + navEl.clientWidth >= navEl.scrollWidth - 4);
navEnd(); on(navEl, 'scroll', navEnd); on(window, 'resize', navEnd);

// hovers and clicks follow what you see on the glass, not the flat page underneath
let pageX = -1, pageY = -1, hovEl = null;
function setHover(el){
  if (el === hovEl) return; if (hovEl) hovEl.classList.remove('hov'); hovEl = el;
  if (el) el.classList.add('hov');
}
// a mouse can fire several moves per frame; handle only the newest one, once per frame
let ptrEvent = null, ptrQueued = false;
on(window, 'pointermove', e => { ptrEvent = e; if (!ptrQueued){ ptrQueued = true; requestAnimationFrame(handlePointer); } });
function handlePointer(){
  ptrQueued = false; const e = ptrEvent; if (!e) return;
  [pageX, pageY] = toPage(e.clientX, e.clientY);
  // the hologram sits above the glass (not bent), so check it at the real pointer first
  const direct = els.holo.classList.contains('on') ? document.elementFromPoint(e.clientX, e.clientY) : null;
  const t = direct && direct.closest('#holo') ? direct : document.elementFromPoint(pageX, pageY);
  setHover(t ? t.closest('a, button, .hbtn, [data-scramble]') : null);
  deckPointer(e, t);
  if (fineMouse) setCursor(t);
}
on(window, 'click', e => {
  if (!curved || !e.isTrusted || e.detail === 0) return; // keyboard clicks are already in the right place
  if (e.target.closest && e.target.closest('#holo')) return; // the hologram floats above the glass, so it is already where you see it
  const [qx, qy] = toPage(e.clientX, e.clientY), t = document.elementFromPoint(qx, qy);
  if (!t) return;
  e.stopPropagation(); e.preventDefault();
  t.dispatchEvent(new MouseEvent('click', { bubbles:true, cancelable:true, view:window, detail:e.detail, clientX:qx, clientY:qy }));
}, true);

/* Windows 98 style windows: drag by the title bar, minimise folds the body, close sends it to the Recycle Bin */
document.querySelectorAll('.win:not(#holo)').forEach(w => {
  const min = w.querySelector('[data-win-min]');
  on(min, 'click', () => { const folded = w.classList.toggle('min'); min.setAttribute('aria-expanded', String(!folded)); });
  on(w.querySelector('[data-win-close]'), 'click', e => {
    w.hidden = true; binned.unshift(w); binDraw();
    if (!e.detail) bin.focus({ preventScroll:true }); // closed from the keyboard: focus goes to where the window went
  });
});
let dragWin = null, dragFrom = null, dragRange = null, topZ = 10;
const barEl = $('.bar');
const winShift = w => { const tr = getComputedStyle(w).translate; return (tr === 'none' ? '0px 0px' : tr + ' 0px').split(' ').slice(0, 2).map(v => parseFloat(v) || 0); };
// the range a window may sit in: the whole frame inside the width when it fits (or its left edge on screen when it doesn't),
// and the title bar between the top of the screen and the taskbar, so it can always be grabbed again
function winRange(w, base){
  const r = w.getBoundingClientRect(), W = document.documentElement.clientWidth;
  const barTop = barEl ? barEl.getBoundingClientRect().top : innerHeight;
  const titleH = (w.querySelector('.win-title') || w).getBoundingClientRect().height;
  return { x: [Math.min(0, W - r.width) - base[0], Math.max(0, W - r.width) - base[0]], y: [-base[1], barTop - titleH - base[1]] };
}
const clampTo = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));

/* Recycle Bin on the taskbar: lists every closed window (on any page) and restores it.
   Restoring a window from another page changes channel first, then brings it to the front. */
const bin = $('#bin'), binWrap = $('#binWrap'), binMenu = $('#binMenu'), binList = $('#binList');
const binned = []; // closed windows, latest first
let pendingWin = null; // waits for the channel change, picked up in applyView
const chanOf = w => { const v = w.closest('.view').id; return CHANNELS.find(c => c.key === v) || CHANNELS.find(c => c.soon); };
const binItems = () => [...binMenu.querySelectorAll('[role="menuitem"]')];
function binOpen(open, focusFirst){
  binMenu.hidden = !open; bin.setAttribute('aria-expanded', String(open));
  if (open && focusFirst) binItems()[0].focus();
}
function binDraw(){
  const n = binned.length;
  binWrap.hidden = !n; $('#binCount').textContent = n;
  bin.setAttribute('aria-label', `Recycle Bin, ${n} closed window${n === 1 ? '' : 's'}`);
  binList.replaceChildren(...binned.map(w => {
    const b = document.createElement('button'), name = document.createElement('span'), page = document.createElement('small');
    b.type = 'button'; b.setAttribute('role', 'menuitem');
    name.textContent = w.querySelector('.win-name').textContent; page.textContent = chanOf(w).label;
    b.append(name, page); on(b, 'click', () => restore(w));
    return b;
  }));
  if (!n) binOpen(false);
}
function unbin(w){
  binned.splice(binned.indexOf(w), 1); w.hidden = false; w.classList.remove('min');
  w.querySelector('[data-win-min]').setAttribute('aria-expanded', 'true');
}
function reveal(w){
  w.style.zIndex = ++topZ; fitWin(w); // the browser may have been resized while it sat in the bin
  const r = w.getBoundingClientRect(), barTop = $('.bar').getBoundingClientRect().top;
  if (r.top < 0 || r.top > barTop - 80) lenis.scrollTo(w, { offset: -24 });
  w.querySelector('[data-win-min]').focus({ preventScroll:true });
}
function restore(w){
  unbin(w); binDraw(); binOpen(false);
  if (w.closest('.view').hidden){ pendingWin = w; location.hash = chanOf(w).href; } else reveal(w);
}
on(bin, 'click', e => binOpen(binMenu.hidden, !e.detail));
on($('#binAll'), 'click', () => { [...binned].forEach(unbin); binDraw(); });
on(binMenu, 'keydown', e => {
  const items = binItems(), i = items.indexOf(document.activeElement);
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (d){ e.preventDefault(); items[(i + d + items.length) % items.length].focus(); }
  else if (e.key === 'Escape'){ binOpen(false); bin.focus(); }
});
on(document, 'click', e => { if (!binMenu.hidden && !e.target.closest('#binWrap')) binOpen(false); });
// the press is mapped through the glass like clicks are, so you grab the bar you see, not the flat one underneath
on(window, 'pointerdown', e => {
  if (e.button !== 0) return;
  const [qx, qy] = toPage(e.clientX, e.clientY), t = document.elementFromPoint(qx, qy);
  const w = t && t.closest('.win:not(#holo)'); if (!w) return;
  w.style.zIndex = ++topZ; // the window you touch comes to the front, like on a desktop
  const bar = t.closest('.win-title'); if (!bar || t.closest('button')) return;
  const [tx, ty] = winShift(w), r = w.getBoundingClientRect();
  dragRange = winRange(w, [r.left - tx, r.top - ty]); // measured from where it sits with no drag applied
  dragWin = w; dragFrom = [e.clientX - tx, e.clientY - ty];
  w.classList.add('dragging'); if (fineMouse) setCursor(t); e.preventDefault();
}, true);
on(window, 'pointermove', e => {
  if (!dragWin) return;
  dragWin.style.translate = `${clampTo(e.clientX - dragFrom[0], dragRange.x)}px ${clampTo(e.clientY - dragFrom[1], dragRange.y)}px`;
});
const endDrag = () => { if (!dragWin) return; dragWin.classList.remove('dragging'); dragWin = null;
  if (fineMouse){ curNow = 'grab'; document.documentElement.dataset.cur = 'grab'; } }; // still over the title bar it was dragged by
on(window, 'pointerup', endDrag); on(window, 'pointercancel', endDrag);
// when the browser window changes size, windows you moved come back inside it. Crossing into or out of the
// stacked phone layout puts them back in their places, since the old spot belongs to a different layout
const stacked = matchMedia('(max-width: 860px)');
on(stacked, 'change', () => { endDrag(); document.querySelectorAll('.win[style*="translate"]:not(#holo)').forEach(w => { w.style.translate = ''; }); });
function fitWin(w){
  if (!w.style.translate) return;
  const [tx, ty] = winShift(w), r = w.getBoundingClientRect(); if (!r.width) return; // on a page that isn't showing
  const nx = clampTo(tx, winRange(w, [r.left - tx, r.top - ty]).x); if (nx !== tx) w.style.translate = `${nx}px ${ty}px`;
}
let winFitT;
on(window, 'resize', () => { clearTimeout(winFitT); winFitT = setTimeout(() => document.querySelectorAll('.win:not(#holo)').forEach(fitWin), 150); });

/* the normal mouse pointer, picked from what is on the glass rather than the flat page underneath (see globals.css) */
let deckHot = false, curNow = null;
const fineMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
function setCursor(t){
  const cur = dragWin ? 'grabbing' : (hovEl && !hovEl.matches('.soon, :disabled, [aria-disabled="true"]')) || deckHot ? 'pointer' : t && t.closest('.win-title') ? 'grab' : '';
  if (cur !== curNow){ curNow = cur; document.documentElement.dataset.cur = cur; }
}
/* Windows 98 tabs (About's System Properties): click or arrow keys switch the pane */
document.querySelectorAll('[role="tablist"]').forEach(list => {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const pick = (tab, focus) => { tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on; }); if (focus) tab.focus(); };
  tabs.forEach((t, i) => { on(t, 'click', () => pick(t));
    on(t, 'keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d){ e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
});
/* ---------- views ---------- */
const SOON = Object.fromEntries(CHANNELS.filter(c => c.soon).map(c => [c.key, c.soon]));
const CHANNEL_KEYS = CHANNELS.map(c => c.key);
let view = 'home', current = 'home', firstRoute = true;
// plain pages with no 3D: the tube draws one empty frame behind them
const PAGES = { about: 'About' };
const keyFor = h => (h === 'projects' || PROJECTS.some(p => p.id === h)) ? 'projects' : (SOON[h] || PAGES[h]) ? h : 'home';
function applyView(key){
  const was = view; view = SOON[key] ? 'soon' : key;
  if (was === 'projects' && view !== 'projects') resetDeck();
  $('#holo').hidden = view !== 'projects'; $('#home').hidden = view !== 'home'; $('#locks').hidden = view !== 'home'; $('#projects').hidden = view !== 'projects'; $('#soon').hidden = view !== 'soon'; $('#about').hidden = view !== 'about';
  if (SOON[key]) $('#soonTitle').textContent = SOON[key];
  jumpTop(); lastTop = -1; // the jump back to the top is not a scroll: don't let the sticks lean from it
  if (pendingWin){ const w = pendingWin; pendingWin = null; requestAnimationFrame(() => reveal(w)); } // restored from the Recycle Bin
  document.querySelectorAll('.bar nav a').forEach(a => a.dataset.view === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
// an old TV changing channel: the picture squeezes to a line, then opens on the new page
function tvSwitch(key){
  const tv = $('#tv'), label = SOON[key] || PAGES[key] || (key === 'projects' ? 'Projects' : 'Index');
  $('#tvLabel').textContent = 'CH ' + String(CHANNEL_KEYS.indexOf(key) + 1).padStart(2, '0') + ' ' + label;
  tv.hidden = false; tv.className = 'out';
  return new Promise(res => setTimeout(() => { applyView(key); tv.className = 'in'; setTimeout(() => { tv.hidden = true; tv.className = ''; res(); }, 560); }, 470));
}
async function route(){
  const h = location.hash.slice(1), key = keyFor(h), proj = PROJECTS.find(p => p.id === h);
  if (key !== current){ current = key; if (firstRoute || reduce) applyView(key); else await tvSwitch(key); }
  firstRoute = false;
  if (proj && deckReady && loadedId !== proj.id) toggle(proj.id);
}
on(window, 'hashchange', route);
on($('#loadBtn'), 'click', () => { location.hash = 'projects'; });

/* ---------- boot screen ----------
   A black BIOS screen types itself out from the top left, then waits for a key or tap.
   That press is what browsers need before they allow sound, so it also unlocks the chime,
   which plays as the screen fades into the home page. A press while it is still typing
   finishes the text and goes straight in. */
const root = document.documentElement;
let modelsReady = false, revealStart = -1, bootCovers = false;
const bootPad = (label) => label.padEnd(Math.max(...[...BIOS.specs, ['Memory Testing']].map(([l]) => l.length)), ' ');
const drivePad = (label) => label.padEnd(Math.max(...BIOS.drives.map(([l]) => l.length)), ' ');
const dotPad = (label) => (label + ' ').padEnd(26, '.');
async function boot(){
  const el = $('#boot'), log = $('#biosLog'), foot = $('#biosFoot'), logo = $('#biosLogo'), go = $('#bootGo'), starting = $('#starting'), bios = $('#bios');
  root.classList.add('booting'); el.classList.remove('out'); bootCovers = true; revealStart = -1;
  log.textContent = ''; foot.textContent = ''; logo.hidden = true; go.hidden = true; starting.hidden = true; bios.hidden = false;
  $('#bootGoText').textContent = matchMedia('(hover: none)').matches ? 'Tap to start LM/OS' : 'Press any key to start LM/OS';

  // a press at any point: finish typing, unlock sound, go in
  let fast = reduce, wake = () => {}, pressed = false, letIn;
  const gate = new Promise(r => letIn = r);
  const press = (e) => {
    if (e.type === 'keydown' && (e.metaKey || e.ctrlKey || e.altKey || ['Shift', 'Meta', 'Control', 'Alt', 'CapsLock', 'Tab'].includes(e.key))) return;
    if (pressed) return; pressed = true;
    if (e.type === 'keydown') e.preventDefault();
    unlockAudio(); fast = true; wake(); letIn();
  };
  const ac = new AbortController(), opts = { signal: AbortSignal.any ? AbortSignal.any([ac.signal, lifetime.signal]) : ac.signal };
  window.addEventListener('keydown', press, opts); el.addEventListener('pointerdown', press, opts); go.addEventListener('click', press, opts);
  const pause = ms => fast ? Promise.resolve() : new Promise(r => { const id = setTimeout(r, ms); wake = () => { clearTimeout(id); r(); }; });

  // the printer: text goes in at the end, the block cursor always follows it
  const cur = document.createElement('span'); cur.className = 'cur';
  const put = (text, cls) => { const n = cls ? Object.assign(document.createElement('span'), { className: cls, textContent: text }) : document.createTextNode(text); log.insertBefore(n, cur.parentNode === log ? cur : null); return n; };
  const line = (text = '', cls) => put(text + '\n', cls);
  log.appendChild(cur);

  const printing = (async () => {
    // Pixelify and VT323 come from Google Fonts: give them a moment so the text doesn't change shape mid-boot
    await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), pause(700)]);
    await pause(450);
    logo.hidden = false; line(BIOS.title, 'hi'); line(BIOS.copyright); await pause(220);
    line(); line(BIOS.board); line(); await pause(260);
    put(bootPad(BIOS.specs[0][0]) + ' : '); line(BIOS.specs[0][1], 'hi'); await pause(160);
    // the memory test counts up
    put(bootPad('Memory Testing') + ' : '); const mem = put('0K', 'hi');
    const m0 = performance.now();
    while (!fast){ const k = Math.min(1, (performance.now() - m0)/900); mem.textContent = Math.round(BIOS.memoryK * k / 64) * 64 + 'K'; if (k >= 1) break; await pause(30); }
    mem.textContent = BIOS.memoryK + 'K'; line(' OK');
    for (const [l, v] of BIOS.specs.slice(1)){ put(bootPad(l) + ' : '); line(v, 'hi'); }
    line(); await pause(300);
    line('Detecting IDE drives ...'); await pause(200);
    for (const [l, v] of BIOS.drives){ put('  ' + drivePad(l) + ' : '); await pause(240); line(v, v.startsWith('None') ? '' : 'hi'); }
    line(); await pause(250);
    for (const d of BIOS.devices){ put(dotPad('Init ' + d) + ' '); await pause(150); line('OK', 'hi'); }
    const d = new Date(), two = n => String(n).padStart(2, '0');
    foot.textContent = `${two(d.getMonth() + 1)}/${two(d.getDate())}/${d.getFullYear()}-JAC-LMOS-2027-00`;
    await pause(300);
    cur.remove(); go.hidden = false; if (!pressed) go.focus({ preventScroll:true });
  })();

  await gate; await printing; ac.abort();
  // the screen clears and the OS "loads"; wait for the 3D too, but never longer than a few seconds
  bios.hidden = true; starting.hidden = false;
  const s0 = performance.now();
  while ((!modelsReady && performance.now() - s0 < 4000) || performance.now() - s0 < (reduce ? 250 : 1100)) await new Promise(r => setTimeout(r, 50));
  playJingle();
  bootCovers = false; revealStart = performance.now(); el.classList.add('out');
  await new Promise(r => setTimeout(r, reduce ? 220 : 820));
  root.classList.remove('booting'); el.classList.remove('out');
  try { sessionStorage.setItem('lm-booted', '1'); } catch(e){}
}
on($('#reboot'), 'click', () => {
  boot(); // shows the boot screen right away, the reset happens underneath it
  try { history.replaceState(null, '', location.href.split('#')[0]); } catch(e){}
  if (current !== 'home'){ current = 'home'; applyView('home'); } else jumpTop();
  resetDeck(); scanShown = -1;
});

/* ---------- three.js ---------- */
const canvas = $('#scene');
// no antialias on the canvas itself: the only thing drawn straight to it is one full-screen triangle.
// The deck gets its anti-aliasing from the multisampled render target instead.
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias:false, alpha:true, powerPreference:'high-performance' }); } catch(e){ modelsReady = true; }
const clock = new THREE.Clock();

// home: dithered sticks
const homeScene = new THREE.Scene(), homeCam = new THREE.PerspectiveCamera(28, 1, 0.5, 300);
homeScene.add(new THREE.HemisphereLight('#ffffff', '#505050', 3.4));
const hKey = new THREE.DirectionalLight('#ffffff', 3.6); hKey.position.set(-10, 14, 18); homeScene.add(hKey);
const homeSticks = [];
// projects: the real deck
const emptyScene = new THREE.Scene();
const deckScene = new THREE.Scene(), deckCam = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
let consoleRoot, screenMesh, screenCtx, screenTex, beam, SCR = null;
let holoA = 0; // 0 = hologram sits flat on the deck screen, 1 = fully projected
// one CDJ-2000nexus, modelled in metres; CDJ_SCALE turns it into scene units (about 1.5 units to the centimetre, so a stick reads about a fifth of the player's width, as in life)
const CDJ_SCALE = 150;
// its USB port sits top left, beside the disc and SD slots; the raycast below settles the height onto the real surface
const SLOT = new THREE.Vector3(-0.1405 * CDJ_SCALE, 8, -0.150 * CDJ_SCALE); let surfaceY = 8; // centre of the port opening, measured off a top-down render of the model
let deckTop = 16; // the CDJ's highest point, set once the model loads
const deckSticks = []; let loadedId = null, pending = null, busy = false, loadT = 0, screenMode = 'idle', deckReady = false;

// The tube bend, in GLSL. Same curve as bendFill() above, which bends the HTML through the SVG filter,
// so the 3D picture and the text on top of it stay lined up. uv runs 0..1 with y pointing down.
const BEND_GLSL = `uniform float curve;
  vec2 glassToPage(vec2 uv){
    if (curve < 0.5) return uv;
    vec2 c = uv - 0.5; float f = (1.0 + ${CURVE.toFixed(4)}*dot(c, c)) / (1.0 + ${CURVE.toFixed(4)}*0.5);
    float b = clamp((uv.y - 0.45)/0.55, 0.0, 1.0); float w = 1.0 - 0.75*b*b*(3.0 - 2.0*b);
    return 0.5 + c*(1.0 + (f - 1.0)*w);
  }`;
const BG = 'vec3(1.0, 1.0, 1.0)'; // the room: --color-paper (white), so the 3D sits on the same paper as the page
// Resolution steps. Retina screens start at 1.5x instead of 2x (the 3D is soft or dithered anyway);
// if frames still come in slow, the runtime steps down a notch at a time.
const DPR_STEPS = [Math.min(devicePixelRatio, 1.5), Math.min(devicePixelRatio, 1), 0.75].filter((v, i, a) => i === 0 || v < a[i-1]);
let dprStep = 0;
let postCam, rtScene, barrel, barrelScene;
if (renderer){
  renderer.setPixelRatio(DPR_STEPS[0]); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // one full-screen triangle, used for the final bend pass
  const tri = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  postCam = new THREE.Camera();
  // final pass: bend the picture like a curved CRT tube, with a little colour fringing at the edges
  rtScene = new THREE.WebGLRenderTarget(4, 4, { type:THREE.HalfFloatType, samples:4 });
  barrel = new THREE.Mesh(tri, new THREE.ShaderMaterial({ depthTest:false, depthWrite:false,
    uniforms:{ tex:{ value: rtScene.texture }, curve:{ value: 0 } },
    vertexShader:'varying vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader:`uniform sampler2D tex; varying vec2 vUv;
      ${BEND_GLSL}
      void main(){
        vec2 g = glassToPage(vec2(vUv.x, 1.0 - vUv.y)), uv = vec2(g.x, 1.0 - g.y);
        vec4 c = texture2D(tex, uv);
        vec2 o = (uv - 0.5) * 0.004; c.r = texture2D(tex, uv + o).r; c.b = texture2D(tex, uv - o).b;
        float a = clamp(c.a, 0.0, 1.0);
        gl_FragColor = vec4(c.rgb, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor = vec4(${BG} * (1.0 - a) + gl_FragColor.rgb, 1.0); // the target's colour is already multiplied by its alpha, so a see-through pixel lightens toward the room instead of going dark
      }` }));
  barrel.frustumCulled = false; barrelScene = new THREE.Scene(); barrelScene.add(barrel);

  const pmrem = new THREE.PMREMGenerator(renderer);
  deckScene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; deckScene.environmentIntensity = 0.5;
  deckScene.add(new THREE.HemisphereLight('#d9d4e6', '#111', 0.7));
  const key = new THREE.SpotLight('#fff1dc', 900, 0, 0.6, 0.7, 1.6); key.position.set(-30, 70, 40); deckScene.add(key, key.target);
  const rim = new THREE.SpotLight('#75b4ff', 500, 0, 0.5, 0.8, 1.6); rim.position.set(60, 40, -50); deckScene.add(rim, rim.target);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(400, 260), new THREE.MeshStandardMaterial({ color:'#f8fbfe', roughness:.9 }));
  table.rotation.x = -Math.PI/2; table.position.y = -1.19; table.visible = false; deckScene.add(table); // the tone-mapped table reads grey against the paper, so the deck stands on the page itself
}

async function loadModel(loader, name){
  return loader.loadAsync('/assets/models/' + name);
}
function fontsReady(){ return Promise.race([Promise.all(['500 40px "IBM Plex Sans"','40px "Permanent Marker"'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 2500))]); }

function stickerTexture(p){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 290; const x = c.getContext('2d');
  x.fillStyle = '#ece2c6'; x.fillRect(0,0,1024,290);
  x.fillStyle = 'rgba(0,0,0,.08)'; for (let i=0;i<1024;i+=6){ x.fillRect(i, 0, 3, Math.random()*8); x.fillRect(i, 290-Math.random()*8, 3, 8); }
  x.fillStyle = p.color; x.beginPath(); x.arc(70,145,34,0,Math.PI*2); x.fill();
  x.fillStyle = '#1d1622'; x.textBaseline = 'middle';
  const lines = (p.short || p.label).split('\n'); const size = lines.length > 1 ? 92 : 150;
  x.font = `${size}px "Permanent Marker", cursive`;
  lines.forEach((l,i) => x.fillText(l, 130, 145 + (i - (lines.length-1)/2) * size * 1.02, 860));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function makeStick(src, p){
  const model = src.clone(true);
  model.traverse(o => { if (o.isMesh){ o.material = o.material.clone(); o.userData.stick = p.id; } });
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.38), new THREE.MeshStandardMaterial({ map: stickerTexture(p), roughness:.9 }));
  sticker.rotation.x = -Math.PI/2; sticker.position.set(0.3, 0.515, 0); sticker.userData.stick = p.id; model.add(sticker);
  const g = new THREE.Group(); g.add(model); return g;
}
// upright, plug down, sticker facing the viewer
// lying flat, sticker facing the viewer (the first stick starts like this)
const flipQ = new THREE.Quaternion(), X_AXIS = new THREE.Vector3(1, 0, 0);
const FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2, 0, 0));
const UPRIGHT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI/2, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI/2)));

if (renderer){
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  Promise.all([loadModel(loader, 'cdj.glb'), loadModel(loader, 'usb.glb'), fontsReady()]).then(([c, u]) => {
    // home sticks: centre each on the body, stand them up
    PROJECTS.forEach((p, i) => {
      const s = makeStick(u.scene, p); s.children[0].position.x = 0.76; // centre the stick on its length
      // the middle stick starts as Luca's own stick: his name is on the back, and it turns over to the project once the three line up
      if (i === 1){ const back = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 1.38), new THREE.MeshStandardMaterial({ map: stickerTexture({ color:'#0462d3', label:'Luca Maiolo' }), roughness:.9 }));
        back.rotation.x = Math.PI/2; back.position.set(0.3, -0.515, 0); s.children[0].add(back); }
      const spin = new THREE.Group(); spin.add(s); s.quaternion.copy(UPRIGHT);
      homeScene.add(spin); homeSticks.push({ p, spin, stick: s, el: null });
    });
    // deck
    consoleRoot = c.scene; consoleRoot.scale.setScalar(CDJ_SCALE); consoleRoot.position.y = -1.19; deckScene.add(consoleRoot); // stands on the floor the sticks lie on
    consoleRoot.traverse(o => { if (o.isMesh && o.name === 'console_screen') screenMesh = o; });
    setupScreen();
    const hit = new THREE.Raycaster(new THREE.Vector3(SLOT.x, 40, SLOT.z), new THREE.Vector3(0,-1,0)).intersectObject(consoleRoot, true)[0]; if (hit) surfaceY = SLOT.y = hit.point.y;
    buildDeckSticks(u.scene);
    const bb = new THREE.Box3().setFromObject(consoleRoot), mid = (bb.min.x + bb.max.x)/2; deckTop = bb.max.y;
    for (const k of ['wide', 'wideN']){ shots[k].pos.x = shots[k].look.x = mid; }
    for (const k of ['holo', 'holoN']){ shots[k].pos.x = shots[k].look.x = SCR.cx; }
    cam.pos.copy(shots.wide.pos); cam.look.copy(shots.wide.look);
    // focus on the CDJ's own screen, wherever the model puts it
    const scz = (SCR.z0 + SCR.z1)/2, scy = (SCR.yb + SCR.yf)/2;
    const fx = (SCR.cx + SLOT.x) / 2; // between the screen and the port, so the plugged-in stick stays in frame
    shots.focus.pos.set(fx, scy + 40, scz + 50); shots.focus.look.set(fx, scy, scz);
    shots.focusN.pos.set(SCR.cx, scy + 40, scz + 48); shots.focusN.look.set(SCR.cx, scy, scz);
    buildBeam(); beam.position.set(SCR.cx, scy - 2, scz);
    modelsReady = true; deckReady = true; buildLocks(); resize(); route();
  }).catch(err => { console.error(err); modelsReady = true; toast('The 3D models did not load'); });
}

/* ---------- home: lock-on labels ---------- */
function buildLocks(){
  homeSticks.forEach(s => { s.el = document.querySelector(`[data-lock="${s.p.id}"]`); });
}

/* ---------- deck ---------- */
const STICK_SCALE = 1.4, PLUG = 2.46 * STICK_SCALE, SINK = 0.9 * STICK_SCALE; // SINK: how far it goes into the port, about the length of the metal plug
function buildDeckSticks(src){
  const homes = [ [-22, 36, -0.10], [1, 38, 0.06], [24, 36, 0.12] ]; // just in front of the CDJ's front edge (z 29)
  PROJECTS.forEach((p, i) => {
    const g = makeStick(src, p); g.scale.setScalar(STICK_SCALE);
    const [hx, hz, yaw] = homes[i];
    const home = { pos: new THREE.Vector3(hx, -1.19 + 0.44*STICK_SCALE, hz), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)) };
    g.position.copy(home.pos); g.quaternion.copy(home.quat); deckScene.add(g);
    deckSticks.push({ p, group: g, home, hover: 0, atHome: true });
  });
  document.querySelectorAll('#crateList [data-pick]').forEach(b => on(b, 'click', () => toggle(b.dataset.pick)));
}
function buildBeam(){
  // the hologram projector: a cone of blue light rising off the CDJ's screen while the card is out.
  // It is drawn as thin horizontal streaks, deep blue to cyan; where a streak is dark it is see-through, so on the
  // white page the cone reads as light, never as a dark shape. Normal alpha blending, not additive (additive needs a dark room).
  const geo = new THREE.CylinderGeometry(24, 9, 30, 48, 1, true); geo.translate(0, 15, 0); // flares wider than the card, so its edges glow past it
  const mat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide,
    uniforms:{ k:{ value:0 } },
    vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform float k; varying vec2 vUv;
      float hash(float n){ return fract(sin(n) * 43758.5453); }
      void main(){
        float y = vUv.y;
        float b = (0.7 * hash(floor(y * 90.0)) + 0.3 * hash(floor(y * 23.0) + 7.0)) * (0.65 + 0.35 * sin(y * 900.0)); // streaks, then fine scanlines
        b = smoothstep(0.15, 0.9, b); // push the dark gaps to clear and the bright lines to full
        vec3 col = mix(vec3(0.0, 0.22, 0.9), vec3(0.3, 0.9, 1.0), b);
        float fade = pow(1.0 - y, 0.6) * smoothstep(0.0, 0.06, y); // brightest at the screen, thinning out toward the card
        gl_FragColor = vec4(col, min(1.0, (0.3 + 0.7 * b) * fade * k * 1.1)); // the blue between streaks keeps a tint; only the darkest gaps go clear
      }` });
  beam = new THREE.Mesh(geo, mat); beam.position.set(0.15, 6.2, -14.2); beam.rotation.x = -0.32; deckScene.add(beam);
}
const tweens = [];
function tween(dur, fn){ return new Promise(res => { if (reduce){ fn(1); return res(); } tweens.push({ t0: clock.getElapsedTime(), dur, fn, res }); }); }
function stepTweens(now){ for (let i=tweens.length-1;i>=0;i--){ const tw = tweens[i]; const k = Math.min(1,(now-tw.t0)/tw.dur); tw.fn(k); if (k>=1){ tweens.splice(i,1); tw.res(); } } }
let deckGen = 0;
function resetDeck(){
  deckGen++; holoA = 0; tweens.splice(0).forEach(tw => tw.res()); busy = false; loadedId = null; pending = null; screenMode = 'idle'; hovered = null; deckHot = false;
  deckSticks.forEach(s => { s.group.position.copy(s.home.pos); s.group.quaternion.copy(s.home.quat); s.atHome = true; s.hover = 0; });
  const w = narrow ? shots.wideN : shots.wide; cam.pos.copy(w.pos); cam.look.copy(w.look);
  if (deckReady) syncUI();
}
async function insert(s){
  const gen = deckGen; s.atHome = false; const g = s.group, p0 = g.position.clone(), q0 = g.quaternion.clone(); const above = new THREE.Vector3(SLOT.x, surfaceY + PLUG + 9, SLOT.z);
  await tween(1.1, k => { const e = ease(k); g.position.copy(overDeck(p0, above, e)); g.quaternion.slerpQuaternions(q0, UPRIGHT, Math.min(1, e*1.4)); });
  if (gen !== deckGen) return;
  await tween(0.45, k => { g.position.set(SLOT.x, surfaceY + PLUG + 9 - (9 + SINK)*k*k, SLOT.z); });
  if (gen !== deckGen) return;
  await tween(0.12, k => { g.position.y = surfaceY + PLUG - SINK + Math.sin(k*Math.PI)*0.25; });
}
async function removeStick(s){
  const gen = deckGen; await liftOut(s); if (gen !== deckGen) return; await flyHome(s);
}
function liftOut(s){ const g = s.group; return tween(0.35, k => { g.position.y = surfaceY + PLUG - SINK + (9 + SINK)*ease(k); }); }
// a stick's path between the floor and the port: up clear of the CDJ first, across, then down, so it never passes through the player
function overDeck(from, to, e){
  const cruise = Math.max(from.y, to.y, deckTop + PLUG + 3);
  const y = THREE.MathUtils.lerp(THREE.MathUtils.lerp(from.y, cruise, ease(smooth(0, 0.3, e))), to.y, ease(smooth(0.72, 1, e)));
  return from.clone().lerp(to, ease(smooth(0.25, 0.75, e))).setY(y); // across only once it is up
}
async function flyHome(s){
  const g = s.group;
  const p0 = g.position.clone(), q0 = g.quaternion.clone();
  await tween(0.9, k => { const e = ease(k); g.position.copy(overDeck(p0, s.home.pos, e)); g.quaternion.slerpQuaternions(q0, s.home.quat, e); });
  s.atHome = true;
}
async function toggle(id){
  if (busy || !deckReady) return; busy = true; const gen = deckGen;
  try{
    const cur = deckSticks.find(s => s.p.id === loadedId);
    const next = deckSticks.find(x => x.p.id === id);
    if (cur && cur.p.id === id){
      // eject only
      screenMode = 'eject'; if (holoA > 0.02 && !reduce) await new Promise(r => setTimeout(r, 450)); if (gen !== deckGen) return;
      await removeStick(cur); if (gen !== deckGen) return; loadedId = null; screenMode = 'idle'; syncUI(); setHash('projects'); return;
    }
    if (cur){
      // swap: the old stick pops out and flies home while the new one is already on its way in
      pending = id; screenMode = 'eject'; syncUI();
      if (holoA > 0.02 && !reduce) await new Promise(r => setTimeout(r, 300)); if (gen !== deckGen) return;
      await liftOut(cur); if (gen !== deckGen) return;
      loadedId = null; flyHome(cur); await insert(next); if (gen !== deckGen) return;
    } else { pending = id; syncUI(); await insert(next); if (gen !== deckGen) return; }
    pending = null; loadedId = id; loadT = clock.getElapsedTime(); screenMode = 'loading'; syncUI(); setHash(id);
  } finally { if (gen === deckGen) busy = false; }
}
function setHash(h){ try{ history.replaceState(null, '', '#' + h); }catch(e){} }
function syncUI(){
  PROJECTS.forEach(p => { const b = $('#pick-'+p.id); b.setAttribute('aria-pressed', String(p.id === loadedId || p.id === pending)); b.querySelector('.st').textContent = p.id === pending ? 'Loading' : p.id === loadedId ? 'Eject' : 'Load'; });
  const p = PROJECTS.find(x => x.id === loadedId), h = $('#holo'), q = PROJECTS.find(x => x.id === pending);
  $('#dsSlot').textContent = q ? 'Loading ' + q.tag : p ? p.tag : 'Nothing yet'; $('#dsSlot').classList.toggle('hot', !!(p || q));
  $('#dsType').textContent = p ? p.made : '--'; $('#dsStack').textContent = p ? p.stack : '--'; $('#dsYear').textContent = p ? p.year : '--';
  $('#pvhint').textContent = q ? 'Loading ' + q.tag : p ? 'Opening details' : 'Pick a USB to load it';
  h.querySelectorAll('[data-project]').forEach(card => { card.hidden = !p || card.dataset.project !== p.id; });
  holoSize = null; needsRender = true;
}

/* deck screen */
function setupScreen(){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 576; screenCtx = c.getContext('2d');
  screenTex = new THREE.CanvasTexture(c); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
  consoleRoot.updateMatrixWorld(true);
  const pos = screenMesh.geometry.attributes.position, v = new THREE.Vector3(), w = [];
  for (let i=0;i<pos.count;i++){ v.fromBufferAttribute(pos, i).applyMatrix4(screenMesh.matrixWorld); w.push(v.clone()); }
  const xs = w.map(q=>q.x), zs = w.map(q=>q.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const yAt = z => { const near = w.filter(q => Math.abs(q.z - z) < (z1 - z0)*0.05); return near.reduce((a, q) => a + q.y, 0) / near.length + 0.05; };
  SCR = { x0, x1, z0, z1, yb: yAt(z0), yf: yAt(z1), cx: (x0 + x1)/2 };
  screenMesh.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(w.flatMap(q => [(q.x-x0)/(x1-x0), (z1-q.z)/(z1-z0)]), 2));
  screenMesh.material = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-8 });
}
function wave(seed, n){ let h = 0; for (const ch of seed) h = (h*31 + ch.charCodeAt(0)) >>> 0; const out = [];
  for (let i=0;i<n;i++){ h = (h*1664525 + 1013904223) >>> 0; out.push(Math.max(.06, ((h>>>8)/16777216) * (0.35 + 0.65*Math.abs(Math.sin(i/37 + seed.length))))); } return out; }
const waves = {}; PROJECTS.forEach(p => waves[p.id] = wave(p.label, 900));
function drawScreen(now, holoK){
  const x = screenCtx, W = 1024, H = 576, F = '"IBM Plex Sans", sans-serif';
  x.fillStyle = '#0b0a0c'; x.fillRect(0,0,W,H); x.textAlign = 'left';
  x.fillStyle = '#1b1a1d'; x.fillRect(0,0,W,52); x.font = `600 26px ${F}`; x.fillStyle = '#9a96a0'; x.fillText('USB 1', 22, 35); x.textAlign = 'right'; x.fillText('Luca Maiolo', W-22, 35); x.textAlign = 'left';
  const p = PROJECTS.find(q => q.id === loadedId);
  if (!p || screenMode === 'idle' || screenMode === 'eject'){
    x.textAlign = 'center'; x.fillStyle = '#ecebee'; x.font = `700 64px ${F}`; const nx = PROJECTS.find(q => q.id === pending); x.fillText(nx ? 'Loading ' + nx.label : screenMode === 'eject' ? 'Ejecting' : 'No USB', W/2, 270, W-80);
    x.font = `500 32px ${F}`; x.fillStyle = '#9a96a0'; x.fillText('Insert a USB to load a project', W/2, 322);
    for (let i=0;i<24;i++){ const v = (Math.sin(now*2.2 + i*.55)+1)/2; x.fillStyle = i<19 ? '#d8d6d0' : '#75b4ff'; x.globalAlpha = .2 + v*.5; x.fillRect(W/2 - 168 + i*14, 400, 10, 26); }
    x.globalAlpha = 1;
  } else if (screenMode === 'loading'){
    const k = Math.min(1, (now-loadT)/0.9); x.textAlign = 'center'; x.fillStyle = '#ecebee'; x.font = `700 48px ${F}`; x.fillText('Loading ' + p.label, W/2, 270, W-80);
    x.fillStyle = '#2a292d'; x.fillRect(212, 310, 600, 14); x.fillStyle = '#75b4ff'; x.fillRect(212, 310, 600*k, 14);
  } else {
    x.fillStyle = p.color; x.fillRect(22, 74, 10, 110);
    x.fillStyle = '#f3f2f5'; x.font = `700 78px ${F}`; x.fillText(p.label, 50, 138, W-80);
    x.fillStyle = '#a3a0a8'; x.font = `500 38px ${F}`; x.fillText(p.kind + ', built with ' + p.stack, 50, 182, W-80);
    // short summary on the screen itself
    x.fillStyle = '#d9d7dd'; x.font = `500 30px ${F}`;
    wrap(x, p.what, 50, 246, W-100, 36, 3);
    const wy = 450, wh = 96, data = waves[p.id], off = ((now - loadT) * 60) | 0;
    x.fillStyle = '#151417'; x.fillRect(0, wy-62, W, 124);
    for (let i=0;i<W/4;i++){ const v = data[(i + off) % data.length]; x.fillStyle = i < W/8 ? '#75b4ff' : '#6f6c75'; x.fillRect(i*4, wy - v*wh/2, 3, v*wh); }
    x.fillStyle = '#ffffff'; x.fillRect(W/2-1, wy-62, 3, 124);
    x.fillStyle = holoK > .05 ? '#75b4ff' : '#9a96a0'; x.font = `600 26px ${F}`; x.textAlign = 'right';
    x.fillText(holoK > .05 ? 'Details above' : 'Opening details', W-22, 556);
  }
  screenTex.needsUpdate = true;
}
function wrap(x, text, X, Y, maxW, lh, maxLines){ const words = text.split(' '); let line = '', n = 0;
  for (const w of words){ const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line){ x.fillText(n === maxLines-1 ? line + '…' : line, X, Y + n*lh); if (++n >= maxLines) return; line = w; } else line = t; }
  if (line) x.fillText(line, X, Y + n*lh); }

/* ---------- sizes and cameras ---------- */
let narrow = false;
function resize(){
  if (!renderer) return; const w = innerWidth, h = innerHeight; renderer.setPixelRatio(DPR_STEPS[dprStep]); renderer.setSize(w, h, false); narrow = w < 860;
  rtScene.setSize(renderer.domElement.width, renderer.domElement.height);
  barrel.material.uniforms.curve.value = curved ? 1 : 0;
  homeCam.aspect = deckCam.aspect = w/h; homeCam.updateProjectionMatrix(); deckCam.updateProjectionMatrix();
  holoSize = null; needsRender = true;
}
const shots = {
  wide:  { pos: new THREE.Vector3(0, 78, 128), look: new THREE.Vector3(0, 8, 14) },
  focus: { pos: new THREE.Vector3(14, 40, 30), look: new THREE.Vector3(14, 5, -14) },
  holo:  { pos: new THREE.Vector3(0, 44, 70), look: new THREE.Vector3(0, 32, -16) },
  wideN: { pos: new THREE.Vector3(0, 170, 280), look: new THREE.Vector3(0, 26, 18) }, // far enough that the outer sticks fit a phone, aimed high so the CDJ clears the crate window
  focusN:{ pos: new THREE.Vector3(15, 52, 40), look: new THREE.Vector3(15, 4, -14) },
  holoN: { pos: new THREE.Vector3(0, 60, 96), look: new THREE.Vector3(0, 36, -16) },
};
const cam = { pos: shots.wide.pos.clone(), look: shots.wide.look.clone() };

/* ---------- picking on the deck ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hovered = null, stickMeshes = null;
function stickAt(e){
  ptr.set(e.clientX/innerWidth*2 - 1, 1 - e.clientY/innerHeight*2); ray.setFromCamera(ptr, deckCam);
  if (!stickMeshes){ stickMeshes = []; deckSticks.forEach(s => s.group.traverse(o => { if (o.isMesh) stickMeshes.push(o); })); }
  const hit = ray.intersectObjects(stickMeshes, false)[0]; return hit ? deckSticks.find(s => s.p.id === hit.object.userData.stick) : null;
}
const isBackdrop = el => !el || el === document.body || el === SC || el === screenEl || el.id === 'scene' || el.classList.contains('pv');
// called from handlePointer with the element already found under the (bent) pointer
function deckPointer(e, under){ if (view !== 'projects' || !deckReady) return;
  if (e.pointerType !== 'mouse' || !isBackdrop(under)){ hovered = null; deckHot = false; return; }
  hovered = stickAt({ clientX:pageX, clientY:pageY }); deckHot = !!hovered; }
// click a stick to load or eject it; click anywhere else on the table while the hologram is out to eject
on(window, 'click', e => { if (view !== 'projects' || !isBackdrop(e.target)) return; const s = stickAt(e);
  if (s) toggle(s.p.id); else if (loadedId && !busy && holoA > 0.5) toggle(loadedId); });

// CSS matrix3d that maps a w x h box onto any four corners (TL, TR, BR, BL)
function quadMatrix(w, h, q){
  const src = [[0,0],[w,0],[w,h],[0,h]], A = [], B = [];
  for (let i=0;i<4;i++){ const [x, y] = src[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u*x, -u*y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v*x, -v*y]); B.push(v); }
  for (let i=0;i<8;i++){ let m = i; for (let r=i+1;r<8;r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]];
    for (let r=0;r<8;r++){ if (r === i) continue; const f = A[r][i]/A[i][i]; for (let c=i;c<8;c++) A[r][c] -= f*A[i][c]; B[r] -= f*B[i]; } }
  const H = B.map((b, i) => b/A[i][i]);
  return `matrix3d(${H[0]},${H[3]},0,${H[6]},${H[1]},${H[4]},0,${H[7]},0,0,1,0,${H[2]},${H[5]},0,1)`;
}
const toScreenPx = (x, y, z) => { tmp.set(x, y, z).project(deckCam); return [(tmp.x*.5+.5)*innerWidth, (-tmp.y*.5+.5)*innerHeight]; };

/* ---------- loop ----------
   The loop wakes every display frame but only draws when something on screen changed:
   full speed while you scroll, a stick flies, the camera glides or the hologram unfolds;
   30 fps for the slow idle motion (the bobbing sticks, the deck's little screen); a few frames
   a second behind the boot screen; once for pages with no 3D. A background tab stops it entirely. */
const tmp = new THREE.Vector3(), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
const IDLE_MS = reduce ? 250 : 1000/30 - 2, BOOT_MS = 250;
let last = performance.now(), lastDraw = 0, lastSp = -1, lastOffY = '0', lastHoloA = -1, lastScreenDraw = -1, drewLast = false, drawnView = '';
let lastTop = -1, lean = 0; // home scroll speed, for the sticks' lean
let needsRender = true, holoSize = null, holoShown = false;
const stage1 = $('#stage1'), stage2 = $('#stage2'), track = document.querySelector('.track');
const els = { projects: $('#projects'), holo: $('#holo'), hint: $('#pvhint'), crate: document.querySelector('.crate'), deckstat: $('#deckstat'), pvtitle: $('#pvtitle'), cta: document.querySelector('.ch2 .cta') };
let ctaUp = false; // the Load projects button rises once the middle stick has turned over
// only touch the DOM when a value really changes: every style write under the bent glass makes the browser redo the bend
const styleCache = new WeakMap();
function setStyle(el, prop, v){ let c = styleCache.get(el); if (!c) styleCache.set(el, c = {}); if (c[prop] !== v){ c[prop] = v; el.style[prop] = v; } }

// if drawing keeps taking longer than a frame, step the 3D resolution down a notch
const samples = []; let watchFrom = 0;
function watchSpeed(now, ms){
  if (!drewLast || revealStart < 0 || now - revealStart < 3000 || now < watchFrom || dprStep >= DPR_STEPS.length - 1) return;
  samples.push(Math.min(ms, 100)); if (samples.length < 12 || samples.reduce((a, b) => a + b, 0) < 1500) return;
  const avg = samples.reduce((a, b) => a + b, 0) / samples.length; samples.length = 0;
  if (avg > 26){ dprStep++; resize(); watchFrom = now + 2000; }
}

function frame(now){
  rafId = requestAnimationFrame(frame);
  lenis.raf(now); // move the scroll first, so this frame draws the 3D at the new position
  const t = clock.getElapsedTime(), hadTweens = tweens.length > 0; stepTweens(t);
  const rawDt = Math.min(0.25, (now - last)/1000); watchSpeed(now, now - last); last = now; drewLast = false;
  const grow = revealStart < 0 ? 0 : reduce ? 1 : 1 - Math.pow(1 - clamp01((now - revealStart)/900), 3);
  const growing = revealStart >= 0 && grow < 1;
  if (view !== drawnView){ needsRender = true; watchFrom = now + 2000; }
  const since = now - lastDraw;
  // behind the boot screen: a few frames a second, just enough to have everything compiled when it opens
  if (bootCovers && since < BOOT_MS) return;

  if (view === 'home' && homeSticks.length){
    const top = SC.scrollTop;
    // phones: the sticks are drawn into the empty .stage boxes, never under a window. The first stick rides in the
    // stage under the name and scrolls away with it; then the second stage (pinned while you scroll its track)
    // brings it back and the story plays out there, its progress read from the track instead of the whole page
    let sp, offY = 0;
    if (narrow && stage1.offsetHeight){
      const r1 = stage1.getBoundingClientRect(), r2 = stage2.getBoundingClientRect(), tr = track.getBoundingClientRect();
      sp = clamp01(-tr.top / Math.max(1, tr.height - r2.height));
      offY = r1.bottom > 0 ? r1.top + r1.height/2 - innerHeight/2 : r2.top; // pinned: the framing the lineup was tuned for
      offY = Math.round(offY);
    } else sp = clamp01(top / Math.max(1, SC.scrollHeight - SC.clientHeight));
    const offKey = offY + '|' + innerWidth + 'x' + innerHeight;
    if (offKey !== lastOffY){ lastOffY = offKey; if (offY) homeCam.setViewOffset(innerWidth, innerHeight, 0, -offY, innerWidth, innerHeight); else homeCam.clearViewOffset(); needsRender = true; }
    // scroll speed (px per 60 fps frame, from any input: wheel, trackpad, touch, keys), eased so the sticks lean
    // into a fast scroll and swing back upright when it stops
    const vNow = lastTop < 0 || reduce ? 0 : (top - lastTop) / Math.max(rawDt*60, 0.5); lastTop = top;
    lean += (Math.max(-1, Math.min(1, vNow/45)) - lean) * (1 - Math.pow(0.86, rawDt*60));
    if (Math.abs(lean) < 0.001) lean = 0;
    if (!(needsRender || growing || sp !== lastSp || lean !== 0) && since < IDLE_MS) return;
    lastSp = sp;
    // 0 to .3: one stick. .3 to .7: the others slide out. after .7: lock-on labels.
    const split = ease(smooth(0.18, 0.62, sp)), labels = smooth(0.55, 0.8, sp), flip = ease(smooth(0.6, 0.74, sp));
    const spread = narrow ? 3.1 : 6.2, d = narrow ? 34 * Math.max(1, innerHeight / innerWidth / 1.78) : 19; // tall phones: back off so the flat stick still fits the width // start close so the one stick fills the first screen
    // at the end the three sticks, their labels and the Load button all have to fit between the pinned panels,
    // so on short windows the camera backs off until they do
    const band = Math.max(150, innerHeight - (narrow ? 300 : 360)), fit = 9.6 / (2 * Math.min(0.62, band/innerHeight) * Math.tan(THREE.MathUtils.degToRad(14)));
    // the camera pulls back further as the sticks split, so the three stay clear of the windows
    const camZ = d + split*(narrow ? 6 : 21), camEnd = Math.max(camZ, fit);
    homeCam.position.set(0, 2.5 + split*1.2, camZ + (camEnd - camZ)*labels); homeCam.lookAt(0, split*0.4 - labels*(narrow ? 2.6 : 1.4), 0);
    const locks = [];
    homeSticks.forEach((s, i) => {
      const off = (i - 1) * spread * split;
      // no spin, so the stickers always face you: each stick bobs slowly up and down, a little out of step
      const bob = reduce ? 0 : Math.sin(now/1000 * 1.6 + i * 1.3) * 0.22;
      // scrolling down tips the tops back and fans the outer two apart a little; scrolling up the other way
      s.spin.position.set(off, bob - lean*0.35, i === 1 ? 0 : -1.5*split);
      s.spin.rotation.set(-lean*0.32, 0, lean*0.14*(1 - i) + lean*0.05);
      // the first stick lies flat on the opening screen and turns upright as the others slide out, to match them
      // ...showing "Luca Maiolo" until the three are lined up, then it turns over to show very-very-very-safe
      if (i === 1) s.stick.quaternion.slerpQuaternions(FLAT, UPRIGHT, split).multiply(flipQ.setFromAxisAngle(X_AXIS, Math.PI * (1 - flip)));
      s.spin.visible = i === 1 || split > 0.01;
      s.spin.scale.setScalar(i === 1 ? 1 : Math.max(0.001, split));
      if (s.el){ tmp.set(off, -3.9, s.spin.position.z).project(homeCam); const x = (tmp.x*.5+.5)*innerWidth, y = (-tmp.y*.5+.5)*innerHeight;
        tmp.set(off, 4.2, s.spin.position.z).project(homeCam);
        locks.push({ el: s.el, x, y, yt: (-tmp.y*.5+.5)*innerHeight }); }
    });
    // all three brackets share one top and bottom line, so the labels sit level
    if (locks.length){
      const y = Math.max(...locks.map(l => l.y)), yt = Math.min(...locks.map(l => l.yt));
      const bw = Math.min(130, (spread*0.55/ (homeCam.position.z*0.5)) * innerHeight * 0.9);
      locks.forEach(l => { setStyle(l.el, 'transform', `translate(${l.x.toFixed(1)}px, ${(y + 8).toFixed(1)}px) translate(-50%, 0)`); setStyle(l.el, 'opacity', labels.toFixed(3));
        const box = l.el._box || (l.el._box = l.el.querySelector('.box'));
        setStyle(box, 'width', bw.toFixed(1) + 'px'); setStyle(box, 'height', (y - yt + 12).toFixed(1) + 'px'); setStyle(box, 'top', (yt - y - 14).toFixed(1) + 'px'); });
    }
    setScan(1 + (split > 0.2) + (split > 0.6) + (split > 0.95) + (labels > 0.5) + (labels > 0.95));
    if ((flip > 0.5) !== ctaUp){ ctaUp = flip > 0.5; els.cta.classList.toggle('up', ctaUp); } // a class, not a per-frame style, so the glass bend is redone only on the change
    // the sticks are drawn as plain 3D now (no dot-matrix dither), through the same bend pass as the deck
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.2 + 0.8*grow;
    renderer.setRenderTarget(rtScene); renderer.clear(); renderer.render(homeScene, homeCam);
    renderer.setRenderTarget(null); renderer.render(barrelScene, postCam);
  } else if ((view === 'soon' || PAGES[view]) && renderer){
    // nothing moves here: wipe the canvas once and stop. (Clearing the multisampled buffer and redrawing it
    // left the last page's 3D on screen: a bare clear never resolves into the texture the tube samples.)
    if (!needsRender) return;
    renderer.setRenderTarget(null); renderer.clear();
  } else if (view === 'projects' && consoleRoot){
    // the hologram lifts off by itself a moment after the track starts playing
    if (screenMode === 'loading' && t - loadT > 0.9) screenMode = 'playing';
    const wantHolo = loadedId && screenMode === 'playing' && t - loadT > 1.3 ? 1 : 0;
    holoA = reduce ? wantHolo : clamp01(holoA + (wantHolo ? rawDt/1.2 : -rawDt/0.55));
    const holoK = ease(holoA);
    const base = loadedId && screenMode !== 'eject' ? (narrow ? shots.focusN : shots.focus) : (narrow ? shots.wideN : shots.wide);
    const hs = narrow ? shots.holoN : shots.holo;
    wantPos.copy(base.pos).lerp(hs.pos, holoK); wantLook.copy(base.look).lerp(hs.look, holoK);
    const camMoving = cam.pos.distanceToSquared(wantPos) > 1e-4 || cam.look.distanceToSquared(wantLook) > 1e-4;
    // same glide speed at any frame rate (it used to crawl on slow machines)
    const glide = reduce ? 1 : 1 - Math.pow(0.94, rawDt*60), settle = 1 - Math.pow(0.85, rawDt*60);
    cam.pos.lerp(wantPos, glide); cam.look.lerp(wantLook, glide);
    deckCam.position.copy(cam.pos); deckCam.lookAt(cam.look);
    let hoverMoving = false;
    deckSticks.forEach(s => { const want = (s === hovered && s.p.id !== loadedId && !busy) ? 1 : 0; if (Math.abs(want - s.hover) > 0.002) hoverMoving = true;
      s.hover += (want - s.hover)*settle; if (s.atHome) s.group.position.y = s.home.pos.y + s.hover*1.2; });
    const holoMoving = holoA !== lastHoloA; lastHoloA = holoA;
    if (!(needsRender || growing || hadTweens || camMoving || hoverMoving || holoMoving) && since < IDLE_MS) return;
    beam.material.uniforms.k.value = holoK; beam.visible = holoK > 0.01;
    // the deck's own screen is a canvas texture: redraw and re-upload it at most 30 times a second
    if (needsRender || t - lastScreenDraw > 1/31){ drawScreen(t, holoK); lastScreenDraw = t; }
    // hologram: starts exactly on the deck screen's four corners, then unfolds to a flat panel in the middle
    const h = els.holo;
    if (holoK > 0 || holoShown){
      if (!holoSize) holoSize = [h.offsetWidth, h.offsetHeight];
      const [hw, hh] = holoSize;
      // the deck screen's corners as they appear on the bent glass
      const from = [toScreenPx(SCR.x0, SCR.yb, SCR.z0), toScreenPx(SCR.x1, SCR.yb, SCR.z0), toScreenPx(SCR.x1, SCR.yf, SCR.z1), toScreenPx(SCR.x0, SCR.yf, SCR.z1)].map(([x, y]) => toGlass(x, y));
      // final spot: centred over the screen, its bottom edge floating just above the screen's top edge
      const topY = Math.min(from[0][1], from[1][1]), midX = (from[0][0] + from[1][0])/2;
      const L = Math.max(16, Math.min(innerWidth - 16 - hw, midX - hw/2)), T = Math.max(20, Math.min(topY - hh - 18, innerHeight - 70 - hh));
      const to = [[L, T], [L + hw, T], [L + hw, T + hh], [L, T + hh]];
      if (holoK > 0) setStyle(h, 'transform', quadMatrix(hw, hh, from.map((a, i) => [a[0] + (to[i][0] - a[0])*holoK, a[1] + (to[i][1] - a[1])*holoK])));
      holoShown = holoK > 0;
    }
    const flick = holoK > 0 && holoK < 1 && !reduce ? (Math.random() < 0.12 ? 0.6 : 1) : 1;
    setStyle(h, 'opacity', String(Math.min(1, holoK*2.5) * flick)); h.classList.toggle('on', holoK > 0.9);
    els.projects.classList.toggle('holo-out', holoK > 0.1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = (0.2 + 0.85*grow) * (1 - 0.15*holoK); // on light paper a deep dim reads as a grey band, so the deck only steps back a little
    renderer.setRenderTarget(rtScene); renderer.clear(); renderer.render(deckScene, deckCam);
    renderer.setRenderTarget(null); renderer.render(barrelScene, postCam);
  } else return;
  needsRender = false; lastDraw = now; drewLast = true; drawnView = view;
}

/* ---------- start ---------- */
// the script in <head> already decided: .booting means this is the visitor's first load of the session
if (root.classList.contains('booting')) boot(); else { revealStart = performance.now(); }
route();
if (renderer){ resize(); rafId = requestAnimationFrame(frame); }
else { (function scrollLoop(now){ lenis.raf(now); rafId = requestAnimationFrame(scrollLoop); })(performance.now()); }

document.querySelectorAll('#holo [data-eject]').forEach(b => on(b, 'click', () => toggle(loadedId)));

return function stopLmos(){
  lifetime.abort();
  timers.forEach(clearInterval);
  cancelAnimationFrame(rafId);
  lenis.destroy();
  if (renderer) renderer.dispose();
};
}
