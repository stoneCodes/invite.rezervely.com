// Save the date « Appel entrant » : l'agenda gravé (choisi par Glad le 21 nov. 2026, proposition B de la planche).
// Sur le papier ivoire gaufré de l'invitation (appel-papier-clair.webp), une page de calendrier élégante tourne les mois un à un
// et s'arrête sur le mois du mariage. On touche le jour : un cercle d'encre dorée se trace à la main autour de la date,
// « Save the date » s'écrit au-dessus, et « Ajouter à mon agenda » devient le geste final.
// Contrat : voir cygnes.js.

const TZ = "Europe/Paris";

/** Année, mois (0-11) et jour d'une date dans le fuseau du mariage. */
function ymd(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d).map((x) => [x.type, x.value]));
  return [+p.year, +p.month - 1, +p.day];
}

function monthPage(c, y, m, target) {
  const { D, esc } = c, en = D.lang === "en", loc = en ? "en-GB" : "fr-FR";
  const name = new Intl.DateTimeFormat(loc, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m, 1)));
  const first = en ? 0 : 1; // semaine : dimanche (EN) ou lundi (FR)
  const heads = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2023, 0, 1 + ((i + first) % 7)))));
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() - first + 7) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = [...Array(lead).fill('<i></i>'), ...Array.from({ length: days }, (_, i) => i + 1 === target
    ? `<button type="button" class="sa-day is-it" aria-label="${esc(c.S.calAria)}"><span>${i + 1}</span><svg viewBox="0 0 60 50" aria-hidden="true"><path pathLength="1" d="M33 4.5C17 3 4.5 11 4.8 25.5 5 39 18 46.5 32 45.5 47 44.5 56 35 55.2 23.5 54.3 11 42 4 27 5.2 21 5.8 16.5 7.6 13 10"/></svg></button>`
    : `<i>${i + 1}</i>`)];
  return `<div class="sa-page"><p class="sa-month">${esc(name)}</p><p class="sa-year">${y}</p>
    <div class="sa-grid sa-heads">${heads.map((h) => `<b>${esc(h)}</b>`).join("")}</div><div class="sa-grid">${cells.join("")}</div></div>`;
}

