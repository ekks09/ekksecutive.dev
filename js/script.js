/* ============================================================
   Emmanuel Kenneth Kibet — ekksecutive.dev
   Full-Stack, AI & Machine Learning portfolio (zero dependencies)
     · primary nav (CV -> Hire Me -> GitHub) + active section + mobile menu
     · fail-open scroll reveal & battery-aware sky-stage pause offscreen
     · per-case ARIA tabs with spring glider + panel transitions
     · 3-stage packet-flow buses (hover / focus / tab / scroll-linked)
     · expandable invariant drawers & SVG micro-visual triggers
     · tactile pointer offsets (fine pointers only)
     · inquiry presets -> subject + draft + mailto + WhatsApp
     · one-click copy (email, phone, composed draft) w/ "Copied" state
   Honors prefers-reduced-motion and visibilitychange throughout.
   ============================================================ */
(function () {
  "use strict";

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduceMotion = motionQuery.matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var EMAIL = "kibetk800@gmail.com";
  var PHONE_DISPLAY = "+254 790 433 569";
  var PHONE_RAW = "+254790433569";
  var WA_NUMBER = "254790433569";

  var motionListeners = [];
  function onMotionChange(fn) { motionListeners.push(fn); }
  function handleMotionChange(e) {
    reduceMotion = e.matches;
    motionListeners.forEach(function (fn) {
      try { fn(reduceMotion); } catch (_) { /* fail open */ }
    });
  }
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", handleMotionChange);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(handleMotionChange);
  }

  /* ---------------- Toast + live form status ---------------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  var formNote = document.getElementById("form-note");
  function setFormNote(state, html) {
    if (!formNote) return;
    formNote.classList.remove("is-error", "is-success");
    if (state) formNote.classList.add(state);
    formNote.innerHTML = html;
  }

  /* ---------------- Clipboard + explicit "Copied" state ---------------- */
  function writeClipboard(value) {
    function fallback() {
      return new Promise(function (resolve, reject) {
        var ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:0;left:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, value.length);
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("copy-unavailable"));
      });
    }
    if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(value).catch(fallback);
    }
    return fallback();
  }

  var copyTimers = new WeakMap();
  function markCopied(btn, label) {
    if (!btn) return;
    var textEl = btn.querySelector(".copy-btn-text");
    if (!btn.dataset.defaultText && textEl) btn.dataset.defaultText = textEl.textContent;
    btn.classList.add("is-copied");
    btn.setAttribute("data-state", "copied");
    if (textEl) textEl.textContent = "Copied ✓";
    toast("Copied " + label + " ✓");
    clearTimeout(copyTimers.get(btn));
    copyTimers.set(btn, setTimeout(function () {
      btn.classList.remove("is-copied");
      btn.removeAttribute("data-state");
      if (textEl && btn.dataset.defaultText) textEl.textContent = btn.dataset.defaultText;
    }, 2200));
  }

  function bindCopyButton(btn, getValue, label) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      var value = typeof getValue === "function" ? getValue() : getValue;
      writeClipboard(value).then(function () {
        markCopied(btn, label);
      }).catch(function () {
        setFormNote("", "Clipboard access is blocked here — select & copy: <code>" + escapeHtml(value.slice(0, 160)) + "</code>");
        toast("Select & copy from the field");
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- Battery-aware fixed background sky ----------------
     The sky plane lives outside content flow (position: fixed; z-index: -1).
     Once the hero scrolls away, fade sky FX with opacity only so lower
     sections stay pure obsidian, and pause all moon / mist / raptor loops
     whenever the sky is away, the tab is hidden or reduced motion is set. */
  var skyStage = document.querySelector(".sky-stage");
  var heroSec = document.getElementById("home");
  var heroInView = true;
  function syncSkyPause() {
    if (!skyStage) return;
    var away = !heroInView;
    skyStage.classList.toggle("is-away", away);
    skyStage.classList.toggle("is-paused", document.hidden || away || reduceMotion);
  }
  if (skyStage && heroSec && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      heroInView = entries[0].isIntersecting;
      syncSkyPause();
    }, { threshold: 0.16 }).observe(heroSec);
  } else if (skyStage && heroSec) {
    var skyTick = false;
    var checkSkyBounds = function () {
      skyTick = false;
      var r = heroSec.getBoundingClientRect();
      heroInView = r.bottom > window.innerHeight * 0.16 && r.top < window.innerHeight;
      syncSkyPause();
    };
    window.addEventListener("scroll", function () {
      if (!skyTick) { skyTick = true; requestAnimationFrame(checkSkyBounds); }
    }, { passive: true });
    checkSkyBounds();
  }
  document.addEventListener("visibilitychange", syncSkyPause);
  onMotionChange(syncSkyPause);
  syncSkyPause();

  /* ---------------- Fail-open scroll reveal ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  function revealAll() {
    revealEls.forEach(function (el) { el.classList.add("is-revealed"); });
  }
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    revealEls.forEach(function (el) { revealIO.observe(el); });
    onMotionChange(function (reduced) {
      if (reduced) {
        revealIO.disconnect();
        revealAll();
      }
    });
  }
  /* Safety net: nothing stays hidden if an observer callback is delayed */
  setTimeout(function () {
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("is-revealed");
    });
  }, 900);

  /* ---------------- Nav: mobile menu + active section ---------------- */
  var nav = document.getElementById("site-nav");
  var toggle = document.getElementById("nav-toggle");
  var links = document.getElementById("nav-links");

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
      if (links.classList.contains("is-open") && nav && !nav.contains(e.target)) closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    }, { passive: true });
  }

  var sectionIds = ["projects", "code"];
  var navLinkEls = sectionIds
    .map(function (id) { return document.querySelector('.nav-link[href="#' + id + '"]'); })
    .filter(Boolean);
  if (navLinkEls.length && "IntersectionObserver" in window) {
    var visible = new Set();
    function syncNav() {
      var current = null;
      sectionIds.forEach(function (id) { if (visible.has(id)) current = id; });
      navLinkEls.forEach(function (el) {
        var active = el.getAttribute("href") === "#" + current;
        if (active) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      });
    }
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      });
      syncNav();
    }, { rootMargin: "-30% 0px -55% 0px", threshold: 0 });
    sectionIds.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) navIO.observe(sec);
    });
  }

  /* ---------------- Expandable invariant drawers ---------------- */
  document.querySelectorAll(".spec-drawer-toggle").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("is-open", open);
    });
  });

  /* ---------------- Case-study labs: ARIA tabs + packet buses ---------------- */
  var labs = Array.prototype.slice.call(document.querySelectorAll(".case-lab"));

  labs.forEach(function (lab) {
    var card = lab.closest(".case-card");
    var tablist = lab.querySelector(".case-tabs");
    var tabs = Array.prototype.slice.call(lab.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });
    var activeIndex = 0;
    var vizTimer = null;
    lab.setAttribute("data-tab-index", "0");

    function pulseMicroViz(duration) {
      if (reduceMotion) return;
      lab.classList.add("is-animating");
      clearTimeout(vizTimer);
      if (duration) {
        vizTimer = setTimeout(function () {
          if (!lab.matches(":hover") && !lab.contains(document.activeElement)) {
            lab.classList.remove("is-animating");
          }
        }, duration);
      }
    }

    function activateTab(index, opts) {
      opts = opts || {};
      if (index < 0 || index >= tabs.length) return;
      activeIndex = index;
      lab.setAttribute("data-tab-index", String(index));
      tabs.forEach(function (tab, i) {
        var selected = i === index;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.setAttribute("tabindex", selected ? "0" : "-1");
      });
      panels.forEach(function (panel, i) {
        if (!panel) return;
        if (i === index) {
          panel.hidden = false;
          if (!reduceMotion) {
            panel.classList.remove("is-active");
            panel.classList.add("is-entering");
            /* Force style resolution before transitioning in */
            void panel.offsetWidth;
            requestAnimationFrame(function () {
              panel.classList.remove("is-entering");
              panel.classList.add("is-active");
            });
          } else {
            panel.classList.remove("is-entering");
            panel.classList.add("is-active");
          }
        } else {
          panel.classList.remove("is-active", "is-entering");
          panel.hidden = true;
        }
      });
      if (opts.focus) tabs[index].focus();

      if (index === 0) {
        lab.classList.remove("is-animating");
        var bus = panels[0] && panels[0].querySelector(".flow-bus");
        if (bus && bus.__pulse) bus.__pulse(2600);
      } else {
        pulseMicroViz(opts.timed ? 3200 : 0);
      }
      measureLabTracks();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { activateTab(i, { timed: true }); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          activateTab(next, { focus: true, timed: true });
        }
      });
    });
    if (tablist) {
      tablist.addEventListener("pointerenter", function () {
        if (!reduceMotion) {
          var g = lab.querySelector(".tab-glider");
          if (g) g.style.willChange = "transform";
        }
      });
    }

    /* Packet flow bus */
    var bus = lab.querySelector(".flow-bus");
    var measureLabTracks = function () {};
    if (bus) {
      var steps = [];
      try { steps = JSON.parse(bus.getAttribute("data-flow") || "[]"); } catch (_) { steps = []; }
      var nodes = Array.prototype.slice.call(bus.querySelectorAll(".flow-node"));
      var tagEl = bus.querySelector("[data-flow-tag]");
      var textEl = bus.querySelector("[data-flow-text]");
      var readout = bus.querySelector(".flow-readout");
      var lanes = Array.prototype.slice.call(bus.querySelectorAll(".flow-packet-lane"));
      var track = bus.querySelector(".flow-track");
      var stage = 0;
      var flowTimer = null;
      var swapTimer = null;

      /* Keep readout height equal to the tallest stage copy so hover, focus,
         click or scroll-linked stage advances never shift downstream layout
         (which would otherwise move hash targets mid-smooth-scroll). */
      var lastReadoutH = 0;
      function measureReadout() {
        if (!readout || !tagEl || !textEl || !steps.length || activeIndex !== 0) return;
        var box = readout.getBoundingClientRect();
        if (box.width <= 0) return;
        var host = readout.parentElement || lab;
        if (!host) return;
        var probe = readout.cloneNode(true);
        probe.removeAttribute("id");
        probe.classList.remove("is-swapping");
        probe.setAttribute("aria-hidden", "true");
        probe.style.cssText = "position:absolute;left:-9999px;top:0;width:" + box.width.toFixed(2) + "px;" +
          "min-height:0;height:auto;margin:0;opacity:0;visibility:hidden;pointer-events:none;transform:none;transition:none;";
        var pTag = probe.querySelector("[data-flow-tag]");
        var pText = probe.querySelector("[data-flow-text]");
        host.appendChild(probe);
        var maxH = 0;
        steps.forEach(function (s) {
          if (pTag) pTag.textContent = s.tag || "";
          if (pText) pText.textContent = s.text || "";
          maxH = Math.max(maxH, probe.offsetHeight);
        });
        probe.remove();
        if (maxH > 0 && Math.abs(maxH - lastReadoutH) >= 1) {
          lastReadoutH = maxH;
          readout.style.minHeight = Math.ceil(maxH) + "px";
        }
      }
      measureLabTracks = function () {
        if (track) {
          var w = track.clientWidth;
          if (w > 0) {
            lanes.forEach(function (lane) {
              lane.style.setProperty("--packet-x", (w + 34) + "px");
            });
          }
        }
        measureReadout();
      };
      measureLabTracks();
      if ("ResizeObserver" in window && track) {
        new ResizeObserver(measureLabTracks).observe(track);
      } else {
        window.addEventListener("resize", measureLabTracks, { passive: true });
      }

      function setStage(next, animateText) {
        stage = Math.max(0, Math.min(nodes.length - 1, next));
        bus.setAttribute("data-stage", String(stage));
        nodes.forEach(function (node, i) {
          var on = i === stage;
          node.classList.toggle("is-active", on);
          node.setAttribute("aria-pressed", on ? "true" : "false");
        });
        var info = steps[stage];
        if (!info || !tagEl || !textEl) return;
        function apply() {
          tagEl.textContent = info.tag;
          textEl.textContent = info.text;
          if (readout) readout.classList.remove("is-swapping");
        }
        clearTimeout(swapTimer);
        if (animateText && !reduceMotion && readout) {
          readout.classList.add("is-swapping");
          swapTimer = setTimeout(apply, 130);
        } else {
          apply();
        }
      }

      function stopFlow() {
        clearTimeout(flowTimer);
        if (!isFlowHovering()) bus.classList.remove("is-flowing");
      }
      function isFlowHovering() {
        return activeIndex === 0 && !reduceMotion && !document.hidden &&
          ((card && card.matches(":hover")) || (card && card.contains(document.activeElement)));
      }
      function pulseFlow(ms) {
        if (reduceMotion || document.hidden || activeIndex !== 0) return;
        measureLabTracks();
        bus.classList.add("is-flowing");
        clearTimeout(flowTimer);
        flowTimer = setTimeout(stopFlow, ms || 2400);
      }
      bus.__pulse = pulseFlow;
      bus.__setStage = setStage;
      setStage(0, false);

      nodes.forEach(function (node, i) {
        node.addEventListener("click", function () { setStage(i, true); pulseFlow(2600); });
        node.addEventListener("focus", function () { setStage(i, true); pulseFlow(2200); });
        node.addEventListener("pointerenter", function (e) {
          if (e.pointerType === "touch") return; // taps use click
          setStage(i, true);
          pulseFlow(1800);
        });
      });

      if (card) {
        card.addEventListener("pointerenter", function () {
          if (activeIndex === 0) pulseFlow(2200);
          else pulseMicroViz(0);
        });
        card.addEventListener("pointerleave", function () {
          if (!card.contains(document.activeElement)) {
            stopFlow();
            clearTimeout(vizTimer);
            lab.classList.remove("is-animating");
          }
        });
        card.addEventListener("focusin", function () {
          if (activeIndex === 0) pulseFlow(2200);
          else pulseMicroViz(0);
        });
        card.addEventListener("focusout", function () {
          setTimeout(function () {
            if (!card.contains(document.activeElement) && !card.matches(":hover")) {
              stopFlow();
              lab.classList.remove("is-animating");
            }
          }, 0);
        });
      }

      lab.addEventListener("pointerenter", function () {
        if (activeIndex > 0) pulseMicroViz(0);
      });

      /* Scroll-linked burst + stage advance (once per viewport entry) */
      if ("IntersectionObserver" in window) {
        var wasVisible = false;
        var advanceTimer = null;
        var flowIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !wasVisible) {
              wasVisible = true;
              pulseFlow(3000);
              if (!reduceMotion) {
                clearTimeout(advanceTimer);
                advanceTimer = setTimeout(function () {
                  if (!document.hidden && activeIndex === 0 && !reduceMotion) {
                    setStage((stage + 1) % nodes.length, true);
                  }
                }, 1500);
              }
            } else if (!entry.isIntersecting) {
              wasVisible = false;
              clearTimeout(advanceTimer);
              if (!isFlowHovering()) bus.classList.remove("is-flowing");
              lab.classList.remove("is-animating");
            }
          });
        }, { threshold: 0.35 });
        flowIO.observe(lab);
      }

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          clearTimeout(flowTimer);
          clearTimeout(vizTimer);
          bus.classList.remove("is-flowing");
          lab.classList.remove("is-animating");
        }
      });

      onMotionChange(function (reduced) {
        if (reduced) {
          clearTimeout(flowTimer);
          clearTimeout(vizTimer);
          bus.classList.remove("is-flowing");
          lab.classList.remove("is-animating");
          if (readout) readout.classList.remove("is-swapping");
        }
      });
    }
  });

  /* Deep links from hero proof list: highlight the target card & burst its bus */
  document.querySelectorAll('a[href^="#case-"]').forEach(function (a) {
    a.addEventListener("click", function () {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      var bus = target.querySelector(".flow-bus");
      if (bus && bus.__pulse) setTimeout(function () { bus.__pulse(2800); }, 420);
    });
  });

  /* ---------------- Tactile / magnetic catch-light (fine pointers only) ---------------- */
  if (finePointer) {
    document.querySelectorAll("[data-tactile]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        if (reduceMotion || e.pointerType === "touch") return;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.setProperty("--mx", (dx * 3).toFixed(2) + "px");
        el.style.setProperty("--my", (dy * 2.4).toFixed(2) + "px");
      }, { passive: true });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--mx", "0px");
        el.style.setProperty("--my", "0px");
      }, { passive: true });
    });
    onMotionChange(function (reduced) {
      if (reduced) {
        document.querySelectorAll("[data-tactile]").forEach(function (el) {
          el.style.setProperty("--mx", "0px");
          el.style.setProperty("--my", "0px");
        });
      }
    });
  }

  /* ---------------- Inquiry presets → subject, draft, mailto & WhatsApp ---------------- */
  var PRESETS = {
    "fullstack": {
      label: "Full-Stack / Backend",
      subject: "Full-Stack / Backend opportunity — Emmanuel Kenneth Kibet",
      wa: "Hello Emmanuel — Full-Stack / Backend inquiry: I saw your portfolio (VAYUMA & ORIS) and would like to talk about a role on our team.",
      body: [
        "Hello Emmanuel,",
        "",
        "I came across ekksecutive.dev while hiring for a Full-Stack / Backend engineering role.",
        "",
        "Your work on relational MySQL/PostgreSQL schemas, role-scoped APIs and background/health-checked services in VAYUMA and ORIS stood out.",
        "",
        "Role / team: ",
        "Stack & main challenge: ",
        "Location / work mode: ",
        "Suggested time for a 20-minute call (EAT / UTC+3): ",
        "",
        "Best regards,"
      ].join("\n")
    },
    "ai-ml": {
      label: "AI & ML Systems",
      subject: "AI & ML Systems opportunity — Emmanuel Kenneth Kibet",
      wa: "Hello Emmanuel — AI & ML Systems inquiry: I'd like to discuss your ORIS speech/vector pipeline, CNN work and CloudFactory model evaluation experience.",
      body: [
        "Hello Emmanuel,",
        "",
        "I reviewed your AI/ML case study (ORIS + CNN & CloudFactory evaluation) and would like to discuss an AI / ML systems opening.",
        "",
        "Specifically interested in: Whisper ASR → chunk embeddings in pgvector → top-k grounded Qwen 2.5 synthesis, TensorFlow CNN feature pipelines, and rubric-driven LLM evaluation / dataset QA.",
        "",
        "Team / product: ",
        "Modality & data (audio / text / vision): ",
        "Evaluation or production constraint: ",
        "Suggested time for a 20-minute call (EAT / UTC+3): ",
        "",
        "Best regards,"
      ].join("\n")
    },
    "fintech": {
      label: "Fintech & APIs",
      subject: "Fintech / Backend APIs opportunity — Emmanuel Kenneth Kibet",
      wa: "Hello Emmanuel — Fintech & Backend APIs inquiry: I'd like to discuss M-Biashara's state machines, idempotent webhooks & double-entry ledger, or VAYUMA's M-Pesa/Paystack flows.",
      body: [
        "Hello Emmanuel,",
        "",
        "I reviewed M-Biashara (Django 5 / DRF) and VAYUMA's payment flows and would like to talk about a Fintech / Backend APIs role.",
        "",
        "Relevant depth: explicit Loan / Payment / Transfer state machines, raw-body HMAC-SHA512 verification, sha256 webhook dedupe + provider re-verification, compensating double-entry journals (Dr = Cr), and M-Pesa Daraja / Paystack provider guards.",
        "",
        "Company / product: ",
        "Payment rails or ledger problem: ",
        "Compliance / staging context: ",
        "Suggested time for a 20-minute call (EAT / UTC+3): ",
        "",
        "Best regards,"
      ].join("\n")
    },
    "walkthrough": {
      label: "Architecture Walkthrough",
      subject: "Technical walkthrough request — Emmanuel Kenneth Kibet",
      wa: "Hello Emmanuel — I'd like to schedule a short live architecture & code walkthrough of your systems.",
      body: [
        "Hello Emmanuel,",
        "",
        "Could we schedule a 20–30 minute live architecture & code walkthrough?",
        "",
        "Systems I'd like to walk through (public repos or private Mboka / CNN work): ",
        "Focus areas (schema & migrations / state machines & webhooks / ASR + retrieval / CNN & eval): ",
        "Interviewer(s) & role context: ",
        "Two time slots that work for me (EAT / UTC+3): ",
        "",
        "Best regards,"
      ].join("\n")
    }
  };

  var activePreset = "fullstack";
  var activeProject = "";
  var draftDirty = false;

  var presetChips = Array.prototype.slice.call(document.querySelectorAll(".preset-chip"));
  var presetNameEl = document.getElementById("preset-name");
  var presetSubjectEl = document.getElementById("preset-subject");
  var subjectPreviewEl = document.getElementById("subject-preview");
  var resetDraftBtn = document.getElementById("reset-draft");

  var nameInput = document.getElementById("f-name");
  var emailInput = document.getElementById("f-email");
  var orgInput = document.getElementById("f-org");
  var msgInput = document.getElementById("f-message");
  var charCount = document.getElementById("char-count");
  var hireForm = document.getElementById("hire-form");

  function buildMailto(to, subject, body) {
    return "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  function buildWa(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  }

  function resolveSubject(preset, project) {
    if (project) {
      return preset.label + " · " + project.replace(/\s+/g, " ").slice(0, 90) + " — Emmanuel Kenneth Kibet";
    }
    return preset.subject;
  }
  function resolveBody(preset, project) {
    if (!project) return preset.body;
    var lines = preset.body.split("\n");
    lines.splice(3, 0, "Specific focus: " + project + ".");
    return lines.join("\n");
  }
  function resolveWa(preset, project) {
    return project ? preset.wa + " Focus: " + project + "." : preset.wa;
  }

  function syncChannelLinks() {
    var preset = PRESETS[activePreset];
    var subject = resolveSubject(preset, activeProject);
    var body = msgInput && msgInput.value.trim() ? msgInput.value.trim() : resolveBody(preset, activeProject);
    var wa = resolveWa(preset, activeProject);

    document.querySelectorAll("[data-channel-email]").forEach(function (el) {
      el.setAttribute("href", buildMailto(EMAIL, subject, body));
    });
    document.querySelectorAll("[data-channel-wa]").forEach(function (el) {
      el.setAttribute("href", buildWa(wa));
    });
    if (presetNameEl) presetNameEl.textContent = preset.label + (activeProject ? " → " + activeProject : "");
    if (presetSubjectEl) presetSubjectEl.textContent = subject;
    if (subjectPreviewEl) subjectPreviewEl.textContent = subject;
  }

  function updateCount() {
    if (charCount && msgInput) charCount.textContent = msgInput.value.length + " / 4000";
  }

  function applyPreset(key, opts) {
    opts = opts || {};
    var preset = PRESETS[key];
    if (!preset) return;
    var samePreset = key === activePreset;
    var project = opts.project !== undefined ? opts.project : (samePreset ? activeProject : "");
    var shouldRewrite = opts.force || !draftDirty || Boolean(project);

    activePreset = key;
    activeProject = project || "";

    presetChips.forEach(function (chip) {
      var on = chip.getAttribute("data-preset") === key;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (shouldRewrite && msgInput) {
      msgInput.value = resolveBody(preset, activeProject);
      msgInput.removeAttribute("aria-invalid");
      draftDirty = false;
      updateCount();
    }
    if (resetDraftBtn) resetDraftBtn.hidden = !(draftDirty || activeProject);
    syncChannelLinks();

    if (opts.announce !== false) {
      var suffix = activeProject ? " · focus: " + activeProject : "";
      if (shouldRewrite) {
        setFormNote("", "Preset <strong>" + escapeHtml(preset.label) + "</strong>" + escapeHtml(suffix) +
          " applied — subject, draft, email &amp; WhatsApp links updated. Add your name &amp; email, then open the email draft or copy it.");
      } else {
        setFormNote("", "Preset <strong>" + escapeHtml(preset.label) + "</strong> selected; your edited message was preserved (use <em>↺ reapply preset template</em> to reset).");
      }
    }
  }

  presetChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      applyPreset(chip.getAttribute("data-preset"), { project: "", announce: true });
    });
  });

  /* Case-study links preselect the matching inquiry track + project focus */
  function activateTrigger(el) {
    var key = el.getAttribute("data-inquiry-preset");
    if (!key || !PRESETS[key]) return;
    applyPreset(key, {
      project: el.getAttribute("data-project") || "",
      force: true,
      announce: true
    });
    var hire = document.getElementById("hire-me");
    if (hire && el.tagName !== "A") {
      hire.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      setTimeout(function () { if (nameInput) nameInput.focus({ preventScroll: true }); }, reduceMotion ? 0 : 480);
    }
  }
  document.querySelectorAll("[data-inquiry-preset]").forEach(function (el) {
    el.addEventListener("click", function () { activateTrigger(el); });
    if (el.getAttribute("role") === "link" && el.tagName !== "A") {
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateTrigger(el);
        }
      });
    }
  });

  if (resetDraftBtn) {
    resetDraftBtn.addEventListener("click", function () {
      applyPreset(activePreset, { project: activeProject, force: true, announce: true });
    });
  }

  if (msgInput) {
    msgInput.addEventListener("input", function () {
      var presetBody = resolveBody(PRESETS[activePreset], activeProject);
      draftDirty = msgInput.value !== presetBody;
      msgInput.removeAttribute("aria-invalid");
      if (resetDraftBtn) resetDraftBtn.hidden = !(draftDirty || activeProject);
      updateCount();
      syncChannelLinks();
    });
  }
  [nameInput, emailInput, orgInput].forEach(function (input) {
    if (!input) return;
    input.addEventListener("input", function () {
      input.removeAttribute("aria-invalid");
    });
  });

  /* Seed default preset */
  applyPreset("fullstack", { force: true, announce: false });
  setFormNote("", "Opens your mail application addressed to <strong>" + EMAIL + "</strong> — or use <em>Copy draft</em> for Gmail or Outlook on the web.");

  /* One-click copy: email, phone, full draft */
  bindCopyButton(document.getElementById("copy-email"), EMAIL, "email (" + EMAIL + ")");
  bindCopyButton(document.getElementById("copy-phone"), PHONE_RAW, "phone (" + PHONE_DISPLAY + ")");
  bindCopyButton(document.getElementById("copy-draft"), function () {
    var preset = PRESETS[activePreset];
    var subject = resolveSubject(preset, activeProject);
    var name = nameInput ? nameInput.value.trim() : "";
    var from = emailInput ? emailInput.value.trim() : "";
    var org = orgInput ? orgInput.value.trim() : "";
    var body = msgInput ? msgInput.value.trim() : "";
    var header = "To: " + EMAIL + "\nSubject: " + subject + "\n";
    if (name || from || org) {
      header += "From: " + [name, org ? "(" + org + ")" : "", from ? "<" + from + ">" : ""].filter(Boolean).join(" ") + "\n";
    }
    var signoff = name ? "\n\n— " + name + (org ? ", " + org : "") + (from ? "\n" + from : "") : "";
    return header + "\n" + body + signoff;
  }, "draft + subject");

  /* ---------------- Hire form validation + mailto handoff ---------------- */
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }
  if (hireForm) {
    hireForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput ? nameInput.value.trim() : "";
      var from = emailInput ? emailInput.value.trim() : "";
      var org = orgInput ? orgInput.value.trim() : "";
      var message = msgInput ? msgInput.value.trim() : "";

      var firstBad = null;
      if (!name) {
        nameInput.setAttribute("aria-invalid", "true");
        firstBad = firstBad || nameInput;
      }
      if (!validEmail(from)) {
        emailInput.setAttribute("aria-invalid", "true");
        firstBad = firstBad || emailInput;
      }
      if (message.length < 12) {
        msgInput.setAttribute("aria-invalid", "true");
        firstBad = firstBad || msgInput;
      }
      if (firstBad) {
        setFormNote("is-error", "Please add your name, a valid reply email and a short message (≥ 12 characters) — nothing has been sent yet.");
        firstBad.focus();
        return;
      }

      var preset = PRESETS[activePreset];
      var subject = resolveSubject(preset, activeProject);
      var body = [
        "Inquiry track: " + preset.label + (activeProject ? " → " + activeProject : ""),
        "From: " + name + (org ? " (" + org + ")" : "") + " <" + from + ">",
        "Portfolio: https://ekksecutive.dev/",
        "",
        message,
        "",
        "— " + name,
        from
      ].join("\n");
      var href = buildMailto(EMAIL, subject, body);
      var safeHref = escapeHtml(href);

      setFormNote(
        "is-success",
        "Email draft prepared for <strong>" + escapeHtml(EMAIL) + "</strong>. " +
        'If your mail app did not open, <a href="' + safeHref + '">open the prefilled email ↗</a> or use <em>Copy draft</em>.'
      );
      toast("Opening your prefilled email draft");

      /* Hand off via a temporary anchor (avoids losing page state in SPA-less browsers) */
      var handoff = document.createElement("a");
      handoff.href = href;
      handoff.style.display = "none";
      handoff.setAttribute("aria-hidden", "true");
      document.body.appendChild(handoff);
      handoff.click();
      document.body.removeChild(handoff);
    });
  }

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
