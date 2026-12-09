import { createRoot } from "react-dom/client"
import SculptureHero from "@/components/ui/liquid-sculpture-hero"

/**
 * Homepage embed — mounts into #as-craft-root.
 * Bundled as a classic IIFE so it works when opening index.html via file://.
 */
function mount() {
  const el = document.getElementById("as-craft-root")
  if (!el) return

  createRoot(el).render(
    <SculptureHero
      brand="Aitken Spence"
      showNav={false}
      themeToggle={false}
      loadFonts={false}
      background="#EEF3F8"
      darkBackground="#170b49"
      textColor="#170b49"
      accentColor="#1492dc"
      headingFont="'Poppins', 'Helvetica Neue', Arial, sans-serif"
      accentFont="'Instrument Serif', 'Times New Roman', serif"
      bodyFont="'Poppins', 'Helvetica Neue', Arial, sans-serif"
      backdropText="Aitken Spence"
      eyebrow="Diversified conglomerate — Est. 1868"
      headline={"Legacy that\nanswers forward."}
      headlineAccent="answers forward."
      body="Across tourism, maritime, strategic investments and services, we shape enterprises with the discipline of trade and the patience of stewardship — work that holds across generations."
      primaryCta={{ label: "Explore our sectors", href: "#expertise" }}
      secondaryCta={{ label: "Our story", href: "our-history.html" }}
      hint=""
      hintTouch=""
      interactive
      liquid={1.1}
      turbulence={1}
      streaks
      intro
      ambient={false}
      mobileSculptureScale={1.1}
      height="min(100svh, 52rem)"
      showCredit={false}
      imageAlt="Interactive liquid filament sculpture"
      /* Original animated CDN sculpture — do not replace with a flat JPG */
      src="https://cdn.21st.dev/assets/mirror/ae/ae8c3de9003460e59182e950ccd345f68f27f9d0e4808b64c92c962a4eca7120.webp"
      darkSrc="https://cdn.21st.dev/assets/mirror/a1/a1fa387b6e417b26a25f317559c87cce4d241c1052c52a2b3bc2966b2aaf9b65.webp"
      mobileSrc="https://cdn.21st.dev/assets/mirror/b0/b0c8d8e5d64b8cec906a3b390e3dc7c9a5af08334bf0632873c601782cb4bc46.webp"
      mobileDarkSrc="https://cdn.21st.dev/assets/mirror/9a/9a82cb59be1bfde59855b79d7a565e487155a89f4d52eac74dcc10e267b2b6d1.webp"
      imageBackground="#EAE9E7"
      className="as-craft-hero"
    />
  )
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount)
} else {
  mount()
}
