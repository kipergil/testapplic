(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* hero reel carousel: swipe / arrows / dots; only the visible video plays, muted */
  const track = document.querySelector(".reel-track");
  if (track) {
    const slides = [...track.children];
    const vids = slides.map(s => s.querySelector("video"));
    const dots = [...document.querySelectorAll(".reel-tabs button")];
    const sticker = document.querySelector(".reel-sticker");
    const quips = [
      ["Zero machines. 100% hands 🙌", "Stretching… stretching… 🫠", "Yes, it really is that thin 👀", "Dough with a black belt 🥋", "Read the newspaper through it 📰"],
      ["Ta-da! 🎉", "Golden. Flaky. Gone in 5 min 😋", "That crunch though 🔊", "Hello, gorgeous ✨", "Please hold the spiral 🌀"]
    ];
    const used = [0, 0];
    const quip = i => { used[i] = (used[i] + 1) % quips[i].length; sticker.textContent = quips[i][used[i]]; sticker.classList.remove("pop"); void sticker.offsetWidth; sticker.classList.add("pop"); };
    const prev = document.querySelector(".reel-nav.prev");
    const next = document.querySelector(".reel-nav.next");
    const btn = document.querySelector(".reel-toggle");
    const link = document.querySelector(".reel-link");
    const links = ["https://www.instagram.com/reel/DZxZ0OkNmx6/", "https://www.instagram.com/reel/Dg7w24OIvca/"];
    let idx = 0;
    vids.forEach(v => { v.muted = true; v.defaultMuted = true; v.playsInline = true; });
    const cur = () => vids[idx];
    const sync = () => { const v = cur(); btn.classList.toggle("paused", v.paused); btn.setAttribute("aria-label", v.paused ? "Play video" : "Pause video"); };
    const tryPlay = () => { const v = cur(); if (v.dataset.userPaused) return; const p = v.play(); if (p && p.catch) p.catch(sync); };
    vids.forEach(v => { v.addEventListener("play", sync); v.addEventListener("pause", sync); });
    function setActive(i) {
      if (i === idx && !vids[i].paused) return;
      idx = i;
      vids.forEach((v, n) => { if (n !== i) { v.pause(); } });
      dots.forEach((d, n) => { d.classList.toggle("on", n === i); d.setAttribute("aria-selected", n === i); });
      prev.disabled = i === 0; next.disabled = i === slides.length - 1;
      link.href = links[i];
      quip(i); tryPlay(); sync();
    }
    const goTo = i => track.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    let t;
    track.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => setActive(Math.round(track.scrollLeft / track.clientWidth)), 90); }, { passive: true });
    dots.forEach((d, n) => d.addEventListener("click", () => goTo(n)));
    prev.addEventListener("click", () => goTo(idx - 1));
    next.addEventListener("click", () => goTo(idx + 1));
    track.addEventListener("keydown", e => { if (e.key === "ArrowRight") goTo(idx + 1); if (e.key === "ArrowLeft") goTo(idx - 1); });
    btn.addEventListener("click", () => { const v = cur(); if (v.paused) { delete v.dataset.userPaused; tryPlay(); } else { v.dataset.userPaused = "1"; v.pause(); } });
    ["pointerdown", "touchstart", "keydown", "scroll", "click"].forEach(ev =>
      window.addEventListener(ev, () => { if (cur().paused) tryPlay(); }, { once: true, passive: true }));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tryPlay(); });
    prev.disabled = true;
    sticker.textContent = quips[0][0];
    tryPlay(); sync();
  }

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

  /* ---------- build your box: börek + sauce + drink as tags ---------- */
  const choice = {};
  const slots = ["filling", "sauce", "drink"];
  const ticket = { desc: $(".ticket-desc"), verdict: $(".verdict") };
  function pickChip(group, chip, animate) {
    $$(".chip", group).forEach((c) => { const on = c === chip; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); });
    const slot = group.dataset.group;
    choice[slot] = { name: chip.textContent.replace(chip.querySelector(".tg")?.textContent || "", "").replace(chip.querySelector(".ci").textContent, "").trim(), icon: chip.dataset.icon, desc: chip.dataset.desc };
    const ti = $(`.ti[data-slot="${slot}"]`);
    ti.textContent = choice[slot].icon;
    $(`[data-name="${slot}"]`).textContent = choice[slot].name;
    if (animate && !reduce) { ti.classList.remove("pop"); void ti.offsetWidth; ti.classList.add("pop"); }
    renderBox();
  }
  function renderBox() {
    if (!slots.every((s) => choice[s])) return;
    ticket.desc.textContent = choice.filling.desc;
    const f = choice.filling.name, sauce = choice.sauce.name, drink = choice.drink.name;
    let line;
    if (sauce.startsWith("No sauce")) line = "No sauce? A purist. Onur nods with quiet respect.";
    else if (drink === "Çay") line = "Börek and çay. You've clearly done this before. Kubra approves.";
    else if (drink === "Turkish coffee") line = "Strong coffee, flaky pastry. That's breakfast and lunch sorted.";
    else if (f === "Pulled beef brisket" && sauce === "Tomato") line = "The house favourite. This box won't make it to the canal.";
    else if (f === "Spinach & cheese" && sauce === "Parmesan") line = "Cheese on cheese. We see you, and we support you.";
    else if (drink === "Hibiscus") line = "Buttery pastry, sharp hibiscus. A very good idea.";
    else line = "Solid choice. Extra napkins recommended.";
    ticket.verdict.textContent = line;
  }
  $$(".chips").forEach((group) => {
    $$(".chip", group).forEach((chip) => chip.addEventListener("click", () => pickChip(group, chip, true)));
    pickChip(group, $(".chip.on", group), false);
  });

  /* ---------- counter: drag to scroll ---------- */
  const trackEl = $(".counter-track");
  let down = false, startX = 0, startL = 0;
  trackEl.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; startX = e.clientX; startL = trackEl.scrollLeft; trackEl.classList.add("drag"); });
  window.addEventListener("pointermove", (e) => { if (down) trackEl.scrollLeft = startL - (e.clientX - startX); });
  window.addEventListener("pointerup", () => { down = false; trackEl.classList.remove("drag"); });

  /* ---------- pronunciation: recorded clips, speech synthesis as fallback ---------- */
  const clips = new Map();
  let current = null;
  function speakFallback(text, btn) {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    const tr = voices.find((v) => v.lang.toLowerCase().startsWith("tr"));
    u.lang = "tr-TR"; if (tr) u.voice = tr;
    u.rate = 0.8;
    u.onend = u.onerror = () => btn.classList.remove("playing");
    btn.classList.add("playing");
    speechSynthesis.cancel();
    setTimeout(() => speechSynthesis.speak(u), 60);
  }
  function stopAll() {
    clips.forEach((a) => { a.pause(); a.currentTime = 0; });
    $$(".say-btn.playing").forEach((b) => b.classList.remove("playing"));
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  function getClip(src) {
    if (!clips.has(src)) { const a = new Audio(src); a.preload = "auto"; clips.set(src, a); }
    return clips.get(src);
  }
  $$(".say-btn").forEach((btn) => {
    getClip(btn.dataset.audio);           // start loading early so the first tap is instant
    btn.addEventListener("click", () => {
      const wasPlaying = btn.classList.contains("playing");
      stopAll();
      if (wasPlaying) return;
      const audio = getClip(btn.dataset.audio);
      btn.classList.add("playing");
      audio.onended = () => btn.classList.remove("playing");
      audio.play().catch(() => { btn.classList.remove("playing"); speakFallback(btn.dataset.say, btn); });
    });
  });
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

  /* ---------- hamburger menu ---------- */
  const burger = $(".burger");
  const siteMenu = $("#site-menu");
  $$(".menu-links a").forEach((a, i) => a.style.setProperty("--n", i));
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    siteMenu.setAttribute("aria-hidden", !open);
    if (open) nav.classList.remove("hide");
  }
  burger.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("a", siteMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
  });
  siteMenu.addEventListener("click", (e) => { if (e.target === siteMenu || e.target.classList.contains("site-menu-inner")) setMenu(false); });

})();
