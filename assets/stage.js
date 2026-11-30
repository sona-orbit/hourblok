/* 首屏鐘面舞台：換鐘面、配色、時間；手機上可左右滑。 */
(() => {
  document.documentElement.classList.add("js");
  const box = document.querySelector(".stage"); if (!box) return;
  const hero = box.closest(".hero"), img = box.querySelector(".phone>img"), hand = box.querySelector(".hand");
  const note = box.querySelector(":scope>.note"), now = box.querySelector(".now"), base = box.dataset.base;
  const s = { f: "split", p: "kiln", t: "day" };
  const all = k => [...box.querySelectorAll(`button[data-${k}]`)];
  const src = (f, p, t) => `${base}pair/${t === "night" ? f + "-night" : `${f}-${p}-${t}`}.webp`;
  const pick = { f: all("f"), p: all("p"), t: all("t") };
  function draw() {
    img.src = src(s.f, s.p, s.t);
    for (const k in pick) pick[k].forEach(b => b.setAttribute("aria-pressed", b.dataset[k] === s[k]));
    const face = pick.f.find(b => b.dataset.f === s.f);
    now.firstElementChild.textContent = face.dataset.name; now.lastElementChild.textContent = face.dataset.idea;
    const night = s.t === "night";
    const v = pick.p.find(b => b.dataset.p === s.p).dataset.v.split(",");
    const set = night ? ["#000000", "#F1E7D8", "#E4502E", "#1C1917", "#9A928B", "#38322E"] : v;
    ["bg", "fg", "a", "on", "b", "c"].forEach((n, i) => hero.style.setProperty("--" + n, set[i]));
    hero.style.setProperty("--hand", night ? "#fff" : v[0] === v[3] ? v[1] : v[4]);
    box.querySelectorAll("[data-x]").forEach(g => g.toggleAttribute("hidden", night || s.t === "pm" && g.dataset.x === "tide" || g.dataset.x !== s.f));
    hand.toggleAttribute("hidden", s.f !== "sweep" || night);
    if (!hand.hasAttribute("hidden")) hand.querySelector("g").style.animationDelay = `-${new Date().getSeconds()}s`;
    note.textContent = night ? box.dataset.night : box.dataset.day;
    box.querySelectorAll(".thumbs img").forEach((m, i) => { m.src = `${base}face/${pick.f[i].dataset.f}-${s.p}-s.webp`; });
  }
  for (const k in pick) pick[k].forEach(b => {
    b.addEventListener("click", () => { s[k] = b.dataset[k]; if (k === "p" && s.t === "night") s.t = "day"; draw(); });
    if (k === "f") b.addEventListener("pointerenter", () => { new Image().src = src(b.dataset.f, s.p, s.t); }, { once: true });
  });
  const step = n => { const i = pick.f.findIndex(b => b.dataset.f === s.f); s.f = pick.f[(i + n + 12) % 12].dataset.f; draw(); };
  let x = null, y = 0; const show = box.querySelector(".show"); img.draggable = false;
  show.addEventListener("pointerdown", v => { x = v.clientX; y = v.clientY; });
  addEventListener("pointerup", v => { if (x === null) return; const d = v.clientX - x; if (Math.abs(d) > 36 && Math.abs(d) > Math.abs(v.clientY - y)) step(d < 0 ? 1 : -1); x = null; });
  addEventListener("pointercancel", () => { x = null; });
})();
