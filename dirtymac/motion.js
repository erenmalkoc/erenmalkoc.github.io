/* Motion for the dirtymac page. Nothing here is needed to read the page: without it, or with
   "reduce motion" on, the page is the still one. See motion.css for the matching styles. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reduce || reduce.matches) return;

  /* --- the wordmark, one span per letter ---------------------------------------------------- */

  var title = document.querySelector(".hero__title");
  if (title && !title.querySelector(".ch")) {
    var word = title.textContent.trim();
    title.setAttribute("aria-label", word);
    title.textContent = "";
    for (var i = 0; i < word.length; i++) {
      var ch = document.createElement("span");
      ch.className = "ch";
      ch.setAttribute("aria-hidden", "true");
      ch.style.setProperty("--i", String(i));
      ch.textContent = word.charAt(i);
      title.appendChild(ch);
    }
  }

  /* --- things drift in as they scroll into view --------------------------------------------- */

  var targets = document.querySelectorAll(
    ".section__head, .section__body:not(.spec) > :not(.install), .install__block, .spec li, " +
      ".fold summary, .hero .desktop, .desktop .popover"
  );
  var sections = document.querySelectorAll(".section");

  if (document.documentElement.classList.contains("motion") && "IntersectionObserver" in window) {
    var list = [].slice.call(targets);
    list.forEach(function (el, index) {
      el.setAttribute("data-reveal", "");
      if (el.matches(".spec li")) {
        var n = [].indexOf.call(el.parentNode.children, el);
        el.style.setProperty("--d", (n % 2) * 70 + Math.floor(n / 2) * 45 + "ms");
      } else if (el.matches(".desktop .popover")) {
        el.style.setProperty("--d", "250ms");
      }
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    list.forEach(function (el) { io.observe(el); });
    [].forEach.call(sections, function (el) { io.observe(el); });

    /* If anything stays hidden (a tab opened in the background, a script that stalled), show it. */
    window.setTimeout(function () {
      list.concat([].slice.call(sections)).forEach(function (el) { el.classList.add("is-in"); });
    }, 6000);
  }

  /* --- the bar gets a shadow once the page moves under it ----------------------------------- */

  var bar = document.querySelector(".top");
  if (bar) {
    var update = function () { bar.classList.toggle("is-scrolled", window.scrollY > 8); };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* --- the power button stops inviting once the panel has been used ------------------------- */

  var desktop = document.querySelector("[data-desktop]");
  if (desktop) {
    var touched = function () {
      desktop.setAttribute("data-touched", "");
      desktop.removeEventListener("pointerdown", touched, true);
      desktop.removeEventListener("keydown", touched, true);
    };
    desktop.addEventListener("pointerdown", touched, true);
    desktop.addEventListener("keydown", touched, true);
  }

  /* --- a copy button turns into a check for a moment ---------------------------------------- */

  [].forEach.call(document.querySelectorAll("[data-copy]"), function (button) {
    var glyph = button.querySelector(".material-symbols-outlined");
    if (!glyph) return;
    var timer = null;
    button.addEventListener("click", function () {
      glyph.textContent = "check";
      glyph.classList.remove("is-done");
      void glyph.offsetWidth;
      glyph.classList.add("is-done");
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        glyph.textContent = "content_copy";
        glyph.classList.remove("is-done");
      }, 1500);
    });
  });
})();
