/* Emmanuel Kenneth Kibet — Portfolio interactions
   Vanilla JS: mobile nav, scroll reveal, active links, footer year. */

(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Active nav link highlighting ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var sections = [];
  navLinks.forEach(function (link) {
    var id = link.getAttribute("href");
    if (id && id.charAt(0) === "#") {
      var section = document.querySelector(id);
      if (section) sections.push({ link: link, section: section });
    }
  });

  if (sections.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove("active"); });
            var match = sections.find(function (s) { return s.section === entry.target; });
            if (match) match.link.classList.add("active");
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s.section); });
  }

  /* ---------- Game modal lifecycle ----------
     The game lives in game/ and is loaded into the iframe ONLY when
     the visitor clicks "Launch". Closing unloads it (src reset) so
     the portfolio itself stays fast and the game loop stops. */
  var launchBtn = document.getElementById("launchGameBtn");
  var gameModal = document.getElementById("gameModal");
  var gameFrame = document.getElementById("gameFrame");
  var gameClose = document.getElementById("gameModalClose");
  var lastFocused = null;

  function openGame() {
    if (!gameModal || !gameFrame) return;
    lastFocused = document.activeElement;
    gameModal.hidden = false;
    document.body.style.overflow = "hidden";
    gameFrame.src = "game/index.html";
    if (gameClose) gameClose.focus();
  }

  function closeGame() {
    if (!gameModal || !gameFrame) return;
    gameModal.hidden = true;
    document.body.style.overflow = "";
    gameFrame.src = "about:blank"; // unload game, stop its render loop
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (launchBtn) launchBtn.addEventListener("click", openGame);

  // The game posts this when the player presses "Exit" inside the sandbox.
  window.addEventListener("message", function (e) {
    if (!e.data || e.data.type !== "ekks-close-sandbox") return;
    if (gameModal && !gameModal.hidden) closeGame();
  });
  if (gameClose) gameClose.addEventListener("click", closeGame);
  if (gameModal) {
    gameModal.addEventListener("click", function (e) {
      if (e.target === gameModal) closeGame();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || gameModal.hidden) return;
      // Let Esc exit pointer lock inside the game first, so one press
      // pauses the game instead of dumping the player out of the sandbox.
      var lock = gameFrame.contentDocument && gameFrame.contentDocument.pointerLockElement;
      if (lock) return;
      closeGame();
    });
  }
})();
