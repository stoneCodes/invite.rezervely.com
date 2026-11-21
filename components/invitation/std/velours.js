// Save the date « Éclat de velours » : le drap de velours (refait le 21 nov. 2026, demandé par Glad : chaque modèle doit avoir
// sa propre lumière ; l'ancien rai de lumière ressemblait au sceau d'Origami).
// Tout l'écran est un drap de velours bordeaux. Sous le drap, des initiales brodées d'or qu'on devine à peine. On caresse le velours :
// comme un vrai velours, le poil se couche sous le doigt et la trace devient plus claire et satinée, la broderie s'allume là où l'on passe.
// Quand le monogramme est découvert (ou après quelques touchers), le drap glisse vers le haut et dévoile l'écrin, qui s'ouvre seul
// avec un déclic feutré et une boîte à musique. Le reflet de la plaque d'or suit ensuite le doigt.
// Pas de poussière d'or (réservée à la Nuit dorée), pas de rai de lumière (réservé à Origami).
// Contrat : voir cygnes.js.

export default {
  dust: null,
  // Boîte à musique : notes aiguës pincées, un peu désaccordées.
  chime: ({ note }) => [1568, 1976, 2349, 2637, 3136, 2349, 2637].forEach((f, i) => { note(f, i * 0.16, 1.1, 0.5, "triangle"); note(f * 2.005, i * 0.16, 0.5, 0.12); }),
  hint: (S) => S.hintVelvet,
  html(c) {
    const { when, esc, p1, p2, S, D, ini } = c;
    const plaque = when ? esc(when.label) : "";
    return `<div class="sv">
      <div class="sv-head"><small class="sd-k">${S.eyebrow}</small><p class="sd-names">${p1}<i>&amp;</i>${p2}</p></div>
      <div class="sd-card sv-box" aria-hidden="true">
        <span class="sv-3d">
          <i class="sv-shadow"></i>
          <i class="sv-face sv-front"><b class="sv-clasp"></b></i>
          <i class="sv-face sv-inside"></i>
          <span class="sv-plaque"><span>${plaque}</span></span>
          <span class="sv-lid">
            <i class="sv-face sv-lid-in"><span class="sv-emb"><b>${ini(D.partner1)}<em>&amp;</em>${ini(D.partner2)}</b><small>${S.eyebrow}</small></span></i>
            <i class="sv-face sv-lid-top"></i>
            <i class="sv-face sv-lid-front"></i>
          </span>
        </span>
      </div>
      <p class="sv-sub">${c.time ? c.time : ""}${D.venue?.name ? `${c.time ? " · " : ""}${esc(D.venue.name)}` : ""}</p>
      <button type="button" class="sv-drape" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><canvas class="sv-nap"></canvas><canvas class="sv-lit"></canvas></button>
    </div>`;
  },
  mount(c) {
    const { q, REDUCE, later, D, ini } = c;
    const sv = q(".sv"), drape = q(".sv-drape"), base = q(".sv-nap"), lit = q(".sv-lit");
    const bx = base.getContext("2d"), lx = lit.getContext("2d");
    const mask = document.createElement("canvas"), mx = mask.getContext("2d");
    const sheen = document.createElement("canvas"), sx = sheen.getContext("2d");
    const mono = `${(ini(D.partner1) || "").replace(/&amp;/g, "&")} & ${(ini(D.partner2) || "").replace(/&amp;/g, "&")}`.replace(/&#39;/g, "'");
    let W = 0, H = 0, dpr = 1, box = { x: 0, y: 0, w: 1, h: 1 }, cells = new Set(), taps = 0, done = false, last = null, dist = 0;
    const GX = 8, GY = 4;

    // Le velours : bordeaux profond, grands plis verticaux doux, grain fin, coins plus sombres.
    function paintVelvet(ctx, light) {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      for (let i = 0; i <= 48; i++) { const t = i / 48, k = Math.max(0, Math.min(1, 0.5 + 0.32 * Math.sin(t * 9.1 + 0.7) + 0.18 * Math.sin(t * 23.7 + 2.1) + 0.12 * Math.sin(t * 3.3 + 4)));
        const [r, gg, b] = light ? [118 + k * 80, 40 + k * 40, 56 + k * 44] : [40 + k * 44, 7 + k * 9, 13 + k * 13];
        g.addColorStop(t, `rgb(${r | 0},${gg | 0},${b | 0})`); }
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const v = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75);
      v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, light ? "rgba(40,0,8,.35)" : "rgba(8,0,2,.7)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      const n = document.createElement("canvas"); n.width = n.height = 96; const nx = n.getContext("2d"), id = nx.createImageData(96, 96);
      for (let i = 0; i < id.data.length; i += 4) { const a = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = a; id.data[i + 3] = light ? 26 : 18; }
      nx.putImageData(id, 0, 0); ctx.fillStyle = ctx.createPattern(n, "repeat"); ctx.globalCompositeOperation = "overlay"; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
    }
    function paintMono(ctx, bright) {
      let fs = Math.min(W * 0.26, H * 0.17);
      ctx.font = `400 ${fs}px "Pinyon Script", cursive`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      let w = ctx.measureText(mono).width;
      if (w > W * 0.72) { fs *= W * 0.72 / w; ctx.font = `400 ${fs}px "Pinyon Script", cursive`; w = ctx.measureText(mono).width; }
      const cx = W / 2, cy = H * 0.6;
      box = { x: cx - w / 2 - fs * 0.15, y: cy - fs * 0.55, w: w + fs * 0.3, h: fs * 1.1 };
      if (document.documentElement.dataset.capture) return; // écran de galerie : initiales posées en vrai texte (phone.seal)
      if (bright) {
        const g = ctx.createLinearGradient(cx - w / 2, cy - fs / 2, cx + w / 2, cy + fs / 2);
        g.addColorStop(0, "#9c6e22"); g.addColorStop(0.35, "#ffe7a3"); g.addColorStop(0.5, "#d8a64a"); g.addColorStop(0.7, "#fff3c8"); g.addColorStop(1, "#a9772a");
        ctx.shadowColor = "rgba(255,210,140,.55)"; ctx.shadowBlur = 14 * dpr; ctx.fillStyle = g;
      } else { ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 2 * dpr; ctx.fillStyle = "rgba(160,110,60,.2)"; }
      ctx.fillText(mono, cx, cy); ctx.shadowBlur = 0;
      // Point de broderie : de fines hachures dorées sur les lettres allumées
      if (bright) { ctx.globalCompositeOperation = "source-atop"; ctx.strokeStyle = "rgba(120,80,20,.35)"; ctx.lineWidth = 1 * dpr;
        for (let x = box.x - box.h; x < box.x + box.w; x += 3.2 * dpr) { ctx.beginPath(); ctx.moveTo(x, box.y + box.h); ctx.lineTo(x + box.h * 0.6, box.y); ctx.stroke(); }
        ctx.globalCompositeOperation = "source-over"; }
    }
    function paint() {
      dpr = Math.min(2, devicePixelRatio || 1); W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr);
      for (const cv of [base, lit, mask, sheen]) { cv.width = W; cv.height = H; }
      paintVelvet(bx, false); paintMono(bx, false);
      paintVelvet(sx, true); paintMono(sx, true);
      cells.clear();
      // Écran de galerie : une caresse déjà faite, pour montrer le poil du velours qui s'éclaire.
      if (document.documentElement.dataset.capture) for (let i = 0; i <= 40; i++) { const t = i / 40; dab(W * (0.12 + 0.76 * t), H * (0.6 + 0.04 * Math.sin(t * 5)), 40 * dpr); }
      compose();
    }
    function compose() { lx.clearRect(0, 0, W, H); lx.drawImage(mask, 0, 0); lx.globalCompositeOperation = "source-in"; lx.drawImage(sheen, 0, 0); lx.globalCompositeOperation = "source-over"; }
    // Une caresse : une touche douce sur le masque ; on note les cases du monogramme effleurées.
    function dab(x, y, r) {
      const g = mx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(0.6, "rgba(0,0,0,.25)"); g.addColorStop(1, "rgba(0,0,0,0)");
      mx.fillStyle = g; mx.beginPath(); mx.arc(x, y, r, 0, 6.283); mx.fill();
      for (let i = 0; i < GX; i++) for (let j = 0; j < GY; j++) { const cx = box.x + (i + 0.5) * box.w / GX, cy = box.y + (j + 0.5) * box.h / GY; if (Math.hypot(cx - x, cy - y) < r * 0.8) cells.add(i + j * GX); }
    }
    const pt = (e) => [e.clientX * dpr, e.clientY * dpr];
    let down = false, moved = 0;
    drape.addEventListener("pointerdown", (e) => { if (done) return; c.wake(); down = true; moved = 0; last = pt(e); drape.setPointerCapture?.(e.pointerId); });
    drape.addEventListener("pointermove", (e) => {
      if (!down || done) return; const p = pt(e), d = Math.hypot(p[0] - last[0], p[1] - last[1]); if (d < 2) return;
      const steps = Math.ceil(d / (10 * dpr)), r = 46 * dpr;
      for (let i = 1; i <= steps; i++) dab(last[0] + (p[0] - last[0]) * i / steps, last[1] + (p[1] - last[1]) * i / steps, r);
      moved += d; dist += d; last = p; compose();
      if (dist > 60 * dpr) { dist = 0; c.sound.noise(0.18, 520, 0.55, 0.6); } // le froissement feutré du velours
      check();
    });
    const up = (e) => { if (!down) return; down = false;
      if (moved < 8 * dpr && !done) { const p = pt(e); dab(p[0], p[1], 90 * dpr); dab(W / 2 + (Math.random() - 0.5) * box.w * 0.6, box.y + box.h / 2, 80 * dpr); compose(); taps++; c.sound.noise(0.22, 480, 0.6, 0.6); check(); } };
    drape.addEventListener("pointerup", up); drape.addEventListener("pointercancel", () => { down = false; });
    drape.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); } });
    function check() { if (cells.size / (GX * GY) >= 0.55 || taps >= 4) reveal(); }

    function reveal() {
      if (done || !c.begin()) return; done = true;
      sv.classList.add("is-unveil");                            // la broderie s'allume entière
      later(() => { sv.classList.add("is-gone"); c.sound.noise(1.4, 380, 0.9, 0.45); c.sound.noise(0.9, 900, 0.4, 0.8, 0.3); }, REDUCE ? 0 : 900);
      later(() => { sv.classList.add("is-open"); c.sound.tone(150, 80, 0.14, 1, "triangle"); c.sound.noise(0.09, 1600, 0.5, 1.4); }, REDUCE ? 0 : 2300);
      later(() => { sv.classList.add("is-shine"); c.sound.chime(); }, REDUCE ? 0 : 3700);
      c.finish(4300);
    }
    // Le reflet de la plaque suit le doigt (ou la souris).
    const follow = (e) => { if (!sv.classList.contains("is-shine")) return; sv.classList.add("is-follow"); sv.style.setProperty("--gx", (e.clientX / innerWidth).toFixed(3)); };
    addEventListener("pointermove", follow, { passive: true });

    if (document.fonts?.load) document.fonts.load(`400 40px "Pinyon Script"`).then(() => { if (!done) paint(); }, () => {});
    paint(); c.onResize(() => { if (!done) paint(); });
    return {
      open() { done = true; sv.classList.add("is-unveil", "is-gone", "is-open", "is-shine"); },
      reset() { done = false; taps = 0; sv.classList.remove("is-unveil", "is-gone", "is-open", "is-shine", "is-follow"); mx.clearRect(0, 0, W, H); paint(); },
      destroy() { removeEventListener("pointermove", follow); },
    };
  },
};
