// Save the date « Le coutumier » : le présent noué (choisi par Glad le 21 nov. 2026, proposition A de la planche).
// Sur le lin aux bandes de raphia de l'invitation (dot-fond.webp), un plateau de raphia cousu (dot-plateau.webp) porte un présent
// plié dans le pagne des mariés (data.dot.fabric, sinon le pagne de démonstration) et noué d'une tresse, comme les cadeaux de la dot.
// On tire le nœud (vers le bas, ou on le touche) : la tresse glisse et tombe sur le côté, puis les quatre pans du pagne s'ouvrent
// un à un. Au centre, sur du satin ivoire : les cœurs dorés entrelacés et la date en dorure.
// Contrat : voir cygnes.js.

const DEMO_FABRIC = "/img/dot-pagne-demo.webp";
const cssUrl = (u) => `url("${String(u).replace(/["\\\n\r]/g, "")}")`;
const HEARTS = `<svg class="sk-hearts" viewBox="0 0 150 110" aria-hidden="true"><defs><linearGradient id="skHg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e3a6"/><stop offset=".35" stop-color="#c9973d"/><stop offset=".6" stop-color="#f2d27f"/><stop offset="1" stop-color="#8f6420"/></linearGradient><path id="skH" d="M50 88 C20 66 4 48 4 30 C4 14 16 4 30 4 C40 4 47 10 50 18 C53 10 60 4 70 4 C84 4 96 14 96 30 C96 48 80 66 50 88 Z"/></defs>
  <g fill="none" stroke="url(#skHg)" stroke-linejoin="round"><use href="#skH" transform="translate(6 4)" stroke-width="5"/><use href="#skH" transform="translate(52 22) scale(.86)" stroke-width="5.8"/><path d="M96 26 C102 34 105 44 102 54" stroke-width="5" stroke-linecap="round"/></g>
  <g fill="none" stroke="#fff6d8" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"><path d="M20 32 C22 20 32 14 42 15"/><path d="M60 30 C62 20 70 15 78 16"/></g></svg>`;

// Signature (21 nov. 2026, chaque modèle a sa propre lumière) : la lueur chaude d'un feu du soir qui vacille sur le lin ; le tambour
// monte pendant qu'on défait le nœud ; à l'ouverture, des cauris roulent sur le plateau (pas de poussière d'or, réservée à la Nuit dorée).
// Au défilement, chaque section se déroule comme un rouleau de pagne.
const djembe = (s, at, low) => { s.tone(low ? 150 : 330, low ? 70 : 180, low ? 0.32 : 0.12, low ? 1 : 0.6, "triangle", at); s.noise(0.05, low ? 500 : 2400, low ? 0.5 : 0.8, 1.2, at); };
export default {
  dust: null,
  // Rythme de djembé (basses et claquements)
  chime: (s) => [[0, 1], [0.24, 0], [0.36, 0], [0.6, 1], [0.84, 0], [0.96, 1], [1.2, 0], [1.32, 0], [1.44, 1]].forEach(([at, low]) => djembe(s, at, low)),
  hint: (S) => S.hintKnot,
  html(c) {
    const { when, esc, p1, p2, S, D } = c;
    return `<div class="sk">
      <div class="sk-head"><small class="sd-k">${S.eyebrow}</small><p class="sd-names">${p1}<i>&amp;</i>${p2}</p></div>
      <div class="sk-tray">
        <span class="sk-cauris" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283 + 0.4, d = 0.35 + (i % 3) * 0.04;
        return `<i style="--x:${(Math.cos(a) * d).toFixed(3)};--y:${(Math.sin(a) * d * 0.9).toFixed(3)};--r:${(i * 97) % 360}deg;--d:${(i * 0.06).toFixed(2)}s"></i>`; }).join("")}</span>
        <div class="sk-gift">
          <div class="sk-satin">${HEARTS}${when ? `<p class="sk-date">${esc(when.label)}</p>` : ""}${c.time ? `<p class="sd-time">${c.time}</p>` : ""}</div>
          ${["t", "r", "b", "l"].map((k, i) => `<i class="sk-f sk-${k}" style="--i:${i}"></i>`).join("")}
          <i class="sk-cord sk-h"></i><i class="sk-cord sk-v"></i>
          <button type="button" class="sd-card sk-knot" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><i></i><i></i><b></b></button>
        </div>
      </div>
      <i class="sk-fire" aria-hidden="true"></i>
      <p class="sk-sub">${D.venue?.name ? esc(D.venue.name) : ""}</p>
    </div>`;
  },
  mount(c) {
    const { q, REDUCE, later, D } = c;
    const sk = q(".sk"), knot = q(".sk-knot"), dot = D.dot || {};
    const scale = Math.min(2, Math.max(0.5, (+dot.scale || 100) / 100));
    c.sd.style.setProperty("--pagne", cssUrl(dot.fabric || DEMO_FABRIC));
    c.sd.style.setProperty("--tile", `${Math.round(120 * scale)}px`);
    let y0 = null, pull = 0;
    function go() {
      if (!c.begin()) return;
      knot.style.removeProperty("--pull");
      sk.classList.add("is-untie"); c.sd.classList.add("sk-warm");
      c.sound.noise(0.6, 1400, 0.6, 0.6);
      [0, 0.18, 0.32, 0.44, 0.54, 0.62, 0.69].forEach((at, i) => djembe(c.sound, at, i % 3 === 0)); // le tambour s'emballe
      later(() => { sk.classList.add("is-open"); [0, 1, 2, 3].forEach((i) => c.sound.noise(0.3, 900 + i * 200, 0.5, 0.7, i * 0.28)); }, REDUCE ? 0 : 750);
      later(() => { sk.classList.add("is-gilt", "is-cauris"); c.sound.chime(); [0, 0.1, 0.17, 0.3, 0.38].forEach((at) => c.sound.noise(0.04, 4200, 0.35, 4, 0.2 + at)); }, REDUCE ? 0 : 2200);
      c.finish(3400);
    }
    knot.addEventListener("click", go);
    q(".sk-gift").addEventListener("click", (e) => { if (e.target !== knot) go(); });
    knot.addEventListener("pointerdown", (e) => { if (!c.isOpen()) { y0 = e.clientY; knot.setPointerCapture?.(e.pointerId); } });
    knot.addEventListener("pointermove", (e) => { if (y0 === null) return; pull = Math.max(0, Math.min(1, (e.clientY - y0) / 60)); knot.style.setProperty("--pull", pull.toFixed(3)); if (pull >= 1) { y0 = null; go(); } });
    const up = () => { if (y0 === null) return; y0 = null; if (pull > 0.3) go(); else knot.style.setProperty("--pull", "0"); pull = 0; };
    knot.addEventListener("pointerup", up); knot.addEventListener("pointercancel", up);
    return {
      open() { sk.classList.add("is-untie", "is-open", "is-gilt", "is-cauris"); c.sd.classList.add("sk-warm"); },
      reset() { sk.classList.remove("is-untie", "is-open", "is-gilt", "is-cauris"); c.sd.classList.remove("sk-warm"); knot.style.removeProperty("--pull"); },
      destroy() {},
    };
  },
};
