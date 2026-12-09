import { createRoot } from "react-dom/client"
import {
  CoverFlowCarousel,
  type CarouselItem,
} from "@/components/ui/3-d-coverflow-carousel"
import "./ig-coverflow-embed.css"

/** Instagram coverflow posts — newly generated feed imagery. */
const IG_ITEMS: CarouselItem[] = [
  {
    tag: "#Tourism",
    titleLine1: "HERITANCE AARAH",
    titleLine2: "– MALDIVES",
    desc: "Overwater calm and island hospitality across our tourism portfolio.",
    img: "assets/img/ig-tourism.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
  {
    tag: "#Escape",
    titleLine1: "ISLAND SUNSET",
    titleLine2: "– STAY WITH US",
    desc: "Quiet water, warm light — moments that define an Aitken Spence stay.",
    img: "assets/img/ig-sunset.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
  {
    tag: "#Maritime",
    titleLine1: "PORTS & FREIGHT",
    titleLine2: "– MOVING TRADE",
    desc: "Reliable cargo handling across regional shipping lanes.",
    img: "assets/img/ig-maritime.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
  {
    tag: "#Heritage",
    titleLine1: "TEA FACTORY",
    titleLine2: "– HILL COUNTRY",
    desc: "Industrial heritage reimagined as contemporary hospitality.",
    img: "assets/img/ig-heritage.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
  {
    tag: "#Family",
    titleLine1: "SHARED MOMENTS",
    titleLine2: "– TRAVEL TOGETHER",
    desc: "Holidays designed for connection — across resorts and destinations.",
    img: "assets/img/ig-family.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
  {
    tag: "#Planet",
    titleLine1: "SUSTAINABILITY",
    titleLine2: "– STEWARDSHIP",
    desc: "Protecting the places we operate — from coastlines to plantations.",
    img: "assets/img/ig-planet.jpg",
    ctaText: "View post",
    ctaUrl: "#",
  },
]

function mount() {
  const el = document.getElementById("ig-coverflow-root")
  if (!el) return

  createRoot(el).render(
    <CoverFlowCarousel
      items={IG_ITEMS}
      sectionLabel=""
      autoplay
      autoplayDelay={5200}
      className="as-ig-coverflow"
    />
  )
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount)
} else {
  mount()
}