// Signature (21 nov. 2026, chaque modèle a sa propre lumière) : la lumière d'une fenêtre (croisillons) balaie la page à chaque mois
// qui tourne, comme le temps qui passe ; les mois défilent vite puis ralentissent comme une machine à sous, hésitent, et s'arrêtent.
// Son : pages qui claquent, plume, puis le tic-tac d'une pendule. Au défilement, chaque section est une page d'éphéméride qui se rabat.
export default {
  bg: { img: "/img/appel-papier-clair.webp", w: 1024, h: 1536 },
  dust: null,
  // Tic-tac d'une pendule de bureau, puis un petit timbre
  chime: ({ note, noise }) => { [0, 0.5, 1, 1.5].forEach((at, i) => { noise(0.03, i % 2 ? 2600 : 3400, 0.7, 6, at); note(i % 2 ? 880 : 1046, at, 0.08, 0.25, "triangle"); }); note(2093, 2, 2.2, 0.35); note(3136, 2, 1.4, 0.12); },
  hint: (S) => S.hintDay,
  html(c) {
    const { D, esc, p1, p2, S } = c;
    const ev = new Date(D.dateISO), [Y, M, Dd] = isNaN(ev) ? ymd(new Date()) : ymd(ev);
    // Jusqu'à 5 mois tournés avant celui du mariage (pas avant le mois en cours).
    const [ny, nm] = ymd(new Date()), back = Math.max(0, Math.min(5, (Y - ny) * 12 + (M - nm)));
    const pages = Array.from({ length: back + 1 }, (_, i) => { const k = M - back + i, y = Y + Math.floor(k / 12), m = ((k % 12) + 12) % 12; return monthPage(c, y, m, i === back ? Dd : -1); });
    const place = [c.when ? esc(c.when.full.split(" · ")[0]) : "", D.venue?.name ? esc(D.venue.name) : ""].filter(Boolean).join(" · ");
    return `<div class="sa">
      <div class="sa-head"><p class="sa-std">${S.eyebrow}</p><p class="sa-names">${p1} <i>&amp;</i> ${p2}</p></div>
      <i class="sa-window" aria-hidden="true"></i>
      <div class="sd-card sa-cal" role="group" aria-label="${esc(S.openAria(D.partner1, D.partner2))}"><div class="sa-rings" aria-hidden="true"><i></i><i></i></div>
        <div class="sa-stack">${pages.map((p, i) => p.replace('class="sa-page"', `class="sa-page" style="--i:${i};z-index:${pages.length - i}"`)).join("")}</div></div>
      <p class="sa-when">${place}${c.time ? ` · ${c.time}` : ""}</p>
      <a class="sd-btn sa-add" href="${c.calUrl}" target="_blank" rel="noopener noreferrer" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>${S.calendar}</a>
    </div>`;
  },
  mount(c) {
    const { q, qa, REDUCE, STILL, later } = c;
    const sa = q(".sa"), pages = qa(".sa-page"), day = q(".sa-day"), add = q(".sa-add"), hint = q(".sd-hint");
    let alive = true, flips = [];
    // Les mois tournent seuls (de plus en plus lentement), puis le bon jour attend le doigt.
    const run = () => {
      flips.forEach(clearTimeout); flips = [];
      const n = pages.length - 1;
      sa.style.setProperty("--t", REDUCE || STILL || !n ? "1" : "0");
      if (REDUCE || STILL || !n) { pages.forEach((p, i) => p.classList.toggle("is-gone", i < n)); sa.classList.add("is-ready"); return; }
      // Machine à sous : très vite au début, puis de plus en plus lent, une hésitation avant le dernier mois.
      let t = 1100;
      for (let i = 0; i < n; i++) { const p = pages[i], k = (i + 1) / n;
        flips.push(setTimeout(() => { if (!alive) return; p.classList.add("is-gone"); sa.style.setProperty("--t", k.toFixed(3)); c.sound.noise(0.06, 3600, 0.5, 2); }, t));
        t += i === n - 2 ? 1100 : 90 + Math.pow(k, 2.2) * 520; }
      flips.push(setTimeout(() => { if (!alive) return; sa.classList.add("is-ready"); }, t + 250));
    };
    function go() {
      if (!sa.classList.contains("is-ready")) { pages.forEach((p, i) => p.classList.toggle("is-gone", i < pages.length - 1)); sa.classList.add("is-ready"); }
      if (!c.begin()) return;
      sa.classList.add("is-circled");
      c.sound.noise(0.9, 5200, 0.22, 0.7); // la plume sur le papier
      later(() => { sa.classList.add("is-written"); c.sound.chime(); }, REDUCE ? 0 : 1000);
      later(() => { add.removeAttribute("tabindex"); add.focus({ preventScroll: true }); }, REDUCE ? 0 : 2200);
      c.finish(2600);
    }
    day?.addEventListener("click", (e) => { e.stopPropagation(); go(); });
    q(".sa-cal").addEventListener("click", () => sa.classList.contains("is-ready") && go());
    if (!day) { hint.textContent = c.S.hintCard; sa.classList.add("is-ready"); }
    run();
    return {
      open() { flips.forEach(clearTimeout); sa.style.setProperty("--t", "1"); pages.forEach((p, i) => p.classList.toggle("is-gone", i < pages.length - 1)); sa.classList.add("is-ready", "is-circled", "is-written"); add.removeAttribute("tabindex"); },
      reset() { sa.style.setProperty("--t", "0"); sa.classList.remove("is-ready", "is-circled", "is-written"); pages.forEach((p) => p.classList.remove("is-gone")); add.setAttribute("tabindex", "-1"); run(); },
      destroy() { alive = false; flips.forEach(clearTimeout); },
    };
  },
};
