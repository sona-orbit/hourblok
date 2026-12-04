/* 首頁鐘面輪播：同一個風格的鐘面輪流走到中間，兩側露出前後一款。
   上面切裝置（iPhone／iPhone Duo），下面切風格（經典、包浩斯、花磚、孔版）與夜間。
   點兩側、左右滑、方向鍵都能換；滑鼠停在上面或捲出畫面就暫停；減少動態時不自動換。 */
(() => {
  const deck = document.querySelector(".deck"); if (!deck) return;
  const sec = deck.closest(".show2"), cap = sec.querySelector(".cap"), base = deck.dataset.base;
  const all = [...deck.querySelectorAll(".slide")];
  const series = [...sec.querySelectorAll(".pills [data-s]")], nightBtn = sec.querySelector("[data-night]");
  const devs = [...sec.querySelectorAll(".switcher [data-d]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let s = "classic", dev = "iphone", night = false, slides = [], i = 0, timer = 0, hover = false, seen = true;
  deck.tabIndex = 0;

  const src = el => {
    const f = el.dataset.f, p = el.dataset.p;
    return dev === "duo" ? `${base}duo/${night ? f + "-night" : f + "-" + p}.webp` : `${base}pair/${night ? f + "-night" : f + "-" + p + "-day"}.webp`;
  };
  function place() {
    const N = slides.length;
    slides.forEach((el, k) => {
      let o = (k - i + N) % N; if (o > N / 2) o -= N;
      el.style.setProperty("--o", o);
      el.dataset.pos = Math.abs(o) > 1 ? (o < 0 ? "-2" : "2") : String(o);
      el.setAttribute("aria-hidden", o !== 0);
    });
    cap.firstElementChild.textContent = slides[i].dataset.name;
    cap.lastElementChild.textContent = slides[i].dataset.idea;
  }
  function build() {
    slides = all.filter(el => el.dataset.s === s);
    all.forEach(el => { el.hidden = el.dataset.s !== s; if (el.hidden) delete el.dataset.pos; });
    slides.forEach(el => { const img = el.querySelector("img"); img.src = src(el); img.draggable = false; });
    deck.classList.toggle("duo", dev === "duo");
    sec.classList.toggle("is-night", night);
    series.forEach(b => b.setAttribute("aria-pressed", b.dataset.s === s));
    nightBtn.setAttribute("aria-pressed", night);
    devs.forEach(b => b.setAttribute("aria-selected", b.dataset.d === dev));
    i = 0; place(); restart();
  }
  const go = k => { i = (k + slides.length) % slides.length; place(); };
  const tick = () => { if (!hover && seen && !document.hidden) go(i + 1); };
  const restart = () => { clearInterval(timer); if (!still) timer = setInterval(tick, 3200); };

  series.forEach(b => b.addEventListener("click", () => { s = b.dataset.s; build(); }));
  nightBtn.addEventListener("click", () => { night = !night; build(); });
  devs.forEach((b, k) => {
    b.addEventListener("click", () => { dev = b.dataset.d; build(); });
    b.addEventListener("keydown", v => {
      if (v.key !== "ArrowRight" && v.key !== "ArrowLeft") return;
      v.preventDefault(); const n = devs[(k + (v.key === "ArrowRight" ? 1 : -1) + devs.length) % devs.length]; dev = n.dataset.d; build(); n.focus();
    });
  });
  all.forEach(el => el.addEventListener("click", () => { const k = slides.indexOf(el); if (k >= 0 && k !== i) { go(k); restart(); } }));
  deck.addEventListener("keydown", v => {
    if (v.key !== "ArrowRight" && v.key !== "ArrowLeft") return;
    v.preventDefault(); go(i + (v.key === "ArrowRight" ? 1 : -1)); restart();
  });
  deck.addEventListener("pointerenter", v => { if (v.pointerType === "mouse") hover = true; });
  deck.addEventListener("pointerleave", () => { hover = false; });
  let x = null, y = 0;
  deck.addEventListener("pointerdown", v => { x = v.clientX; y = v.clientY; });
  addEventListener("pointerup", v => {
    if (x === null) return;
    const dx = v.clientX - x; x = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(v.clientY - y)) { go(i + (dx < 0 ? 1 : -1)); restart(); }
  });
  addEventListener("pointercancel", () => { x = null; });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(deck);
  build();
})();
