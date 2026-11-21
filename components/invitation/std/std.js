// Modèles « Save the date » (16 nov. 2026, demandés par Glad) : un produit à part, assorti à une invitation (même identité,
// autre ouverture). Version courte : ouverture → date mise en scène (moment fort) → photo → compte à rebours → lieu
// s'il est connu → « L'invitation arrive bientôt » + agenda. Pas de réponse, pas de programme.
//   variant "nuit"    : « Nuit dorée » — une carte noir et or posée sur la table de fête se retourne, la date se grave en or.
//   variant "domaine" : « Le domaine » — une étiquette de lin nouée d'un ruban, sur le mur ivoire, se retourne.
//   Les autres collections (21 nov. 2026, planche docs/maquettes/save-the-date-mariages.*, choix de Glad) ont chacune leur module
//   d'ouverture dans ce dossier (cygnes, jardin, appel, origami, velours, dot) : voir OPENINGS et le contrat en tête de cygnes.js.
// Même contrat que les autres moteurs : mountStd(root, data, opts) → { replay, destroy } ; options skipIntro / noGate / music.
import { esc, dateParts } from "../engine";
import { inviteDict } from "../../../lib/i18n/invite";
import { createMusic, fxLevel } from "../music";
import cygnes from "./cygnes";
import jardin from "./jardin";
import appel from "./appel";
import origami from "./origami";
import velours from "./velours";
import dot from "./dot";

const OPENINGS = { cygnes, jardin, appel, origami, velours, dot };
/** Modèle → variante du moteur. */
export const STD_VARIANTS = { "std-nuit-doree": "nuit", "std-domaine": "domaine", "std-cygnes": "cygnes", "std-jardin": "jardin", "std-appel": "appel", "std-origami": "origami", "std-velours": "velours", "std-dot": "dot" };
const TPL_OF = Object.fromEntries(Object.entries(STD_VARIANTS).map(([k, v]) => [v, k]));

const ICON = {
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>',
};

