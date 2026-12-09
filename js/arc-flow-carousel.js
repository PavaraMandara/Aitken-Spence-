/**
 * Arc Flow Carousel — vanilla port of the Hyperiux Vault React component.
 * Requires GSAP (global `gsap`) loaded before this file.
 */
(function (window) {
  "use strict";

  var DRAG_SMOOTHING = 14;
  var VELOCITY_WINDOW = 90;
  var MAX_FLICK = 9;
  var STAGGER_LAG_STRENGTH = 0.85;
  var MIN_FOLLOW_FRACTION = 0.6;

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function snap(step, value) {
    return Math.round(value / step) * step;
  }

  /**
   * @param {HTMLElement} root
   * @param {object} options
   */
  function ArcFlowCarousel(root, options) {
    if (!root || typeof gsap === "undefined") return null;

    var opts = options || {};
    var items = opts.items || [];
    if (!items.length) return null;

    var radiusRatio = opts.radiusRatio != null ? opts.radiusRatio : 0.85;
    var cardRatio = opts.cardRatio != null ? opts.cardRatio : 0.21;
    var minCardWidth = opts.minCardWidth != null ? opts.minCardWidth : 150;
    var maxCardWidth = opts.maxCardWidth != null ? opts.maxCardWidth : 320;
    var cardAspect = opts.cardAspect != null ? opts.cardAspect : 0.62;
    var overlap = opts.overlap != null ? opts.overlap : -0.04;
    var arcOffset = opts.arcOffset != null ? opts.arcOffset : 0.5;
    var smoothing = opts.smoothing != null ? opts.smoothing : 5.5;
    var dragSensitivity = opts.dragSensitivity != null ? opts.dragSensitivity : 1.2;
    var momentum = opts.momentum != null ? opts.momentum : 1;
    var snapCards = !!opts.snap;
    var wheelControl = opts.wheelControl || "horizontal";
    var autoRotateSpeed = opts.autoRotateSpeed != null ? opts.autoRotateSpeed : 0.12;
    var pauseOnHover = opts.pauseOnHover !== false;
    var surfaceColor = opts.surfaceColor || "#170b49";

    var total = items.length;
    var reduceMotion = prefersReducedMotion();
    var slotCount = Math.max(total, 12);

    var stage = document.createElement("div");
    stage.className = "arc-flow__stage";
    stage.tabIndex = 0;
    stage.setAttribute("role", "region");
    stage.setAttribute("aria-label", "Draggable news carousel");

    var disc = document.createElement("div");
    disc.className = "arc-flow__disc";
    disc.setAttribute("aria-hidden", "true");
    disc.style.backgroundColor = surfaceColor;
    stage.appendChild(disc);

    var cardEls = [];
    var innerEls = [];

    var onSelect = typeof opts.onSelect === "function" ? opts.onSelect : null;
    var dragDistance = 0;
    var pointerStartX = 0;
    var pointerStartY = 0;
    var suppressClick = false;
    var CLICK_THRESHOLD = 8;

    function buildSlots() {
      while (cardEls.length) {
        var old = cardEls.pop();
        if (old && old.parentNode) old.parentNode.removeChild(old);
      }
      innerEls.length = 0;

      for (var i = 0; i < slotCount; i += 1) {
        var itemIndex = i % total;
        var item = items[itemIndex];
        var card = document.createElement("button");
        card.type = "button";
        card.className = "arc-flow__card";
        card.style.visibility = "hidden";
        card.setAttribute("data-item-index", String(itemIndex));
        card.setAttribute("aria-label", (item.title || "News story") + (item.label ? " — " + item.label : ""));

        var inner = document.createElement("div");
        inner.className = "arc-flow__card-inner";
        if (reduceMotion) inner.style.opacity = "1";

        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt || ("News " + (itemIndex + 1));
        img.draggable = false;
        img.className = "arc-flow__img";
        inner.appendChild(img);

        if (item.title || item.description || item.label || item.date) {
          var shade = document.createElement("div");
          shade.className = "arc-flow__shade";
          shade.setAttribute("aria-hidden", "true");
          inner.appendChild(shade);

          var caption = document.createElement("div");
          caption.className = "arc-flow__caption";
          if (item.label || item.date) {
            var meta = document.createElement("div");
            meta.className = "arc-flow__meta";
            if (item.label) {
              var label = document.createElement("span");
              label.className = "arc-flow__label";
              label.textContent = item.label;
              meta.appendChild(label);
            }
            if (item.date) {
              var date = document.createElement("span");
              date.className = "arc-flow__date";
              date.textContent = item.date;
              meta.appendChild(date);
            }
            caption.appendChild(meta);
          }
          if (item.title) {
            var title = document.createElement("p");
            title.className = "arc-flow__title";
            title.textContent = item.title;
            caption.appendChild(title);
          }
          if (item.description) {
            var desc = document.createElement("p");
            desc.className = "arc-flow__desc";
            desc.textContent = item.description;
            caption.appendChild(desc);
          }
          var cta = document.createElement("span");
          cta.className = "arc-flow__cta";
          cta.textContent = "Read article";
          caption.appendChild(cta);
          inner.appendChild(caption);
        }

        card.appendChild(inner);
        card.addEventListener("click", function (e) {
          if (suppressClick || dragDistance >= CLICK_THRESHOLD) {
            e.preventDefault();
            suppressClick = false;
            return;
          }
          if (onSelect) onSelect(item, itemIndex);
        });
        stage.appendChild(card);
        cardEls.push(card);
        innerEls.push(inner);
      }
    }

    root.classList.add("arc-flow");
    root.style.backgroundColor = surfaceColor;
    root.appendChild(stage);
    buildSlots();

    var layout = {
      radius: 900,
      cardWidth: 220,
      cardHeight: 330,
      step: 0.14,
      centerX: 0,
      centerY: 0,
      maxAngle: 1
    };

    var current = 0;
    var target = 0;
    var slotOffsets = [];
    var dragging = false;
    var pointerId = null;
    var lastX = 0;
    var samples = [];
    var reveal = reduceMotion ? 1 : 0;
    var revealStart = 0;
    var wheelSettle = 0;
    var hovered = false;
    var destroyed = false;

    function measure() {
      if (destroyed) return;
      var width = stage.offsetWidth;
      var height = stage.offsetHeight;
      if (!width || !height) return;

      var cardWidth = clamp(width * cardRatio, minCardWidth, maxCardWidth);
      var cardHeight = cardWidth / cardAspect;
      var radius = Math.max(width * radiusRatio, cardWidth * 4.2);
      var step = (cardWidth * (1 - clamp(overlap, -0.5, 0.85))) / radius;
      var centerX = width / 2;
      var centerY = height * arcOffset + radius;
      var discRadius = radius - cardHeight * 0.66;
      var reach = Math.min(1, (width / 2 + cardWidth * 1.2) / radius);
      var maxAngle = Math.asin(reach) + 0.12;

      layout = { radius: radius, cardWidth: cardWidth, cardHeight: cardHeight, step: step, centerX: centerX, centerY: centerY, maxAngle: maxAngle };

      disc.style.width = discRadius * 2 + "px";
      disc.style.height = discRadius * 2 + "px";
      disc.style.left = centerX + "px";
      disc.style.top = centerY - discRadius + "px";

      var needed = Math.ceil((maxAngle * 2) / step) + 2;
      var nextSlots = Math.max(total, Math.ceil(needed / total) * total);
      if (nextSlots !== slotCount) {
        slotCount = nextSlots;
        buildSlots();
        slotOffsets = [];
      }
    }

    function draw(dt) {
      var radius = layout.radius;
      var cardWidth = layout.cardWidth;
      var cardHeight = layout.cardHeight;
      var step = layout.step;
      var centerX = layout.centerX;
      var centerY = layout.centerY;
      var maxAngle = layout.maxAngle;
      var span = slotCount * step;
      var half = span / 2;
      var rate = dragging ? DRAG_SMOOTHING : reduceMotion ? DRAG_SMOOTHING : smoothing;
      var useUnified = reduceMotion;

      if (slotOffsets.length !== slotCount) {
        slotOffsets.length = slotCount;
        for (var s = 0; s < slotCount; s += 1) slotOffsets[s] = current;
      }

      for (var i = 0; i < slotCount; i += 1) {
        var card = cardEls[i];
        if (!card) continue;

        if (useUnified) {
          slotOffsets[i] = current;
        } else {
          var rankAngle = (i * step - slotOffsets[i]) % span;
          if (rankAngle < -half) rankAngle += span;
          else if (rankAngle >= half) rankAngle -= span;
          var distanceFactor = clamp(Math.abs(rankAngle) / maxAngle, 0, 1);
          var followRate = Math.max(rate * (1 - distanceFactor * STAGGER_LAG_STRENGTH), rate * MIN_FOLLOW_FRACTION);
          var followLerp = 1 - Math.exp(-followRate * dt);
          slotOffsets[i] += (current - slotOffsets[i]) * followLerp;
        }

        var baseAngle = (i * step - slotOffsets[i]) % span;
        if (baseAngle < -half) baseAngle += span;
        else if (baseAngle >= half) baseAngle -= span;

        if (Math.abs(baseAngle) > maxAngle) {
          if (card.style.visibility !== "hidden") card.style.visibility = "hidden";
          continue;
        }
        if (card.style.visibility === "hidden") card.style.visibility = "visible";

        var x = centerX + radius * Math.sin(baseAngle) - cardWidth / 2;
        var y = centerY - radius * Math.cos(baseAngle) - cardHeight / 2;

        card.style.transform = "translate3d(" + x + "px, " + y + "px, 0) rotate(" + baseAngle + "rad)";
        card.style.width = cardWidth + "px";
        card.style.height = cardHeight + "px";
        // Keep card stacking local — never above site header / chrome
        card.style.zIndex = String(
          1 + Math.round((1 - Math.abs(baseAngle) / maxAngle) * (slotCount + 2))
        );

        var inner = innerEls[i];
        if (inner && reveal < 1) {
          var delay = Math.min(1, Math.abs(baseAngle) / maxAngle) * 0.45;
          var p = clamp((reveal - delay) / (1 - delay || 1), 0, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          inner.style.opacity = String(eased);
          inner.style.transform = "translate3d(0, " + (1 - eased) * cardHeight * 0.35 + "px, 0)";
        } else if (inner && inner.style.opacity !== "1") {
          inner.style.opacity = "1";
          inner.style.transform = "translate3d(0, 0, 0)";
        }
      }
    }

    function tick(_time, deltaTime) {
      if (destroyed) return;
      var dt = Math.min(deltaTime, 50) / 1000;
      var rate = dragging ? DRAG_SMOOTHING : reduceMotion ? DRAG_SMOOTHING : smoothing;
      var lerp = 1 - Math.exp(-rate * dt);
      var delta = target - current;
      current += delta * lerp;
      if (Math.abs(delta) < 0.00002) current = target;

      if (reveal < 1) {
        var now = performance.now();
        if (!revealStart) revealStart = now;
        reveal = Math.min(1, (now - revealStart) / 1100);
      }

      if (
        autoRotateSpeed &&
        !reduceMotion &&
        !dragging &&
        !(pauseOnHover && hovered)
      ) {
        target += autoRotateSpeed * dt;
      }

      draw(dt);
    }

    function pushSample() {
      var now = performance.now();
      samples.push({ t: now, value: target });
      while (samples.length > 2 && now - samples[0].t > VELOCITY_WINDOW) samples.shift();
    }

    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      dragDistance = 0;
      samples = [{ t: performance.now(), value: target }];
      target = current;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-dragging");
    }

    function onPointerMove(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      dragDistance += Math.abs(dx) + Math.abs(e.clientY - pointerStartY) * 0.25;
      target -= (dx * dragSensitivity) / layout.radius;
      pushSample();
    }

    function endDrag(e) {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      pointerId = null;
      stage.classList.remove("is-dragging");
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);

      pushSample();
      var step = layout.step;
      var projected = target;
      var wasClick = dragDistance < CLICK_THRESHOLD;

      if (!reduceMotion && !wasClick) {
        var first = samples[0];
        var last = samples[samples.length - 1];
        var dt = last && first ? (last.t - first.t) / 1000 : 0;
        if (dt > 0.008) {
          var velocity = (last.value - first.value) / dt;
          var throwAmt = clamp(velocity / smoothing, -MAX_FLICK, MAX_FLICK) * momentum;
          projected = target + throwAmt;
        }
      }

      target = snapCards ? snap(step, projected) : projected;
      samples = [];
      suppressClick = !wasClick;
    }

    function onWheel(e) {
      if (wheelControl === "off") return;
      var horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (wheelControl === "horizontal" && !horizontal) return;
      var delta = horizontal ? e.deltaX : e.deltaY;
      e.preventDefault();
      target += (delta * dragSensitivity) / layout.radius;
      if (snapCards) {
        window.clearTimeout(wheelSettle);
        wheelSettle = window.setTimeout(function () {
          target = snap(layout.step, target);
        }, 140);
      }
    }

    function onKeyDown(e) {
      var step = layout.step;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        target += step;
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        target -= step;
      }
    }

    function onPointerEnter() { hovered = true; }
    function onPointerLeave() { hovered = false; }

    measure();
    draw(1);
    gsap.ticker.add(tick);

    var resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(stage);
    } else {
      window.addEventListener("resize", measure);
    }

    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerenter", onPointerEnter);
    stage.addEventListener("pointerleave", onPointerLeave);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKeyDown);

    return {
      destroy: function () {
        destroyed = true;
        gsap.ticker.remove(tick);
        if (resizeObserver) resizeObserver.disconnect();
        else window.removeEventListener("resize", measure);
        window.clearTimeout(wheelSettle);
        stage.removeEventListener("pointerdown", onPointerDown);
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerup", endDrag);
        stage.removeEventListener("pointercancel", endDrag);
        stage.removeEventListener("pointerenter", onPointerEnter);
        stage.removeEventListener("pointerleave", onPointerLeave);
        stage.removeEventListener("wheel", onWheel);
        stage.removeEventListener("keydown", onKeyDown);
        if (stage.parentNode) stage.parentNode.removeChild(stage);
      }
    };
  }

  window.ArcFlowCarousel = ArcFlowCarousel;
})(window);
