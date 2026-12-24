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
