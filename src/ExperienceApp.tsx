import SculptureHero from "@/components/ui/liquid-sculpture-hero"

/**
 * Aitken Spence customization of the liquid sculpture hero.
 * Best as a full-viewport experience page (linked from About Us),
 * so the existing 4-pillar homepage hero stays intact.
 */
export default function ExperienceApp() {
  return (
    <SculptureHero
      brand="Aitken Spence"
      showNav
      themeToggle={false}
      loadFonts={false}
      background="#F3F0EA"
      darkBackground="#170b49"
      textColor="#170b49"
      accentColor="#170b49"
      headingFont="'Poppins', 'Helvetica Neue', Arial, sans-serif"
      accentFont="'Instrument Serif', 'Times New Roman', serif"
      bodyFont="'Poppins', 'Helvetica Neue', Arial, sans-serif"
      backdropText="Aitken Spence"
      eyebrow="Diversified conglomerate — Est. 1868"
      headline={"Legacy that\nanswers forward."}
      headlineAccent="answers forward."
      body="Across tourism, maritime, strategic investments and services, we shape enterprises with the discipline of trade and the patience of stewardship — work that holds across generations."
      primaryCta={{ label: "Explore our sectors", href: "../index.html#expertise" }}
      secondaryCta={{ label: "Our story", href: "../our-history.html" }}
      navLinks={[
        { label: "Home", href: "../index.html" },
        { label: "About", href: "../index.html#about" },
        { label: "Expertise", href: "../index.html#expertise" },
        { label: "Sustainability", href: "../index.html#values" },
      ]}
      navCta={{ label: "Contact", href: "../index.html#contact" }}
      hint="Move across the form"
      hintTouch="Touch the form"
      interactive
      liquid={1.1}
      turbulence={1}
      streaks
      intro
      ambient={false}
      height="100svh"
      showCredit={false}
      imageAlt="Abstract liquid sculpture of interwoven filaments and particles"
      /* CORS-friendly CDN sculptures from the original component */
      src="https://cdn.21st.dev/assets/mirror/ae/ae8c3de9003460e59182e950ccd345f68f27f9d0e4808b64c92c962a4eca7120.webp"
      darkSrc="https://cdn.21st.dev/assets/mirror/a1/a1fa387b6e417b26a25f317559c87cce4d241c1052c52a2b3bc2966b2aaf9b65.webp"
      mobileSrc="https://cdn.21st.dev/assets/mirror/b0/b0c8d8e5d64b8cec906a3b390e3dc7c9a5af08334bf0632873c601782cb4bc46.webp"
      mobileDarkSrc="https://cdn.21st.dev/assets/mirror/9a/9a82cb59be1bfde59855b79d7a565e487155a89f4d52eac74dcc10e267b2b6d1.webp"
      imageBackground="#EAE9E7"
    />
  )
}
