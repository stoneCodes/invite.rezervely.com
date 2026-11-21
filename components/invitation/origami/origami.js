// Modèle « Origami », direction « Le papier sculpté » (choisie par Glad le 21 nov. 2026, planche docs/maquettes/origami-refonte.*).
// Une seule feuille de papier de coton ivoire, pliée en relief géométrique (tessellation Miura) et éclairée en lumière rasante.
// Toutes les matières sont des photos livrées par Glad le 21 nov. 2026 (les plis dessinés en code faisaient « dessin animé ») :
// relief plié / à plat, médaillon doré, papier, bandeau plissé, accordéon fermé / ouvert (public/img/origami-*.webp).
// Ouverture : on maintient le doigt, les plis se détendent autour du médaillon doré, puis s'aplatissent en vague jusqu'aux bords.
// Intérieur : feuilles de coton à bandeau plissé, filets gaufrés, dorure ; la date est cachée dans un accordéon à étirer
// (obligatoire avant la suite) ; la réponse se plie en carré et se scelle d'une pastille dorée.
// Défilement (directions A + B choisies par Glad le 21 nov. 2026, maquette docs/maquettes/origami-defilement.html) :
// tout est piloté par la position du défilement (avance et recule avec le doigt), pas joué une seule fois.
// B : le haut reste fixé à l'écran (médaillon qui tourne et monte, prénoms qui se resserrent, caméra qui avance dans le papier),
//     le compte à rebours se met au point, un fil d'or se dessine le long du programme ;
// A : chaque feuille arrive pliée en trois (volets en 3D autour des plis) et se déplie, titres gaufrés lettre par lettre.
// mountOrigami(racine, données, options) → { replay, destroy }. Même contrat que les autres modèles.
/* eslint-disable */
import { esc, dateParts } from "../engine";
import { inviteDict } from "../../../lib/i18n/invite";
import { wishHtml } from "../wishlist";
import { mountMeal } from "../meal";
import { createMusic, fxLevel } from "../music";
import { coupleHtml, mountCouple } from "../dresscode/couple";

