(() => {
  // Paste a form service address here (Formspree, Basin, your own API) to receive enquiries directly.
  // While it is empty, the form opens the visitor's email app with the message filled in.
  const FORM_ENDPOINT = "";
  const EMAIL = "hello@hartridge-roofing.example";
  const PHONE = "01632 960 142";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // Navigation
  const menuBtn = $(".menu-btn"), nav = $("#nav"), subBtn = $(".has-sub > button");
  const setMenu = o => { nav.classList.toggle("open", o); menuBtn.setAttribute("aria-expanded", o); menuBtn.textContent = o ? "Close" : "Menu"; };
  const setSub = o => subBtn.setAttribute("aria-expanded", o);
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  subBtn.addEventListener("click", () => setSub(subBtn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (subBtn.getAttribute("aria-expanded") === "true") { setSub(false); subBtn.focus(); }
    else if (nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", e => { if (!e.target.closest(".site-head")) { setSub(false); setMenu(false); } });
  $(".has-sub").addEventListener("focusout", e => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setSub(false);
  });

  // Roof picker
  const picker = $("[data-picker]");
  if (picker) {
    const parts = JSON.parse($("#parts").textContent);
    const out = k => $(`[data-d="${k}"]`);
    const show = key => { pick(key); $("#diag").scrollIntoView({ block: "nearest" }); };
    const pick = key => {
      const p = parts[key];
      $$("[data-pick]", picker).forEach(b => b.setAttribute("aria-pressed", b.dataset.pick === key));
      $$("[data-part]", picker).forEach(g => g.classList.toggle("on", g.dataset.part === key));
      out("title").textContent = p.title;
      out("text").textContent = p.text;
      out("when").textContent = p.when;
      out("quote").dataset.job = p.job;
      out("link").href = p.href;
      out("link").textContent = p.link;
    };
    $$("[data-pick]", picker).forEach(b => b.addEventListener("click", () => show(b.dataset.pick)));
    $$("[data-part]", picker).forEach(g => { g.style.cursor = "pointer"; g.addEventListener("click", () => show(g.dataset.part)); });
    out("quote").addEventListener("click", e => { $("#q-job").value = e.currentTarget.dataset.job; });
    pick("tiles");
  }

  // Before and after
  $$("[data-compare]").forEach(f => {
    const r = $("input", f), stage = $(".compare-stage", f);
    const set = () => { stage.style.setProperty("--x", r.value + "%"); r.setAttribute("aria-valuetext", `${r.value}% before, ${100 - r.value}% after`); };
    r.addEventListener("input", set); set();
  });

  // Reviews
  $$("[data-reviews]").forEach(box => {
    const limit = +box.dataset.reviews, all = window.REVIEWS || [], profiles = window.PROFILES || [];
    if (all.some(r => r.sample)) box.append(el("p", "rev-note", "These are samples that show the layout. Genuine customer reviews will replace them before launch."));
    const grid = el("div", "rev-grid");
    const draw = job => {
      grid.replaceChildren(...all.filter(r => !job || r.job === job).slice(0, limit || undefined).map(r => {
        const q = el("blockquote", "rev");
        if (r.sample) q.append(el("span", "sample", "Sample"));
        else {
          const s = el("div", "stars", "★".repeat(r.stars) + "☆".repeat(5 - r.stars));
          s.setAttribute("role", "img"); s.setAttribute("aria-label", `${r.stars} out of 5 stars`); q.append(s);
        }
        const foot = el("footer");
        foot.append(el("cite", "", r.name), el("span", "", `${r.job}, ${r.place}`));
        q.append(el("p", "", r.text), foot);
        return q;
      }));
    };
    if (!limit) {
      const bar = el("div", "filters"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Filter reviews by job");
      ["", ...new Set(all.map(r => r.job))].forEach((j, i) => {
        const b = el("button", "", j || "All reviews"); b.type = "button"; b.setAttribute("aria-pressed", i === 0);
        b.addEventListener("click", () => { $$("button", bar).forEach(x => x.setAttribute("aria-pressed", x === b)); draw(j); });
        bar.append(b);
      });
      box.append(bar);
    }
    draw(""); box.append(grid);
    if (profiles.length) {
      const p = el("p", "", "Read them at the source: ");
      profiles.forEach((x, i) => { const a = el("a", "", x.name); a.href = x.url; a.rel = "noopener"; if (i) p.append(", "); p.append(a); });
      box.append(p);
    }
  });

  // Postcode check
  const area = $("[data-area]");
  if (area) area.addEventListener("submit", e => {
    e.preventDefault();
    const out = $(".area-out", area), v = area.pc.value.toUpperCase().trim();
    const m = v.match(/^([A-Z]{1,2})(\d[A-Z\d]?)?(?:\s*\d[A-Z]{2})?$/);
    if (!m) { out.textContent = "Enter the first part of your postcode, such as AL1 or SG14."; area.pc.focus(); return; }
    if (["AL", "SG", "WD"].includes(m[1])) out.textContent = `Yes, we cover ${m[1]} postcodes.`;
    else if (["HP", "EN", "CM", "LU", "HA", "NW", "CB"].includes(m[1])) out.textContent = `We cover part of ${m[1]}. Ring ${PHONE} and we’ll confirm.`;
    else out.textContent = `${m[1]} is outside our usual area. Ring ${PHONE} and we’ll tell you if we can help.`;
    const q = $("#q-post"); if (q && !q.value) q.value = v;
  });

  // Quote form
  const form = $("[data-quote]");
  if (!form) return;
  form.noValidate = true;
  const ok = f => {
    const v = f.value.trim();
    if (!v) return false;
    if (f.name === "phone") { if (!/^[\d\s()+.-]+$/.test(v)) return false; const d = v.replace(/\D/g, "").length; return d >= 10 && d <= 15; }
    if (f.name === "postcode") return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v);
    return true;
  };
  const check = f => {
    const good = ok(f), id = f.id + "-err"; let m = document.getElementById(id);
    if (good) { m?.remove(); f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby"); return true; }
    if (!m) { m = el("p", "err", f.dataset.msg); m.id = id; f.after(m); }
    f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", id);
    return false;
  };
  const req = $$("[required]", form), banner = $(".form-error", form);
  req.forEach(f => f.addEventListener("input", () => { if (f.getAttribute("aria-invalid")) check(f); }));
  form.addEventListener("submit", async e => {
    e.preventDefault(); banner.hidden = true;
    const bad = req.filter(f => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    const d = Object.fromEntries(new FormData(form)), done = $(".form-done"), btn = $("[type=submit]", form);
    const finish = (title, ...lines) => {
      done.replaceChildren(el("h3", "", title), ...lines.map(l => l instanceof Node ? l : el("p", "", l)));
      form.hidden = true; done.hidden = false; done.focus();
    };
    if (FORM_ENDPOINT) {
      btn.disabled = true;
      try {
        const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
        if (!r.ok) throw 0;
        finish("Request sent", `Thanks, ${d.name}. We’ll ring you on ${d.phone}.`);
      } catch { banner.textContent = `Your request didn’t send. Try again, or ring ${PHONE}.`; banner.hidden = false; }
      btn.disabled = false;
      return;
    }
    const body = `Name: ${d.name}\nPhone: ${d.phone}\nPostcode: ${d.postcode}\nJob: ${d.job}\n\n${d.message}`;
    const href = `mailto:${EMAIL}?subject=${encodeURIComponent("Quote request: " + d.job)}&body=${encodeURIComponent(body)}`;
    const p = el("p"), a = el("a", "", "Open the email again"); a.href = href; p.append(a);
    const back = el("button", "btn btn-line", "Edit my details"); back.type = "button";
    back.addEventListener("click", () => { done.hidden = true; form.hidden = false; $("#q-name").focus(); });
    finish("Press send in your email app", "We’ve filled in an email with your details. It reaches us once you send it.", `No email app? Ring ${PHONE} or write to ${EMAIL}.`, p, back);
    location.href = href;
  });
})();
