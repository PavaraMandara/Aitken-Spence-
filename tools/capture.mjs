// Dev-only helper: renders _capture.html (full page, animations settled) for visual checks.
import { readFileSync, writeFileSync } from "node:fs";

const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");

const override = `
<style>
  html { scroll-behavior: auto; }
  .hero { min-height: 560px; }   /* matches the prototype screenshots' viewport */
  .site-header { position: absolute; }
  .reveal { opacity: 1 !important; transform: none !important; }
  .pin { opacity: 1 !important; transform: translate(-50%, -100%) !important; }
  .hero__slide .eyebrow, .hero__slide .hero__title,
  .hero__slide .hero__links, .hero__slide .btn { opacity: 1 !important; transform: none !important; }
  .stats__bar i { width: 100% !important; }
</style>
<script>
  // no timers or frame loops, so the hero and the counters cannot move mid-capture
  window.setInterval = function () { return 0; };
  window.requestAnimationFrame = function () { return 0; };

  function settle() {
    document.querySelectorAll(".hero__slide").forEach(function (slide, i) {
      slide.classList.toggle("is-active", i === 0);
    });
    document.querySelectorAll("[data-count-to]").forEach(function (el) {
      el.textContent = el.getAttribute("data-count-to");
    });
    document.getElementById("heroIndex").textContent = "1";
    // load _capture.html#menu to freeze the About Us dropdown open
    if (location.hash === "#menu") {
      var item = document.querySelector(".nav__item--menu");
      item.classList.add("is-open");
      item.querySelector(".nav__menu").style.transition = "none";
    }
  }

  // once on load, then again after the count-up animation would have finished
  window.addEventListener("load", function () {
    settle();
    window.setTimeout(settle, 4000);
  });
</script>
`;

writeFileSync(new URL("../_capture.html", import.meta.url), src.replace("</head>", `${override}</head>`));
console.log("wrote _capture.html");
