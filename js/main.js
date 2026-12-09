/* Aitken Spence homepage interactions */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     Artwork fallbacks: hide photos that are not on disk yet so the CSS
     gradient stand-ins stay visible instead of showing a broken image.
     ---------------------------------------------------------------------- */
  function gradientDataUri(from, to) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 214" preserveAspectRatio="none">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + from + '"/><stop offset="1" stop-color="' + to + '"/>' +
      '</linearGradient></defs><rect width="430" height="214" fill="url(#g)"/></svg>';
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function watchImage(img) {
    var fail = function () {
      var fallback = img.getAttribute("data-fallback");
      if (fallback) {
        // keep the box so the surrounding grid does not collapse
        var colors = fallback.split(",");
        img.removeAttribute("data-fallback");
        img.src = gradientDataUri(colors[0].trim(), colors[1].trim());
        return;
      }
      img.style.display = "none";
      if (img.classList.contains("logo__img")) {
        document.body.classList.add("no-logo");
      }
    };
    if (img.complete) {
      if (!img.naturalWidth) fail();
    } else {
      img.addEventListener("error", fail);
    }
  }

  Array.prototype.forEach.call(document.images, watchImage);

  /* ----------------------------------------------------------------------
     Header: solid background once scrolled, plus menu / search toggles
     ---------------------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  var nav = document.getElementById("primaryNav");
  var menuToggle = document.getElementById("menuToggle");
  var searchToggle = document.getElementById("searchToggle");
  var searchPanel = document.getElementById("searchPanel");

  var onScroll = function () {
    header.classList.toggle("is-stuck", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  menuToggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  /* Dropdowns: hover opens them on the desktop layout, a tap opens them
     everywhere else (touch screens and the collapsed mobile menu). */
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".nav__item--menu"));
  var hoverable = window.matchMedia("(hover: hover) and (min-width: 901px)");

  function setDropdown(item, open) {
    item.classList.toggle("is-open", open);
    item.querySelector("a").setAttribute("aria-expanded", String(open));
  }

  function closeDropdowns(except) {
    dropdowns.forEach(function (item) {
      if (item !== except) setDropdown(item, false);
    });
  }

  dropdowns.forEach(function (item) {
    var trigger = item.querySelector("a");

    trigger.addEventListener("click", function (event) {
      if (hoverable.matches) return;   // pointer users already have it open
      event.preventDefault();
      var open = !item.classList.contains("is-open");
      closeDropdowns(item);
      setDropdown(item, open);
    });

    // keep the reported state in step with the CSS hover/focus behaviour
    item.addEventListener("mouseenter", function () {
      if (hoverable.matches) trigger.setAttribute("aria-expanded", "true");
    });
    item.addEventListener("mouseleave", function () {
      if (hoverable.matches) trigger.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDropdowns(null);
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav__item--menu")) closeDropdowns(null);
  });

  nav.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (!link) return;
    // a submenu trigger only opens its panel, so leave the menu on screen
    if (!hoverable.matches && link.parentElement.classList.contains("nav__item--menu")) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    closeDropdowns(null);
  });

  searchToggle.addEventListener("click", function () {
    var open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    if (open) document.getElementById("searchInput").focus();
  });

  /* ----------------------------------------------------------------------
     Hero slider — four key pillars with directional transitions
     ---------------------------------------------------------------------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero__slide"));
  var indexEl = document.getElementById("heroIndex");
  var totalEl = document.getElementById("heroTotal");
  var pillarBtns = Array.prototype.slice.call(document.querySelectorAll(".hero__pillar"));
  var current = 0;
  var timer = null;
  var animLock = false;
  var AUTOPLAY = 7000;
  var TRANSITION_MS = 1050;

  // inner pages share this script but have no slider
  if (slides.length) {
  var hero = document.querySelector(".hero");
  if (totalEl) totalEl.textContent = String(slides.length);
  hero.style.setProperty("--hero-autoplay", AUTOPLAY + "ms");

  function clearMotionClasses(slide) {
    slide.classList.remove("from-next", "from-prev", "to-next", "to-prev", "is-leaving");
  }

  function syncPillars(playing) {
    pillarBtns.forEach(function (btn, i) {
      var active = i === current;
      btn.classList.toggle("is-active", active);
      btn.classList.remove("is-filled");
      if (active) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
      // restart progress animation
      var bar = btn.querySelector(".hero__pillar-progress");
      if (bar) {
        bar.style.animation = "none";
        void bar.offsetWidth;
        bar.style.animation = "";
      }
    });
    hero.classList.toggle("is-playing", Boolean(playing) && !reduceMotion);
  }

  function show(next, direction) {
    if (animLock) return;
    var target = (next + slides.length) % slides.length;
    if (target === current && slides[current].classList.contains("is-active")) {
      syncPillars(Boolean(timer));
      return;
    }

    var prev = current;
    var dir = direction || (target > prev || (prev === slides.length - 1 && target === 0) ? 1 : -1);
    // wrap-aware direction when called with absolute index
    if (direction == null && Math.abs(target - prev) > 1) {
      dir = target > prev ? 1 : -1;
      if (prev === 0 && target === slides.length - 1) dir = -1;
      if (prev === slides.length - 1 && target === 0) dir = 1;
    }

    animLock = true;
    current = target;

    var outgoing = slides[prev];
    var incoming = slides[current];

    slides.forEach(function (slide) {
      clearMotionClasses(slide);
      slide.classList.remove("is-active");
      slide.setAttribute("aria-hidden", "true");
    });

    if (outgoing && outgoing !== incoming) {
      outgoing.classList.add("is-leaving", dir > 0 ? "to-prev" : "to-next");
      outgoing.setAttribute("aria-hidden", "true");
    }

    incoming.classList.add("is-active", dir > 0 ? "from-next" : "from-prev");
    incoming.setAttribute("aria-hidden", "false");
    if (indexEl) indexEl.textContent = String(current + 1);
    syncPillars(Boolean(timer) || hero.classList.contains("is-playing"));

    window.setTimeout(function () {
      slides.forEach(clearMotionClasses);
      animLock = false;
    }, reduceMotion ? 0 : TRANSITION_MS);
  }

  function play() {
    if (reduceMotion) {
      hero.classList.remove("is-playing");
      return;
    }
    stop();
    hero.classList.add("is-playing");
    syncPillars(true);
    timer = window.setInterval(function () {
      show(current + 1, 1);
    }, AUTOPLAY);
  }

  function stop() {
    if (timer) window.clearInterval(timer);
    timer = null;
    hero.classList.remove("is-playing");
  }

  function step(delta) {
    show(current + delta, delta > 0 ? 1 : -1);
    play();
  }

  document.getElementById("heroNext").addEventListener("click", function () { step(1); });
  document.getElementById("heroPrev").addEventListener("click", function () { step(-1); });

  pillarBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var index = Number(btn.getAttribute("data-index"));
      if (Number.isNaN(index) || index === current) {
        play();
        return;
      }
      show(index, index > current ? 1 : -1);
      play();
    });
  });

  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", play);

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  // swipe support
  var touchX = null;
  hero.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  show(0, 1);
  play();
  }

  /* ----------------------------------------------------------------------
     Scroll reveals
     ---------------------------------------------------------------------- */
  var revealables = document.querySelectorAll(".reveal");

  Array.prototype.forEach.call(revealables, function (el) {
    var delay = el.getAttribute("data-reveal-delay");
    if (delay) el.style.setProperty("--reveal-delay", delay + "ms");
  });

  function observe(nodes, onEnter, options) {
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, onEnter);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        onEnter(entry.target);
        io.unobserve(entry.target);
      });
    }, options || { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(nodes, function (node) { io.observe(node); });
  }

  observe(revealables, function (el) { el.classList.add("is-in"); });

  var staggerBlocks = document.querySelectorAll(".reveal-stagger");
  observe(staggerBlocks, function (el) { el.classList.add("is-in"); }, {
    threshold: 0.12,
    rootMargin: "0px 0px -6% 0px"
  });

  var softReveals = document.querySelectorAll(".reveal-soft");
  observe(softReveals, function (el) { el.classList.add("is-in"); }, {
    threshold: 0.1,
    rootMargin: "0px 0px -4% 0px"
  });

  var sectorsSection = document.querySelector(".sectors");
  if (sectorsSection) {
    observe([sectorsSection], function (el) { el.classList.add("is-drawn"); }, {
      threshold: 0.18
    });
  }

  /* ----------------------------------------------------------------------
     Sectors showcase — rail + cinematic spotlight
     ---------------------------------------------------------------------- */
  (function initSectorsShowcase() {
    var root = document.getElementById("sectorsShowcase");
    if (!root) return;

    var SECTORS = [
      {
        title: "Tourism",
        src: "assets/img/sector-tourism.jpg",
        alt: "Tropical hospitality and destinations",
        bullets: ["Hotels", "Destination Management", "Airline GSA"],
        href: "tourism.html"
      },
      {
        title: "Strategic Investments",
        src: "assets/img/sector-strategic.jpg",
        alt: "Renewable energy and strategic investments",
        bullets: ["Printing & Packaging", "Plantations", "Power"],
        href: "strategic-investment.html"
      },
      {
        title: "Services",
        src: "assets/img/sector-services.jpg",
        alt: "Corporate services and trusted solutions",
        bullets: [
          "Financial Services",
          "Elevator Agency",
          "Insurance",
          "BPO Services",
          "Property Management"
        ],
        href: "services.html"
      },
      {
        title: "Maritime & Freight Logistics",
        src: "assets/img/sector-maritime.jpg",
        alt: "Maritime logistics and freight",
        bullets: [
          "Maritime & Port Services",
          "Freight Forwarding, Courier & Airline GSA (Cargo)",
          "Aitken Spence Logistics"
        ],
        href: "maritime-freight.html"
      }
    ];

    var items = root.querySelectorAll("[data-sector]");
    var spot = root.querySelector(".sectors-spot");
    var img = document.getElementById("sectorSpotImg");
    var kicker = document.getElementById("sectorSpotKicker");
    var title = document.getElementById("sectorSpotTitle");
    var list = document.getElementById("sectorSpotList");
    var cta = document.getElementById("sectorSpotCta");
    var count = document.getElementById("sectorSpotCount");
    var prev = document.getElementById("sectorPrev");
    var next = document.getElementById("sectorNext");
    var pauseBtn = document.getElementById("sectorPause");
    if (!spot || !img || !items.length) return;

    var index = 0;
    var paused = false;
    var timer = 0;

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function render(i, animate) {
      index = ((i % SECTORS.length) + SECTORS.length) % SECTORS.length;
      var sector = SECTORS[index];

      Array.prototype.forEach.call(items, function (btn, bi) {
        var on = bi === index;
        btn.classList.toggle("is-active", on);
        if (on) btn.setAttribute("aria-current", "true");
        else btn.removeAttribute("aria-current");
      });

      if (animate && !reduceMotion) spot.classList.add("is-switching");

      window.setTimeout(function () {
        img.src = sector.src;
        img.alt = sector.alt;
        kicker.textContent = "Sector " + pad(index + 1);
        title.textContent = sector.title;
        list.innerHTML = sector.bullets.map(function (b) {
          return "<li>" + b + "</li>";
        }).join("");
        cta.href = sector.href;
        if (count) count.textContent = pad(index + 1) + " / " + pad(SECTORS.length);
        spot.classList.remove("is-switching");
      }, animate && !reduceMotion ? 180 : 0);
    }

    function clearTimer() {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    }

    function play() {
      clearTimer();
      if (paused || reduceMotion) return;
      timer = window.setInterval(function () {
        render(index + 1, true);
      }, 4200);
    }

    Array.prototype.forEach.call(items, function (btn) {
      btn.addEventListener("click", function () {
        render(parseInt(btn.getAttribute("data-sector"), 10) || 0, true);
        play();
      });
    });

    if (prev) prev.addEventListener("click", function () {
      render(index - 1, true);
      play();
    });
    if (next) next.addEventListener("click", function () {
      render(index + 1, true);
      play();
    });
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.setAttribute("aria-label", paused ? "Resume automatic rotation" : "Pause automatic rotation");
        pauseBtn.innerHTML = paused
          ? "<span aria-hidden=\"true\">▶</span>"
          : "<span aria-hidden=\"true\">❚❚</span>";
        if (paused) clearTimer();
        else play();
      });
    }

    root.addEventListener("mouseenter", clearTimer);
    root.addEventListener("mouseleave", play);
    root.addEventListener("focusin", clearTimer);
    root.addEventListener("focusout", function (e) {
      if (!root.contains(e.relatedTarget)) play();
    });

    render(0, false);
    play();
  })();

  var valuesSection = document.querySelector(".values");
  if (valuesSection) {
    observe([valuesSection], function (el) { el.classList.add("is-lit"); }, {
      threshold: 0.22
    });
  }

  /* Soft parallax on marked media */
  if (!reduceMotion) {
    var parallaxNodes = document.querySelectorAll("[data-parallax]");
    if (parallaxNodes.length && "IntersectionObserver" in window) {
      var parallaxActive = [];
      var parallaxIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var idx = parallaxActive.indexOf(entry.target);
          if (entry.isIntersecting) {
            if (idx === -1) parallaxActive.push(entry.target);
          } else if (idx !== -1) {
            parallaxActive.splice(idx, 1);
            entry.target.style.transform = "";
          }
        });
      }, { threshold: 0, rootMargin: "10% 0px" });

      Array.prototype.forEach.call(parallaxNodes, function (node) {
        parallaxIo.observe(node);
      });

      var ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking || !parallaxActive.length) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var vh = window.innerHeight || 1;
          parallaxActive.forEach(function (node) {
            var speed = parseFloat(node.getAttribute("data-parallax")) || 0.1;
            var rect = node.getBoundingClientRect();
            var progress = (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh;
            node.style.transform = "translate3d(0," + (progress * speed * -40).toFixed(2) + "px,0)";
          });
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ----------------------------------------------------------------------
     Stat counters — play on scroll, replay each time a stat is hovered
     ---------------------------------------------------------------------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count-to"), 10);
    if (isNaN(target)) return;

    // bump a run token so an in-flight animation aborts when restarted
    var run = (el._countRun || 0) + 1;
    el._countRun = run;

    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }

    var duration = 1400;
    var start = null;
    el.textContent = "0";

    var tick = function (now) {
      if (el._countRun !== run) return;
      if (start === null) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  function playAllStats() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-count-to]"), countUp);
    var bar = document.getElementById("statsBar");
    if (bar) {
      bar.style.width = "0";
      window.requestAnimationFrame(function () { bar.style.width = "100%"; });
    }
  }

  observe(document.querySelectorAll("#stats, .history-stats"), playAllStats, { threshold: 0.35 });

  Array.prototype.forEach.call(document.querySelectorAll(".stat, .history-stat"), function (stat) {
    var num = stat.querySelector("[data-count-to]");
    if (!num) return;
    stat.addEventListener("mouseenter", function () { countUp(num); });
  });

  /* ----------------------------------------------------------------------
     Global presence map
     ---------------------------------------------------------------------- */
  var mapHost = document.getElementById("presenceMap");

  // Fitted from the source map artwork: SVG user units per degree.
  function lon2x(lon) { return lon * 2.6965 + 458.4011; }
  function lat2y(lat) { return lat * -3.0418 + 336.1218; }

  var LOCATIONS = [
    { name: "Sri Lanka", lon: 80.75, lat: 7.4 },
    { name: "India", lon: 78.9, lat: 20.6, side: "right", onLand: true },
    { name: "Maldives", lon: 73.4, lat: 3.4 },
    { name: "Oman", lon: 56.6, lat: 21.2, side: "right" },
    { name: "United Arab Emirates", lon: 54.1, lat: 24.6, side: "left" },
    { name: "Bangladesh", lon: 90.3, lat: 23.8, side: "top", onLand: true, dx: -0.6 },
    { name: "Myanmar", lon: 96.6, lat: 20.3, side: "right", dx: 1.5 },
    { name: "Cambodia", lon: 105.6, lat: 12.5, side: "right", dx: 0.4 },
    { name: "Singapore", lon: 103.85, lat: 1.35, side: "right" },
    { name: "Mozambique", lon: 36.2, lat: -18.4, side: "right" },
    { name: "Fiji Islands", lon: 177.6, lat: -17.8, side: "top" }
  ];

  if (mapHost && window.WORLD_MAP_SVG) {
    mapHost.innerHTML = window.WORLD_MAP_SVG;

    var svg = mapHost.querySelector("svg");
    var pins = LOCATIONS.map(function (loc) {
      var pin = document.createElement("span");
      pin.className = "pin" + (loc.side ? " pin--" + loc.side : "") + (loc.onLand ? " pin--on-land" : "");
      pin.innerHTML = '<i class="pin__dot"></i><span class="pin__label"></span>';
      var label = pin.querySelector(".pin__label");
      label.textContent = loc.name;
      // nudges keep a few labels clear of the highlighted landmasses
      if (loc.dx) label.style.marginLeft = loc.dx + "rem";
      if (loc.dy) label.style.marginTop = loc.dy + "rem";
      mapHost.appendChild(pin);
      return { el: pin, x: loc.x !== undefined ? loc.x : lon2x(loc.lon), y: loc.y !== undefined ? loc.y : lat2y(loc.lat) };
    });

    function placePins() {
      var ctm = svg.getScreenCTM();
      if (!ctm) return;
      var host = mapHost.getBoundingClientRect();
      var point = svg.createSVGPoint();
      pins.forEach(function (pin) {
        point.x = pin.x;
        point.y = pin.y;
        var screen = point.matrixTransform(ctm);
        pin.el.style.left = (screen.x - host.left) + "px";
        pin.el.style.top = (screen.y - host.top) + "px";
      });
    }

    placePins();
    window.addEventListener("resize", placePins);
    window.addEventListener("load", placePins);

    observe(document.querySelectorAll(".presence"), function () {
      pins.forEach(function (pin, i) {
        window.setTimeout(function () { pin.el.classList.add("is-in"); }, reduceMotion ? 0 : i * 220);
      });
    }, { threshold: 0.25 });
  }

  /* ----------------------------------------------------------------------
     Milestones carousel
     ---------------------------------------------------------------------- */
  var track = document.getElementById("mileTrack");
  var milePrev = document.getElementById("milePrev");
  var mileNext = document.getElementById("mileNext");

  if (track) {
  function cardStep() {
    var card = track.querySelector(".mile-card");
    if (!card) return track.clientWidth;
    var gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  }

  function syncMileButtons() {
    if (!milePrev || !mileNext) return;
    var max = track.scrollWidth - track.clientWidth - 2;
    milePrev.disabled = track.scrollLeft <= 2;
    mileNext.disabled = track.scrollLeft >= max;
  }

  if (milePrev) {
    milePrev.addEventListener("click", function () {
      track.scrollBy({ left: -cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  if (mileNext) {
    mileNext.addEventListener("click", function () {
      track.scrollBy({ left: cardStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* Mouse / pointer drag to move the cards */
  var drag = {
    active: false,
    moved: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    velocity: 0
  };

  function endDrag(event) {
    if (!drag.active) return;
    drag.active = false;
    track.classList.remove("is-dragging");
    try { track.releasePointerCapture(event.pointerId); } catch (err) { /* ignore */ }

    if (!reduceMotion && Math.abs(drag.velocity) > 0.05) {
      var momentum = drag.velocity * 18;
      track.scrollBy({ left: -momentum, behavior: "smooth" });
    }
    drag.velocity = 0;
  }

  track.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.active = true;
    drag.moved = false;
    drag.startX = event.clientX;
    drag.startScroll = track.scrollLeft;
    drag.lastX = event.clientX;
    drag.lastT = performance.now();
    drag.velocity = 0;
    track.classList.add("is-dragging");
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener("pointermove", function (event) {
    if (!drag.active) return;
    var dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 3) drag.moved = true;
    track.scrollLeft = drag.startScroll - dx;

    var now = performance.now();
    var dt = now - drag.lastT;
    if (dt > 0) {
      drag.velocity = (event.clientX - drag.lastX) / dt;
      drag.lastX = event.clientX;
      drag.lastT = now;
    }
  });

  track.addEventListener("pointerup", endDrag);
  track.addEventListener("pointercancel", endDrag);

  // prevent click-through after a drag
  track.addEventListener("click", function (event) {
    if (!drag.moved) return;
    event.preventDefault();
    event.stopPropagation();
    drag.moved = false;
  }, true);

  track.addEventListener("scroll", syncMileButtons, { passive: true });
  window.addEventListener("resize", syncMileButtons);
  syncMileButtons();
  }

  /* ----------------------------------------------------------------------
     Exclusive offers carousel
     ---------------------------------------------------------------------- */
  var offerSlides = document.querySelectorAll("[data-offer-slide]");
  var offerDots = document.querySelectorAll("#offersDots .offers__dot");
  var offerNext = document.getElementById("offersNext");
  var offerPrev = document.getElementById("offersPrev");
  var offerCurrent = document.getElementById("offersCurrent");
  var offerIndex = 0;
  var offerTimer = null;
  var OFFER_AUTOPLAY = 6500;

  if (offerSlides.length) {
    function showOffer(next) {
      offerIndex = (next + offerSlides.length) % offerSlides.length;
      Array.prototype.forEach.call(offerSlides, function (slide, i) {
        var active = i === offerIndex;
        slide.classList.toggle("is-active", active);
        if (active) slide.removeAttribute("hidden");
        else slide.setAttribute("hidden", "");
      });
      Array.prototype.forEach.call(offerDots, function (dot, i) {
        var active = i === offerIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", String(active));
      });
      if (offerCurrent) {
        offerCurrent.textContent = String(offerIndex + 1).padStart(2, "0");
      }
    }

    function playOffers() {
      if (reduceMotion) return;
      stopOffers();
      offerTimer = window.setInterval(function () {
        showOffer(offerIndex + 1);
      }, OFFER_AUTOPLAY);
    }

    function stopOffers() {
      if (offerTimer) window.clearInterval(offerTimer);
      offerTimer = null;
    }

    function stepOffer(delta) {
      showOffer(offerIndex + delta);
      playOffers();
    }

    if (offerNext) {
      offerNext.addEventListener("click", function () { stepOffer(1); });
    }
    if (offerPrev) {
      offerPrev.addEventListener("click", function () { stepOffer(-1); });
    }

    Array.prototype.forEach.call(offerDots, function (dot, i) {
      dot.addEventListener("click", function () {
        showOffer(i);
        playOffers();
      });
    });

    var offerStage = document.querySelector(".offers__stage");
    if (offerStage) {
      offerStage.addEventListener("mouseenter", stopOffers);
      offerStage.addEventListener("mouseleave", playOffers);

      var touchX = null;
      offerStage.addEventListener("touchstart", function (e) {
        touchX = e.touches[0].clientX;
      }, { passive: true });
      offerStage.addEventListener("touchend", function (e) {
        if (touchX === null) return;
        var dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) stepOffer(dx < 0 ? 1 : -1);
        touchX = null;
      }, { passive: true });
    }

    showOffer(0);
    playOffers();
  }

  /* ----------------------------------------------------------------------
     FAQ accordion — one open at a time
     ---------------------------------------------------------------------- */
  var faqList = document.getElementById("faqList");
  if (faqList) {
    Array.prototype.forEach.call(faqList.querySelectorAll(".faq__item"), function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        Array.prototype.forEach.call(faqList.querySelectorAll(".faq__item"), function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     Newsletter sign-up
     ---------------------------------------------------------------------- */
  var form = document.getElementById("signupForm");
  var formMsg = document.getElementById("signupMsg");

  if (form) form.addEventListener("submit", function (event) {
    event.preventDefault();
    var input = document.getElementById("signupEmail");
    var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    formMsg.textContent = valid
      ? "Thank you — you are on the list."
      : "Please enter a valid email address.";
    if (valid) form.reset();
  });

  /* ----------------------------------------------------------------------
     Leadership Profile — tabs, rise-in titles, profile modal
     ---------------------------------------------------------------------- */
  var leadTabs = Array.prototype.slice.call(document.querySelectorAll("[data-lead-tab]"));
  var leadPanels = Array.prototype.slice.call(document.querySelectorAll("[data-lead-panel]"));
  var leadModal = document.getElementById("leadModal");
  var leadModalLastFocus = null;

  function prepLeadTitle(el, baseDelay) {
    if (!el || el.dataset.prepped === "1") return;
    var text = (el.textContent || "").trim();
    var delay = baseDelay || 0;
    el.textContent = "";
    text.split(/\s+/).forEach(function (word, i) {
      var wrap = document.createElement("span");
      wrap.className = "lead-word";
      var inner = document.createElement("span");
      inner.textContent = word;
      inner.style.animationDelay = (delay + i * 0.09) + "s";
      wrap.appendChild(inner);
      el.appendChild(wrap);
    });
    el.dataset.prepped = "1";
  }

  function playLeadTitle(panel) {
    if (!panel) return;
    var title = panel.querySelector("[data-lead-title]");
    if (!title) return;
    prepLeadTitle(title, 0);
    title.classList.remove("is-ready");
    void title.offsetWidth;
    title.classList.add("is-ready");

    var cards = panel.querySelectorAll(".lead-card");
    Array.prototype.forEach.call(cards, function (card, i) {
      card.classList.remove("is-in");
      card.style.setProperty("--reveal-delay", (90 + i * 60) + "ms");
      card.classList.add("reveal");
      window.setTimeout(function () {
        card.classList.add("is-in");
      }, reduceMotion ? 0 : 160 + i * 60);
    });
  }

  function activateLeadTab(id, focusTab) {
    leadTabs.forEach(function (tab) {
      var on = tab.getAttribute("data-lead-tab") === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });

    var activePanel = null;
    leadPanels.forEach(function (panel) {
      var on = panel.getAttribute("data-lead-panel") === id;
      panel.classList.toggle("is-active", on);
      if (on) {
        panel.removeAttribute("hidden");
        activePanel = panel;
      } else {
        panel.setAttribute("hidden", "");
      }
    });

    playLeadTitle(activePanel);

    if (history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
  }

  function openLeadModal(card) {
    if (!leadModal || !card) return;
    var img = card.querySelector(".lead-card__media img");
    var name = card.querySelector(".lead-card__name");
    var role = card.querySelector(".lead-card__role");
    var meta = card.querySelector(".lead-card__meta");
    var label = card.querySelector(".lead-card__label");
    var excerpt = card.querySelector(".lead-card__excerpt");
    var more = card.querySelector(".lead-card__more");

    var modalMedia = leadModal.querySelector(".lead-modal__media");
    var modalName = document.getElementById("leadModalName");
    var modalRole = document.getElementById("leadModalRole");
    var modalMeta = document.getElementById("leadModalMeta");
    var modalLabel = document.getElementById("leadModalLabel");
    var modalExcerpt = document.getElementById("leadModalExcerpt");
    var modalCopy = document.getElementById("leadModalCopy");

    // Always rebuild the modal portrait from the clicked card image
    if (modalMedia) {
      var glow = modalMedia.querySelector(".lead-modal__glow");
      var oldImgs = modalMedia.querySelectorAll("img");
      Array.prototype.forEach.call(oldImgs, function (node) {
        node.parentNode.removeChild(node);
      });

      var photoSrc = "";
      var photoAlt = name ? name.textContent.trim() : "";
      if (img) {
        // Prefer the resolved browser URL, then the raw attribute
        photoSrc =
          (img.currentSrc && img.currentSrc.indexOf("data:") !== 0 ? img.currentSrc : "") ||
          (img.src && img.src.indexOf("data:") !== 0 ? img.src : "") ||
          img.getAttribute("src") ||
          img.getAttribute("data-src") ||
          "";
        if (img.alt) photoAlt = img.alt;
      }

      if (photoSrc) {
        var portrait = document.createElement("img");
        portrait.id = "leadModalImg";
        portrait.className = "lead-modal__photo";
        portrait.alt = photoAlt;
        portrait.decoding = "async";
        // Absolute URL if available so file:// and http both resolve
        portrait.src = photoSrc;
        if (glow && glow.parentNode === modalMedia) {
          modalMedia.insertBefore(portrait, glow);
        } else {
          modalMedia.appendChild(portrait);
        }
        // CSS background backup — shows even if <img> paint fails
        modalMedia.style.backgroundImage = "url(\"" + String(photoSrc).replace(/\\/g, "/").replace(/"/g, "%22") + "\")";
        modalMedia.classList.add("has-photo");
      } else {
        modalMedia.style.backgroundImage = "";
        modalMedia.classList.remove("has-photo");
      }
    }
    if (modalName) modalName.textContent = name ? name.textContent : "";
    if (modalRole) modalRole.textContent = role ? role.textContent : "";

    // Mirror socials into the modal
    var modalSocials = document.getElementById("leadModalSocials");
    if (!modalSocials) {
      modalSocials = document.createElement("div");
      modalSocials.id = "leadModalSocials";
      modalSocials.className = "lead-modal__socials";
      if (modalRole && modalRole.parentNode) {
        modalRole.parentNode.insertBefore(modalSocials, modalRole.nextSibling);
      }
    }
    var cardSocials = card.querySelector(".lead-card__socials");
    modalSocials.innerHTML = cardSocials ? cardSocials.innerHTML : "";

    if (modalMeta) {
      modalMeta.textContent = meta ? meta.textContent : "";
      modalMeta.hidden = !meta || !meta.textContent.trim();
    }
    if (modalLabel) {
      modalLabel.textContent = label ? label.textContent : "";
      modalLabel.hidden = !label || !label.textContent.trim();
    }
    if (modalExcerpt) {
      modalExcerpt.textContent = excerpt ? excerpt.textContent : "";
      modalExcerpt.hidden = !excerpt || !excerpt.textContent.trim();
    }
    if (modalCopy) {
      modalCopy.innerHTML = more ? more.innerHTML : "";
      modalCopy.hidden = !modalCopy.innerHTML.trim();
    }

    leadModalLastFocus = document.activeElement;
    leadModal.hidden = false;
    leadModal.classList.add("is-open");
    document.body.classList.add("lead-modal-open");
    var closeBtn = leadModal.querySelector(".lead-modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeLeadModal() {
    if (!leadModal || leadModal.hidden) return;
    leadModal.hidden = true;
    leadModal.classList.remove("is-open");
    document.body.classList.remove("lead-modal-open");
    var modalMedia = leadModal.querySelector(".lead-modal__media");
    if (modalMedia) {
      modalMedia.style.backgroundImage = "";
      modalMedia.classList.remove("has-photo");
    }
    if (leadModalLastFocus && leadModalLastFocus.focus) leadModalLastFocus.focus();
  }

  function prepLeadChars(el) {
    if (!el || el.dataset.prepped === "1") return;
    var text = (el.textContent || "").trim();
    el.textContent = "";
    Array.prototype.forEach.call(text, function (ch, i) {
      var span = document.createElement("span");
      span.className = "lead-char";
      span.textContent = ch === " " ? "\u00a0" : ch;
      span.style.animationDelay = (0.08 + i * 0.035) + "s";
      el.appendChild(span);
    });
    el.dataset.prepped = "1";
  }

  // Hero text + curved stroke choreography
  var heroEyebrow = document.querySelector("[data-hero-eyebrow]");
  var heroTitle = document.querySelector("[data-hero-title]");
  var heroLede = document.querySelector("[data-hero-lede]");
  var heroCurves = document.querySelectorAll(".lead-hero__curve");

  if (heroEyebrow) {
    prepLeadChars(heroEyebrow);
    window.requestAnimationFrame(function () { heroEyebrow.classList.add("is-ready"); });
  }
  if (heroTitle) {
    prepLeadTitle(heroTitle, 0.22);
    window.requestAnimationFrame(function () { heroTitle.classList.add("is-ready"); });
  }
  Array.prototype.forEach.call(heroCurves, function (curve) {
    window.requestAnimationFrame(function () { curve.classList.add("is-ready"); });
  });
  if (heroLede) {
    prepLeadTitle(heroLede, 0.75);
    window.requestAnimationFrame(function () { heroLede.classList.add("is-ready"); });
  }

  // Social links on every leadership card (LinkedIn + X)
  var iconLinkedIn = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 9.4H4.4V20h2.8V9.4Zm.2-3A1.6 1.6 0 1 0 4.2 6.4a1.6 1.6 0 0 0 3.2 0ZM20 13.8c0-2.9-1.6-4.7-4-4.7a3.6 3.6 0 0 0-3 1.5V9.4H10.2c0 .8 0 10.6 0 10.6H13v-5.7c0-1.3.6-2.2 1.8-2.2s1.6.9 1.6 2.2V20H20v-6.2Z"/></svg>';
  var iconX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 4h2.8l-6.1 7 6.7 9h-5.2l-4.1-5.5L6.8 20H4l6.4-7.3L4 4h5.3l3.8 5.1L17.5 4Zm-1 14.2h1.5L8.1 5.7H6.5l10 12.5Z"/></svg>';

  // Known profile URLs where available; otherwise LinkedIn/X people search
  var leadProfiles = {
    "Ms. D.S.T. Jayawardena": {
      linkedin: "https://www.linkedin.com/search/results/people/?keywords=Stasshani%20Jayawardena%20Aitken%20Spence",
      x: "https://x.com/search?q=Stasshani%20Jayawardena%20Aitken%20Spence&f=user"
    },
    "Dr. R.M. Fernando": {
      linkedin: "https://www.linkedin.com/search/results/people/?keywords=R.M.%20Fernando%20Aitken%20Spence",
      x: "https://x.com/search?q=R.M.%20Fernando%20Aitken%20Spence&f=user"
    },
    "Mr. J.M.S. Brito": {
      linkedin: "https://www.linkedin.com/search/results/people/?keywords=J.M.S.%20Brito%20Aitken%20Spence",
      x: "https://x.com/search?q=J.M.S.%20Brito%20Aitken%20Spence&f=user"
    },
    "Mr. P. Englisch": {
      linkedin: "https://www.linkedin.com/search/results/people/?keywords=Peter%20Englisch",
      x: "https://x.com/search?q=Peter%20Englisch&f=user"
    }
  };

  function leadSocialUrls(name) {
    if (leadProfiles[name]) return leadProfiles[name];
    var q = encodeURIComponent(name + " Aitken Spence");
    return {
      linkedin: "https://www.linkedin.com/search/results/people/?keywords=" + q,
      x: "https://x.com/search?q=" + q + "&f=user"
    };
  }

  Array.prototype.forEach.call(document.querySelectorAll(".lead-card"), function (card) {
    var media = card.querySelector(".lead-card__media");
    var body = card.querySelector(".lead-card__body");
    var nameEl = card.querySelector(".lead-card__name");
    var toggle = card.querySelector(".lead-card__toggle");
    if (!body || !nameEl) return;

    // Keep a soft photo veil for hover depth
    if (media && !media.querySelector(".lead-card__veil")) {
      var veil = document.createElement("span");
      veil.className = "lead-card__veil";
      veil.setAttribute("aria-hidden", "true");
      media.appendChild(veil);
    }

    // Move any photo-overlay socials into the white body frame
    var existingOnPhoto = media && media.querySelector(".lead-card__socials");
    if (existingOnPhoto) existingOnPhoto.remove();

    var foot = body.querySelector(".lead-card__foot");
    if (!foot) {
      foot = document.createElement("div");
      foot.className = "lead-card__foot";
      body.appendChild(foot);
    }

    var socials = foot.querySelector(".lead-card__socials");
    if (!socials) {
      var name = (nameEl.textContent || "").trim();
      var urls = leadSocialUrls(name);
      socials = document.createElement("div");
      socials.className = "lead-card__socials";
      socials.innerHTML =
        '<a class="lead-social lead-social--linkedin" href="' + urls.linkedin + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn — ' + name + '">' +
          iconLinkedIn + '<span class="lead-social__tip">LinkedIn</span></a>' +
        '<a class="lead-social lead-social--x" href="' + urls.x + '" target="_blank" rel="noopener noreferrer" aria-label="X — ' + name + '">' +
          iconX + '<span class="lead-social__tip">X / Twitter</span></a>';
      foot.appendChild(socials);
    }

    if (toggle && toggle.parentNode !== foot) {
      foot.appendChild(toggle);
    }
  });

  if (leadTabs.length) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lead-title]"), function (el) {
      prepLeadTitle(el, 0);
    });

    leadTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activateLeadTab(tab.getAttribute("data-lead-tab"), false);
      });

      tab.addEventListener("keydown", function (event) {
        var order = leadTabs;
        var index = order.indexOf(tab);
        var next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = order[(index + 1) % order.length];
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = order[(index - 1 + order.length) % order.length];
        if (event.key === "Home") next = order[0];
        if (event.key === "End") next = order[order.length - 1];
        if (!next) return;
        event.preventDefault();
        activateLeadTab(next.getAttribute("data-lead-tab"), true);
      });
    });

    var hash = (location.hash || "").replace(/^#/, "");
    var start = (hash === "supervisory" || hash === "council" || hash === "board") ? hash : "board";
    activateLeadTab(start, false);
  }

  document.addEventListener("click", function (event) {
    if (event.target.closest("[data-lead-close]")) {
      closeLeadModal();
      return;
    }
    // Don't open profile when following social links
    if (event.target.closest(".lead-social")) return;

    var toggle = event.target.closest(".lead-card__toggle");
    var card = event.target.closest(".lead-card");
    if (toggle) {
      event.preventDefault();
      openLeadModal(toggle.closest(".lead-card"));
      return;
    }
    if (card && leadModal) {
      event.preventDefault();
      openLeadModal(card);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeLeadModal();
  });

  /* ----------------------------------------------------------------------
     Exclusive Offers — Arc Flow carousel (news-style deck)
     ---------------------------------------------------------------------- */
  var offerItems = [
    {
      src: "assets/img/offer-hotels.jpg",
      alt: "Boutique hotel lobby with warm daylight",
      label: "Hotels",
      date: "City & coast",
      title: "Stay Longer, Save More",
      description: "Extended-stay rates across Heritance and selected city properties."
    },
    {
      src: "assets/img/offer-logistics.jpg",
      alt: "Modern warehouse with freight containers and forklifts",
      label: "Logistics",
      date: "Trade lanes",
      title: "Freight Forwarding Advantage",
      description: "Preferential rates on regional lanes with end-to-end tracking."
    },
    {
      src: "assets/img/offer-freight.jpg",
      alt: "Container ship at port with cranes at golden hour",
      label: "Maritime",
      date: "Ports",
      title: "Port & Agency Bundle",
      description: "Agency, stevedoring, and documentation packaged for faster turnaround."
    },
    {
      src: "assets/img/offer-escape.jpg",
      alt: "Infinity pool overlooking the ocean at sunset",
      label: "Tourism",
      date: "Sun–Thu",
      title: "Heritance Midweek Getaway",
      description: "Breakfast, spa credits, and late checkout at selected resorts."
    },
    {
      src: "assets/img/offer-power.jpg",
      alt: "Solar farm and wind turbine on green hills",
      label: "Strategic",
      date: "Energy",
      title: "Clean Power Partnerships",
      description: "Commercial solar and energy solutions for industrial campuses."
    },
    {
      src: "assets/img/offer-plantation.jpg",
      alt: "Tea estate hills in soft morning mist",
      label: "Plantations",
      date: "Estates",
      title: "Estate Experience Days",
      description: "Guided estate tours with tasting sessions for partners and guests."
    },
    {
      src: "assets/img/offer-corporate.jpg",
      alt: "Corporate dining terrace ready for an event",
      label: "Corporate",
      date: "Events",
      title: "Meetings & Events Advantage",
      description: "Preferential room rates, AV support, and dedicated coordination."
    }
  ];

  var offersArc = document.getElementById("offersArc");
  if (offersArc && typeof window.ArcFlowCarousel === "function") {
    window.ArcFlowCarousel(offersArc, {
      items: offerItems,
      radiusRatio: 0.95,
      cardRatio: 0.17,
      minCardWidth: 140,
      maxCardWidth: 240,
      cardAspect: 0.68,
      overlap: -0.38,
      arcOffset: 0.48,
      smoothing: 5.5,
      dragSensitivity: 1.15,
      momentum: 1,
      snap: false,
      wheelControl: "horizontal",
      autoRotateSpeed: reduceMotion ? 0 : 0.08,
      pauseOnHover: true,
      surfaceColor: "#170b49"
    });
  }

  /* ----------------------------------------------------------------------
     Latest News — article modal (+ stagger deck mounts via news-stagger.js)
     ---------------------------------------------------------------------- */
  var newsItems = [
    {
      src: "assets/img/news-logistics.jpg",
      alt: "Electric forklifts at Aitken Spence Logistics",
      label: "Logistics",
      date: "6 Feb 2025",
      title: "Greener logistics fleet rolls out",
      description: "Electric material handling solutions powering a lower-carbon supply chain.",
      body: [
        "Aitken Spence Logistics has introduced a new fleet of electric forklifts across key warehouse hubs, cutting diesel use on day-to-day material handling.",
        "The rollout supports our wider commitment to cleaner operations — from smarter routing to energy-efficient facilities — while keeping service levels high for customers.",
        "Teams across the network are being trained on the new equipment as we continue to invest in practical steps toward a lower-carbon supply chain."
      ]
    },
    {
      src: "assets/img/news-mmbl.jpg",
      alt: "MMBL Money Transfer branch opening in Jaffna",
      label: "Services",
      date: "28 Jan 2025",
      title: "MMBL opens dedicated branch in Jaffna",
      description: "A dedicated money-transfer branch expanding access across the north.",
      body: [
        "MMBL Money Transfer marked a new chapter with the opening of a dedicated branch in Jaffna, bringing faster remittance services closer to communities in the north.",
        "The branch offers a full suite of transfer products, supported by the same compliance and customer-care standards that define MMBL island-wide.",
        "The expansion reflects our services sector’s focus on inclusion — making everyday financial connections simpler for families and businesses."
      ]
    },
    {
      src: "assets/img/milestone-aarah.jpg",
      alt: "Heritance Aarah overwater villas",
      label: "Tourism",
      date: "12 Jan 2025",
      title: "Heritance Aarah sets a Maldives milestone",
      description: "Overwater hospitality that continues to shape our tourism story.",
      body: [
        "Heritance Aarah remains a flagship of our Maldives portfolio — overwater villas, lagoon views, and a guest experience rooted in genuine Sri Lankan hospitality abroad.",
        "Recent seasonal programmes highlight local cuisine, reef stewardship, and quiet luxury designed for travellers seeking depth over noise.",
        "The property continues to draw international recognition and underlines tourism’s role as a cornerstone of the Group."
      ]
    },
    {
      src: "assets/img/milestone-tea-factory.jpg",
      alt: "The Tea Factory hotel in the hill country",
      label: "Hospitality",
      date: "5 Dec 2024",
      title: "The Tea Factory: heritage meets hospitality",
      description: "A hill-country landmark blending industrial heritage and contemporary stays.",
      body: [
        "Nestled in Sri Lanka’s tea country, The Tea Factory hotel turns a former tea factory into a one-of-a-kind stay — industrial character, misty views, and warm service.",
        "Guests explore plantation walks, tasting sessions, and dining that celebrates highland produce.",
        "It is a living reminder of how our hospitality brands honour place while delivering modern comfort."
      ]
    },
    {
      src: "assets/img/news-resort.jpg",
      alt: "Tropical resort infinity pool",
      label: "Hotels",
      date: "18 Nov 2024",
      title: "Island escape offers for the season",
      description: "Limited-time packages across selected Heritance properties.",
      body: [
        "Selected Heritance hotels are offering seasonal escape packages — poolside leisure, coastal dining, and curated experiences for couples and families.",
        "Bookings are open for peak travel windows, with flexible stay options designed for both local and international guests.",
        "Explore the offers through our hotels network or speak with reservations for tailored itineraries."
      ]
    },
    {
      src: "assets/img/news-port.jpg",
      alt: "Container port and cargo operations",
      label: "Maritime",
      date: "2 Nov 2024",
      title: "Ports & freight keep trade moving",
      description: "Reliable cargo handling across regional shipping lanes.",
      body: [
        "Our maritime and logistics teams continue to support import–export flows with disciplined port agency, freight forwarding, and integrated supply-chain services.",
        "Investments in digital visibility and partner networks help customers track cargo with greater confidence.",
        "From Colombo to regional hubs, reliability remains the measure of every shipment we touch."
      ]
    },
    {
      src: "assets/img/news-power.jpg",
      alt: "Renewable energy wind turbines",
      label: "Strategic Investments",
      date: "20 Oct 2024",
      title: "Powering progress with cleaner energy",
      description: "Strategic investments that balance growth with responsibility.",
      body: [
        "Across our strategic investments, energy and industrial businesses are exploring cleaner generation, efficiency upgrades, and responsible resource use.",
        "These initiatives sit alongside plantations, printing, and packaging — sectors that remain vital to national industry and export.",
        "Long-term value, for us, means growth that communities and the environment can sustain."
      ]
    },
    {
      src: "assets/img/news-plantation.jpg",
      alt: "Lush green plantation landscape",
      label: "Plantations",
      date: "8 Oct 2024",
      title: "Plantation estates nurture quality harvests",
      description: "From tea to diversified crops, stewardship of the land comes first.",
      body: [
        "Our plantation businesses continue to focus on quality, worker welfare, and careful land stewardship across highland and lowland estates.",
        "Traceability and fair practices remain central as we supply buyers who expect both excellence and responsibility.",
        "Each harvest season is a reminder that agriculture is people, place, and patience working together."
      ]
    },
    {
      src: "assets/img/news-corporate.jpg",
      alt: "Modern corporate skyline",
      label: "Group",
      date: "22 Sep 2024",
      title: "150 years of excellence, looking ahead",
      description: "Stories that mark our journey as a diversified conglomerate.",
      body: [
        "As a diversified Sri Lankan conglomerate, Aitken Spence continues to build on more than a century and a half of enterprise — tourism, maritime, logistics, services, and strategic investments.",
        "Our purpose stays constant: creating value with integrity, for shareholders, employees, partners, and the communities we serve.",
        "New chapters will keep arriving; the standard we hold ourselves to does not change."
      ]
    },
    {
      src: "assets/img/news-packaging.jpg",
      alt: "Warehouse logistics and packaging operations",
      label: "Printing & Packaging",
      date: "10 Sep 2024",
      title: "Smarter packaging for modern brands",
      description: "Print and pack solutions that protect products and elevate presentation.",
      body: [
        "Our printing and packaging businesses support brands with solutions that balance durability, design, and increasingly sustainable materials.",
        "From consumer goods to industrial clients, quality control and on-time delivery remain non-negotiable.",
        "Innovation on the press floor translates into shelf presence and safer transit for the products Sri Lanka sends to market."
      ]
    },
    {
      src: "assets/img/sustainability.jpg",
      alt: "Sustainability and community initiatives",
      label: "Sustainability",
      date: "1 Sep 2024",
      title: "For a better tomorrow",
      description: "How our businesses invest in people, planet, and progress.",
      body: [
        "Sustainability at Aitken Spence is not a side programme — it is woven into how hotels, logistics yards, plantations, and offices operate every day.",
        "From energy and water stewardship to community partnerships, we measure progress and keep raising the bar.",
        "A better tomorrow is built in practical decisions made today, across every sector we lead."
      ]
    }
  ];

  var newsModal = document.getElementById("newsModal");
  var newsModalImg = document.getElementById("newsModalImg");
  var newsModalLabel = document.getElementById("newsModalLabel");
  var newsModalDate = document.getElementById("newsModalDate");
  var newsModalTitle = document.getElementById("newsModalTitle");
  var newsModalCopy = document.getElementById("newsModalCopy");
  var newsFocusEl = null;

  function openNewsModal(item) {
    if (!newsModal || !item) return;
    newsFocusEl = document.activeElement;
    if (newsModalImg) {
      newsModalImg.src = item.src;
      newsModalImg.alt = item.alt || item.title || "";
    }
    if (newsModalLabel) newsModalLabel.textContent = item.label || "";
    if (newsModalDate) newsModalDate.textContent = item.date || "";
    if (newsModalTitle) newsModalTitle.textContent = item.title || "";
    if (newsModalCopy) {
      newsModalCopy.innerHTML = "";
      (item.body || [item.description]).forEach(function (para) {
        if (!para) return;
        var p = document.createElement("p");
        p.textContent = para;
        newsModalCopy.appendChild(p);
      });
    }
    newsModal.hidden = false;
    newsModal.classList.add("is-open");
    document.body.classList.add("news-modal-open");
    var closeBtn = newsModal.querySelector(".news-modal__close");
    if (closeBtn) closeBtn.focus();
  }

  function closeNewsModal() {
    if (!newsModal || newsModal.hidden) return;
    newsModal.classList.remove("is-open");
    newsModal.hidden = true;
    document.body.classList.remove("news-modal-open");
    if (newsFocusEl && typeof newsFocusEl.focus === "function") newsFocusEl.focus();
    newsFocusEl = null;
  }

  if (newsModal) {
    newsModal.querySelectorAll("[data-news-close]").forEach(function (el) {
      el.addEventListener("click", closeNewsModal);
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeNewsModal();
  });

  // Keep newsItems + modal available for future deep-links / stagger clicks
  window.ASNews = window.ASNews || {};
  window.ASNews.items = newsItems;
  window.ASNews.open = openNewsModal;

  /* ----------------------------------------------------------------------
     Our History — interactive timeline
     ---------------------------------------------------------------------- */
  var historyHero = document.querySelector("[data-history-hero]");
  if (historyHero) {
    window.requestAnimationFrame(function () {
      historyHero.classList.add("is-ready");
    });
  }

  var timeline = document.getElementById("timeline");
  var timelineProgress = document.getElementById("timelineProgress");
  var timelineMore = document.getElementById("timelineMore");
  var historyRail = document.getElementById("historyRail");
  var yearRows = document.querySelectorAll(".tl-row[data-year]");
  var yearChips = historyRail ? historyRail.querySelectorAll("[data-year-target]") : [];

  function setActiveYear(id) {
    Array.prototype.forEach.call(yearChips, function (chip) {
      chip.classList.toggle("is-active", chip.getAttribute("data-year-target") === id);
    });
    Array.prototype.forEach.call(yearRows, function (row) {
      row.classList.toggle("is-active", row.getAttribute("data-year") === id);
    });
  }

  if (timelineMore) {
    var timelineMoreLabel = document.getElementById("timelineMoreLabel");
    timelineMore.addEventListener("click", function () {
      var expanded = timelineMore.getAttribute("aria-expanded") === "true";
      var next = !expanded;
      timelineMore.setAttribute("aria-expanded", String(next));
      if (timelineMoreLabel) {
        timelineMoreLabel.textContent = next ? "Show fewer milestones" : "View more milestones";
      }
      Array.prototype.forEach.call(document.querySelectorAll(".tl-row--more"), function (row) {
        if (next) row.removeAttribute("hidden");
        else row.setAttribute("hidden", "");
      });
      Array.prototype.forEach.call(document.querySelectorAll("[data-more-chip]"), function (chip) {
        if (next) chip.removeAttribute("hidden");
        else chip.setAttribute("hidden", "");
      });
    });
  }

  Array.prototype.forEach.call(yearChips, function (chip) {
    chip.addEventListener("click", function () {
      var id = chip.getAttribute("data-year-target");
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      if (target.hasAttribute("hidden") && timelineMore) {
        timelineMore.click();
      }
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      setActiveYear(id);
    });
  });

  if (timeline && yearRows.length) {
    if ("IntersectionObserver" in window) {
      var yearIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute("data-year");
          if (id) setActiveYear(id);
        });
      }, { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 });
      Array.prototype.forEach.call(yearRows, function (row) { yearIo.observe(row); });
    }

    function updateTimelineProgress() {
      if (!timelineProgress) return;
      var rect = timeline.getBoundingClientRect();
      var view = window.innerHeight || 1;
      var total = rect.height + view;
      var seen = view - rect.top;
      var p = Math.max(0, Math.min(1, seen / total));
      timelineProgress.style.height = (p * 100) + "%";
    }

    updateTimelineProgress();
    window.addEventListener("scroll", updateTimelineProgress, { passive: true });
    window.addEventListener("resize", updateTimelineProgress);
  }

  if (historyHero && !reduceMotion) {
    var heroImg = historyHero.querySelector(".page-hero__media");
    window.addEventListener("scroll", function () {
      if (!heroImg) return;
      var y = Math.min(80, window.scrollY * 0.18);
      heroImg.style.transform = "translate3d(0, " + y + "px, 0) scale(1.04)";
    }, { passive: true });
  }
})();
