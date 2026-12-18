/* =========================================================
   REDIMIDOS · «El Amanecer» — script.js
   Constantes únicas del negocio (todo enlace wa.me sale de aquí)
   ========================================================= */
const WHATSAPP_NUMBER = "526311268099";
const NEGOCIO = "Redimidos";

(function () {
  "use strict";

  /* ---------- Utilidades ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let vw = innerWidth, vh = innerHeight;
  const L = reduce ? 1 : 0.08; // «motion slow»

  /* ---------- WhatsApp ---------- */
  const waUrl = (t) => "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(t);
  const HAY_WA = /^\d{10,15}$/.test(WHATSAPP_NUMBER);
  function initWA() {
    $$("[data-wa]").forEach((a) => {
      if (!HAY_WA) { a.style.display = "none"; return; }
      a.href = waUrl(a.dataset.waText || "Hola, quiero más información.");
      a.target = "_blank";
      a.rel = "noopener";
    });
    if (!HAY_WA) {
      const b = $("#enviar"); if (b) b.style.display = "none";
      const s = $("#sinWa"); if (s) s.hidden = false;
    }
  }

  /* ---------- Revelado con triple respaldo ---------- */
  const revealEls = [];
  function initReveal() {
    // escalonado automático de grupos
    $$("[data-diag]").forEach((g) => {
      const cols = g.classList.contains("losas") ? (vw >= 720 ? 3 : 2) : (vw >= 1100 ? 3 : 2);
      Array.from(g.children).forEach((c, i) => {
        c.style.setProperty("--i", Math.floor(i / cols) + (i % cols));
      });
    });
    revealEls.push(...$$("[data-reveal]"));
    const show = (el) => { el.classList.add("is-in"); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
      revealEls.forEach((el) => io.observe(el));
    }
    const porGeometria = () => {
      revealEls.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.94 && r.bottom > 0) show(el);
      });
    };
    let pend = false;
    const pide = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; porGeometria(); }); };
    addEventListener("scroll", pide, { passive: true });
    addEventListener("resize", pide);
    setTimeout(porGeometria, 2000);
    setTimeout(() => revealEls.forEach(show), 4000 + 2000); // a los ~6 s todo visible
    if (reduce) revealEls.forEach(show);
    porGeometria();
  }

  /* ---------- Cargador ---------- */
  function listo() { root.classList.remove("cargando"); root.classList.add("listo"); }
  function cargador() {
    const c = $("#cargador");
    if (!c) { listo(); return; }
    root.classList.add("cargando");
    const num = $("#carNum");
    const dur = 1900;
    if (window.anime) {
      const o = { v: 0 };
      window.anime({ targets: o, v: 100, duration: dur, easing: "easeInOutQuad", round: 1, update: () => { num.textContent = o.v; } });
    } else {
      const t0 = performance.now();
      (function paso(t) {
        const k = clamp((t - t0) / dur);
        num.textContent = Math.round(100 * (k * k * (3 - 2 * k)));
        if (k < 1) requestAnimationFrame(paso);
      })(t0);
    }
    setTimeout(() => { num.textContent = "100"; c.classList.add("sale"); }, dur);
    setTimeout(() => {
      c.classList.add("fin");
      listo();
      setTimeout(() => c.remove(), 800);
    }, 2400);
  }

  /* ---------- Encabezado / menú ---------- */
  const cab = $("#cab");
  function menu() {
    const b = $("#burger"), m = $("#menu");
    if (!b || !m) return;
    const cierra = () => { root.classList.remove("menu-abierto"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", "Abrir menú"); document.body.style.overflow = ""; };
    b.addEventListener("click", () => {
      const abre = !root.classList.contains("menu-abierto");
      root.classList.toggle("menu-abierto", abre);
      b.setAttribute("aria-expanded", String(abre));
      b.setAttribute("aria-label", abre ? "Cerrar menú" : "Abrir menú");
      document.body.style.overflow = abre ? "hidden" : "";
    });
    $$("a", m).forEach((a) => a.addEventListener("click", cierra));
    addEventListener("keydown", (e) => { if (e.key === "Escape") cierra(); });
    addEventListener("resize", () => { if (innerWidth >= 1000) cierra(); });
  }

  /* ---------- Luciérnagas (canvas) ---------- */
  const lu = { vis: true, ptr: { x: -999, y: -999 }, draw: () => {}, step: () => {} };
  function luciernagas() {
    const cv = $("#luci"); if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    let w = 0, h = 0, dpr = 1, ps = [];
    const hero = $("#inicio");
    const N = () => (innerWidth >= 900 ? 140 : 60);
    function init() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = Array.from({ length: N() }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vy: -(0.15 + Math.random() * 0.4), ph: Math.random() * 6.28,
        r: 0.8 + Math.random() * 1.4, a: 0.4 + Math.random() * 0.6
      }));
    }
    function paso(t) {
      ps.forEach((p) => {
        p.y += p.vy; p.x += Math.sin(t * 0.001 + p.ph) * 0.35;
        const dx = p.x - lu.ptr.x, dy = p.y - lu.ptr.y, d = Math.hypot(dx, dy);
        if (d < 120 && d > 0) { const f = (120 - d) / 120 * 2.2; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      });
    }
    function dibuja() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        for (let j = i + 1; j < ps.length; j++) {
          const q = ps[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < 12100) {
            ctx.strokeStyle = "rgba(255,200,107," + (0.22 * (1 - Math.sqrt(d2) / 110)).toFixed(3) + ")";
            ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      ps.forEach((p) => {
        ctx.fillStyle = "rgba(245,165,36," + (p.a * 0.18).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = "rgba(255,214,140," + p.a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      });
    }
    init();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(init, 200); });
    const mueve = (x, y) => { const r = cv.getBoundingClientRect(); lu.ptr.x = x - r.left; lu.ptr.y = y - r.top; };
    hero.addEventListener("pointermove", (e) => mueve(e.clientX, e.clientY));
    hero.addEventListener("pointerleave", () => { lu.ptr.x = lu.ptr.y = -999; });
    hero.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) mueve(t.clientX, t.clientY); }, { passive: true });
    hero.addEventListener("touchend", () => { lu.ptr.x = lu.ptr.y = -999; });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { lu.vis = es[0].isIntersecting; }).observe(hero);
    lu.step = (t) => { if (lu.vis && !document.hidden) { paso(t); dibuja(); } };
    if (reduce) { dibuja(); lu.step = () => {}; }
  }

  /* ---------- Hero: inclinación 3D del sol y chat ---------- */
  const tilt = { rx: 0, ry: 0, tx: 0, ty: 0 };
  function heroInteract() {
    const hero = $("#inicio"), el = $("#solTilt");
    if (!hero || !el || !fine || reduce) return;
    hero.addEventListener("pointermove", (e) => {
      if (innerWidth < 1000) return;
      tilt.ty = ((e.clientX / vw) - 0.5) * 16;
      tilt.tx = -((e.clientY / vh) - 0.5) * 16;
    });
    hero.addEventListener("pointerleave", () => { tilt.tx = tilt.ty = 0; });
  }
  async function chat() {
    const b1 = $("#chB1"), b2 = $("#chB2"), ty = $("#chTy");
    if (!b1 || !b2 || !ty) return;
    const t1 = "Hola 👋 quiero información", t2 = "¡Hola! Cuéntame qué necesitas.";
    if (reduce) { b1.textContent = t1; b2.textContent = t2; b1.classList.add("show"); b2.classList.add("show"); return; }
    for (;;) {
      b1.classList.remove("show"); b2.classList.remove("show"); ty.classList.remove("show");
      b1.textContent = ""; b2.textContent = "";
      await sleep(700);
      b1.classList.add("show");
      for (const ch of Array.from(t1)) { b1.textContent += ch; await sleep(55); }
      await sleep(500);
      ty.classList.add("show"); await sleep(1400); ty.classList.remove("show");
      b2.textContent = t2; b2.classList.add("show");
      await sleep(3200);
    }
  }

  /* ---------- Manifiesto: palabras ---------- */
  let words = [];
  function manifiesto() {
    const p = $("#manifP"); if (!p) return;
    const envuelve = (nodo, clave) => {
      Array.from(nodo.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "pw" + (clave ? " k" : "");
            s.textContent = t; frag.appendChild(s); words.push(s);
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) envuelve(n, n.tagName === "STRONG");
      });
    };
    envuelve(p, false);
    if (!reduce) words.forEach((w) => w.style.setProperty("--o", ".16"));
  }

  /* ---------- Cierre: letras ---------- */
  function letrasCierre() {
    const h = $("#cierreH"); if (!h) return;
    let k = 0;
    const proc = (nodo) => {
      Array.from(nodo.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            const pal = document.createElement("span"); pal.className = "pal";
            Array.from(t).forEach((ch) => {
              const s = document.createElement("span"); s.className = "l"; s.style.setProperty("--k", k++); s.textContent = ch; pal.appendChild(s);
            });
            frag.appendChild(pal);
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) proc(n);
      });
    };
    proc(h);
  }

  /* ---------- Bento: iconos animados y tilt ---------- */
  function bento() {
    $$(".tarj").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
        if (fine && !reduce) c.style.transform = "perspective(900px) rotateX(" + (-(y - 0.5) * 12).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 12).toFixed(2) + "deg)";
      });
      c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
    if (!window.anime || reduce) return;
    const a = window.anime;
    a.timeline({ loop: true })
      .add({ targets: ".ico-a .bu", opacity: [0, 1], translateY: [10, 0], duration: 600, delay: a.stagger(450), easing: "easeOutCubic" })
      .add({ targets: ".ico-a .bu", opacity: 0, duration: 400, delay: 1500, easing: "linear" });
    a({ targets: ".ico-b .chk", strokeDashoffset: [100, 0], duration: 900, easing: "easeInOutSine", loop: true, endDelay: 3100 });
    a({ targets: ".ico-c .ba", scaleX: [0.25, 1], delay: a.stagger(200), duration: 900, direction: "alternate", loop: true, easing: "easeInOutSine", endDelay: 600 });
  }

  /* ---------- Losas → formulario ---------- */
  const INTENCION = {
    info: ["Quiero información", "Quiero información sobre Redimidos."],
    cotizacion: ["Quiero una cotización", "Me gustaría saber costos."],
    duda: ["Tengo una duda", "Tengo una pregunta: "],
    agendar: ["Quiero agendar", "Busco agendar un día y una hora."],
    seguimiento: ["Quiero dar seguimiento", "Ya les escribí antes y quiero dar seguimiento."],
    otra: ["Quiero comentarte otra cosa", ""]
  };
  const CUANDO = { hoy: "hoy", semana: "esta semana", sinprisa: "sin prisa, cuando les sea posible" };
  let semilla = "";
  function mensaje(nombre) {
    const f = $("#form");
    const intent = (f.querySelector("input[name=intent]:checked") || {}).value || "info";
    const cuando = (f.querySelector("input[name=cuando]:checked") || {}).value || "sinprisa";
    const det = $("#f-detalle").value.trim();
    return "Hola, soy " + nombre + ". " + INTENCION[intent][0] + ". " + (det ? det + " " : "") +
      "Me gustaría tener respuesta " + CUANDO[cuando] + ". (Enviado desde la página de " + NEGOCIO + ")";
  }
  function formulario() {
    const f = $("#form"); if (!f) return;
    const nombre = $("#f-nombre"), det = $("#f-detalle"), burb = $("#burb"), est = $("#estado");
    const vista = () => { burb.textContent = mensaje(nombre.value.trim() || "…"); };
    f.addEventListener("input", vista); f.addEventListener("change", vista);
    vista();
    $$(".losa").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px");
      });
      b.addEventListener("click", () => {
        const k = b.dataset.intent;
        const radio = f.querySelector("input[name=intent][value=" + k + "]");
        if (radio) radio.checked = true;
        if (!det.value.trim() || det.value === semilla) { semilla = INTENCION[k][1]; det.value = semilla; }
        vista();
        $("#contacto").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        setTimeout(() => nombre.focus({ preventScroll: true }), 700);
      });
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!HAY_WA) return;
      const n = nombre.value.trim();
      nombre.closest(".campo").classList.toggle("err", !n);
      est.className = "estado";
      if (!n) { est.textContent = "Escribe tu nombre para armar tu mensaje."; est.classList.add("mal"); nombre.focus(); return; }
      const url = waUrl(mensaje(n));
      const w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
      est.textContent = "Listo, se abrió WhatsApp con tu mensaje."; est.classList.add("bien");
      const r = $("#enviar").getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2);
    });
    // tilt del teléfono
    const tel = $("#tel"), esc = $(".tel-escena");
    if (tel && fine && !reduce) {
      esc.addEventListener("pointermove", (e) => {
        if (innerWidth < 1000) return;
        const r = esc.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        tel.style.animation = "none";
        tel.style.transform = "rotateY(" + (-14 + dx * 14) + "deg) rotateX(" + (6 - dy * 12) + "deg)";
      });
      esc.addEventListener("pointerleave", () => { tel.style.transform = ""; tel.style.animation = ""; });
    }
  }

  /* ---------- Estallido de partículas (anime.js) ---------- */
  function burst(x, y) {
    if (!window.anime || reduce) return;
    for (let i = 0; i < 28; i++) {
      const d = document.createElement("i");
      d.style.cssText = "position:fixed;z-index:400;left:" + x + "px;top:" + y + "px;width:8px;height:8px;margin:-4px;border-radius:50%;pointer-events:none;background:" + (i % 3 ? "#FFC86B" : "#FF6B4A") + ";box-shadow:0 0 10px #F5A524";
      document.body.appendChild(d);
      const a = Math.random() * 6.283, dist = 60 + Math.random() * 140;
      window.anime({ targets: d, translateX: Math.cos(a) * dist, translateY: Math.sin(a) * dist, scale: [1, 0], opacity: [1, 0], duration: 800 + Math.random() * 500, easing: "easeOutExpo", complete: () => d.remove() });
    }
  }

  /* ---------- FAQ animado ---------- */
  function faq() {
    $$(".faq summary").forEach((s) => {
      s.addEventListener("click", (e) => {
        e.preventDefault();
        const d = s.parentElement;
        if (d.classList.contains("abierto")) {
          d.classList.remove("abierto");
          setTimeout(() => { if (!d.classList.contains("abierto")) d.open = false; }, 460);
        } else {
          d.open = true;
          requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("abierto")));
        }
      });
    });
  }

  /* ---------- Cursor halo y botones magnéticos ---------- */
  const halo = { x: 0, y: 0, tx: 0, ty: 0, on: false };
  function cursor() {
    const h = $("#halo"); if (!h || !fine || reduce) return;
    h.style.cssText = "display:block;position:fixed;left:0;top:0;z-index:260;pointer-events:none;width:36px;height:36px;margin:-18px 0 0 -18px;border:1.5px solid rgba(255,200,107,.9);border-radius:50%;mix-blend-mode:normal;transition:width .3s,height .3s,margin .3s,background .3s,opacity .3s;opacity:0;display:grid;place-items:center";
    const sp = h.firstElementChild; sp.style.cssText = "font:600 .6rem Sora,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0A0F24;opacity:0;transition:opacity .2s";
    addEventListener("pointermove", (e) => { halo.tx = e.clientX; halo.ty = e.clientY; if (!halo.on) { halo.on = true; halo.x = halo.tx; halo.y = halo.ty; h.style.opacity = "1"; } });
    document.addEventListener("pointerleave", () => { h.style.opacity = "0"; halo.on = false; });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest && e.target.closest("a,button,summary,label,[data-wa]");
      const cta = e.target.closest && e.target.closest("[data-wa]");
      const g = !!t;
      h.style.width = h.style.height = g ? (cta ? "84px" : "56px") : "36px";
      h.style.margin = g ? (cta ? "-42px 0 0 -42px" : "-28px 0 0 -28px") : "-18px 0 0 -18px";
      h.style.background = cta ? "rgba(255,200,107,.92)" : g ? "rgba(255,200,107,.15)" : "transparent";
      sp.style.opacity = cta ? "1" : "0";
    });
    h._el = h;
    halo.el = h;
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Bucle único de scroll ---------- */
  const E = {};
  const sm = {}; // valores suavizados
  const suave = (k, v, t) => (sm[k] = sm[k] === undefined ? v : lerp(sm[k], v, t === undefined ? L : t));
  let lastY = scrollY, vel = 0, arcLen = 0, mqAnims = [];

  function cache() {
    ["hero:#inicio", "mq:#mq", "nombre:#nombre", "manif:#manifiesto", "ayuda:#ayuda", "proceso:#proceso", "cierre:#cierre",
     "barra:#barra", "guia:#guia", "heroTxt:#heroTxt", "heroSol:.hero-sol", "disco:#disco", "discNum:#discNum", "track:#track",
     "trackWrap:#trackWrap", "procVista:#procVista", "arcoFill:#arcoFill", "arcoDot:#arcoDot", "arcoBase:#arcoBase", "solTilt:#solTilt", "caps:#caps"]
      .forEach((p) => { const [k, s] = p.split(":"); E[k] = $(s); });
    E.sec = $$("[data-tema=claro]");
    E.capList = $$(".cap"); E.dots = $$(".nom-dots i");
    if (E.arcoBase && E.arcoBase.getTotalLength) arcLen = E.arcoBase.getTotalLength();
    if (E.mq) mqAnims = $$(".mq-pista", E.mq).map((p) => p.getAnimations && p.getAnimations()[0]).filter(Boolean);
  }

  let capActual = -1;
  function setCap(i) {
    if (i === capActual) return;
    capActual = i;
    E.capList.forEach((c, n) => { c.classList.toggle("on", n === i); c.classList.toggle("pasado", n < i); });
    E.dots.forEach((d, n) => d.classList.toggle("on", n === i));
    if (E.discNum) {
      E.discNum.classList.add("cambia");
      setTimeout(() => { E.discNum.textContent = "0" + (i + 1); E.discNum.classList.remove("cambia"); }, 200);
    }
  }

  function frame(t) {
    const y = scrollY;
    vel = lerp(vel, y - lastY, 0.15); lastY = y;
    const doc = root.scrollHeight - vh;
    const dawn = suave("dawn", doc > 0 ? clamp(y / doc) : 0);

    if (E.barra) E.barra.style.transform = "scaleX(" + dawn.toFixed(4) + ")";
    if (E.guia && vw >= 1000) E.guia.style.transform = "translateY(" + (dawn * (vh - 12)).toFixed(1) + "px)";

    if (cab) {
      cab.classList.toggle("vidrio", y > 40);
      let claro = false;
      for (const s of E.sec) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { claro = true; break; } }
      cab.classList.toggle("claro", claro);
    }

    /* Hero: parallax y luciérnagas */
    if (E.hero && y < vh * 1.3) {
      const hp = clamp(y / E.hero.offsetHeight);
      const hy = suave("hy", y * 0.35);
      E.heroSol && E.heroSol.style.setProperty("--hy", hy.toFixed(1) + "px");
      E.heroTxt && E.heroTxt.style.setProperty("--ho", clamp(1 - hp * 1.35).toFixed(3));
      if (E.solTilt && fine) {
        tilt.rx = lerp(tilt.rx, tilt.tx, 0.08); tilt.ry = lerp(tilt.ry, tilt.ty, 0.08);
        E.solTilt.style.transform = "rotateX(" + tilt.rx.toFixed(2) + "deg) rotateY(" + tilt.ry.toFixed(2) + "deg)";
      }
      lu.step(t);
    }

    /* Marquesina: velocidad e inclinación */
    if (E.mq) {
      const r = E.mq.getBoundingClientRect();
      if (r.bottom > -50 && r.top < vh + 50 && !reduce) {
        const rate = 1 + Math.abs(vel) * 0.03;
        mqAnims.forEach((a) => { a.playbackRate = a.playbackRate === undefined ? 1 : lerp(a.playbackRate, rate, 0.1); });
        E.mq.style.setProperty("--sk", clamp(vel * -0.15, -6, 6).toFixed(2) + "deg");
      }
    }

    /* S3 El nombre fijado */
    if (E.nombre && E.disco) {
      const r = E.nombre.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const pinned = getComputedStyle(E.nombre).height !== "auto" && r.height > vh * 1.5;
        if (pinned) {
          const p = clamp(-r.top / (r.height - vh));
          const ps = suave("nom", p);
          E.disco.style.setProperty("--p", ps.toFixed(4));
          setCap(p < 0.33 ? 0 : p < 0.66 ? 1 : 2);
        }
      }
    }

    /* S4 Manifiesto */
    if (E.manif) {
      const r = E.manif.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const sp = suave("sol", clamp((vh - r.top) / (r.height + vh * 0.2)));
        E.manif.style.setProperty("--sp", sp.toFixed(4));
        const p = $("#manifP");
        if (p && words.length && !reduce) {
          const pr = p.getBoundingClientRect();
          const bp = suave("mp", clamp((vh * 0.85 - pr.top) / (vh * 0.5 + pr.height)));
          const n = words.length;
          for (let i = 0; i < n; i++) {
            const o = 0.16 + 0.84 * clamp(bp * n * 1.15 - i, 0, 1);
            words[i].style.setProperty("--o", o.toFixed(3));
          }
        }
      }
    }

    /* S6 domo */
    if (E.ayuda) {
      const r = E.ayuda.getBoundingClientRect();
      if (r.top < vh + 200 && r.bottom > -100) E.ayuda.style.setProperty("--dome", (60 * (1 - suave("dome", clamp((vh - r.top) / (vh * 0.8))))).toFixed(1) + "px");
    }

    /* S7 Proceso */
    if (E.proceso && E.track) {
      const r = E.proceso.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const horiz = vw >= 1000 && !reduce && r.height > vh * 1.5;
        if (horiz) {
          const p = suave("proc", clamp(-r.top / (r.height - vh)));
          const max = Math.max(0, E.track.scrollWidth - E.procVista.clientWidth);
          E.track.style.transform = "translate3d(" + (-p * max).toFixed(1) + "px,0,0)";
          if (arcLen && E.arcoFill) {
            E.arcoFill.style.strokeDasharray = "100";
            E.arcoFill.style.strokeDashoffset = (100 - p * 100).toFixed(2);
            const pt = E.arcoBase.getPointAtLength(p * arcLen);
            const sv = E.arcoBase.ownerSVGElement.getBoundingClientRect();
            const pr = E.proceso.getBoundingClientRect();
            const sx = sv.width / 1000, sy = sv.height / 130;
            E.arcoDot.style.transform = "translate(" + (sv.left - pr.left + pt.x * sx).toFixed(1) + "px," + (sv.top - pr.top + pt.y * sy).toFixed(1) + "px)";
          }
        } else {
          E.track.style.transform = "";
          const tr = E.trackWrap.getBoundingClientRect();
          const lp = suave("lin", clamp((vh * 0.7 - tr.top) / tr.height));
          E.trackWrap.style.setProperty("--lp", lp.toFixed(4));
        }
      }
    }

    /* S10 cierre */
    if (E.cierre) {
      const r = E.cierre.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) E.cierre.style.setProperty("--cp", suave("cp", clamp((vh - r.top) / (vh + r.height * 0.4))).toFixed(4));
    }

    /* Halo */
    if (halo.on && halo.el) {
      halo.x = lerp(halo.x, halo.tx, 0.2); halo.y = lerp(halo.y, halo.ty, 0.2);
      halo.el.style.transform = "translate(" + halo.x.toFixed(1) + "px," + halo.y.toFixed(1) + "px)";
    }

    requestAnimationFrame(frame);
  }

  /* ---------- Arranque ---------- */
  function init() {
    try { initWA(); } catch (e) {}
    try { manifiesto(); } catch (e) {}
    try { letrasCierre(); } catch (e) {}
    try { initReveal(); } catch (e) { $$("[data-reveal]").forEach((x) => x.classList.add("is-in")); }
    try { cargador(); } catch (e) { listo(); }
    try { menu(); } catch (e) {}
    try { luciernagas(); } catch (e) {}
    try { heroInteract(); } catch (e) {}
    try { bento(); } catch (e) {}
    try { formulario(); } catch (e) {}
    try { faq(); } catch (e) {}
    try { cursor(); } catch (e) {}
    try { chat(); } catch (e) {}
    cache();
    addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; });
    requestAnimationFrame(frame);
    // los animaciones CSS de la marquesina pueden registrarse tarde
    setTimeout(() => { if (E.mq) mqAnims = $$(".mq-pista", E.mq).map((p) => p.getAnimations && p.getAnimations()[0]).filter(Boolean); }, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
