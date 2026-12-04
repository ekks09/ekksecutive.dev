/* ============================================================
   ekksecutive.dev — site interactions
   typewriter · scroll reveal · counters · nav · hire form
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* ---------- Typewriter (hero terminal) ---------- */
  var typeEl = document.getElementById("typewriter");
  var lines = [
    "Emmanuel Kenneth Kibet — full-stack product builder",
    "BSc CS ’26 · FastAPI · React · Supabase · AI",
    "git push origin main → portfolio deployed ✓"
  ];

  function typewriter() {
    if (!typeEl) return;
    if (reduceMotion) {
      typeEl.textContent = lines[0];
      return;
    }
    var lineIdx = 0;
    var charIdx = 0;
    var deleting = false;

    function tick() {
      var line = lines[lineIdx];
      if (!deleting) {
        charIdx++;
        typeEl.textContent = line.slice(0, charIdx);
        if (charIdx >= line.length) {
          // hold the finished line, then move on
          if (lineIdx === lines.length - 1) {
            setTimeout(function () {
              deleting = true;
              tick();
            }, 3400);
            return;
          }
          setTimeout(tick, 1400);
          return;
        }
        setTimeout(tick, 34 + Math.random() * 46);
      } else {
        charIdx--;
        typeEl.textContent = line.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          lineIdx++;
          if (lineIdx >= lines.length) {
            // loop from the top after a pause
            setTimeout(function () {
              lineIdx = 0;
              deleting = false;
              tick();
            }, 900);
            return;
          }
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 16);
      }
    }
    tick();
  }
  typewriter();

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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Animated stat counters ---------- */
  var stats = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 1200;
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

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var sectionIds = ["about", "projects", "hire"];
  var navLinkEls = sectionIds
    .map(function (id) { return document.querySelector('.nav-link[href="#' + id + '"]'); })
    .filter(Boolean);

  if (navLinkEls.length && "IntersectionObserver" in window) {
    var current = null;
    var vio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) current = entry.target.id;
        });
        navLinkEls.forEach(function (el) {
          el.classList.toggle(
            "is-active",
            el.getAttribute("href") === "#" + current
          );
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sectionIds.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) vio.observe(sec);
    });
  }

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = "kibetk800@gmail.com";
      function done() { toast("✓ copied " + email); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(fallback);
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); }
        catch (e) { toast(email); }
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- Hire form (mailto) ----------
     To wire this form to Supabase instead of mailto, do this:
       1. Create a table:
            create table public.messages (
              id uuid primary key default gen_random_uuid(),
              name text not null,
              email text not null,
              message text not null,
              created_at timestamptz not null default now()
            );
       2. Enable RLS and add a policy that only allows INSERTs
            (no anonymous SELECT):
            alter table public.messages enable row level security;
            create policy "anyone can send"
              on public.messages for insert
              to anon
              with check (true);
       3. In your Supabase dashboard → Settings → API, copy the
          Project URL and anon key, then replace SUPABASE_URL and
          SUPABASE_ANON_KEY below.
       4. Swap the body of handleSubmit() for:
            const res = await fetch(SUPABASE_URL + '/rest/v1/messages', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
              },
              body: JSON.stringify({ name, email, message })
            });
            if (!res.ok) throw new Error('send failed');
            note.textContent = '✓ Message sent — I\'ll reply soon.';
            form.reset();
  */
  var form = document.getElementById("hire-form");
  var note = document.getElementById("form-note");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("f-name") || {}).value || "";
      var email = (document.getElementById("f-email") || {}).value || "";
      var message = (document.getElementById("f-message") || {}).value || "";
      name = name.trim();
      email = email.trim();
      message = message.trim();

      if (!name || !email || !message) {
        if (note) {
          note.textContent = "✗ All fields required — name, email and message.";
          note.classList.remove("is-success");
        }
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (note) {
          note.textContent = "✗ That email address doesn't look right.";
          note.classList.remove("is-success");
        }
        return;
      }

      var subject = encodeURIComponent("Portfolio message from " + name);
      var body = encodeURIComponent(
        message + "\n\n—\n" + name + "\n" + email
      );
      window.location.href =
        "mailto:kibetk800@gmail.com?subject=" + subject + "&body=" + body;

      if (note) {
        note.textContent = "✓ Opening your mail app… (form works without JS too via mailto)";
        note.classList.add("is-success");
      }
      toast("✓ opening mail app…");
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
