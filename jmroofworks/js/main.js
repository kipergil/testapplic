(() => {
  // Paste a form service address here (Formspree, Basin, your own API) to receive enquiries directly.
  // While it is empty, the form opens the visitor's email app with the message filled in.
  const FORM_ENDPOINT = "";
  const EMAIL = "info@jmroofworks.co.uk";
  const PHONE = "07498 280851";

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
    const keys = Object.keys(parts), marker = $(".marker", picker), pos = JSON.parse($("#spots").textContent);
    let now = 0;
    const pick = key => {
      const p = parts[key];
      now = keys.indexOf(key);
      $$("[data-pick]").forEach(b => b.setAttribute("aria-pressed", b.dataset.pick === key));
      $$("[data-part]", picker).forEach(g => g.classList.toggle("on", g.dataset.part === key));
      marker.style.left = pos[key][0] + "%"; marker.style.top = pos[key][1] + "%";
      out("title").textContent = out("label").textContent = p.title;
      out("n").textContent = now + 1;
      out("text").textContent = p.text;
      out("when").textContent = p.when;
      out("quote").dataset.job = p.job;
      out("link").href = p.href;
      out("link").textContent = p.link;
    };
    $$("[data-step]").forEach(b => b.addEventListener("click", () => pick(keys[(now + +b.dataset.step + keys.length) % keys.length])));
    $$("[data-pick]").forEach(b => b.addEventListener("click", () => {
      pick(b.dataset.pick);
      // The list sits below the answer, so bring the house and the answer back into view.
      if (picker.getBoundingClientRect().top < 80) picker.scrollIntoView({ block: "start" });
    }));
    $$("[data-part]", picker).forEach(g => { g.style.cursor = "pointer"; g.addEventListener("click", () => pick(g.dataset.part)); });
    out("quote").addEventListener("click", e => { $("#q-job").value = e.currentTarget.dataset.job; });
    pick("tiles");
  }

  // Review filter
  const wall = $("[data-wall]");
  if (wall) {
    const bar = $(".filters", wall), cards = $$(".rev", wall);
    bar.hidden = false;
    $$("button", bar).forEach(b => b.addEventListener("click", () => {
      $$("button", bar).forEach(x => x.setAttribute("aria-pressed", x === b));
      cards.forEach(c => { c.hidden = !!b.dataset.f && c.dataset.job !== b.dataset.f; });
      $("[role=status]", wall).textContent = `${cards.filter(c => !c.hidden).length} reviews shown`;
    }));
  }

  // Photo viewer. Without JavaScript or <dialog>, each photo simply opens on its own.
  if (window.HTMLDialogElement) $$("[data-gallery]").forEach(g => {
    const links = $$("[data-shot]", g);
    let at = 0, box;
    const show = i => {
      at = (i + links.length) % links.length;
      const thumb = $("img", links[at]), img = $("img", box);
      img.src = links[at].href; img.alt = thumb.alt;
      $(".view-cap", box).textContent = thumb.alt;
      $(".view-pos", box).textContent = `Photo ${at + 1} of ${links.length}`;
    };
    const open = i => {
      if (!box) {
        box = el("dialog", "view"); box.setAttribute("aria-label", "Photo viewer");
        const btn = (cls, text, fn) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; };
        const text = el("div", "view-text"); text.setAttribute("aria-live", "polite");
        text.append(el("p", "view-cap"), el("p", "view-pos"));
        const bar = el("div", "view-bar");
        if (links.length > 1) bar.append(btn("view-prev", "Previous", () => show(at - 1)), text, btn("view-next", "Next", () => show(at + 1)));
        else bar.append(text);
        box.append(btn("view-close", "Close", () => box.close()), el("img"), bar);
        box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
        box.addEventListener("click", e => { if (e.target === box) box.close(); });
        box.addEventListener("close", () => links[at].focus());
        document.body.append(box);
      }
      show(i); box.showModal();
    };
    links.forEach((a, i) => a.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(i); }));
  });

  // Postcode check
  const area = $("[data-area]");
  if (area) area.addEventListener("submit", e => {
    e.preventDefault();
    const out = $(".area-out", area), v = area.pc.value.toUpperCase().trim();
    const m = v.match(/^([A-Z]{1,2})(\d[A-Z\d]?)?(?:\s*\d[A-Z]{2})?$/);
    if (!m) { out.textContent = "Enter the first part of your postcode, such as AL1 or SG14."; area.pc.focus(); return; }
    if (["AL", "SG", "WD", "EN", "N"].includes(m[1])) out.textContent = `Yes, we cover ${m[1]} postcodes.`;
    else if (["HP", "CM", "LU", "HA", "NW", "CB", "IG", "RM", "E"].includes(m[1])) out.textContent = `We cover part of ${m[1]}. Ring ${PHONE} and we’ll confirm.`;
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
