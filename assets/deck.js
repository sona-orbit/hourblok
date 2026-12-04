/* 首頁鐘面輪播：12 款鐘面輪流走到中間，兩側露出前後一款。配色膠囊換整組圖（含夜間）。
   點兩側、左右滑、方向鍵都能換；滑鼠停在上面或捲出畫面就暫停；減少動態時不自動換。 */
(() => {
  const deck = document.querySelector(".deck"); if (!deck) return;
  const sec = deck.closest(".show2"), cap = sec.querySelector(".cap"), base = deck.dataset.base;
  const slides = [...deck.querySelectorAll(".slide")], pills = [...sec.querySelectorAll(".pills button")];
  const N = slides.length, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, pal = "kiln", timer = 0, hover = false, seen = true;
  deck.tabIndex = 0;

  function place() {
    slides.forEach((s, k) => {
      let o = (k - i + N) % N; if (o > N / 2) o -= N;
      s.style.setProperty("--o", o);
      s.dataset.pos = Math.abs(o) > 1 ? (o < 0 ? "-2" : "2") : String(o);
      s.setAttribute("aria-hidden", o !== 0);
    });
    cap.firstElementChild.textContent = slides[i].dataset.name;
    cap.lastElementChild.textContent = slides[i].dataset.idea;
  }
  const go = k => { i = (k + N) % N; place(); };
  const tick = () => { if (!hover && seen && !document.hidden) go(i + 1); };
  const restart = () => { clearInterval(timer); if (!still) timer = setInterval(tick, 3200); };

  function paint(p) {
    pal = p;
    slides.forEach(s => {
      const f = s.dataset.f;
      s.querySelector("img").src = `${base}${p === "night" ? f + "-night" : `${f}-${p}-day`}.webp`;
    });
    pills.forEach(b => b.setAttribute("aria-pressed", b.dataset.p === p));
    sec.classList.toggle("is-night", p === "night");
  }
  pills.forEach(b => b.addEventListener("click", () => { paint(b.dataset.p); restart(); }));

  slides.forEach((s, k) => s.addEventListener("click", () => { if (k !== i) { go(k); restart(); } }));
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
  slides.forEach(s => { s.querySelector("img").draggable = false; });

  if ("IntersectionObserver" in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(deck);
  // 手指或滑鼠靠近某個配色時，先把那組圖抓進快取，按下去不閃（不預先全抓，省手機流量）
  pills.forEach(b => b.addEventListener("pointerenter", () => slides.forEach(s => {
    const f = s.dataset.f; new Image().src = `${base}${b.dataset.p === "night" ? f + "-night" : `${f}-${b.dataset.p}-day`}.webp`;
  }), { once: true }));

  place(); restart();
})();
