// Écrans de galerie des save the date des 6 collections (cygnes, jardin, appel, origami, velours, coutumier).
// Capture le vrai rendu de la démo avant ouverture, textes masqués (prénoms et consigne sont posés en vrai texte par la galerie).
// Lancer `npm run dev` puis : node images-source/save-the-date-collections-galerie.mjs
// Sortie : public/img/phone-std-<id>.webp (720 × 1560). Conversion WebP avec Pillow (py -3.12).
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = process.env.SITE || "http://localhost:3020";
// Sans argument : les 6 save the date. Avec des ids (ex. `origami`) : seulement ces écrans d'invitation.
const INVITES = { origami: ".or-introtxt,.or-hint,.or-medal span,.or-ring,.or-snd{visibility:hidden!important}" };
const ARGS = process.argv.slice(2);
const JOBS = ARGS.length ? ARGS.map((id) => ({ url: `/demo/${id}`, out: `phone-${id}.webp`, css: INVITES[id] || "" }))
  : ["cygnes", "jardin", "appel", "origami", "velours", "dot"].map((id) => ({ url: `/demo/std-${id}`, out: `phone-std-${id}.webp`, css: "" }));
const HIDE = `.sd-k,.sd-names,.sd-hint,.sd-cue,.sd-time,.sd-mono,.sd-snd,.sc-line,.sc-water,.sc-date,.sj-line,.sj-date,.sj-venue,
  .so-sub,.so-sup,.so-mono,.sv-sub,.sk-sub,.sk-date,.sv-emb,.sa-names,.sa-std,.sa-when,.sa-month,.sa-year,.sa-heads,.sv-plaque *{visibility:hidden!important}
  nextjs-portal{display:none!important}`;

const dir = mkdtempSync(path.join(tmpdir(), "stdgal-"));
const chrome = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=9339", `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 40; i++) {
    try { const l = await (await fetch("http://127.0.0.1:9339/json")).json(); const p = l.find((t) => t.type === "page"); if (p) return p.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error("Chrome ne répond pas");
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let n = 0; const wait = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params })); });

await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
for (const { url, out: file, css } of JOBS) {
  const id = file.replace(/\W/g, "");
  await send("Page.navigate", { url: `${BASE}${url}?integre=1` });
  await sleep(9000);
  await send("Runtime.evaluate", { expression: `(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(HIDE + css)}; document.head.append(s); document.documentElement.dataset.capture = "1"; dispatchEvent(new Event("resize")); })()` });
  await sleep(1200);
  const r = await send("Page.captureScreenshot", { format: "png" });
  const png = path.join(dir, `${id}.png`), out = path.join(ROOT, "public", "img", file);
  writeFileSync(png, Buffer.from(r.result.data, "base64"));
  execFileSync("py", ["-3.12", "-c", `from PIL import Image; im=Image.open(r"${png}").convert("RGB").resize((720,1560)); im.save(r"${out}","WEBP",quality=82,method=6)`]);
  console.log(path.basename(out));
}
ws.close(); chrome.kill();
