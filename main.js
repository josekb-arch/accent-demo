const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isMobile = () => innerWidth <= 768;

/* ---------- puntos de venta (tiendas ficticias) ---------- */
const STORES = [
  ["Abarrotes La Paloma", "Av. Álvaro Obregón 120, Roma Nte., 06700 CDMX", 0.58, 0.52],
  ["Café Jacaranda", "Calle Durango 210, Roma Nte., 06700 CDMX", 0.55, 0.45],
  ["Bar El Faro Azul", "Calle Ámsterdam 85, Condesa, 06100 CDMX", 0.49, 0.58],
  ["Mercadito Verde", "Av. Michoacán 30, Condesa, 06140 CDMX", 0.45, 0.66],
  ["Cantina La Tilma", "Calle Madero 44, Centro, 06000 CDMX", 0.74, 0.30],
  ["Tiendita Doña Lucha", "Calle Londres 160, Juárez, 06600 CDMX", 0.62, 0.36],
  ["Cocina Maíz Azul", "Av. Coyoacán 1450, Del Valle, 03100 CDMX", 0.61, 0.82],
  ["Deli San Ángel", "Calle Madero 12, San Ángel, 01000 CDMX", 0.30, 0.90],
  ["Pulquería Moderna", "Calle Francisco Sosa 40, Coyoacán, 04000 CDMX", 0.75, 0.88],
  ["Súper del Barrio", "Av. Revolución 820, Mixcoac, 03910 CDMX", 0.36, 0.78],
  ["Terraza Polanco", "Av. Masaryk 300, Polanco, 11560 CDMX", 0.32, 0.30],
  ["Mezcalería Luna", "Calle Colima 99, Roma Nte., 06700 CDMX", 0.53, 0.50],
  ["Panadería Trigal", "Calle Tamaulipas 66, Condesa, 06140 CDMX", 0.47, 0.62],
  ["Bodega Escandón", "Calle Agrarismo 45, Escandón, 11800 CDMX", 0.42, 0.72],
];
function buildMap() {
  const host = $("#map"); if (!host) return;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 1440, H = 800; let p = "";
  p += `<rect width="${W}" height="${H}" fill="#ffe9dc"/>`;
  p += `<path d="M-20 ${H * 0.18} C 400 ${H * 0.3}, 700 ${H * 0.05}, ${W + 20} ${H * 0.22}" stroke="#ffd2b8" stroke-width="26" fill="none"/>`;
  for (let k = 0; k < 9; k++) p += `<ellipse cx="${rnd() * W}" cy="${rnd() * H}" rx="${40 + rnd() * 90}" ry="${30 + rnd() * 60}" fill="#ffdcc6"/>`;
  for (let k = 0; k < 46; k++) { const x = rnd() * W, a = (rnd() - 0.5) * 0.5; p += `<line x1="${x}" y1="-10" x2="${x + Math.tan(a) * H}" y2="${H + 10}" stroke="#fff" stroke-width="${rnd() < 0.2 ? 7 : 2.5}"/>`; }
  for (let k = 0; k < 34; k++) { const y = rnd() * H, a = (rnd() - 0.5) * 0.4; p += `<line x1="-10" y1="${y}" x2="${W + 10}" y2="${y + Math.tan(a) * W}" stroke="#fff" stroke-width="${rnd() < 0.2 ? 7 : 2.5}"/>`; }
  p += `<path d="M0 ${H * 0.62} Q ${W * 0.5} ${H * 0.4} ${W} ${H * 0.7}" stroke="#ffc6a6" stroke-width="10" fill="none"/>`;
  STORES.forEach((s, i) => { const x = s[2] * W, y = s[3] * H; p += `<g class="pin" data-i="${i}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="17" fill="#ff5000" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Newsreader,serif" font-size="18" fill="#fff">b</text></g>`; });
  for (let k = 0; k < 26; k++) { const x = 0.35 * W + rnd() * 0.55 * W, y = 0.1 * H + rnd() * 0.85 * H; p += `<circle cx="${x}" cy="${y}" r="11" fill="#ff5000" stroke="#fff" stroke-width="2" opacity=".85"/>`; }
  host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${p}</svg>`;
  const pop = document.createElement("div"); pop.className = "map-pop"; pop.hidden = true; host.appendChild(pop);
  let z = 1; const svg = $("svg", host);
  $$(".map-zoom__btn").forEach(b => b.addEventListener("click", () => { z = Math.min(2.2, Math.max(1, z + 0.3 * +b.dataset.z)); svg.style.transform = `scale(${z})`; }));
  const show = i => {
    $$(".pin").forEach(e => e.classList.toggle("is-on", +e.dataset.i === i));
    $$(".address").forEach(e => e.classList.toggle("is-on", +e.dataset.i === i));
    const g = $(`.pin[data-i="${i}"]`, host); if (!g) return;
    const r = g.getBoundingClientRect(), hr = host.getBoundingClientRect();
    pop.innerHTML = `<b>${STORES[i][0]}</b>${STORES[i][1]}`; pop.style.left = r.left - hr.left + r.width / 2 + "px"; pop.style.top = r.top - hr.top + "px"; pop.hidden = false;
  };
  host.addEventListener("pointerover", e => { const g = e.target.closest(".pin"); if (g) show(+g.dataset.i); });
  window.__showStore = show;
}
function buildList() {
  const ul = $("#addr"), err = $("#perr"), box = $("#plist"), prev = $("#pprev"), next = $("#pnext");
  const render = list => {
    ul.innerHTML = list.map(([n, a], i) => `<li class="address" data-i="${STORES.findIndex(s => s[0] === n)}"><p class="address__title">${n}</p><address class="address__content">${a}</address><a class="address__link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}" target="_blank" rel="noopener" aria-label="Voy: cómo llegar a ${a}">Voy</a></li>`).join("");
    box.scrollTop = 0; upd();
  };
  const upd = () => { prev.disabled = box.scrollTop < 4; next.disabled = box.scrollTop + box.clientHeight >= box.scrollHeight - 4; };
  box.addEventListener("scroll", upd, { passive: true });
  prev.onclick = () => box.scrollBy({ top: -328, behavior: "smooth" });
  next.onclick = () => box.scrollBy({ top: 328, behavior: "smooth" });
  ul.addEventListener("pointerover", e => { const li = e.target.closest(".address"); if (li && window.__showStore && !isMobile()) window.__showStore(+li.dataset.i); });
  $("#search").addEventListener("submit", e => {
    e.preventDefault(); const q = e.target.search.value.trim();
    const list = q ? STORES.filter(s => s[1].includes(q)) : STORES;
    err.hidden = list.length > 0; render(list.length ? list : STORES);
  });
  render(STORES);
}

/* ---------- loader ---------- */
function teeth() { const g = $("#teeth"); if (!g) return; let s = ""; for (let i = 0; i < 21; i++) { const a = (i / 21) * Math.PI * 2; s += `<circle cx="${50 + Math.cos(a) * 43}" cy="${50 + Math.sin(a) * 43}" r="5.2" fill="#c4c4cb"/>`; } g.innerHTML = s; }

async function boot() {
  teeth(); buildMap(); buildList();
  const dlg = $("#aviso");
  $$("[data-aviso]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); dlg.showModal(); }));
  $$("[data-demo]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); dlg.showModal(); }));
  $$("dialog [data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());
  $$("[data-creditos]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); $("#creditos").showModal(); }));

  const gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  const lenis = !reduce && window.Lenis ? new window.Lenis({ duration: 1.15, smoothWheel: true }) : null;
  if (lenis) { lenis.on("scroll", ST.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); lenis.stop(); }

  // GL
  var scene = null;
  const glOK = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
  const pct = $("#pct"); const LT0 = performance.now(); let ready = false, shown = 0;
  const MIN = reduce ? 300 : 2500;
  const tick = setInterval(() => { const p = Math.min(1, (performance.now() - LT0) / MIN); shown = Math.min(ready ? 100 : 92, Math.round(100 * (1 - Math.pow(1 - p, 2)))); pct.textContent = shown; }, 40);
  const fontsP = document.fonts.ready;
  let scenePromise = Promise.resolve(null);
  if (glOK) scenePromise = import("./scene.js?v=1").then(m => m.initScene($("#gl"), { mobile: isMobile() })).catch(e => { console.warn("gl off", e && e.message); return null; });
  else document.documentElement.classList.add("no-gl");
  await fontsP; scene = await scenePromise; if (!scene) document.documentElement.classList.add("no-gl");
  ready = true; while (performance.now() - LT0 < MIN + 80) await new Promise(r => setTimeout(r, 40)); clearInterval(tick); pct.textContent = 100;
  const loader = $("#loader"); loader.classList.add("is-done");
  setTimeout(() => loader.classList.add("is-out"), reduce ? 0 : 500);
  document.body.classList.remove("is-loading"); if (lenis) lenis.start();

  const state = { scrollY: 0, prodTop: 1, prodExit: 1, endTop: 0, endH: 1, reveals: [0, 0, 0], intro: reduce ? 1 : 0 };
  if (!reduce) gsap.to(state, { intro: 1, duration: 1.6, ease: "expo.out", delay: 0.25 }); else state.intro = 1;
  // hero intro
  if (!reduce) {
    gsap.from(".appHero__logo", { yPercent: 18, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.35 });
    gsap.from(".appHero__text-container p", { y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.8 });
    gsap.from(".appHero__scroll", { opacity: 0, y: -10, duration: 0.8, delay: 1.3 });
    gsap.from(".appHeader__commander", { opacity: 0, scale: 0.8, duration: 0.8, delay: 0.6, ease: "back.out(2)" });
  }
  $("#heroScroll").onclick = () => { const y = $("#productos").offsetTop; lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: "smooth" }); };

  // product reveals (clip-path)
  const pin = $("#productos"), prods = $$(".product");
  const measure = () => {
    state.prodTop = pin.offsetTop; state.prodExit = pin.offsetTop + pin.offsetHeight - innerHeight;
    const e = $("#historia"); state.endTop = e.offsetTop; state.endH = e.offsetHeight;
  };
  measure(); addEventListener("resize", () => { measure(); ST.refresh(); });
  const VH = () => innerHeight;
  const onScroll = () => {
    const s = scrollY; state.scrollY = s;
    const rel = s - state.prodTop, vh = VH();
    prods.forEach((p, i) => {
      if (i === 0) return;
      const r = Math.min(1, Math.max(0, (rel - (i * 2 - 1.15) * vh) / (1 * vh)));
      state.reveals[i - 1] = r;
      p.style.clipPath = `inset(${(1 - r) * 100}% 0 0)`;
    });
    prods.forEach((p, i) => {
      const rin = i === 0 ? 1 : state.reveals[i - 1], rout = i < prods.length - 1 ? state.reveals[i] : 0;
      const a = Math.min(1, Math.max(0, (rin - 0.5) / 0.4)) * (1 - Math.min(1, rout / 0.3));
      if (p._a !== a) { p._a = a; p.style.setProperty("--ta", a.toFixed(3)); }
    });
    // fruits parallax within products
    prods.forEach((p, i) => {
      const f = $(".product__fruit", p); if (!f || reduce) return;
      const local = (rel - i * 2 * vh) / vh; // -1..2
      f.style.transform = `translate3d(0,${-local * 60}px,0) rotate(${local * 14}deg)`;
    });
    // header
    const h = $("#header"); let col = "red";
    for (const sec of $$("[data-header]")) { const r = sec.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { col = sec.dataset.header; break; } }
    if (s > state.prodTop - 60 && s < state.prodExit + vh * 0.2) col = "white";
    if (col === "orange" && s + 40 > state.endTop && s + 40 < state.endTop + state.endH * 0.42) col = "white";
    h.className = "appHeader" + (col === "white" ? "" : " appHeader--" + col) + (s > vh * 0.5 ? " appHeader--visible" : "");
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // media parallax
  if (!reduce) {
    $$(".image, .story-media__video").forEach(el => gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }));
    $$(".appEnd__fruit").forEach((el, i) => gsap.fromTo(el, { y: 120 + i * 40, rotate: -20 + i * 15 }, { y: -120 - i * 50, rotate: 25 - i * 10, ease: "none", scrollTrigger: { trigger: "#historia", start: "top bottom", end: "bottom top", scrub: true } }));
    $$(".appEnd__block").forEach(b => gsap.from(b.children, { y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 80%" } }));
    gsap.from(".salepoint__searchbar", { y: 80, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: "#puntos", start: "top 70%" } });
  }
  // wavy headline driven by velocity
  const disp = document.getElementById("ondasMap"); let wv = 0;
  // video
  const vid = $("#story");
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { vid.play().catch(() => {}); } else vid.pause(); }, { rootMargin: "200px" }).observe(vid);

  // marquees (ancho cacheado en resize, solo se animan si están a la vista)
  const mq = $$(".marquee").map(m => ({ m, inners: $$(".marquee__inner", m), x: 0, w: 1, on: false, sp: +m.dataset.speed || 1 }));
  const measureMq = () => mq.forEach(o => { o.w = o.inners[0].offsetWidth + parseFloat(getComputedStyle(o.inners[0]).columnGap || 0) || 1; });
  measureMq(); addEventListener("resize", measureMq); document.fonts.ready.then(measureMq);
  const mio = new IntersectionObserver(es => es.forEach(e => { const o = mq.find(q => q.m === e.target); if (o) o.on = e.isIntersecting; }), { rootMargin: "50px" });
  mq.forEach(o => mio.observe(o.m));
  // render bajo demanda: se dibuja mientras hay actividad (scroll, puntero, resize, intro) y se duerme tras 3 s quieto
  let lastAct = performance.now();
  const wake = () => { lastAct = performance.now(); };
  ["scroll", "pointermove", "touchstart", "touchmove", "resize", "keydown"].forEach(ev => addEventListener(ev, wake, { passive: true }));
  let lastS = scrollY, vel = 0;
  gsap.ticker.add(() => {
    const s = scrollY; vel += ((s - lastS) - vel) * 0.2; lastS = s;
    const moving = Math.abs(vel) > 0.05;
    if (moving) wake();
    if (!reduce) mq.forEach(o => {
      if (!o.on) return;
      o.x -= o.sp * (1 + Math.min(6, Math.abs(vel) * 0.08));
      if (-o.x >= o.w) o.x += o.w;
      o.inners.forEach(n => (n.style.transform = `translate3d(${o.x}px,0,0)`));
    });
    if (disp && (moving || wv > 0.05)) { const tgt = reduce ? 0 : Math.min(40, Math.abs(vel) * 1.6); wv += (tgt - wv) * 0.1; disp.setAttribute("scale", wv.toFixed(1)); }
    if (scene) {
      const vh = innerHeight; const endVis = s + vh > state.endTop && s < state.endTop + state.endH;
      const show = s < state.prodExit + vh * 1.1 || endVis;
      scene.renderer.domElement.style.visibility = show ? "visible" : "hidden";
      if (show && (state.intro < 1 || performance.now() - lastAct < 3000)) scene.frame(state);
    }
  });
  ST.refresh();
}
if (document.readyState === "complete" || document.readyState === "interactive") window.addEventListener("load", boot, { once: true }); else window.addEventListener("load", boot, { once: true });
