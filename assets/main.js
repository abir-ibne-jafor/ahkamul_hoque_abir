// Ahkamul Hoque Abir — portfolio interactions (no dependencies)
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Footer year */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* Mobile nav */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* Hero typing effect */
  var typed = document.getElementById("typed");
  var phrases = [
    "direct AI agents → review → test → ship",
    "idea in the morning, live app by night",
    "Next.js · Express · MongoDB · payments",
    "founder @ Colied — custom software",
  ];
  if (typed) {
    if (reduceMotion) {
      typed.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;
      (function tick() {
        var phrase = phrases[pi];
        ci += deleting ? -1 : 1;
        typed.textContent = phrase.slice(0, ci);
        var delay = deleting ? 32 : 58;
        if (!deleting && ci === phrase.length) { delay = 2100; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 420; }
        setTimeout(tick, delay);
      })();
    }
  }

  /* Cursor glow follows pointer (desktop only) */
  var glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
    var gx = window.innerWidth / 2, gy = window.innerHeight * 0.3, tx = gx, ty = gy;
    document.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; });
    (function animateGlow() {
      gx += (tx - gx) * 0.07;
      gy += (ty - gy) * 0.07;
      glow.style.left = gx + "px";
      glow.style.top = gy + "px";
      requestAnimationFrame(animateGlow);
    })();
  } else if (glow) {
    glow.style.display = "none";
  }
})();

/* Live AI demo — local knowledge base, no API key, client rate limit */
(function () {
  var box = document.getElementById("demo-messages");
  var form = document.getElementById("demo-form");
  if (!box || !form) return;
  var input = document.getElementById("demo-input");
  var sendBtn = document.getElementById("demo-send");
  var limitEl = document.getElementById("demo-limit");
  var MAX = 12, used = 0, lastAt = 0;
  var KB = [
    [/built|project|work|portfolio|business hub|e-?commerce/i, "My flagship is Business Hub — a live multi-vendor e-commerce platform (customer/seller/admin, Google login, SSLCommerz checkout) at businesshub-client.onrender.com. I also built Colied's AI lead-outreach automation and e-commerce platform work at Kathgolap Agency (admin panel, client sites, backend)."],
    [/service|offer|do for|help|build for/i, "Two main services: Web Development (websites and web apps with auth, dashboards, payments — deployed live) and AI Automation (replacing repetitive manual work with small, smart software). Through Colied: fixed pricing, weekly working builds, you own code and data."],
    [/how.*work|process|vibe|agent/i, "My loop: plan the change as a clear spec, direct AI coding agents, review every diff, test live flows, then ship. The AI writes fast; I supply intent and verification — catching what it gets wrong before users do."],
    [/hire|job|rate|price|cost|salary|available|freelance/i, "I'm available for remote work. Easiest next step: book a 30-min call or email ahkamulhoqueabir@gmail.com — tell me what you want to build and I'll reply with next steps. My CV is downloadable at the top of this page."],
    [/skill|stack|tech|next|react|mongo|express|typescript/i, "Core stack: Next.js/React frontends, Express APIs, MongoDB, Google OAuth + JWT auth, SSLCommerz payments, Render deploys — all directed and reviewed through AI coding agents."],
    [/colied/i, "Colied is my custom software company (colied.vercel.app). It builds software around how a business actually runs, for teams stuck with spreadsheet workarounds and double data entry."],
    [/who|about|name|where|location|bangladesh|chittagong/i, "I'm Ahkamul Hoque Abir, a vibe coder / AI-assisted developer in Chittagong, Bangladesh. Background in education, operations, and marketing — now I ship web apps by directing AI agents and run Colied."],
    [/contact|email|phone|call|reach/i, "Email: ahkamulhoqueabir@gmail.com · Phone: +880 1518-979265 · Or use the Book a 30-min call button — it opens an email to me."],
    [/cv|resume/i, "There's a Download CV button in the hero at the top of this page — a 2-page PDF with proof of work, skills, and experience."],
    [/automation|lead|outreach/i, "Colied's automation finds leads, sends personalised outreach, schedules follow-ups, and handles replies/bounces — with human approval of exact drafts before sending. It's a private system, summarised in Projects above."],
    [/hi|hello|hey|salam/i, "Hello! Ask me about Abir's projects, services, skills, or how to hire him — or tap a suggestion below."]
  ];
  function add(text, who) {
    var d = document.createElement("div");
    d.className = "msg " + who; d.textContent = text;
    box.appendChild(d); box.scrollTop = box.scrollHeight; return d;
  }
  function updateLimit() { if (limitEl) limitEl.textContent = (MAX - used) + " demo messages left"; }
  function answer(q) {
    for (var i = 0; i < KB.length; i++) if (KB[i][0].test(q)) return KB[i][1];
    return "I can only answer from facts on this page (demo knowledge base). Try asking about projects, services, skills, Colied, or hiring — or email ahkamulhoqueabir@gmail.com for anything else.";
  }
  function ask(q) {
    q = (q || "").trim(); if (!q) return;
    var now = Date.now();
    if (used >= MAX) { add("Demo limit reached for this session — email ahkamulhoqueabir@gmail.com and I'll answer personally.", "bot"); return; }
    if (now - lastAt < 1200) { add("One moment — rate limit: please wait a second between messages.", "bot"); return; }
    lastAt = now; used++; updateLimit();
    add(q, "user"); input.value = "";
    var t = add("thinking…", "bot typing");
    setTimeout(function () { t.remove(); add(answer(q), "bot"); }, 650);
  }
  add("Hi! I'm a demo assistant. Ask me about Abir's work — or tap a suggestion.", "bot");
  updateLimit();
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
  document.getElementById("demo-chips").addEventListener("click", function (e) {
    if (e.target.dataset && e.target.dataset.q) ask(e.target.dataset.q);
  });
})();

/* Contact form — composes an email (static site, no server) */
(function () {
  var f = document.getElementById("contact-form");
  if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(f);
    var subject = "Website enquiry from " + d.get("name");
    var body = d.get("message") + "\n\n— " + d.get("name") + " (" + d.get("email") + ")";
    window.location.href = "mailto:ahkamulhoqueabir@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });
})();
