// Dev-only helper: builds _audit.html, which reports elements wider than the viewport.
import { readFileSync, writeFileSync } from "node:fs";

const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");

const probe = `
<script>
  window.addEventListener("load", function () {
    setTimeout(function () {
      var vw = document.documentElement.clientWidth;
      var lines = ["viewport " + vw + " | doc scrollWidth " + document.documentElement.scrollWidth];
      document.querySelectorAll("*").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width > vw + 1 || r.right > vw + 1 || r.left < -1) {
          lines.push([
            el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\\s+/).join(".") : ""),
            "w=" + Math.round(r.width),
            "l=" + Math.round(r.left),
            "r=" + Math.round(r.right)
          ].join(" "));
        }
      });
      var pre = document.createElement("pre");
      pre.id = "audit";
      pre.textContent = lines.slice(0, 40).join("\\n");
      document.body.textContent = "";
      document.body.appendChild(pre);
    }, 500);
  });
</script>
`;

writeFileSync(new URL("../_audit.html", import.meta.url), src.replace("</head>", `${probe}</head>`));
console.log("wrote _audit.html");
