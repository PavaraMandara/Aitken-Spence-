import * as React from "react"
import { createRoot } from "react-dom/client"
import TumbleDeckShowcase, { type TumbleCard } from "@/components/ui/tumble-deck-showcase"
import "./sectors-embed.css"

type Sector = {
  src: string
  alt: string
  title: string
  bullets: string[]
  href: string
}

const SECTORS: Sector[] = [
  {
    src: "assets/img/sector-tourism.jpg",
    alt: "Tropical hospitality and destinations",
    title: "Tourism",
    bullets: ["Hotels", "Destination Management", "Airline GSA services"],
    href: "tourism.html",
  },
  {
    src: "assets/img/sector-strategic.jpg",
    alt: "Renewable energy and strategic investments",
    title: "Strategic Investment",
    bullets: ["Power Generation", "Apparel", "Printing & Packaging", "Plantations"],
    href: "strategic-investment.html",
  },
  {
    src: "assets/img/sector-services.jpg",
    alt: "Corporate services and trusted solutions",
    title: "Services",
    bullets: ["Insurance", "Money Transfer", "Property Management", "Elevators"],
    href: "services.html",
  },
  {
    src: "assets/img/sector-maritime.jpg",
    alt: "Maritime logistics and freight",
    title: "Maritime & Freight",
    bullets: [
      "Maritime & Port Services",
      "Freight Forwarding & Courier",
      "Integrated Container Services",
      "Airline GSA (Cargo)",
      "Education",
    ],
    href: "maritime-freight.html",
  },
]

const CARDS: TumbleCard[] = SECTORS.map(({ src, alt }) => ({ src, alt }))

function pad(n: number) {
  return String(n).padStart(2, "0")
}

function SectorsTumble() {
  const [pos, setPos] = React.useState(0)
  const [active, setActive] = React.useState(0)
  const sector = SECTORS[active] ?? SECTORS[0]

  const goTo = (index: number) => {
    const i = Math.max(0, Math.min(SECTORS.length - 1, index))
    setActive(i)
    setPos(i)
  }

  return (
    <div className="as-sectors-tumble">
      <div className="as-sectors-tumble__panel">
        <div className="as-sectors-tumble__copy">
          <header className="as-sectors-tumble__head">
            <p className="as-sectors-tumble__eyebrow">
              <span className="as-sectors-tumble__eyebrow-rule" aria-hidden="true" />
              Portfolio
            </p>
            <h2 className="as-sectors-tumble__section-title" id="sectorsTitle">
              Our Business Sectors
            </h2>
            <p className="as-sectors-tumble__lede">
              Four engines of growth — tourism, maritime, investments, and services — moving as one
              group.
            </p>
          </header>

          <div className="as-sectors-tumble__details" aria-live="polite" key={active}>
            <p className="as-sectors-tumble__kicker">Sector {pad(active + 1)}</p>
            <h3 className="as-sectors-tumble__title">{sector.title}</h3>
            <ul className="as-sectors-tumble__list">
              {sector.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <a className="as-sectors-tumble__cta" href={sector.href}>
              Explore <span aria-hidden="true">→</span>
            </a>
          </div>

          <nav className="as-sectors-tumble__dots" aria-label="Jump to sector">
            {SECTORS.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={
                  i === active
                    ? "as-sectors-tumble__dot is-active"
                    : "as-sectors-tumble__dot"
                }
                aria-current={i === active ? "true" : undefined}
                aria-label={s.title}
                onClick={() => goTo(i)}
              >
                <span className="as-sectors-tumble__dot-name">{s.title}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="as-sectors-tumble__stage">
          <TumbleDeckShowcase
            cards={CARDS}
            height="100%"
            aspect={1.4}
            depth={4}
            background="transparent"
            ariaLabel="Our business sectors"
            position={pos}
            onIndexChange={(i) => {
              setActive(i)
              setPos(i)
            }}
            widthFrac={0.93}
            heightFrac={0.72}
            maxCardHeight={560}
            className="as-sectors-tumble__deck"
          />
        </div>
      </div>
    </div>
  )
}

function mount() {
  const el = document.getElementById("sectors-tumble-root")
  if (!el) return
  createRoot(el).render(<SectorsTumble />)
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount)
} else {
  mount()
}
