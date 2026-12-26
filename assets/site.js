// AmzVideoEngine -- public home page (static site): theme, menu, template previews, reveal-on-scroll.
"use strict";
(function () {
  const root = document.documentElement;
  if (localStorage.getItem("lite_theme") === "light") root.classList.remove("dark");
  document.getElementById("themeBtn").onclick = () => {
    const dark = !root.classList.contains("dark");
    root.classList.toggle("dark", dark);
    localStorage.setItem("lite_theme", dark ? "dark" : "light");
  };
  const links = document.getElementById("links");
  document.getElementById("burger").onclick = () => links.classList.toggle("open");
  links.querySelectorAll("a").forEach((a) => (a.onclick = () => links.classList.remove("open")));
  // the line under the menu item you clicked -- and under the section you are reading
  const navLinks = [...links.querySelectorAll('a[href^="#"]')];
  const mark = (id) => navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  navLinks.forEach((a) => a.addEventListener("click", () => mark(a.getAttribute("href").slice(1))));
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(e.target.id); }),
                                       { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = document.getElementById(a.getAttribute("href").slice(1)); if (s) spy.observe(s); });
  // the app tour: a tab per page of the app, one picture
  const tourTabs = document.getElementById("tourTabs");
  if (tourTabs) {
    const shots = JSON.parse(document.getElementById("tourData").textContent);
    const img = document.getElementById("tourImg"), base = img.getAttribute("src").replace(/[^/]+$/, "");
    shots.forEach((s) => { const p = new Image(); p.src = base + s.img + ".jpg"; });  // ready before a click
    const pick = (i) => {  // show tab i (also after the big view moved to another page)
      const b = tourTabs.querySelector('button[data-shot="' + i + '"]'); if (!b || b.classList.contains("on")) return; b.click(); };
    tourTabs.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-shot]"); if (!b) return;
      const s = shots[+b.dataset.shot]; cur = +b.dataset.shot;
      tourTabs.querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
      img.classList.add("fade");
      setTimeout(() => { img.src = base + s.img + ".jpg"; img.alt = s.title.replace(/&[^;]+;/g, " ") + " page of AmzVideoEngine";
        document.getElementById("tourTitle").innerHTML = s.title; document.getElementById("tourText").innerHTML = s.text;
        img.classList.remove("fade"); }, 160);
    });
    // click the picture: the whole page, big and scrollable (‹ › or the arrow keys for the other pages)
    const lb = document.getElementById("lb"), lbImg = document.getElementById("lbImg"), lbScroll = document.getElementById("lbScroll");
    let cur = 0;
    const show = (i) => { cur = (i + shots.length) % shots.length; const s = shots[cur];
      lbImg.src = base + s.img + ".jpg"; lbImg.alt = s.title.replace(/&[^;]+;/g, " ") + " page of AmzVideoEngine";
      document.getElementById("lbTitle").innerHTML = s.title; document.getElementById("lbCount").textContent = (cur + 1) + " / " + shots.length;
      lbScroll.scrollTop = 0; };
    const openLb = () => { show(cur); lb.hidden = false; document.body.style.overflow = "hidden"; document.getElementById("lbClose").focus(); };
    const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; pick(cur); };
    document.getElementById("tourOpen").addEventListener("click", openLb);
    document.getElementById("lbClose").addEventListener("click", closeLb);
    document.getElementById("lbPrev").addEventListener("click", () => show(cur - 1));
    document.getElementById("lbNext").addEventListener("click", () => show(cur + 1));
    lbScroll.addEventListener("click", (e) => { if (e.target === lbScroll) closeLb(); });  // a click beside the picture
    document.addEventListener("keydown", (e) => { if (lb.hidden) return;
      if (e.key === "Escape") closeLb(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1); });
  }
  // the headline types itself in (the whole text stays in the page for search engines and screen readers)
  const heroH1 = document.querySelector(".hero h1");
  if (heroH1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const parts = [...heroH1.childNodes].map((n) => ({ grad: n.nodeType === 1 && n.classList.contains("grad"),
      text: n.textContent.replace(/\s+/g, " ") })).filter((p) => p.text.length);
    if (parts.length && !parts[0].grad) parts[0].text = parts[0].text.replace(/^ /, "");
    heroH1.setAttribute("aria-label", heroH1.textContent.replace(/\s+/g, " ").trim());
    const ghost = document.createElement("span");  // an invisible copy keeps the final size: nothing moves while it types
    ghost.className = "type-ghost"; ghost.setAttribute("aria-hidden", "true"); ghost.innerHTML = heroH1.innerHTML;
    heroH1.textContent = ""; heroH1.classList.add("typing"); heroH1.appendChild(ghost);
    const wrap = document.createElement("span"); wrap.className = "type-live"; wrap.setAttribute("aria-hidden", "true"); heroH1.appendChild(wrap);
    const caret = document.createElement("span"); caret.className = "caret";
    const spans = parts.map((p) => { const s = document.createElement("span"); if (p.grad) s.className = "grad"; wrap.appendChild(s); return s; });
    let pi = 0, ci = 0;
    const typeStep = () => {
      while (pi < parts.length && ci >= parts[pi].text.length) { pi++; ci = 0; }
      if (pi >= parts.length) { wrap.appendChild(caret); setTimeout(() => caret.classList.add("done"), 2600); return; }
      spans[pi].textContent = parts[pi].text.slice(0, ++ci);
      spans[pi].after(caret);
      setTimeout(typeStep, parts[pi].text[ci - 1] === " " ? 30 : 55 + Math.random() * 45);
    };
    wrap.appendChild(caret);
    setTimeout(typeStep, 400);
  }
  // the number row: each number counts up from 0 and its words pop up, once, when the row comes into view
  const strip = document.querySelector(".strip-in");
  if (strip && !matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const cells = [...strip.children];
    strip.classList.add("count-ready");
    cells.forEach((c, i) => { c.style.setProperty("--i", i); const b = c.querySelector("b"); b.dataset.to = b.textContent.trim(); b.textContent = "0"; });
    const run = () => {
      strip.classList.add("counting");
      cells.forEach((c, i) => {
        const b = c.querySelector("b"), to = parseInt(b.dataset.to, 10) || 0, wait = 150 + i * 160, dur = 1100 + to * 18;
        setTimeout(() => {
          const t0 = Date.now();
          const finish = () => { clearInterval(timer); b.textContent = b.dataset.to; c.classList.add("hit"); };
          const timer = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / dur);
            b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k >= 1) finish(); }, 30);
          setTimeout(finish, dur + 60);  // always ends on the exact number
        }, wait);
      });
    };
    const seen = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { seen.disconnect(); run(); } }, { threshold: 0.4 });
    seen.observe(strip);
  }
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });

  const TEMPLATES = [{"id": "default", "name": "Default (Sunset)", "description": "Sunset colours, glass product title, channel name top right, 4-word Montserrat captions with an orange word.", "short": true}, {"id": "cherry-mint", "name": "Cherry Mint", "description": "Maroon title card with cream text, mint channel name and border, brick-red number, caption word and SUBSCRIBE.", "short": true}, {"id": "electric-blue", "name": "Electric Blue", "description": "Indigo title card with lime text, lime channel name, sky-blue border, royal-blue number, caption word and SUBSCRIBE.", "short": true}, {"id": "orchid-pink", "name": "Orchid Pink", "description": "Deep orchid title card with blush-pink text, pink channel name and border, orchid number and caption word.", "short": true}];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const box = document.getElementById("tpls");
  if (box) {
    box.innerHTML = TEMPLATES.map((t) => `<article class="tpl reveal">
        <div class="pics"><img class="v" loading="lazy" src="assets/templates/${t.id}/video.png" alt="${esc(t.name)} video style">
          ${t.short ? `<img class="s" loading="lazy" src="assets/templates/${t.id}/short.png" alt="${esc(t.name)} Shorts style">` : ""}</div>
        <div class="meta"><h3>${esc(t.name)}</h3><p>${esc(t.description)}</p></div></article>`).join("");
    if (!TEMPLATES.length) document.getElementById("templates").style.display = "none";
  }
  ["heroVideo", "heroShort"].forEach((id) => {
    const img = document.getElementById(id);
    if (img) img.onerror = () => { img.closest(".frame").style.visibility = "hidden"; };
  });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // "Open the app" -> the buy form; it goes to the seller's Google Sheet, which emails the seller
  const CONTACT_URL = "https://script.google.com/macros/s/AKfycbzh5Kdaa6c4_cVURzcE_94m8KLvaNIFv1h-6e9RyhadzFLpkc35HkjwmhSTr-KOzZnSMQ/exec";
  const dlg = document.getElementById("buyDlg"), form = document.getElementById("buyForm"), msg = document.getElementById("bMsg");
  const send = document.getElementById("bSend");
  const say = (t, ok) => { msg.textContent = t || ""; msg.className = "msg" + (t ? (ok ? " ok" : " err") : ""); };
  const openBuy = (e) => { if (e) e.preventDefault(); say(""); if (!dlg.open) dlg.showModal(); setTimeout(() => document.getElementById("bName").focus(), 60); };
  document.querySelectorAll("[data-buy]").forEach((a) => a.addEventListener("click", openBuy));
  document.getElementById("buyClose").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });  // a click outside the form
  if (location.hash === "#buy") openBuy();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const body = { action: "contact", name: String(f.get("name") || "").trim(), email: String(f.get("email") || "").trim().toLowerCase(),
                   whatsapp: String(f.get("whatsapp") || "").replace(/[^\d+]/g, ""), api: f.get("api") === "seller" ? "seller" : "own",
                   website: String(f.get("website") || "") };
    if (body.name.length < 2) return say("Write your name.");
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,24}$/.test(body.email)) return say("Write a valid email, like name@example.com.");
    if (!/^\+?\d{7,15}$/.test(body.whatsapp)) return say("Write your WhatsApp number with the country code, like +8801712345678.");
    if (!CONTACT_URL) return say("The form is not connected yet. Please try again later.");
    send.disabled = true; say("Sending\u2026", true);
    try {
      const r = await fetch(CONTACT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "Could not send. Try again.");
      form.reset();
      say("\u2713 Sent! The seller will contact you soon on WhatsApp or email.", true);
    } catch (err) {
      say(err && err.message && !/fetch|network|JSON/i.test(err.message) ? err.message : "Could not send. Check your internet and try again.");
    } finally { send.disabled = false; }
  };
})();
