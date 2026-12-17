(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* Split hero letters */
  $$(".split").forEach((el) => {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c;
      s.style.transitionDelay = `${i * 45}ms`;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
    });
  });

  /* Boot screen */
  const boot = $("#boot");
  const finishBoot = () => {
    boot.classList.add("done");
    document.body.classList.add("loaded");
  };
  let seen = false;
  try { seen = sessionStorage.getItem("booted") === "1"; } catch (_) {}
  if (reduce || seen) {
    finishBoot();
  } else {
    const lines = [
      "> initialising adnan.dev",
      "> loading python, django, react ........ ok",
      "> running 800+ tests ................... ok",
      "> location: dubai, uae ................. ok",
      "> status: available for hire",
    ];
    const pre = $("#bootText");
    let i = 0;
    const tick = setInterval(() => {
      pre.textContent += (i ? "\n" : "") + lines[i];
      i++;
      if (i === lines.length) {
        clearInterval(tick);
        setTimeout(finishBoot, 380);
      }
    }, 210);
    boot.addEventListener("click", () => { clearInterval(tick); finishBoot(); });
    try { sessionStorage.setItem("booted", "1"); } catch (_) {}
  }

  /* Rotating role words */
  const words = ["marketplaces", "e-commerce stores", "REST APIs", "CMS websites", "payment flows", "Android apps"];
  const rot = $("#rotator");
  if (!reduce) {
    let w = 0;
    setInterval(() => {
      w = (w + 1) % words.length;
      const target = words[w];
      let n = rot.textContent.length;
      const del = setInterval(() => {
        n--;
        rot.textContent = rot.textContent.slice(0, n);
        if (n <= 0) {
          clearInterval(del);
          let k = 0;
          const typ = setInterval(() => {
            k++;
            rot.textContent = target.slice(0, k);
            if (k >= target.length) clearInterval(typ);
          }, 55);
        }
      }, 30);
    }, 2800);
  }

  /* Interactive dot field */
  const canvas = $("#field");
  const ctx = canvas.getContext("2d");
  let W, H, dots = [], mouse = { x: -9999, y: -9999 }, raf;
  const GAP = 34;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = GAP / 2; y < H; y += GAP)
      for (let x = GAP / 2; x < W; x += GAP) dots.push({ x, y });
    if (reduce) draw(0);
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      const dx = d.x - mouse.x, dy = d.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const near = Math.max(0, 1 - dist / 180);
      const wave = reduce ? 0 : (Math.sin(d.x * 0.012 + t * 0.0012) + Math.cos(d.y * 0.014 + t * 0.001)) * 0.25 + 0.5;
      const r = 1 + near * 2.6;
      const alpha = 0.08 + wave * 0.12 + near * 0.8;
      const ox = near ? (dx / (dist || 1)) * near * 10 : 0;
      const oy = near ? (dy / (dist || 1)) * near * 10 : 0;
      ctx.beginPath();
      ctx.fillStyle = near > 0.05 ? `rgba(239,68,68,${alpha})` : `rgba(255,255,255,${alpha * 0.6})`;
      ctx.arc(d.x + ox, d.y + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) raf = requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener("resize", resize);
  const hero = $(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  if (!reduce) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
      else cancelAnimationFrame(raf);
    }).observe(hero);
  }

  /* Portrait tilt */
  const tilt = $("[data-tilt]");
  if (finePointer && !reduce && tilt) {
    tilt.addEventListener("pointermove", (e) => {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg)`;
    });
    tilt.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }

  /* Cursor ring + magnetic buttons */
  if (finePointer && !reduce) {
    const ring = $("#cursorRing");
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; ring.classList.add("on"); });
    document.addEventListener("pointerleave", () => ring.classList.remove("on"));
    (function loop() {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    })();
    $$("a, button, summary, input").forEach((el) => {
      el.addEventListener("pointerenter", () => ring.classList.add("hover"));
      el.addEventListener("pointerleave", () => ring.classList.remove("hover"));
    });
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* Spotlight on cards and boxes */
  $$(".card, .box").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* Reveal on scroll + counters */
  const counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    (function step(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      const c = e.target.querySelector("[data-count]");
      if (c) countUp(c);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  /* Scroll progress, nav state, timeline fill, active link */
  const bar = $("#progress"), nav = $("#nav"), fill = $(".tl-fill"), tl = $("#timeline");
  const links = $$(".nav ul a");
  const sections = links.map((a) => $(a.getAttribute("href")));
  function onScroll() {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.transform = `scaleX(${p})`;
    nav.classList.toggle("scrolled", h.scrollTop > 30);
    const r = tl.getBoundingClientRect();
    const tp = Math.min(1, Math.max(0, (window.innerHeight * 0.75 - r.top) / r.height));
    fill.style.transform = `scaleY(${tp})`;
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) current = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Project filters */
  const chips = $$(".chip");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    chips.forEach((c) => { c.classList.toggle("active", c === chip); c.setAttribute("aria-pressed", c === chip); });
    const f = chip.dataset.filter;
    $$("#projects .card").forEach((card) => {
      const show = f === "all" || card.dataset.cat === f;
      card.classList.toggle("hide", !show);
      if (show) card.classList.add("in");
    });
  }));

  /* Terminal */
  const out = $("#termOut"), form = $("#termForm"), input = $("#termIn");
  const cmds = {
    help: "Commands: about · skills · projects · experience · education · languages · contact · hire · clear",
    about: "Full stack developer in Dubai. I build marketplaces, e-commerce stores and CMS platforms, from the first client brief to production support.",
    skills: "Python, Django, DRF, FastAPI, Celery · React, Next.js, Tailwind, HTMX, GSAP · PostgreSQL, PostGIS, MongoDB, Redis · Docker, GitHub Actions, Nginx, AWS, Azure · Stripe, Razorpay, Google Maps, Mapbox",
    projects: "Real estate marketplace (250+ tests) · MindCare therapy platform (300+ tests) · beauty marketplace · fragrance e-commerce (39 endpoints) · beverage site · 6-language corporate site · lighting catalogue · B2B wholesale · fintech site · MyHelper Android app. Scroll up to #work for details.",
    experience: "Nov 2025 – now: Full Stack Developer, Advoxy IT Solutions, Dubai.\nJul 2024 – Oct 2025: Junior Web Developer (Part-time), Advoxy IT Solutions.\nMay – Jun 2024: Web Development Intern, Advoxy IT Solutions (remote).",
    education: "B.Sc. Computer Applications, Sacred Heart College, Thevara (2022 – 2025).\nPython Full Stack Development, Zoople Technologies (certified, Aug – Nov 2025).",
    languages: "English · Arabic · Hindi · Malayalam · Tamil",
    contact: 'WhatsApp: <a href="https://wa.me/971507708329" target="_blank" rel="noopener">wa.me/971507708329</a>\nPhone: <a href="tel:+971507708329">+971 50 770 8329</a>\nLinkedIn: <a href="https://www.linkedin.com/in/adnan-ummer" target="_blank" rel="noopener">linkedin.com/in/adnan-ummer</a>\nGitHub: <a href="https://github.com/AdnanUmmer" target="_blank" rel="noopener">github.com/AdnanUmmer</a>',
    hire: "Great choice. I'm in Dubai and available immediately. Type 'contact' to reach me.",
    sudo: "Nice try. Permission granted only after an interview.",
    ls: "about  skills  projects  experience  education  languages  contact  hire",
    whoami: "You're a recruiter with excellent taste.",
  };
  function print(html, cls) {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    p.innerHTML = html;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  }
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    print(`$ ${esc(raw)}`, "cmd");
    const c = raw.toLowerCase().replace(/^sudo\s.+/, "sudo");
    if (c === "clear") { out.innerHTML = ""; return; }
    print((Object.hasOwn(cmds, c) && cmds[c]) || `Command not found: ${esc(raw)}. Type <span class="hl">help</span>.`);
  });
  $(".term").addEventListener("click", () => input.focus({ preventScroll: true }));
})();
