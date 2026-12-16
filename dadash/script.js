(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

  /* ---------- spiral path (used for scroll progress + the rolled börek) ---------- */
  function spiralPath(cx, cy, turns, maxR, startR = 0) {
    const pts = [];
    const steps = turns * 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * Math.PI * 2 - Math.PI / 2;
      const r = startR + (maxR - startR) * t;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`);
    }
    return "M" + pts.join(" L");
  }
  $$(".spiral-progress path").forEach((p) => p.setAttribute("d", spiralPath(50, 50, 3, 44, 3)));
  $(".roll path").setAttribute("d", spiralPath(100, 100, 4, 88, 6));

  /* ---------- split text ---------- */
  function splitText(el) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(" "); return; }
            const word = document.createElement("span");
            word.className = "word";
            [...part].forEach((c) => {
              const s = document.createElement("span");
              s.className = "char"; s.textContent = c; s.style.setProperty("--i", i++);
              word.append(s);
            });
            frag.append(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
    el.classList.add("split");
  }
  $$(".split, .split-on-view").forEach(splitText);
  requestAnimationFrame(() => setTimeout(() => $(".hero h1").classList.add("in"), 150));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => {
    const sib = $$(":scope > .reveal", el.parentElement);
    el.style.setProperty("--d", `${sib.indexOf(el) * 90}ms`);
    io.observe(el);
  });
  $$(".split-on-view").forEach((el) => io.observe(el));

  /* ---------- open / closed badge (London time; hours are placeholder) ---------- */
  const HOURS = { open: 11 * 60 + 30, close: 21 * 60 };
  function londonMinutes() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const h = +parts.find((p) => p.type === "hour").value, m = +parts.find((p) => p.type === "minute").value;
    return h * 60 + m;
  }
  function updateOpen() {
    const now = londonMinutes();
    const open = now >= HOURS.open && now < HOURS.close;
    $$(".dot").forEach((d) => { d.classList.toggle("open", open); d.classList.toggle("closed", !open); });
    $(".open-text").textContent = open ? "Open now · Camden Market" : "Closed now · back at 11:30 · Camden Market";
    const left = HOURS.close - now;
    $(".open-text2").textContent = open
      ? (left <= 60 ? `Open — but hurry, ${left} minutes left` : "Open now — the oven's on")
      : "Closed right now — back at 11:30";
  }
  updateOpen(); setInterval(updateOpen, 60000);

  /* ---------- scroll-driven effects ---------- */
  const bar = $(".sp-fg");
  const nav = $(".nav");
  const heroSpiral = $(".hero-spiral");
  const stretch = $(".stretch");
  const sticky = $(".stretch-sticky");
  const steps = $$(".stretch-steps li");
  const thin = $(".thin-pct");
  let lastY = 0;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.strokeDashoffset = 1 - (max ? y / max : 0);
    nav.classList.toggle("hide", y > lastY && y > 400);
    lastY = y;
    if (!reduce) heroSpiral.style.setProperty("--rot", `${y * 0.12}deg`);

    const r = stretch.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight));
    const s = clamp(p / 0.62), roll = clamp((p - 0.72) / 0.26);
    sticky.style.setProperty("--s", s.toFixed(3));
    sticky.style.setProperty("--r", roll.toFixed(3));
    thin.textContent = Math.round(s * 100);
    const active = p < 0.1 ? 0 : p < 0.42 ? 1 : p < 0.72 ? 2 : 3;
    steps.forEach((li, i) => li.classList.toggle("on", i === active));
  }
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- pointer niceties ---------- */
  if (finePointer && !reduce) {
    const cursor = $(".cursor");
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    })();
    $$("a, button, .item, .polaroid").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("big"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
    });
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${px * 14}deg) rotateX(${py * -14}deg) translateY(-6px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- slicer + box builder ---------- */
  const FILLINGS = [
    { name: "Pulled beef brisket", color: "#6b3a22", desc: "Slow-cooked brisket, pulled by hand, rolled in see-through layers. The one people come back for." },
    { name: "Spinach & cheese", color: "#4d7a3a", desc: "Fresh spinach and salty white cheese. The classic. Vegetarians, this one's yours." },
    { name: "Beef & peppers", color: "#b3331f", desc: "Beef with sweet red peppers — the one in the photo below, sliced and still steaming." },
    { name: "Cheese", color: "#f0e2b0", desc: "Just cheese, just butter, just pastry. Don't overthink it." },
    { name: "Potato", color: "#d9b64f", desc: "Soft spiced potato in crisp layers. Simple, golden, very hard to share." },
  ];
  const log = $(".log");
  const knife = $(".knife");
  const fillDesc = $(".fill-desc");
  const verdict = $(".verdict");
  let filling = 0, slicing = false;
  log.innerHTML = Array.from({ length: 6 }, (_, i) => `<span class="piece" style="--i:${i}"></span>`).join("");

  function setFilling(i) {
    filling = i;
    $$(".fillings button").forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-selected", j === i); });
    log.classList.remove("cut");
    $$(".piece", log).forEach((p) => p.style.setProperty("--fill", FILLINGS[i].color));
    fillDesc.textContent = FILLINGS[i].desc;
    $(".slice-btn").textContent = "Slice it 🔪";
    updateVerdict();
  }
  function slice() {
    if (slicing) return;
    if (log.classList.contains("cut")) { log.classList.remove("cut"); $(".slice-btn").textContent = "Slice it 🔪"; return; }
    slicing = true;
    knife.classList.remove("go"); void knife.offsetWidth; knife.classList.add("go");
    setTimeout(() => {
      log.classList.add("cut");
      $(".slice-btn").textContent = "Roll a fresh one ↺";
      slicing = false;
    }, reduce ? 0 : 650);
  }
  $$(".fillings button").forEach((b, i) => b.addEventListener("click", () => setFilling(i)));
  $(".slice-btn").addEventListener("click", slice);
  $(".cutting-board").addEventListener("click", slice);

  $$(".chips").forEach((group) => {
    $$(".chip", group).forEach((chip) => chip.addEventListener("click", () => {
      $$(".chip", group).forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      updateVerdict();
    }));
  });
  function updateVerdict() {
    const sauce = $('[data-group="sauce"] .on').textContent;
    const drink = $('[data-group="drink"] .on').textContent;
    const f = FILLINGS[filling].name;
    let line;
    if (sauce.startsWith("No sauce")) line = "No sauce? A purist. Onur nods with quiet respect.";
    else if (drink === "Çay") line = "Börek and çay. You've clearly done this before. Kubra approves.";
    else if (drink === "Turkish coffee") line = "Strong coffee, flaky pastry. That's breakfast and lunch sorted.";
    else if (f === "Pulled beef brisket" && sauce === "Tomato") line = "The house favourite. This box doesn't make it to the canal.";
    else if (f === "Spinach & cheese" && sauce === "Parmesan") line = "Cheese on cheese. We see you, and we support you.";
    else if (drink === "Hibiscus") line = "Buttery pastry, sharp hibiscus. A very good idea.";
    else line = "Solid choice. Extra napkins recommended.";
    verdict.innerHTML = `<b>${f}</b> + ${sauce.toLowerCase()} + ${drink.toLowerCase()}.<br>${line}`;
  }
  setFilling(0);

  /* ---------- counter: drag to scroll ---------- */
  const trackEl = $(".counter-track");
  let down = false, startX = 0, startL = 0;
  trackEl.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; startX = e.clientX; startL = trackEl.scrollLeft; trackEl.classList.add("drag"); });
  window.addEventListener("pointermove", (e) => { if (down) trackEl.scrollLeft = startL - (e.clientX - startX); });
  window.addEventListener("pointerup", () => { down = false; trackEl.classList.remove("drag"); });

  /* ---------- pronunciation ---------- */
  $$(".say-btn").forEach((btn) => btn.addEventListener("click", () => {
    btn.classList.remove("playing"); void btn.offsetWidth; btn.classList.add("playing");
    setTimeout(() => btn.classList.remove("playing"), 900);
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(btn.dataset.say);
    const tr = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
    if (tr) { u.voice = tr; u.lang = "tr-TR"; } else { u.text = btn.dataset.phon.replace(/-/g, " "); u.lang = "en-GB"; }
    u.rate = 0.85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }));
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  /* ---------- map ---------- */
  const CAMDEN = [51.5421, -0.1447];
  const HACKNEY = [51.5312, -0.0672];
  const mapEl = $("#map");
  let mapReady = false;
  function initMap() {
    if (mapReady) return;
    mapReady = true;
    if (!window.L) { mapEl.innerHTML = '<p style="padding:2rem;color:#f6ead8">Map unavailable — find us at Hawley Wharf, Camden Market, NW1 8AA.</p>'; return; }
    const map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true }).fitBounds([CAMDEN, HACKNEY], { padding: [60, 60] });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    const mid = [(CAMDEN[0] + HACKNEY[0]) / 2 + 0.012, (CAMDEN[1] + HACKNEY[1]) / 2];
    const curve = Array.from({ length: 41 }, (_, i) => {
      const t = i / 40, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      return [a * HACKNEY[0] + b * mid[0] + c * CAMDEN[0], a * HACKNEY[1] + b * mid[1] + c * CAMDEN[1]];
    });
    L.polyline(curve, { color: "#7a1420", weight: 5, lineCap: "round", className: "move-line" }).addTo(map);
    L.marker(HACKNEY, { icon: L.divIcon({ className: "", html: '<div class="pin-old"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) })
      .addTo(map).bindPopup("<b>Where we started</b><br>268 Hackney Road, E2");
    L.marker(CAMDEN, { icon: L.divIcon({ className: "pin", html: '<svg><use href="#logo"/></svg>', iconSize: [54, 54], iconAnchor: [27, 27] }) })
      .addTo(map).bindPopup("<b>Dadash — now open</b><br>Hawley Wharf, Camden Market<br>NW1 8AA").openPopup();
    setTimeout(() => { if (!reduce) map.flyTo(CAMDEN, 15, { duration: 2.2 }); else map.setView(CAMDEN, 15); }, 2200);
  }
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { initMap(); o.disconnect(); } }, { rootMargin: "300px" }).observe(mapEl);

  /* ---------- crumbs ---------- */
  $(".crumb-btn").addEventListener("click", (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ox = r.left + r.width / 2, oy = r.top;
    for (let i = 0; i < 40; i++) {
      const b = document.createElement("div");
      b.className = "crumb";
      document.body.append(b);
      let x = ox, y = oy, vx = (Math.random() - 0.5) * 18, vy = -8 - Math.random() * 14, rot = Math.random() * 360;
      const vr = (Math.random() - 0.5) * 30, s = 0.5 + Math.random() * 1.2;
      const step = () => {
        vy += 0.55; x += vx; y += vy; rot += vr; vx *= 0.99;
        b.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${s})`;
        if (y < innerHeight + 40) requestAnimationFrame(step); else b.remove();
      };
      requestAnimationFrame(step);
    }
  });
})();
