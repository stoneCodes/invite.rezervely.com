// Save the date « Origami » : le sceau de lumière (proposition C choisie par Glad le 21 nov. 2026, maquette
// docs/maquettes/std-origami-ouverture.html ; remplace le tato à pétales, jugé trop simple).
// Pénombre : le bloc de papier plié en Miura (vraie photo origami-std-bloc-ferme.webp) dort dans le noir, sous un rai de lumière,
// scellé d'un médaillon doré aux initiales. Suspense : une phrase apparaît, la lumière vacille. À chaque toucher du sceau,
// une fissure de lumière s'y ouvre (trois touchers). Au troisième, le sceau éclate en éclats d'or : éclair, rayons, poussière d'or,
// le bloc s'illumine et se déplie (origami-std-bloc-ouvert.webp), la pièce s'éclaire en papier ivoire et la feuille se pose de face,
// la date en dorure traversée d'un reflet.
// Contrat : voir cygnes.js.

const CRACKS = [
  "M55 55 L40 30 L44 17 M40 30 L25 25",
  "M55 55 L83 46 L95 52 M83 46 L87 29 M55 55 L62 84 L56 98",
  "M55 55 L23 68 L12 63 M23 68 L28 87 M55 55 L75 75 L91 85 M62 84 L77 93",
];

export default {
  dust: { n: 10, rgb: "255,226,170" },
  chime: [784, 1175, 1568, 2349, 3136],
  hint: (S) => S.hintSeal,
  html(c) {
    const { when, esc, p1, p2, S, D, ini } = c;
    const venue = D.venue?.name ? esc(D.venue.name) : "";
    return `<div class="so">
      <div class="so-head"><small class="sd-k">${S.eyebrow}</small><p class="sd-names">${p1}<i>&amp;</i>${p2}</p><p class="so-sup">${S.oriSecret}</p></div>
      <div class="so-wrap">
        <i class="so-cone" aria-hidden="true"></i><i class="so-glow" aria-hidden="true"></i>
        <img class="so-blk is-closed" src="/img/origami-std-bloc-ferme.webp" alt="" draggable="false">
        <img class="so-blk is-open" src="/img/origami-std-bloc-ouvert.webp" alt="" draggable="false">
        <button type="button" class="sd-card so-seal" aria-label="${esc(S.openAria(D.partner1, D.partner2))}">
          <span class="so-mono">${ini(D.partner1)}<i>&amp;</i>${ini(D.partner2)}</span>
          <svg viewBox="0 0 110 110" aria-hidden="true">${CRACKS.map((d, i) => `<path class="k${i + 1}" pathLength="1" d="${d}"/>`).join("")}</svg>
        </button>
        <span class="so-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="so-shards" aria-hidden="true"></span>
        <i class="so-rays" aria-hidden="true"></i><i class="so-flash" aria-hidden="true"></i>
        <div class="so-card">
          <small class="sd-k">${S.eyebrow}</small>
          <p class="sd-names">${p1}<i>&amp;</i>${p2}</p>
          ${when ? `<p class="so-day">${esc(when.day)}</p><p class="so-my">${esc(`${when.month} ${when.year}`)}</p>` : ""}
          ${c.time || venue ? `<p class="so-sub">${c.time}${c.time && venue ? " · " : ""}${venue}</p>` : ""}
        </div>
      </div>
    </div>`;
  },
  mount(c) {
    const { q, REDUCE, later, sd } = c;
    const so = q(".so"), seal = q(".so-seal"), shards = q(".so-shards");
    // Éclats du sceau : douze morceaux du médaillon (même image, découpés), lancés en étoile.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + Math.random() * 0.3, d = 120 + Math.random() * 110, el = document.createElement("i");
      el.style.cssText = `--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--r:${((Math.random() * 2 - 1) * 420).toFixed(0)}deg;background-position:${(50 + Math.cos(a) * 42).toFixed(0)}% ${(50 + Math.sin(a) * 42).toFixed(0)}%`;
      shards.append(el);
    }
    let hits = 0;
    const crack = () => {
      if (hits >= 3) return;
      if (hits === 0 && !c.begin()) return; // le premier toucher lance le son et la musique
      hits++; so.classList.add(`is-k${hits}`); so.classList.remove("is-shake"); void so.offsetWidth; so.classList.add("is-shake");
      if (navigator.vibrate) navigator.vibrate(hits === 3 ? [16, 40, 30] : 12);
      c.sound.noise(0.12, 5200 - hits * 600, 0.9, 2.5);          // craquement
      c.sound.tone(380 + hits * 160, 900 + hits * 260, 0.5, 0.35); // la lumière monte
      if (hits === 3) later(explode, REDUCE ? 0 : 420);
    };
    function explode() {
      so.classList.add("is-burst");
      c.sound.noise(0.9, 900, 0.8, 0.6); c.sound.chime(); c.burst(q(".so-wrap"));
      later(() => so.classList.add("is-unfold"), REDUCE ? 0 : 250);
      later(() => { so.classList.add("is-card"); sd.classList.add("so-lit"); }, REDUCE ? 0 : 1300);
      c.finish(3000);
    }
    seal.addEventListener("click", crack);
    return {
      open() { hits = 3; so.classList.add("is-k1", "is-k2", "is-k3", "is-burst", "is-unfold", "is-card", "is-still"); sd.classList.add("so-lit"); },
      reset() { hits = 0; so.classList.remove("is-k1", "is-k2", "is-k3", "is-burst", "is-unfold", "is-card", "is-shake", "is-still"); sd.classList.remove("so-lit"); },
      destroy() {},
    };
  },
};
