// Save the date « Lac aux cygnes » : le reflet du lac (choisi par Glad le 21 nov. 2026, proposition B de la planche
// docs/maquettes/save-the-date-mariages.*). L'arche de roses et le lac de l'invitation (1b-scene.webp). La date n'est pas écrite :
// on ne la voit que renversée, en reflet dans l'eau qui ondule. On touche l'eau : des ronds s'élargissent, l'eau se calme, le reflet
// devient net, puis la date se redresse et monte du lac en lettres d'or rose ; quelques pétales tombent.
// Signature (21 nov. 2026, demandée par Glad : chaque modèle a sa propre lumière) : au départ, l'aube est voilée de brume sur le lac ;
// au toucher, la brume se lève et le soleil trace sur l'eau un chemin de lumière scintillant qui s'élargit jusqu'au reflet.
// Son : gouttes d'eau et glissando de harpe. Au défilement, chaque section remonte de l'eau (ronds, flou qui se dissipe).
//
// Contrat d'un module d'ouverture (utilisé par std.js) :
//   bg     : image de fond { img, w, h } (cover sur téléphone, pleine hauteur au centre sur écran large ; c.map(x, y) → écran)
//   dust   : poussière de fond { n, rgb, gold } ou null ; chime : notes du carillon
//   hint(S): consigne du bas ; html(c) : balisage de la scène ; mount(c) → { open(instant), reset(), destroy() }
//   Au geste : c.begin() (son, musique, classe is-flipped) ; quand c'est fini : c.finish(ms) (défilement rendu, is-done).

const BG = { img: "/img/1b-scene.webp", w: 941, h: 1672 };
// Repères dans l'image : bande d'eau libre sous les cygnes, centre du reflet, ciel de l'arche où la date se pose.
const WATER = { x0: 150, x1: 790, y0: 1268, y1: 1470, cy: 1372 };
const SKY = { names: 330, date: 700, horizon: 1060, x0: 150, x1: 790 };