export function mountStd(root, data, OPTS = {}, variant = "nuit") {
  const D = data, V = TPL_OF[variant] ? variant : "nuit", MOD = OPENINGS[V] || null;
  const STILL = !!OPTS.skipIntro && !!OPTS.noGate; // aperçu de l'éditeur : carte déjà retournée, rien d'animé
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches || STILL;
  document.body.dataset.tpl = TPL_OF[V];
  const T = inviteDict(D.lang), S = T.save;
  const when = dateParts(D.dateISO, D.lang);
  const p1 = esc(D.partner1), p2 = esc(D.partner2);
  const ini = (s) => esc((String(s || "").trim()[0] || "").toUpperCase());
  const photo = typeof D.photoUrl === "string" && D.photoUrl ? D.photoUrl : null;
  let alive = true, timers = [], countI = 0, raf = 0, flipped = false;
  const later = (fn, ms) => { const t = setTimeout(() => alive && fn(), ms); timers.push(t); return t; };
  const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];

  /* ---------- Liens utiles ---------- */
  const start = new Date(D.dateISO), end = new Date(start.getTime() + 10 * 3600e3);
  const gfmt = (d) => isNaN(d) ? "" : d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const venueQ = [D.venue?.name, D.venue?.address].filter(Boolean).join(", ");
  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(T.c.weddingOf(D.partner1, D.partner2))}&dates=${gfmt(start)}/${gfmt(end)}&location=${encodeURIComponent(venueQ)}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueQ)}`;
  const note = esc(String(D.std?.note || "").trim() || S.followText);
  const time = when ? esc(when.full.split(" · ")[1] || "") : "";

  /* ---------- La carte (ou l'étiquette) : dos = monogramme, face = la date ---------- */
  const mono = `<span class="sd-mono">${ini(D.partner1)}<i>&amp;</i>${ini(D.partner2)}</span>`;
  const dateHtml = when ? `<div class="sd-engrave"><b>${esc(when.day)}</b><span>${esc(when.month)}</span><span>${esc(when.year)}</span></div>` : "";
  const back = V === "nuit"
    ? `<div class="sd-face sd-back"><div class="sd-ring">${mono}</div><small>${S.eyebrow}</small></div>`
    : `<div class="sd-face sd-back"><div class="sd-in">${mono}<hr><small>${S.eyebrow}</small></div></div>`;
  const front = `<div class="sd-face sd-front"><div class="sd-in"><small class="sd-k">${S.eyebrow}</small>
      <p class="sd-names">${p1}<i>&amp;</i>${p2}</p>${dateHtml}${time ? `<p class="sd-time">${time}</p>` : ""}</div></div>`;
  const c = { D, T, S, when, p1, p2, ini, esc, mono, dateHtml, time, note, calUrl, mapUrl, venueQ, REDUCE, STILL, later };
  const card = MOD ? MOD.html(c) : V === "nuit"
    ? `<button type="button" class="sd-card" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><span class="sd-flip">${back}${front}</span></button>`
    : `<div class="sd-hang"><button type="button" class="sd-card sd-tag" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><span class="sd-flip">${back}${front}</span></button></div>`;

  const frame = photo ? `<img src="${esc(photo)}" alt="${esc(T.c.photoAlt)}" loading="lazy">` : mono;
  root.innerHTML = `<div class="sd sd-${V}">
    <div class="sd-bg" aria-hidden="true"><i class="sd-bg1"></i><i class="sd-bg2"></i><canvas class="sd-dust"></canvas></div>
    <section class="sd-stage">
      ${card}${V === "domaine" ? '<i class="sd-nailhead" aria-hidden="true"></i>' : ""}
      <p class="sd-hint">${MOD ? MOD.hint(S) : V === "nuit" ? S.hintCard : S.hintTag}</p>
      <p class="sd-cue" aria-hidden="true">${S.scroll}<i></i></p>
    </section>
    <main class="sd-main">
      <section class="sd-sec sd-photo sd-rv"><div class="sd-frame">${frame}</div>${D.intro ? `<p class="sd-intro">${esc(D.intro)}</p>` : ""}</section>
      <section class="sd-sec sd-rv"><small class="sd-k">${S.countEyebrow}</small><h2>${S.countTitle}</h2>
        <div class="sd-count"><span><b data-c="0">0</b><i>${S.days}</i></span><span><b data-c="1">00</b><i>${S.hours}</i></span><span><b data-c="2">00</b><i>${S.min}</i></span><span><b data-c="3">00</b><i>${S.sec}</i></span></div></section>
      ${venueQ ? `<section class="sd-sec sd-rv"><small class="sd-k">${S.where}</small><h2>${esc(D.venue?.name || "")}</h2>${D.venue?.address ? `<p class="sd-note">${esc(D.venue.address)}</p>` : ""}
        <a class="sd-btn ghost" href="${mapUrl}" target="_blank" rel="noopener noreferrer">${ICON.pin}${S.route}</a></section>` : ""}
      <section class="sd-sec sd-follow sd-rv"><small class="sd-k">${S.followEyebrow}</small><h2>${S.followTitle}</h2><p class="sd-note">${note}</p>
        <a class="sd-btn" href="${calUrl}" target="_blank" rel="noopener noreferrer">${ICON.cal}${S.calendar}</a></section>
      <footer class="sd-footer"><p>${p1} <i>&amp;</i> ${p2}</p>${when ? `<p class="sd-footer-date">${esc(when.full)}</p>` : ""}<button type="button" class="sd-replay">${S.replay}</button></footer>
    </main>
    <button type="button" class="sd-snd" aria-label="${S.mute}" hidden>${ICON.sound}</button>
  </div>`;

  const sd = q(".sd"), cardEl = q(".sd-card");
  if (MOD?.bg) { sd.classList.add("sd-col"); sd.style.setProperty("--bgimg", `url(${MOD.bg.img})`); sd.style.setProperty("--bgar", `${MOD.bg.w} / ${MOD.bg.h}`); }
  if (REDUCE) sd.classList.add("sd-still");

  /* ---------- Son : la musique choisie + un carillon au retournement ---------- */
  const music = createMusic(OPTS.music);
  let actx = null, soundOn = true;
  const audio = () => { music.unlock(); try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} };
  // Chaque collection a son propre son de révélation (MOD.chime(son)) ; le carillon reste celui de la Nuit dorée.
  const chime = () => { if (!actx || !soundOn) return; if (typeof MOD?.chime === "function") return MOD.chime({ noise, tone, note: ring });
    const t = actx.currentTime, g0 = 0.12 * fxLevel(OPTS.music);
    (MOD?.chime || (V === "nuit" ? [784, 988, 1175, 1568, 1976] : [659, 784, 988, 1319])).forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), s = t + i * 0.08;
      o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(g0, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.6); o.connect(g).connect(actx.destination); o.start(s); o.stop(s + 1.7); }); };
  // Bruit filtré court (papier, eau, velours, raphia) : durée en s, fréquence centrale, gain relatif ; tone = glissando court.
  const noise = (dur = 0.35, freq = 2400, gain = 0.6, q0 = 0.9, at = 0) => { if (!actx || !soundOn) return; const n = Math.ceil(actx.sampleRate * dur), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), s = actx.currentTime + at; src.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q0;
    g.gain.value = 0.22 * gain * fxLevel(OPTS.music); src.connect(f).connect(g).connect(actx.destination); src.start(s); };
  const tone = (f0, f1, dur = 0.4, gain = 0.5, type = "sine", at = 0) => { if (!actx || !soundOn) return; const o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + dur); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.16 * gain * fxLevel(OPTS.music), s + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur); o.connect(g).connect(actx.destination); o.start(s); o.stop(s + dur + 0.05); };
  // Note tenue qui s'éteint lentement (harpe, boîte à musique, verre, tambour) : f en Hz, at en s.
  const ring = (f, at = 0, dur = 1.4, gain = 0.5, type = "sine") => { if (!actx || !soundOn) return; const o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.14 * gain * fxLevel(OPTS.music), s + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur); o.connect(g).connect(actx.destination); o.start(s); o.stop(s + dur + 0.05); };
  const snd = q(".sd-snd");
  snd.addEventListener("click", () => { soundOn = !soundOn; snd.innerHTML = soundOn ? ICON.sound : ICON.mute; snd.setAttribute("aria-label", soundOn ? S.mute : S.unmute); soundOn ? music.play() : music.pause(); });

  /* ---------- Poussière d'or (Nuit dorée) / poussière de lumière (Le domaine) ---------- */
  const cv = q(".sd-dust"), ctx = cv.getContext("2d"); let parts = [], W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
  const NAIL = { w: 941, h: 1672, x: 470, head: 135, hang: 150, r: 38 };
  const place = () => {
    if (V !== "domaine") return;
    const vw = innerWidth, vh = innerHeight, wide = vw / vh > NAIL.w / NAIL.h;
    const s = wide ? vh / NAIL.h : Math.max(vw / NAIL.w, vh / NAIL.h);
    const ox = (vw - NAIL.w * s) / 2, oy = wide ? 0 : (vh - NAIL.h * s) / 2;
    sd.style.setProperty("--nx", `${(NAIL.x * s + ox).toFixed(1)}px`);
    sd.style.setProperty("--ny", `${(NAIL.hang * s + oy).toFixed(1)}px`);
    sd.style.setProperty("--nh", `${(NAIL.head * s + oy).toFixed(1)}px`);
    sd.style.setProperty("--nd", `${(NAIL.r * 2 * s).toFixed(1)}px`);
    sd.classList.toggle("is-wide", wide);
  };
  size(); place(); addEventListener("resize", size); addEventListener("resize", place);
  const gold = V === "nuit" || !!MOD?.dust?.gold;
  const dustN = MOD ? (MOD.dust?.n || 0) : gold ? 46 : 22, dustRgb = MOD?.dust?.rgb || (gold ? null : "255,248,230");
  const spawn = (x, y, burst) => ({ x, y, vx: burst ? (Math.random() - 0.5) * 9 * dpr : (Math.random() - 0.5) * 0.3 * dpr, vy: burst ? (Math.random() - 0.75) * 9 * dpr : (0.15 + Math.random() * 0.35) * dpr,
    r: (burst ? 1 + Math.random() * 2.4 : 0.6 + Math.random() * 1.6) * dpr, life: burst ? 1 : 0.4 + Math.random() * 0.6, burst, tw: Math.random() * 6 });
  if (!REDUCE) for (let i = 0; i < dustN; i++) parts.push(spawn(Math.random() * W, Math.random() * H, false));
  const tick = () => {
    if (!alive) return; ctx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life > 0.02);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.tw += 0.05;
      if (p.burst) { p.vy += 0.12 * dpr; p.vx *= 0.985; p.life -= 0.012; } else if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
      const a = (p.burst ? p.life : 0.35 + 0.35 * Math.sin(p.tw)) * (gold ? 1 : 0.7);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = dustRgb ? `rgba(${dustRgb},${a})` : `rgba(255,${200 + (p.r * 10 | 0) % 40},120,${a})`;
      ctx.shadowBlur = gold ? 8 * dpr : 4 * dpr; ctx.shadowColor = gold ? "rgba(255,200,100,.8)" : "rgba(255,240,210,.8)"; ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };
  if (!REDUCE) raf = requestAnimationFrame(tick);
  const burst = (el = cardEl) => { if (REDUCE || !el) return; const r = el.getBoundingClientRect(); for (let i = 0; i < (gold ? 90 : 50); i++) parts.push(spawn((r.left + Math.random() * r.width) * dpr, (r.top + Math.random() * r.height) * dpr, true)); };

  /* ---------- Retournement ---------- */
  const lock = (on) => document.body.classList.toggle("sd-locked", on);
  function flip(instant) {
    if (flipped) return; flipped = true;
    if (!instant) { audio(); if (soundOn) music.play(); snd.hidden = false; later(chime, V === "nuit" ? 380 : 520); later(burst, V === "nuit" ? 420 : 560); }
    sd.classList.add("is-flipped"); if (instant) sd.classList.add("is-instant");
    later(() => { lock(false); sd.classList.add("is-done"); }, instant || REDUCE ? 0 : 2400);
  }
  /* ---------- Ouvertures en module : le module appelle c.begin() au geste, puis c.finish(ms) ---------- */
  let mod = null, offMod = () => {};
  if (MOD) {
    // Image de fond en « cover » sur téléphone, pleine hauteur au centre sur écran large : c.map(x, y) → pixels de l'écran.
    const geo = { s: 1, ox: 0, oy: 0, wide: false }, subs = [];
    const fit = () => { if (!MOD.bg) return; const { w, h } = MOD.bg, vw = innerWidth, vh = innerHeight, wide = vw / vh > (w / h) * 1.06;
      geo.s = wide ? vh / h : Math.max(vw / w, vh / h); geo.ox = (vw - w * geo.s) / 2; geo.oy = wide ? 0 : (vh - h * geo.s) / 2; geo.wide = wide; sd.classList.toggle("is-wide", wide); };
    const onResize = () => { fit(); subs.forEach((f) => f()); };
    fit(); addEventListener("resize", onResize); offMod = () => removeEventListener("resize", onResize);
    Object.assign(c, { root, sd, q, qa, geo, map: (x, y) => [x * geo.s + geo.ox, y * geo.s + geo.oy], onResize: (f) => subs.push(f),
      sound: { chime, noise, tone, note: ring }, burst, isOpen: () => flipped, wake: audio,
      begin() { if (flipped) return false; flipped = true; audio(); if (soundOn) music.play(); snd.hidden = false; sd.classList.add("is-flipped"); return true; },
      finish(ms = 0) { later(() => { lock(false); sd.classList.add("is-done"); }, REDUCE ? 0 : ms); } });
    mod = MOD.mount(c);
  } else cardEl.addEventListener("click", () => flip(false));
  // Le domaine : on tire le ruban (l'étiquette descend un peu, puis se retourne au lâcher).
  if (V === "domaine") {
    const hang = q(".sd-hang"); let y0 = null, dy = 0;
    cardEl.addEventListener("pointerdown", (e) => { if (flipped) return; y0 = e.clientY; dy = 0; cardEl.setPointerCapture?.(e.pointerId); hang.classList.add("is-pull"); });
    cardEl.addEventListener("pointermove", (e) => { if (y0 === null) return; dy = Math.max(0, Math.min(60, (e.clientY - y0) * 0.6)); hang.style.setProperty("--pull", (dy / 60).toFixed(3)); });
    const up = () => { if (y0 === null) return; y0 = null; hang.classList.remove("is-pull"); hang.style.setProperty("--pull", "0"); if (dy > 18) flip(false); };
    cardEl.addEventListener("pointerup", up); cardEl.addEventListener("pointercancel", up);
  }

  /* ---------- Défilement piloté par le doigt : chaque section reçoit --v (0 → 1 en entrant à l'écran) et --x (0 → 1 en sortant
     par le haut), la page --s (0 → 1). Chaque collection en fait son propre mouvement dans collections.css (tiroirs, eau, pages…). */
  const rvs = qa(".sd-rv"), cl = (v) => Math.min(1, Math.max(0, v));
  let sraf = 0;
  const scrub = () => { sraf = 0; if (!alive) return; const vh = innerHeight;
    for (const el of rvs) { const r = el.getBoundingClientRect(); if (r.top > vh * 1.4 || r.bottom < -vh * 0.4) continue;
      el.style.setProperty("--v", cl((vh * 1.02 - r.top) / (vh * 0.6)).toFixed(3)); el.style.setProperty("--x", cl(-r.top / Math.max(1, r.height)).toFixed(3)); }
    sd.style.setProperty("--s", cl(scrollY / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4)); };
  const onScroll = () => { if (!sraf) sraf = requestAnimationFrame(scrub); };
  if (REDUCE) rvs.forEach((el) => el.classList.add("is-in"));
  else { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll(); }
  const cells = qa(".sd-count b");
  const setCount = () => { let s = Math.max(0, Math.floor((start - Date.now()) / 1000)); if (isNaN(s)) s = 0;
    const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    cells.forEach((c, i) => { c.textContent = i ? String(v[i]).padStart(2, "0") : String(v[i]); }); };
  setCount(); countI = setInterval(setCount, 1000);
  q(".sd-replay").addEventListener("click", () => replay());

  function openInstant() {
    if (!mod) return flip(true);
    flipped = true; sd.classList.add("is-flipped", "is-instant", "is-done"); mod.open(true); lock(false);
  }
  function replay() {
    flipped = false; sd.classList.remove("is-flipped", "is-done", "is-instant"); scrollTo(0, 0);
    if (mod) mod.reset();
    if (OPTS.skipIntro) return openInstant();
    lock(true);
  }
  if (OPTS.skipIntro) openInstant(); else lock(true);

  return {
    replay,
    destroy() {
      alive = false; timers.forEach(clearTimeout); if (mod) mod.destroy(); offMod(); clearInterval(countI); cancelAnimationFrame(raf); cancelAnimationFrame(sraf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      removeEventListener("resize", size); removeEventListener("resize", place); lock(false); music.destroy(); try { actx && actx.close(); } catch (e) {} root.innerHTML = "";
    },
  };
}
