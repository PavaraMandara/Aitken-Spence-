import { createRoot } from "react-dom/client"
import {
  StaggerTestimonials,
  type StaggerItem,
} from "@/components/ui/stagger-testimonials"
import "./offers-embed.css"

/** Latest news — staggered card deck (same interaction as former offers). */
const NEWS_ITEMS: StaggerItem[] = [
  {
    tempId: 0,
    testimonial: "Electric material handling solutions powering a lower-carbon supply chain.",
    by: "Logistics, Greener logistics fleet rolls out",
    imgSrc: "assets/img/news-logistics.jpg",
  },
  {
    tempId: 1,
    testimonial: "A dedicated money-transfer branch expanding access across the north.",
    by: "Services, MMBL opens dedicated branch in Jaffna",
    imgSrc: "assets/img/news-mmbl.jpg",
  },
  {
    tempId: 2,
    testimonial: "Overwater hospitality that continues to shape our tourism story.",
    by: "Tourism, Heritance Aarah sets a Maldives milestone",
    imgSrc: "assets/img/milestone-aarah.jpg",
  },
  {
    tempId: 3,
    testimonial: "A hill-country landmark blending industrial heritage and contemporary stays.",
    by: "Hospitality, The Tea Factory: heritage meets hospitality",
    imgSrc: "assets/img/milestone-tea-factory.jpg",
  },
  {
    tempId: 4,
    testimonial: "Limited-time packages across selected Heritance properties.",
    by: "Hotels, Island escape offers for the season",
    imgSrc: "assets/img/news-resort.jpg",
  },
  {
    tempId: 5,
    testimonial: "Reliable cargo handling across regional shipping lanes.",
    by: "Maritime, Ports & freight keep trade moving",
    imgSrc: "assets/img/news-port.jpg",
  },
  {
    tempId: 6,
    testimonial: "Strategic investments that balance growth with responsibility.",
    by: "Strategic Investments, Powering progress with cleaner energy",
    imgSrc: "assets/img/news-power.jpg",
  },
  {
    tempId: 7,
    testimonial: "From tea to diversified crops, stewardship of the land comes first.",
    by: "Plantations, Plantation estates nurture quality harvests",
    imgSrc: "assets/img/news-plantation.jpg",
  },
  {
    tempId: 8,
    testimonial: "Stories that mark our journey as a diversified conglomerate.",
    by: "Group, 150 years of excellence, looking ahead",
    imgSrc: "assets/img/news-corporate.jpg",
  },
]

function mount() {
  const el = document.getElementById("news-stagger-root")
  if (!el) return

  createRoot(el).render(
    <StaggerTestimonials
      items={NEWS_ITEMS}
      className="as-offers-stagger as-news-stagger"
      height={560}
    />
  )
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount)
} else {
  mount()
}
