(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

  /* ---------- split text into animated letters ---------- */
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
              s.className = "char";
              s.textContent = c;
              s.style.setProperty("--i", i++);
              word.append(s);
            });
            frag.append(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    };
    walk(el);
    el.classList.add("split");
  }
  $$(".split, .split-on-view").forEach(splitText);
  requestAnimationFrame(() => setTimeout(() => $(".hero h1").classList.add("in"), 150));

  /* ---------- reveal on scroll (with stagger) ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });

  $$(".reveal").forEach((el) => {
    const siblings = $$(":scope > .reveal", el.parentElement);
    el.style.setProperty("--d", `${siblings.indexOf(el) * 90}ms`);
    io.observe(el);
  });
  $$(".split-on-view, .card").forEach((el) => io.observe(el));

  /* ---------- count-up stats ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = +el.dataset.count;
      const pre = el.dataset.prefix || "";
      const suf = el.dataset.suffix || "";
      const start = end > 1000 ? end - 140 : 0;
      const t0 = performance.now();
      const dur = reduce ? 0 : 1600;
      const tick = (t) => {
        const p = dur ? clamp((t - t0) / dur, 0, 1) : 1;
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = pre + Math.round(start + (end - start) * eased) + suf;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- size picker ---------- */
  const SIZES = [
    { g: 28,  img: "pot-40g.webp",  s: 0.05, name: "The Single", desc: "A tiny portion pot — the cream tea for one you'll spot on hotel and café trays." },
    { g: 40,  img: "pot-40g.webp",  s: 0.12, name: "The Picnic Pot", desc: "Peel, dollop, smile. Perfect for lunchboxes, picnics and train journeys to Cornwall." },
    { g: 113, img: "pot-113g.webp", s: 0.35, name: "The Weekday Treat", desc: "Enough for two people and a plate of scones. Or one person and no witnesses." },
    { g: 227, img: "pot-227g.webp", s: 0.55, name: "The Classic", desc: "The one you'll find in most chiller aisles. Perfect for a proper cream tea for four." },
    { g: 453, img: "pot-453g.webp", s: 0.75, name: "The Family Feast", desc: "For birthdays, Sunday teas and anyone who considers 'a dollop' a unit of measurement." },
    { g: 907, img: "pot-907g.webp", s: 1,    name: "The Big One", desc: "Nearly a kilo. For cafés, village fêtes, weddings — or a very ambitious weekend." },
  ];
  const stageImg = $(".stage-img");
  const pills = $$(".size-pills button");
  const rangeInput = $(".size-range");
  const weight = $(".stage-weight b");
  const sizeName = $(".size-name");
  const sizeDesc = $(".size-desc");
  const sconeN = $(".scone-n");
  const sconeGrid = $(".scone-grid");
  let current = -1;
  function pickSize(i) {
    if (i === current) return;
    const d = SIZES[i];
    const first = current === -1;
    current = i;
    pills.forEach((p, j) => { p.classList.toggle("on", j === i); p.setAttribute("aria-selected", j === i); });
    rangeInput.value = i;
    const apply = () => {
      stageImg.src = `img/${d.img}`;
      stageImg.alt = `Rodda's Cornish clotted cream ${d.g}g`;
      stageImg.style.setProperty("--s", d.s);
      stageImg.classList.remove("swap");
    };
    if (first || reduce) apply();
    else { stageImg.classList.add("swap"); setTimeout(apply, 320); }
    // count the weight up/down
    const from = +weight.textContent || d.g, t0 = performance.now();
    const tick = (t) => {
      const p = reduce ? 1 : clamp((t - t0) / 600, 0, 1);
      weight.textContent = Math.round(from + (d.g - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    sizeName.textContent = d.name;
    sizeDesc.textContent = d.desc;
    const n = Math.max(1, Math.round(d.g / 28));
    sconeN.textContent = `≈ ${n}`;
    sconeGrid.innerHTML = Array.from({ length: n }, (_, k) => `<i style="--i:${k}"></i>`).join("");
  }
  pills.forEach((p, i) => p.addEventListener("click", () => pickSize(i)));
  rangeInput.addEventListener("input", () => pickSize(+rangeInput.value));
  pickSize(3);

  /* ---------- scroll-driven effects ---------- */
  const bar = $(".progress span");
  const nav = $(".nav");
  const pan = $(".pan");
  const crustPct = $(".crust-pct");
  const story = $(".story");
  const range = $(".family");
  const track = $(".family-track");
  const floaters = $$(".float");
  const heroVisual = $(".tub-3d");
  let lastY = 0;

  function sizeRange() {
    if (window.innerWidth <= 760) { range.style.height = ""; return; }
    const extra = track.scrollWidth - window.innerWidth;
    range.style.height = `${window.innerHeight + Math.max(extra, 0)}px`;
  }

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max ? y / max : 0})`;

    nav.classList.toggle("hide", y > lastY && y > 400);
    lastY = y;

    if (!reduce) floaters.forEach((f) => {
      f.style.transform = `translate3d(0, ${y * -f.dataset.depth * 0.6}px, 0)`;
    });

    // crust-o-meter: progress through the story section
    const sr = story.getBoundingClientRect();
    const sp = clamp((innerHeight * 0.6 - sr.top) / (sr.height - innerHeight * 0.4), 0, 1);
    pan.style.setProperty("--p", sp.toFixed(3));
    crustPct.textContent = Math.round(sp * 100);

    // horizontal range scroll
    if (window.innerWidth > 760) {
      const rr = range.getBoundingClientRect();
      const dist = range.offsetHeight - innerHeight;
      const p = clamp(-rr.top / dist, 0, 1);
      const extra = track.scrollWidth - innerWidth;
      track.style.transform = `translate3d(${-p * extra}px,0,0)`;
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", () => { sizeRange(); onScroll(); });
  window.addEventListener("load", () => { sizeRange(); onScroll(); });
  sizeRange(); onScroll();

  /* ---------- pointer: cursor, tilt, magnet, hero ---------- */
  if (finePointer && !reduce) {
    const cursor = $(".cursor");
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      // hero tub follows the mouse in 3D
      const rx = (e.clientY / innerHeight - 0.5) * -18;
      const ry = (e.clientX / innerWidth - 0.5) * 24;
      heroVisual.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    })();
    $$("a, button, .card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("big"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${px * 14}deg) rotateX(${py * -14}deg) translateY(-6px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- scone builder ---------- */
  const stack = $(".stack");
  const verdict = $(".verdict");
  let order = [];
  const lines = {
    empty: "Your scone is waiting…",
    jamOnly: "Jam down. Now the cream goes on top, like a crown. 👑",
    creamFirst: "Ah. Cream first? That's the Devon way. Delicious — but don't say it too loud in Truro. 😬",
    whipped: "Whipped cream?! Rodda's call that \"utterly improper\". Clotted only, please. 🙅",
    cornish: "Proper job! Jam first, cream on top. That's the Cornish way. 🏆",
    berry: "Strawberry on top? Now you're just showing off. 🍓",
    tower: "This is no longer a scone. It's architecture. 🏗️",
  };
  function setVerdict(text, cls = "") {
    verdict.className = "verdict";
    void verdict.offsetWidth; // restart animation
    if (cls) verdict.classList.add(cls);
    verdict.textContent = text;
  }
  $$("[data-add]").forEach((btn) => btn.addEventListener("click", () => {
    const what = btn.dataset.add;
    if (what === "reset") {
      order = [];
      $$(".layer:not(.scone-half)", stack).forEach((l) => l.remove());
      setVerdict(lines.empty);
      return;
    }
    if (order.length >= 9) { setVerdict(lines.tower, "bad"); return; }
    order.push(what);
    const layer = document.createElement("div");
    layer.className = `layer ${what}`;
    if (what === "berry") layer.textContent = "🍓";
    stack.append(layer);

    const firstJam = order.indexOf("jam");
    const firstCream = order.indexOf("cream");
    if (what === "whipped") setVerdict(lines.whipped, "bad");
    else if (order.length > 5) setVerdict(lines.tower);
    else if (what === "berry" && firstCream > -1) setVerdict(lines.berry, "good");
    else if (firstCream > -1 && (firstJam === -1 || firstCream < firstJam)) setVerdict(lines.creamFirst, "bad");
    else if (firstJam > -1 && firstCream > firstJam) setVerdict(lines.cornish, "good");
    else if (firstJam > -1) setVerdict(lines.jamOnly);
  }));

  /* ---------- flip cards (tap on touch) ---------- */
  $$(".flip").forEach((f) => f.addEventListener("click", () => f.classList.toggle("flipped")));

  /* ---------- spin the spoon ---------- */
  const ideas = [
    "On a warm crumpet, with honey. Obviously.",
    "Stirred into porridge. Breakfast of champions.",
    "Dolloped on apple crumble while it's still bubbling.",
    "On a mince pie. It's December — no notes.",
    "Swirled into a bowl of fresh raspberries.",
    "Scooped straight from the pot. Eye contact optional.",
    "On a Cornish split, the way great-gran did it.",
    "Vanilla clotted cream on a warm brownie. Rodda's own idea, to be fair.",
    "Rodda's fudge, crumbled over a spoonful. Dentists, look away.",
    "On top of a sticky toffee pudding. Lie down afterwards.",
    "In hot chocolate, with a marshmallow chaser.",
    "On a hot cross bun. Easter can come early.",
  ];
  const wheel = $(".spoon-wheel");
  const result = $(".spin-result");
  let rot = 0, lastIdea = -1;
  $(".spin-btn").addEventListener("click", () => {
    let idx;
    do { idx = Math.floor(Math.random() * ideas.length); } while (idx === lastIdea);
    lastIdea = idx;
    rot += 1080 + Math.floor(Math.random() * 360);
    wheel.style.transform = `rotate(${rot}deg)`;
    result.textContent = "Spinning…";
    setTimeout(() => { result.textContent = ideas[idx]; }, reduce ? 0 : 2200);
  });

  /* ---------- drop a dollop (physics-ish confetti) ---------- */
  $(".dollop-btn").addEventListener("click", (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const ox = r.left + r.width / 2, oy = r.top;
    for (let i = 0; i < 22; i++) {
      const b = document.createElement("div");
      b.className = "blob-drop";
      document.body.append(b);
      let x = ox, y = oy;
      let vx = (Math.random() - 0.5) * 16;
      let vy = -10 - Math.random() * 12;
      let rotB = Math.random() * 360;
      const vr = (Math.random() - 0.5) * 20;
      const s = 0.5 + Math.random() * 0.9;
      const step = () => {
        vy += 0.55; x += vx; y += vy; rotB += vr; vx *= 0.99;
        b.style.transform = `translate3d(${x - 23}px, ${y - 19}px, 0) rotate(${rotB}deg) scale(${s})`;
        if (y < innerHeight + 60) requestAnimationFrame(step); else b.remove();
      };
      requestAnimationFrame(step);
    }
  });
})();
