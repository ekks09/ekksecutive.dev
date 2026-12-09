/* ============================================================
   ekksecutive.dev — site interactions
   typewriter · scroll reveal · counters · nav · copy · hire form
   Zero dependencies. Honors prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;
  var EMAIL = "kibetk800@gmail.com";
  var PHONE_DISPLAY = "+254 790 433 569";
  var PHONE_RAW = "+254790433569";

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2600);
  }

  function copyText(value, label) {
    function done() { toast("✓ copied " + label); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) done(); else toast(value);
    }
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Typewriter (hero terminal) ----------
     Visual only (aria-hidden): an .sr-only summary in index.html
     carries the same information for assistive tech. */
  var typeEl = document.getElementById("typewriter");
  var lines = [
    "Emmanuel Kenneth Kibet — full-stack product builder",
    "BSc CS (2:1) ’26 · FastAPI · Supabase · Whisper · RAG",
    "ICT Authority alum · enterprise IT, secure infra & fintech",
    "git push origin main → ekksecutive.dev deployed ✓"
  ];

  function initTypewriter() {
    if (!typeEl) return;
    if (reduceMotion) {
      typeEl.textContent = lines[0];
      return;
    }
    var lineIdx = 0;
    var charIdx = 0;
    var deleting = false;
    var timer = null;

    function schedule(fn, ms) {
      clearTimeout(timer);
      timer = setTimeout(fn, ms);
    }

    function tick() {
      if (document.hidden) {
        schedule(tick, 500);
        return;
      }
      var line = lines[lineIdx];
      if (!deleting) {
        charIdx++;
        typeEl.textContent = line.slice(0, charIdx);
        if (charIdx >= line.length) {
          deleting = true;
          schedule(tick, lineIdx === 0 ? 2600 : 2000);
          return;
        }
        schedule(tick, 30 + Math.random() * 42);
      } else {
        charIdx--;
        typeEl.textContent = line.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          lineIdx = (lineIdx + 1) % lines.length;
          schedule(tick, 420);
          return;
        }
        schedule(tick, 14);
      }
    }
    schedule(tick, 600);
  }
  initTypewriter();

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Animated stat counters ---------- */
  var stats = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 1100;
    var start = performance.now();
    function frame(now) {
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (stats.length) {
    if (!("IntersectionObserver" in window)) {
      stats.forEach(animateCount);
    } else {
      var sio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              sio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      stats.forEach(function (el) { sio.observe(el); });
    }
  }

  /* ---------- Nav: scroll state, mobile toggle, active link ---------- */
  var nav = document.getElementById("site-nav");
  var toggle = document.getElementById("nav-toggle");
  var links = document.getElementById("nav-links");

  function onScroll() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    if (!toggle || !links) return;
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (
        links.classList.contains("is-open") &&
        nav && !nav.contains(e.target)
      ) {
        closeMenu();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 720) closeMenu();
    }, { passive: true });
  }

  var sectionIds = ["about", "projects", "hire"];
  var navLinkEls = sectionIds
    .map(function (id) { return document.querySelector('.nav-link[href="#' + id + '"]'); })
    .filter(Boolean);

  if (navLinkEls.length && "IntersectionObserver" in window) {
    var visibleSections = new Set();
    function syncActiveLink() {
      var current = null;
      sectionIds.forEach(function (id) {
        if (visibleSections.has(id)) current = id;
      });
      navLinkEls.forEach(function (el) {
        var active = el.getAttribute("href") === "#" + current;
        el.classList.toggle("is-active", active);
        if (active) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      });
    }
    var vio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visibleSections.add(entry.target.id);
          else visibleSections.delete(entry.target.id);
        });
        syncActiveLink();
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sectionIds.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) vio.observe(sec);
    });
  }

  /* ---------- Copy email / phone ---------- */
  var copyEmailBtn = document.getElementById("copy-email");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () { copyText(EMAIL, EMAIL); });
  }
  var copyPhoneBtn = document.getElementById("copy-phone");
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener("click", function () {
      copyText(PHONE_RAW, PHONE_DISPLAY);
    });
  }

  /* ---------- Hire form (mailto by default) ----------
     OPTIONAL: deliver messages straight into Supabase instead of mailto.
       1. Create an insert-only table (no anonymous SELECT):
            create table public.messages (
              id uuid primary key default gen_random_uuid(),
              name text not null check (char_length(name) between 1 and 120),
              email text not null check (char_length(email) between 3 and 160),
              message text not null check (char_length(message) between 1 and 4000),
              created_at timestamptz not null default now()
            );
            alter table public.messages enable row level security;
            create policy "anyone can send"
              on public.messages for insert
              to anon
              with check (true);
       2. Add rate-limiting / CAPTCHA (e.g. Supabase Edge Function + Turnstile)
          before exposing a public insert endpoint in production.
       3. Set SUPABASE_URL and SUPABASE_ANON_KEY below, then replace the
          mailto block in onSubmit with:
            const res = await fetch(SUPABASE_URL + "/rest/v1/messages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_ANON_KEY,
                Authorization: "Bearer " + SUPABASE_ANON_KEY
              },
              body: JSON.stringify({ name: name, email: email, message: message })
            });
            if (!res.ok) throw new Error("send failed");
  */
  var form = document.getElementById("hire-form");
  var note = document.getElementById("form-note");
  var defaultNote = note ? note.innerHTML : "";

  function setNote(html, kind) {
    if (!note) return;
    note.innerHTML = html;
    note.classList.toggle("is-success", kind === "success");
    note.classList.toggle("is-error", kind === "error");
  }

  if (form) {
    var nameInput = document.getElementById("f-name");
    var emailInput = document.getElementById("f-email");
    var msgInput = document.getElementById("f-message");
    var fields = [nameInput, emailInput, msgInput].filter(Boolean);

    fields.forEach(function (input) {
      input.addEventListener("input", function () {
        input.removeAttribute("aria-invalid");
        if (note && note.classList.contains("is-error")) {
          setNote(defaultNote, null);
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var message = msgInput ? msgInput.value.trim() : "";

      fields.forEach(function (input) { input.removeAttribute("aria-invalid"); });

      var firstInvalid = null;
      function invalid(input, msg) {
        if (input) input.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = input;
        setNote("✗ " + msg, "error");
      }

      if (!name) {
        invalid(nameInput, "Please add your name so I know who's reaching out.");
      } else if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        invalid(emailInput, "That email address doesn't look right — check it and try again.");
      } else if (!message) {
        invalid(msgInput, "Add a short message about the role or project.");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var subject = encodeURIComponent("Portfolio inquiry from " + name);
      var body = encodeURIComponent(message + "\n\n—\n" + name + "\n" + email);
      var mailto = "mailto:" + EMAIL + "?subject=" + subject + "&body=" + body;

      setNote(
        "✓ Opening your mail app… If nothing opens, <a class=\"inline-link\" href=\"" +
          mailto + "\">click here</a> or write to " + EMAIL + ".",
        "success"
      );
      toast("✓ opening mail app…");
      window.location.href = mailto;
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