export default {
  bg: BG,
  dust: null,
  // Glissando de harpe (cordes pincées montantes) sur une goutte d'eau
  chime: ({ note, tone }) => { tone(1400, 700, 0.18, 0.6, "sine"); [392, 494, 587, 698, 784, 988, 1175, 1397, 1568].forEach((f, i) => { note(f, 0.1 + i * 0.07, 1.8, 0.55, "triangle"); note(f * 2, 0.1 + i * 0.07, 0.6, 0.12); }); },
  hint: (S) => S.hintWater,
  html(c) {
    const { when, esc, p1, p2, S } = c;
    const date = when ? `<b>${esc(when.day)}</b><span>${esc(when.month)}</span><em>${esc(when.year)}</em>` : "";
    return `<div class="sc">
      <div class="sc-top"><small class="sd-k">${S.eyebrow}</small><p class="sd-names">${p1}<i>&amp;</i>${p2}</p><p class="sc-line">${S.cygLine}</p></div>
      <div class="sc-mist" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <canvas class="sc-water" aria-hidden="true"></canvas><canvas class="sc-glit" aria-hidden="true"></canvas>
      <button type="button" class="sd-card sc-touch" aria-label="${esc(S.openAria(c.D.partner1, c.D.partner2))}"></button>
      <div class="sc-date">${date}${c.time ? `<p class="sd-time">${c.time}</p>` : ""}</div>
      <div class="sc-petals" aria-hidden="true"></div>
    </div>`;
  },
  mount(c) {
    const { q, sd, REDUCE, STILL } = c;
    const gl = q(".sc-glit"), gx = gl.getContext("2d"); let sunAt = 0, sun = 0, glints = [];
    const cv = q(".sc-water"), ctx = cv.getContext("2d"), touch = q(".sc-touch"), dateEl = q(".sc-date"), petals = q(".sc-petals"), sc = q(".sc");
    const txt = document.createElement("canvas"), tctx = txt.getContext("2d");
    let alive = true, raf = 0, t0 = performance.now(), calm = 0, calmAt = 0, fade = 1, ripples = [], dpr = 1, box = { x: 0, y: 0, w: 0, h: 0 };

    // Place la scène sur l'image : bande d'eau (canvas), prénoms dans le ciel, date à son point d'arrivée.
    const layout = () => {
      const [x0, y0] = c.map(WATER.x0, WATER.y0), [x1, y1] = c.map(WATER.x1, WATER.y1);
      const vw = innerWidth, L = Math.max(8, x0), R = Math.min(vw - 8, x1);
      box = { x: L, y: y0, w: R - L, h: y1 - y0 };
      dpr = Math.min(2, devicePixelRatio || 1);
      Object.assign(cv.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      cv.width = Math.round(box.w * dpr); cv.height = Math.round(box.h * dpr);
      // Le chemin de soleil couvre l'eau depuis l'horizon jusqu'au bas de l'écran.
      const [, hzy] = c.map(0, SKY.horizon + 120), gy1 = innerHeight;
      Object.assign(gl.style, { left: "0px", top: `${hzy}px`, width: `${vw}px`, height: `${gy1 - hzy}px` });
      gl.width = Math.round(vw * dpr); gl.height = Math.round((gy1 - hzy) * dpr);
      glints = Array.from({ length: 200 }, () => { const k = Math.pow(Math.random(), 0.8); return { k, u: (Math.random() * 2 - 1), ph: Math.random() * 6.28, sp: 2 + Math.random() * 4, r: 0.9 + k * 2.8 }; });
      sc.style.setProperty("--wy", `${box.y + box.h * 0.4}px`);
      Object.assign(touch.style, { left: `${box.x}px`, top: `${box.y - 30}px`, width: `${box.w}px`, height: `${box.h + 60}px` });
      const [, ny] = c.map(0, SKY.names), [, dy] = c.map(0, SKY.date), [, wy] = c.map(0, WATER.cy);
      const [sx0] = c.map(SKY.x0, 0), [sx1] = c.map(SKY.x1, 0);
      // Prénoms puis date, entre le haut et l'horizon du lac : on remonte les prénoms si la place manque, puis la date rapetisse.
      const top = q(".sc-top"), th = top.offsetHeight, dh = dateEl.offsetHeight || 160, [, hz] = c.map(0, SKY.horizon);
      const nyy = Math.max(48, Math.min(ny, hz - th - dh - 24));
      const nb = nyy + th + 10, k = Math.min(1, Math.max(0.6, (hz - nb) / dh)), half = (dh * k) / 2;
      const fy = Math.min(Math.max(dy, nb + half), Math.max(nb + half, hz - half));
      sc.style.setProperty("--ny", `${nyy}px`);
      sc.style.setProperty("--dk", k.toFixed(3));
      sc.style.setProperty("--dy", `${fy}px`);
      sc.style.setProperty("--rise", `${wy - fy}px`);
      sc.style.setProperty("--sw", `${Math.min(vw - 32, sx1 - sx0)}px`);
      drawText();
    };

    // La date, renversée, dessinée une fois dans un canvas hors écran (puis ondulée ligne par ligne).
    function drawText() {
      const w = cv.width, h = cv.height; txt.width = w; txt.height = h; tctx.clearRect(0, 0, w, h);
      if (!c.when) return;
      const big = Math.min(h * 0.6, w * 0.25), small = big * 0.34;
      tctx.save(); tctx.translate(0, h); tctx.scale(1, -0.82); tctx.translate(0, -h * 0.1);
      tctx.textAlign = "center"; tctx.textBaseline = "alphabetic";
      const g = tctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#8e4a55"); g.addColorStop(0.5, "#b97a68"); g.addColorStop(1, "#8e4a55");
      tctx.fillStyle = g;
      tctx.font = `italic 400 ${big}px "Cormorant Garamond", Georgia, serif`;
      tctx.fillText(String(c.when.day), w / 2, h * 0.62);
      tctx.font = `600 ${small}px "Cormorant Garamond", Georgia, serif`;
      tctx.fillText(`${c.when.month} ${c.when.year}`.toUpperCase().split("").join(String.fromCharCode(8202)), w / 2, h * 0.62 + small * 1.5);
      tctx.restore();
    }

    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    function frame(now) {
      if (!alive) return;
      const t = (now - t0) / 1000, w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      if (calmAt) calm = ease((now - calmAt) / 2300);
      const amp = (REDUCE ? 0 : 6.5 * (1 - calm)) * dpr;
      // Reflet : bandes horizontales décalées par une onde qui s'apaise, plus pâle vers le bas.
      if (fade > 0) {
        ctx.globalAlpha = 0.62 * fade;
        const band = Math.max(1, Math.round(2 * dpr));
        for (let y = 0; y < h; y += band) {
          const k = y / h, dx = Math.sin(y * 0.075 / dpr + t * 2.3) * amp * (0.45 + k) + Math.sin(y * 0.021 / dpr - t * 1.1) * amp * 0.5;
          ctx.globalAlpha = 0.5 * fade * (1 - k * 0.5);
          ctx.drawImage(txt, 0, y, w, band, dx, y, w, band);
        }
        ctx.globalAlpha = 1;
      }
      // Ronds dans l'eau (ellipses aplaties par la perspective).
      ripples = ripples.filter((r) => now - r.t < 2600);
      for (const r of ripples) {
        const p = (now - r.t) / 2600;
        for (let i = 0; i < 3; i++) {
          const pp = p - i * 0.12; if (pp <= 0) continue;
          const rx = (12 + pp * 170) * dpr;
          ctx.beginPath(); ctx.ellipse(r.x * dpr, r.y * dpr, rx, rx * 0.22, 0, 0, 6.283);
          ctx.strokeStyle = `rgba(255,250,252,${0.55 * (1 - pp)})`; ctx.lineWidth = 1.4 * dpr; ctx.stroke();
        }
      }
      // Chemin de soleil : des éclats qui scintillent dans un trapèze (étroit à l'horizon, large au premier plan) qui s'élargit.
      if (sunAt) sun = ease((now - sunAt) / 2600);
      const W2 = gl.width, H2 = gl.height; gx.clearRect(0, 0, W2, H2);
      if (sun > 0) {
        const cx = W2 / 2, haze = gx.createLinearGradient(0, 0, 0, H2); haze.addColorStop(0, `rgba(255,226,190,${0.5 * sun})`); haze.addColorStop(1, "rgba(255,236,214,0)");
        gx.fillStyle = haze; gx.beginPath(); gx.moveTo(cx - W2 * 0.03 * sun, 0); gx.lineTo(cx + W2 * 0.03 * sun, 0); gx.lineTo(cx + W2 * 0.32 * sun, H2); gx.lineTo(cx - W2 * 0.32 * sun, H2); gx.fill();
        for (const g of glints) { const half = (0.03 + g.k * 0.3) * sun * W2, x = cx + g.u * half, y = g.k * H2;
          const a = Math.max(0, Math.sin(t * g.sp + g.ph)) ** 3 * sun * (REDUCE ? 0.6 : 1); if (a < 0.03) continue;
          gx.fillStyle = `rgba(255,252,240,${Math.min(1, a * 1.4)})`; gx.shadowColor = "rgba(255,240,200,.9)"; gx.shadowBlur = 6 * dpr; gx.beginPath(); gx.ellipse(x, y, g.r * dpr * 2.2, g.r * dpr * 0.6, 0, 0, 6.283); gx.fill(); }
      }
      raf = requestAnimationFrame(frame);
    }

    const dropPetals = () => {
      if (REDUCE) return;
      petals.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--d:${(i * 0.18 + Math.random() * 0.4).toFixed(2)}s;--t:${(5 + Math.random() * 3).toFixed(1)}s;--r:${(Math.random() * 360) | 0}deg;--s:${(0.7 + Math.random() * 0.6).toFixed(2)}"></i>`).join("");
    };

    function go(e) {
      if (!c.begin()) return;
      const r = cv.getBoundingClientRect(), x = e && e.clientX ? e.clientX - r.left : r.width / 2, y = e && e.clientY ? Math.min(r.height - 8, Math.max(8, e.clientY - r.top)) : r.height * 0.45;
      ripples.push({ x, y, t: performance.now() });
      c.sound.tone(520, 180, 0.32, 0.9); c.sound.noise(0.5, 900, 0.5, 0.6, 0.02);
      later(() => ripples.push({ x: x + 40, y: y + 6, t: performance.now() }), 260);
      calmAt = performance.now(); sunAt = performance.now() + 500;
      sc.classList.add("is-lift"); sd.classList.add("sc-dawn");
      later(() => { sc.classList.add("is-rise"); c.sound.chime(); }, 2100);
      // Le reflet s'efface pendant que la date monte.
      const fo = performance.now() + 2100; const fadeOut = (now) => { if (!alive) return; fade = 1 - ease((now - fo) / 900); if (fade > 0) requestAnimationFrame(fadeOut); };
      later(() => requestAnimationFrame(fadeOut), 2100);
      later(dropPetals, 2600);
      c.finish(4300);
    }
    const later = c.later;
    touch.addEventListener("click", go);
    sd.querySelector(".sd-stage").addEventListener("click", (e) => { if (e.target === e.currentTarget && e.clientY > innerHeight * 0.55) go(e); });

    c.onResize(layout);
    const ready = document.fonts?.load ? Promise.all([document.fonts.load('italic 400 60px "Cormorant Garamond"'), document.fonts.load('600 30px "Cormorant Garamond"')]).catch(() => {}) : Promise.resolve();
    layout(); ready.then(() => alive && layout());
    if (!STILL) raf = requestAnimationFrame(frame);

    return {
      open() { calm = 1; calmAt = 0; fade = 0; sun = 1; sunAt = performance.now() - 9999; sc.classList.add("is-rise", "is-lift"); sd.classList.add("sc-dawn"); ctx.clearRect(0, 0, cv.width, cv.height); },
      reset() { calm = 0; calmAt = 0; fade = 1; sun = 0; sunAt = 0; ripples = []; sc.classList.remove("is-rise", "is-lift"); sd.classList.remove("sc-dawn"); petals.innerHTML = ""; t0 = performance.now(); if (!raf && !STILL) raf = requestAnimationFrame(frame); },
      destroy() { alive = false; cancelAnimationFrame(raf); },
    };
  },
};
