// Save the date « Le jardin secret » : le papillon posé (choisi par Glad le 21 nov. 2026, proposition B de la planche).
// Derrière le portail ouvert (jardin-portail-ouvert.webp, flou), une carte ivoire gaufrée. Un grand papillon blanc nacré
// (jardin-papillon-blanc.webp, ailes animées en 3D comme dans l'invitation) s'y est posé et cache la date. On approche le doigt :
// il s'envole, et la poussière de ses ailes retombe sur la carte et dessine la date en poudre d'or, qui scintille puis se fixe.
// Signature (21 nov. 2026, chaque modèle a sa propre lumière) : des taches de soleil filtrées par les feuillages glissent sur la carte
// et le jardin ; le papillon dort, ses ailes respirent lentement. Au réveil, le soleil perce à travers les feuilles. La poudre des ailes
// est nacrée (blanc, lilas, bleu pâle), pas dorée : la poussière d'or est réservée à la Nuit dorée. Son : battements d'ailes, oiseaux.
// Au défilement, chaque section éclot depuis son centre comme une fleur.
// Contrat : voir cygnes.js.

export default {
  dust: null,
  // Deux oiseaux qui se répondent
  chime: ({ tone }) => { [[0, 2600, 3900], [0.12, 3900, 2900], [0.24, 2700, 4300], [0.7, 3300, 4600], [0.8, 4600, 3600], [0.92, 3400, 5000], [1.04, 5000, 4200]].forEach(([at, a, b]) => tone(a, b, 0.09, 0.45, "sine", at)); },
  hint: (S) => S.hintButterfly,
  html(c) {
    const { when, esc, p1, p2, S, D } = c;
    const date = when ? `${esc(when.label)}` : "";
    return `<div class="sj">
      <div class="sj-card">
        <small class="sd-k">${S.eyebrow}</small>
        <p class="sj-line">${S.jarLine}</p>
        <p class="sd-names">${p1}<i>&amp;</i>${p2}</p>
        <div class="sj-slot"><p class="sj-date">${date}</p>${D.venue?.name ? `<p class="sj-venue">${esc(D.venue.name)}</p>` : ""}${c.time ? `<p class="sd-time">${c.time}</p>` : ""}</div>
      </div>
      <button type="button" class="sd-card sj-bfly" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><span class="sj-fly"><i class="sj-w sj-wl"></i><i class="sj-w sj-wr"></i></span></button>
      <canvas class="sj-dust" aria-hidden="true"></canvas>
      <i class="sj-sun" aria-hidden="true"></i>
    </div>`;
  },
  mount(c) {
    const { q, sd, REDUCE, STILL, later } = c;
    const sj = q(".sj"), bf = q(".sj-bfly"), fly = q(".sj-fly"), slot = q(".sj-slot"), dateEl = q(".sj-date"), cv = q(".sj-dust"), ctx = cv.getContext("2d");
    let alive = true, raf = 0, parts = [], dpr = 1, flying = 0;

    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; place(); };
    // Le papillon se pose sur la date.
    const place = () => { if (c.isOpen()) return; const r = dateEl.getBoundingClientRect(), st = sj.getBoundingClientRect();
      bf.style.left = `${r.left + r.width / 2 - st.left - bf.offsetWidth / 2}px`; bf.style.top = `${r.top + r.height / 2 - st.top - bf.offsetHeight / 2}px`; };

    // Points de la date : on dessine le texte à sa place exacte, puis on garde un pixel sur trois.
    const targets = () => {
      const r = dateEl.getBoundingClientRect(), cs = getComputedStyle(dateEl), off = document.createElement("canvas"), o = off.getContext("2d");
      off.width = Math.ceil(r.width * dpr); off.height = Math.ceil(r.height * dpr);
      o.font = `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
      o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#000";
      if ("letterSpacing" in o) o.letterSpacing = `${parseFloat(cs.letterSpacing || 0) * dpr || 0}px`;
      o.fillText(dateEl.textContent, off.width / 2, off.height / 2);
      const d = o.getImageData(0, 0, off.width, off.height).data, pts = [], step = Math.max(2, Math.round(2.2 * dpr));
      for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (d[(y * off.width + x) * 4 + 3] > 120) pts.push([r.left * dpr + x, r.top * dpr + y]);
      return pts;
    };

    function tick(now) {
      if (!alive) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter((p) => p.a > 0.01);
      for (const p of parts) {
        const k = Math.min(1, Math.max(0, (now - p.t0) / p.dur)), e = 1 - Math.pow(1 - k, 3);
        p.x = p.sx + (p.tx - p.sx) * e + Math.sin(k * 6 + p.ph) * (1 - k) * 18 * dpr;
        p.y = p.sy + (p.ty - p.sy) * e;
        if (now > p.fadeAt) p.a *= 0.94;
        const tw = 0.6 + 0.4 * Math.sin(now / 140 + p.ph);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (k < 1 ? 1 : 0.8), 0, 6.283);
        ctx.fillStyle = `rgba(${p.c},${p.a * tw})`; ctx.shadowBlur = 6 * dpr; ctx.shadowColor = "rgba(230,236,255,.95)"; ctx.fill();
      }
      raf = parts.length ? requestAnimationFrame(tick) : 0;
    }

    function go() {
      if (!c.begin()) return;
      const st = sj.getBoundingClientRect(), b = bf.getBoundingClientRect(), x0 = b.left + b.width / 2, y0 = b.top + b.height / 2;
      c.sound.noise(0.18, 3200, 0.35, 1.2); c.sound.noise(0.18, 3000, 0.3, 1.2, 0.16); c.sound.noise(0.18, 2800, 0.25, 1.2, 0.32);
      bf.classList.add("is-flying"); sj.classList.add("is-open"); sd.classList.add("sj-sunny");
      // Vol : une courbe vers le haut à droite, avec un léger balancement.
      const T0 = performance.now(), dur = REDUCE ? 1 : 2600, vw = innerWidth;
      const path = (k) => [x0 + (vw * 0.75) * k * k + Math.sin(k * 9) * 26 * (1 - k), y0 - (y0 + 140) * (1 - Math.pow(1 - k, 1.6)) + Math.sin(k * 14) * 10];
      const pts = REDUCE ? [] : targets().sort(() => Math.random() - 0.5);
      const n = pts.length;
      flying = requestAnimationFrame(function move(now) {
        if (!alive) return; const k = Math.min(1, (now - T0) / dur), [x, y] = path(k);
        bf.style.translate = `${x - x0}px ${y - y0}px`; bf.style.rotate = `${18 * k}deg`; bf.style.scale = `${1 - 0.35 * k}`;
        if (k < 1) flying = requestAnimationFrame(move);
      });
      // La poussière se détache des ailes pendant la première seconde du vol, puis se pose sur la date.
      pts.forEach(([tx, ty], i) => {
        const k = (i / n) * 0.42, [sx, sy] = path(k), t0 = T0 + k * dur;
        parts.push({ sx: sx * dpr + (Math.random() - 0.5) * 30 * dpr, sy: sy * dpr + (Math.random() - 0.5) * 16 * dpr, tx, ty, x: 0, y: 0, t0, dur: 1100 + Math.random() * 700,
          r: (0.7 + Math.random() * 1.1) * dpr, a: 1, ph: Math.random() * 6, fadeAt: T0 + 3300 + Math.random() * 700, c: ["255,253,248", "232,226,246", "214,232,240", "246,236,226"][(Math.random() * 4) | 0] });
      });
      if (!raf && n) raf = requestAnimationFrame(tick);
      later(() => { sj.classList.add("is-gold"); c.sound.chime(); }, REDUCE ? 0 : 2500);
      c.finish(4200);
    }

    bf.addEventListener("click", go);
    // Le doigt (ou la souris) qui s'approche suffit à le faire s'envoler.
    const near = (e) => { if (c.isOpen() || e.pointerType === "touch") return; const b = bf.getBoundingClientRect(); if (Math.hypot(e.clientX - (b.left + b.width / 2), e.clientY - (b.top + b.height / 2)) < 70) go(); };
    sd.addEventListener("pointermove", near);
    const st = sd.querySelector(".sd-stage"), tap = (e) => { if (!c.isOpen() && e.target.closest(".sj-card")) go(); };
    st.addEventListener("click", tap);

    c.onResize(size); size();
    document.fonts?.ready?.then(() => alive && place());

    return {
      open() { sj.classList.add("is-open", "is-gold"); sd.classList.add("sj-sunny"); bf.classList.add("is-gone"); },
      reset() { parts = []; cancelAnimationFrame(flying); sj.classList.remove("is-open", "is-gold"); sd.classList.remove("sj-sunny"); bf.classList.remove("is-flying", "is-gone"); bf.style.translate = bf.style.rotate = bf.style.scale = ""; place(); },
      destroy() { alive = false; cancelAnimationFrame(raf); cancelAnimationFrame(flying); sd.removeEventListener("pointermove", near); },
    };
  },
};