const ICON = {
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm12.6 3 2.7-2.7-1.1-1.1-2.7 2.7-2.7-2.7-1.1 1.1 2.7 2.7-2.7 2.7 1.1 1.1 2.7-2.7 2.7 2.7 1.1-1.1z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- Le relief : vraies photos (images-source/origami-photos.py) ----------
   Le papier plié et le même papier à plat sont superposés ; le second apparaît en vague depuis le médaillon
   (masque circulaire flou dont le rayon --r suit K, de 0 = plié à 1 = à plat). */
const IMG = "/img/origami-";

export function mountOrigami(root, INPUT, OPTS = {}) {
  const D = INPUT || {};
  // Aperçu de l'éditeur (sans ouverture) : tout est déjà déplié, sans mouvement.
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches || (!!OPTS.skipIntro && !!OPTS.noGate);
  document.body.dataset.tpl = "origami";
  const T = inviteDict(D.lang), O = T.origami;
  const when = dateParts(D.dateISO, D.lang);
  const p1 = esc(D.partner1), p2 = esc(D.partner2);
  const ini = (s) => esc((String(s || "").trim()[0] || "").toUpperCase());
  const photo = typeof D.photoUrl === "string" && D.photoUrl ? D.photoUrl : null;
  let alive = true, timers = [], countI = 0;
  const later = (fn, ms) => { const t = setTimeout(() => alive && fn(), ms); timers.push(t); return t; };
  const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];

  /* ---------- Liens utiles ---------- */
  const start = new Date(D.dateISO), end = new Date(start.getTime() + 10 * 3600e3);
  const gfmt = (d) => isNaN(d) ? "" : d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const venueQ = [D.venue?.name, D.venue?.address].filter(Boolean).join(", ");
  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(T.c.weddingOf(D.partner1, D.partner2))}&dates=${gfmt(start)}/${gfmt(end)}&location=${encodeURIComponent(venueQ)}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueQ)}`;

  const v = D.verse && D.verse.text ? D.verse : null;
  const programme = (D.programme || []).filter((x) => x.title || x.t);
  const dc = D.dressCode || {};
  const colors = (dc.colors || []).slice(0, 4);
  const showDress = dc.enabled !== false && colors.length > 0;
  const story = (D.story || []).filter((s) => s.text || s.y);
  const dayLine = when ? esc(`${when.full.split(" ")[0]} · ${when.full.split(" · ")[1] || ""}`) : "";
  const mono = `${ini(D.partner1)}<i>&amp;</i>${ini(D.partner2)}`;
  const medal = (cls = "") => `<span class="or-medal ${cls}" aria-hidden="true"><span>${mono}</span></span>`;
  // Feuille de coton : bandeau plissé en haut, titre gaufré, contenu.
  const head = (k, t) => `<header class="or-head"><small>${k}</small><h2>${t}</h2><i></i></header>`;
  const sheet = (k, t, body, cls = "") => `<section class="or-sec ${cls}"><div class="or-sheet is-fold"><div class="or-pan p1"><div class="or-pleat" aria-hidden="true"></div>${k ? head(k, t) : ""}</div><div class="or-pan p2">${body}</div><div class="or-pan p3" aria-hidden="true"><i></i></div></div></section>`;
  const MAP = `<svg viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="160" fill="#F4EEE3"/><path d="M-10 118 C60 96 100 136 170 116 S270 74 320 88 L320 170 L-10 170Z" fill="#E6E2D2"/><path d="M200 -5 C210 40 240 52 310 46 L310 -5Z" fill="#E2E3DC"/><path d="M-5 64 H310 M124 -5 V170 M40 -5 L96 170 M214 64 L262 170" stroke="#FFFDF8" stroke-width="7" fill="none"/><path d="M-5 64 H310 M124 -5 V170 M40 -5 L96 170 M214 64 L262 170" stroke="#D8CBB4" stroke-width="1" fill="none"/><path d="M-5 30 H124 M124 100 H310 M166 -5 V64" stroke="#FFFDF8" stroke-width="3" fill="none"/></svg>`;

  const before = `
    <section class="or-sec or-hero"><div class="or-stage"><div class="or-herorelief" aria-hidden="true"></div>
      <div class="or-herotxt">${medal("is-small")}<small>${O.married}</small><h1><span>${p1}</span><i>&amp;</i><span>${p2}</span></h1>${D.intro ? `<p>${esc(D.intro)}</p>` : ""}</div>
      <div class="or-cue" aria-hidden="true">${O.scroll}<i></i></div></div></section>
    ${sheet("", "", `<div class="or-photo"><div class="or-mat">${photo ? `<img src="${esc(photo)}" alt="${O.photoOf(p1, p2)}">` : `<span class="or-pmono">${mono}</span>`}</div>
      ${v ? `<div class="or-verse">${v.orig ? `<p class="or-orig" dir="auto">${esc(v.orig)}</p>` : ""}<p>${v.orig ? esc(v.text) : esc(T.c.quote(v.text))}</p>${v.ref ? `<small>${esc(v.ref)}</small>` : ""}</div>` : ""}</div>`, "or-photosec")}
    ${sheet(O.dateEyebrow, O.dateTitle, `
      <div class="or-dwrap"><div class="or-acc8" role="button" tabindex="0" aria-label="${O.cotAria}" style="--w:0">
        <div class="or-pl" aria-hidden="true"><img class="f" src="${IMG}accordeon-ferme.webp" alt="" draggable="false"><img class="o" src="${IMG}accordeon-ouvert.webp" alt="" draggable="false"></div>
        <div class="or-dtext"><small>${O.saveDate}</small><b>${when ? esc(when.day) : ""}</b><span class="or-my">${when ? esc(`${when.month} ${when.year}`) : ""}</span><span class="or-wd">${dayLine}</span></div>
        <span class="or-grip l" aria-hidden="true"></span><span class="or-grip r" aria-hidden="true"></span>
      </div></div>
      <p class="or-env-hint">${O.envHint}</p>`, "or-datesec")}`;

  const after = [
    `<section class="or-sec or-countsec"><div class="or-count" aria-label="${O.countdown}"><span><b data-c="0">0</b>${O.days}</span><span><b data-c="1">00</b>${O.hours}</span><span><b data-c="2">00</b>${O.min}</span><span><b data-c="3">00</b>${O.sec}</span></div></section>`,
    programme.length ? sheet(O.progEyebrow, O.progTitle, `<ol class="or-prog" style="--n:${programme.length}"><span class="or-thread" aria-hidden="true"></span>${programme.map((x, i) => `<li style="--i:${i}"><time>${esc(x.t)}</time><div><h3>${esc(x.title)}</h3>${x.note ? `<p>${esc(x.note)}</p>` : ""}</div></li>`).join("")}</ol>`) : "",
    showDress ? sheet(O.dressEyebrow, dc.title ? esc(dc.title) : O.dressTitle, `
      <div class="or-dress">${coupleHtml(O.dressEyebrow)}</div>
      <div class="or-sw" role="group" aria-label="${O.colors}">${colors.map((c, i) => { const m = c.men || c.hex, w = c.women || c.hex; return `<button type="button" data-i="${i}" aria-pressed="${i === 0}" aria-label="${esc(c.name)}" style="--c:${m === w ? m : `linear-gradient(135deg,${m} 50%,${w} 50%)`}"></button>`; }).join("")}</div>
      <p class="or-cname">${esc(colors[0].name)}</p>
      <div class="or-dctext">${dc.note ? `<p>${esc(dc.note)}</p>` : ""}${dc.men?.text ? `<p><b>${esc(dc.men.label || O.men)}</b>${esc(dc.men.text)}</p>` : ""}${dc.women?.text ? `<p><b>${esc(dc.women.label || O.women)}</b>${esc(dc.women.text)}</p>` : ""}</div>`) : "",
    venueQ ? sheet(O.venueEyebrow, esc(D.venue?.name), `
      <div class="or-fold or-h3"><div class="or-side l"><div class="or-mapc">${MAP}</div></div><div class="or-mid"><div class="or-mapc">${MAP}</div><span class="or-pin">${ICON.pin}</span></div><div class="or-side r"><div class="or-mapc">${MAP}</div></div></div>
      <p class="or-addr">${esc(D.venue?.address)}</p>
      <div class="or-btns"><a class="or-btn" href="${mapUrl}" target="_blank" rel="noopener">${ICON.pin} ${O.route}</a><a class="or-btn ghost" href="${calUrl}" target="_blank" rel="noopener">${esc(T.c.addCal)}</a></div>`) : "",
    story.length ? sheet(O.storyEyebrow, O.storyTitle, `<div class="or-notes">${story.map((s) => `<div class="or-note"><b class="or-year">${esc(s.y)}</b><p>${esc(s.text)}</p></div>`).join("")}</div>`) : "",
    wishHtml(D) ? sheet(inviteDict(D.lang).wish.eyebrow, inviteDict(D.lang).wish.title, `<div class="or-wish">${wishHtml(D)}</div>`, "or-wishsec") : "",
    `<section class="or-sec or-rsvpsec"><div class="or-sheet or-rsvp"><div class="or-pleat" aria-hidden="true"></div>${head(O.rsvpEyebrow, O.rsvpTitle)}
        <div class="or-rsvpin">${D.rsvpBy ? `<p class="or-by">${esc(D.rsvpBy)}</p>` : ""}
        <form novalidate>
          <div class="or-choice" role="group" aria-label="${O.presence}"><button type="button" data-a="yes" aria-pressed="true">${O.yes}</button><button type="button" data-a="no" aria-pressed="false">${O.no}</button></div>
          <label>${O.yourName}<input name="name" autocomplete="name" placeholder="${esc(T.c.namePh)}" maxlength="120"></label>
          <label class="or-guests">${O.guests}<span><button type="button" data-g="-1" aria-label="${O.less}">−</button><output>1</output><button type="button" data-g="1" aria-label="${O.more}">+</button></span></label>
          <label>${O.word}<textarea name="msg" rows="2" maxlength="1000"></textarea></label>
          <p class="or-err" hidden>${O.err}</p>
          <button class="or-btn or-send" type="submit">${O.send}</button>
        </form></div>
        <span class="or-stamp" aria-hidden="true">${medal()}</span>
      </div>
      <div class="or-fin">${medal("is-fin")}<p class="or-fin-names">${p1} <i>&amp;</i> ${p2}</p><p>${when ? esc(when.full) : ""}</p><button type="button" class="or-btn ghost or-again">${O.again}</button></div>
    </section>`,
  ];

  root.innerHTML = `
  <div class="or">
    <div class="or-bg" aria-hidden="true"></div>
    <section class="or-intro" aria-label="${O.introAria(p1, p2)}">
      <div class="or-ph is-plie" aria-hidden="true"></div><div class="or-ph is-plat" aria-hidden="true"></div><div class="or-front" aria-hidden="true"></div>
      <div class="or-rake" aria-hidden="true"></div>
      <button type="button" class="or-open" aria-label="${O.unfold}">${medal("is-big")}<svg class="or-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="1"/></svg></button>
      <div class="or-introtxt"><small>${O.married}</small><p class="or-names">${p1} <i>&amp;</i> ${p2}</p></div>
      <p class="or-hint"><span class="or-dot" aria-hidden="true"></span>${O.hint}</p>
      <div class="or-flash" aria-hidden="true"></div>
    </section>
    <main class="or-main">
      ${before}
      <div class="or-after">${after.join("")}</div>
    </main>
    <button type="button" class="or-snd" aria-label="${O.mute}">${ICON.sound}</button>
  </div>`;

  const or = q(".or"), intro = q(".or-intro");
  if (REDUCE) or.classList.add("or-still");

  /* ---------- Son : papier (bruit filtré) et carillon, seulement après un geste ---------- */
  let actx = null, master = null, soundOn = true, looping = false;
  const music = createMusic(OPTS.music);
  const audio = () => { music.unlock(); try { if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); master = actx.createGain(); master.gain.value = 0.12 * fxLevel(OPTS.music); master.connect(actx.destination); } actx.resume(); } catch (e) {} return actx; };
  const tone = (f, t, dur, vol = 0.3) => { if (!actx || !soundOn) return; const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05); };
  // Papier : bruit coloré ; sweep > 0 fait glisser le filtre (feuille qui se déplie).
  const paper = (len = 0.18, vol = 0.5, f0 = 1800, sweep = 0) => { if (!actx || !soundOn) return; const t = actx.currentTime, n = Math.floor(actx.sampleRate * len), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const k = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, k * 4)) * Math.pow(1 - k, 1.4) * (Math.random() < 0.25 ? 1 : 0.4); }
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = 0.7; f.frequency.setValueAtTime(f0, t); if (sweep) f.frequency.exponentialRampToValueAtTime(f0 * sweep, t + len); g.gain.value = vol; s.connect(f).connect(g).connect(master); s.start(t); };
  const loop = () => { if (!soundOn || !alive) return; looping = true; music.play(); };
  const chime = () => { if (!actx || !soundOn) return; const t = actx.currentTime; [784, 1175, 1568, 2349].forEach((f, i) => tone(f, t + i * 0.11, 1.6, 0.13)); };
  const sndBtn = q(".or-snd");
  sndBtn.addEventListener("click", () => { soundOn = !soundOn; sndBtn.innerHTML = soundOn ? ICON.sound : ICON.mute; sndBtn.setAttribute("aria-label", soundOn ? O.mute : O.unmute);
    if (soundOn) { audio(); if (or.classList.contains("is-open")) loop(); } else { music.pause(); looping = false; } });

  /* ---------- Ouverture : maintenir le doigt, le relief se déplie ---------- */
  const openBtn = q(".or-open");
  let P = 0, holding = false, opening = false, raf = 0, last = 0, crinkleAt = 0, K = 0;
  const center = () => { const a = openBtn.getBoundingClientRect(), b = intro.getBoundingClientRect(); return [a.left + a.width / 2 - b.left, a.top + a.height / 2 - b.top]; };
  // La vague : rayon du papier à plat, depuis le centre du médaillon jusqu'au coin le plus éloigné.
  const paint = () => { const [cx, cy] = center(), W = intro.clientWidth, H = intro.clientHeight;
    const maxD = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.5;
    intro.style.setProperty("--cx", `${cx.toFixed(0)}px`); intro.style.setProperty("--cy", `${cy.toFixed(0)}px`);
    intro.style.setProperty("--r", `${(K * maxD).toFixed(1)}px`); intro.style.setProperty("--k", K.toFixed(3)); };
  const resize = () => { paint(); onScroll(); }; // appelée seulement après le montage
  const HOLD = 1300;
  function tick(now) {
    if (!alive || opening) return;
    const dt = Math.min(64, now - (last || now)); last = now;
    P = holding ? Math.min(1, P + dt / HOLD) : Math.max(0, P - dt / 450);
    K = P * 0.08; intro.style.setProperty("--p", P.toFixed(3)); paint();
    if (holding && now > crinkleAt) { paper(0.09, 0.16 + P * 0.2, 2200 + P * 1600); crinkleAt = now + 150 + Math.random() * 120; }
    if (P >= 1) return unfold();
    raf = holding || P > 0 ? requestAnimationFrame(tick) : 0;
  }
  const press = (e) => { if (opening || e.target.closest(".or-snd")) return; if (e.button > 0) return; audio(); holding = true; intro.classList.add("is-holding"); if (navigator.vibrate) navigator.vibrate(8); last = 0; if (!raf) raf = requestAnimationFrame(tick); };
  const release = () => { if (!holding) return; holding = false; intro.classList.remove("is-holding"); if (!raf && !opening) raf = requestAnimationFrame(tick); };
  intro.addEventListener("pointerdown", press);
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  intro.addEventListener("contextmenu", (e) => e.preventDefault());
  // Clavier et lecteurs d'écran (clic sans pointeur) : on déplie directement.
  openBtn.addEventListener("click", (e) => { if (e.detail === 0) { audio(); unfold(); } });

  function unfold() {
    if (opening) return; opening = true; holding = false; cancelAnimationFrame(raf); raf = 0;
    intro.classList.remove("is-holding"); intro.classList.add("is-unfolding"); intro.style.setProperty("--p", "1");
    if (navigator.vibrate) navigator.vibrate([10, 30, 14]);
    paper(1.5, 0.55, 700, 4); later(() => paper(0.9, 0.3, 2400, 0.6), 500);
    if (REDUCE) { K = 1; paint(); intro.classList.add("is-flat"); return later(() => openMain(false), 300); }
    const K0 = K, t0 = performance.now(), dur = 1900;
    const step = (now) => { if (!alive) return; const k = Math.min(1, (now - t0) / dur); K = K0 + (1 - K0) * easeIO(k); paint(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    later(() => intro.classList.add("is-lift"), 700);
    later(() => { intro.classList.add("is-flat"); chime(); }, dur - 150);
    later(() => openMain(false), dur + 650);
  }
  function showIntro() {
    opening = false; holding = false; P = 0; K = 0; cancelAnimationFrame(raf); raf = 0;
    or.classList.remove("is-open"); intro.hidden = false; intro.classList.remove("is-holding", "is-unfolding", "is-lift", "is-flat", "is-out"); intro.style.setProperty("--p", "0");
    document.body.classList.add("or-locked"); scrollTo(0, 0);
    music.pause(); looping = false;
    requestAnimationFrame(() => { resize(); });
  }
  function openMain(instant) {
    intro.classList.add("is-out"); or.classList.add("is-open"); document.body.classList.remove("or-locked"); scrollTo(0, 0);
    later(() => { intro.hidden = true; }, instant ? 0 : 1000);
    if (!instant && !looping) later(loop, 500);
    requestAnimationFrame(resize);
    requestAnimationFrame(scrub);
    observe();
  }

  /* ---------- Titres gaufrés : une lettre = un span (--i / --n), révélés par --q de la feuille ---------- */
  qa(".or-sheet.is-fold .or-head h2").forEach((h) => { const txt = h.textContent; let n = 0;
    h.setAttribute("aria-label", txt);
    h.innerHTML = txt.split(" ").map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="l" style="--i:${n++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
    h.style.setProperty("--n", Math.max(1, n)); });

  /* ---------- Défilement : tout suit la position (A + B) ---------- */
  const hero = q(".or-hero"), prog = q(".or-prog"), countEl = q(".or-count");
  const pos = (el, a, b) => { const y = el.getBoundingClientRect().top / innerHeight; return clamp((a - y) / (a - b), 0, 1); };
  let sraf = 0;
  function scrub() {
    sraf = 0; if (!alive || REDUCE || !or.classList.contains("is-open")) return;
    const vh = innerHeight;
    // B : scène du haut fixée, h de 0 à 1 pendant qu'elle reste à l'écran.
    const hr = hero.getBoundingClientRect(); hero.style.setProperty("--h", clamp(-hr.top / Math.max(1, hr.height - vh), 0, 1).toFixed(3));
    // A : chaque feuille arrive (p), puis ses volets se déplient (a) ; q sert aux lettres du titre.
    qa(".or-sheet").forEach((sh) => { const r = sh.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 1.6) return;
      const p = clamp((1.08 - r.top / vh) / 0.73, 0, 1), e = 1 - Math.pow(1 - p, 3);
      sh.style.setProperty("--p", clamp(p * 2.2, 0, 1).toFixed(3));
      if (sh.classList.contains("is-fold")) { sh.style.setProperty("--a", ((1 - e) * 112).toFixed(1)); sh.style.setProperty("--q", p.toFixed(3)); } });
    // B : le compte à rebours arrive de très près, flou, et se met au point.
    if (countEl) countEl.style.setProperty("--q", pos(countEl, 1.0, 0.5).toFixed(3));
    // B : le fil d'or descend le long du programme, chaque étape sort du papier quand il l'atteint.
    if (prog) { const r = prog.getBoundingClientRect(); prog.style.setProperty("--t", clamp((vh * 0.82 - r.top) / (r.height + vh * 0.12), 0, 1).toFixed(3)); }
  }
  const onScroll = () => { if (!sraf) sraf = requestAnimationFrame(scrub); };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Les feuilles se déplient en arrivant à l'écran ---------- */
  let io = null;
  function observe() {
    const els = qa(".or-sheet, .or-fold, .or-count, .or-herotxt");
    if (REDUCE || !("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-in")); return; }
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); if (e.target.classList.contains("or-fold") || e.target.classList.contains("or-sheet")) later(() => paper(0.35, 0.18, 1400, 1.8), 120); } }), { rootMargin: "0px 0px -14% 0px", threshold: 0.12 });
    els.forEach((el) => !el.classList.contains("is-in") && io.observe(el));
  }

  /* ---------- Dress code : échantillons de papier teinté ---------- */
  const dressEl = q(".or-dress");
  const couple = dressEl ? mountCouple(dressEl.querySelector(".dcc"), dc.couple) : null;
  const setColor = (i) => { const c = colors[i]; if (!c || !dressEl) return; couple.set(c.men || c.hex, c.women || c.hex);
    q(".or-cname").textContent = c.name; qa(".or-sw button").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i))); };
  if (dressEl) { setColor(0); q(".or-sw").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { setColor(+b.dataset.i); paper(0.14, 0.3, 2600); } }); }

  /* ---------- La date : accordéon à étirer (obligatoire avant la suite) ---------- */
  let gated = !OPTS.noGate;
  const acc = q(".or-acc8"), hint = q(".or-env-hint");
  const setGate = (on) => { gated = on; or.classList.toggle("is-gated", on); };
  const setW = (w) => acc.style.setProperty("--w", w.toFixed(3));
  setGate(gated);
  if (!gated) { setW(1); acc.classList.add("is-open"); hint.textContent = O.envDone; }
  let W0 = 0, x0 = null, moved = false, wNow = 0, animA = 0;
  const animateTo = (target, done) => { cancelAnimationFrame(animA); const a = wNow, t0 = performance.now(), dur = REDUCE ? 1 : 520 + Math.abs(target - a) * 500;
    const st = (now) => { const k = Math.min(1, (now - t0) / dur); wNow = a + (target - a) * easeIO(k); setW(wNow); if (k < 1) animA = requestAnimationFrame(st); else done && done(); }; animA = requestAnimationFrame(st); };
  const openDate = () => {
    if (!gated || acc.classList.contains("is-open")) return;
    acc.classList.add("is-open"); audio(); paper(0.8, 0.45, 900, 3);
    animateTo(1, () => { acc.classList.add("is-done"); chime(); setGate(false); countUp(); observe(); onScroll(); hint.textContent = O.envDone;
      later(() => scrollBy({ top: innerHeight * 0.55, behavior: REDUCE ? "auto" : "smooth" }), 1400); });
  };
  acc.addEventListener("pointerdown", (e) => { if (!gated || acc.classList.contains("is-open")) return; audio(); x0 = e.clientX; W0 = wNow; moved = false; acc.setPointerCapture?.(e.pointerId); cancelAnimationFrame(animA); });
  acc.addEventListener("pointermove", (e) => { if (x0 === null) return; const dx = Math.abs(e.clientX - x0); if (dx > 6) moved = true;
    wNow = clamp(W0 + dx / (acc.clientWidth * 0.42), 0, 1); setW(wNow); if (wNow >= 0.98) { x0 = null; openDate(); } });
  const accUp = () => { if (x0 === null) return; x0 = null; if (!moved || wNow > 0.5) openDate(); else animateTo(0); };
  acc.addEventListener("pointerup", accUp); acc.addEventListener("pointercancel", accUp);
  acc.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDate(); } });

  /* ---------- Compte à rebours ---------- */
  const remaining = () => { let s = Math.max(0, Math.floor((start - Date.now()) / 1000)); const dd = Math.floor(s / 86400); s %= 86400; const hh = Math.floor(s / 3600); s %= 3600; return [dd, hh, Math.floor(s / 60), s % 60]; };
  let counting = false;
  const setCount = (vals) => qa("[data-c]").forEach((b) => { const i = +b.dataset.c; b.textContent = isNaN(vals[i]) ? "–" : i === 0 ? vals[0] : String(vals[i]).padStart(2, "0"); });
  function countUp() { if (REDUCE) return setCount(remaining()); counting = true; const tg = remaining(), t0 = performance.now(); const st = (now) => { const k = Math.min(1, (now - t0) / 1600), e = 1 - Math.pow(1 - k, 3); setCount(tg.map((x) => Math.round(x * e))); if (k < 1 && alive) requestAnimationFrame(st); else counting = false; }; requestAnimationFrame(st); }
  setCount(remaining()); countI = setInterval(() => { if (!counting) setCount(remaining()); }, 1000);

  /* ---------- Réponse : la feuille se plie en carré et se scelle ---------- */
  const card = q(".or-rsvp"), inner = q(".or-rsvpin"), form = card.querySelector("form"); let attending = true, guests = 1;
  form.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]"); if (a) { attending = a.dataset.a === "yes"; form.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", String(b === a))); q(".or-guests").hidden = !attending; return; }
    const g = e.target.closest("[data-g]"); if (g) { guests = Math.min(20, Math.max(1, guests + +g.dataset.g)); form.querySelector("output").textContent = guests; }
  });
  const mealEl = document.createElement("div"); q(".or-guests").after(mealEl);
  const MEAL = mountMeal(mealEl, INPUT), mealSync = () => MEAL.update(guests, attending);
  form.addEventListener("click", mealSync); mealSync();
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); const inp = form.querySelector("input:not([data-p])"), name = inp.value.trim();
    if (!name) { inp.focus(); inp.placeholder = O.nameMissing; return; }
    const meal = MEAL.collect(); if (!meal.ok) return;
    const msg = form.querySelector("textarea:not(.ml-remarks)").value.trim(), btn = form.querySelector(".or-send"), err = form.querySelector(".or-err");
    err.hidden = true;
    if (OPTS.onRsvp) { btn.disabled = true; btn.textContent = T.c.sending; try { await OPTS.onRsvp({ name, attending, guests: attending ? guests : 0, message: msg, choices: meal.choices, remarks: meal.remarks }); } catch (x) { btn.disabled = false; btn.textContent = O.send; err.hidden = false; return; } }
    audio(); paper(0.4, 0.4, 1200, 2);
    // 1. le texte s'efface et la feuille se resserre en carré ; 2. elle se plie ; 3. le sceau se pose ; 4. elle se rouvre sur le merci.
    const sq = REDUCE ? 0 : 1;
    card.style.height = `${card.offsetHeight}px`; void card.offsetHeight; card.classList.add("is-closing");
    later(() => { card.style.height = `${Math.round(card.offsetWidth * 0.86)}px`; }, 320 * sq);
    later(() => card.scrollIntoView({ block: "center", behavior: REDUCE ? "auto" : "smooth" }), 1000 * sq);
    later(() => { card.classList.add("is-folding"); paper(0.35, 0.45, 1600, 2); }, 1500 * sq);
    later(() => { card.classList.add("is-sealed"); tone(196, actx ? actx.currentTime : 0, 0.4, 0.3); chime(); if (navigator.vibrate) navigator.vibrate(14); }, 2500 * sq);
    later(() => {
      card.classList.remove("is-closing"); card.style.height = "";
      const first = esc(name.split(" ")[0]);
      inner.innerHTML = `<div class="or-thanks"><small>${T.c.thanks(first)}</small><h3>${attending ? O.flewYes : O.flewNo}</h3><p>${attending ? O.seeYou(guests) : O.missYou}</p>${OPTS.onRsvp ? "" : `<p class="or-by">${esc(T.c.previewOnly)}.</p>`}<a class="or-btn" href="${calUrl}" target="_blank" rel="noopener">${esc(T.c.addCal)}</a></div>`;
      card.classList.remove("is-folding", "is-sealed"); card.classList.add("is-sent");
    }, 3900 * sq);
  });
  q(".or-again").addEventListener("click", () => showIntro());

  /* ---------- Démarrage ---------- */
  let rt = 0; const onResize = () => { clearTimeout(rt); rt = setTimeout(() => alive && resize(), 120); };
  addEventListener("resize", onResize);
  if (OPTS.skipIntro) { intro.hidden = true; or.classList.add("is-open"); later(() => openMain(true), 0); }
  else showIntro();
  document.fonts?.ready?.then(() => alive && resize());

  return {
    replay() { showIntro(); },
    destroy() { alive = false; couple?.destroy(); timers.forEach(clearTimeout); clearInterval(countI); cancelAnimationFrame(raf); cancelAnimationFrame(animA); io && io.disconnect();
      removeEventListener("pointerup", release); removeEventListener("pointercancel", release); removeEventListener("resize", onResize); removeEventListener("scroll", onScroll); cancelAnimationFrame(sraf);
      document.body.classList.remove("or-locked"); music.destroy(); try { actx && actx.close(); } catch (e) {} root.innerHTML = ""; },
  };
}
