import { createRoot } from "react-dom/client"
import {
  StaggerTestimonials,
  type StaggerItem,
} from "@/components/ui/stagger-testimonials"
import "./offers-embed.css"

/** Exclusive offers — diversified across group sectors. */
const OFFER_ITEMS: StaggerItem[] = [
  {
    tempId: 0,
    testimonial:
      "Extended-stay rates across Heritance and selected city properties — longer stays, clearer savings.",
    by: "Hotels, Stay Longer, Save More",
    imgSrc: "assets/img/offer-hotels.jpg",
  },
  {
    tempId: 1,
    testimonial:
      "Preferential rates on regional lanes with end-to-end tracking and dedicated account support.",
    by: "Logistics, Freight Forwarding Advantage",
    imgSrc: "assets/img/offer-logistics.jpg",
  },
  {
    tempId: 2,
    testimonial:
      "Agency, stevedoring, and documentation packaged for faster vessel turnaround.",
    by: "Maritime, Port & Agency Bundle",
    imgSrc: "assets/img/offer-freight.jpg",
  },
  {
    tempId: 3,
    testimonial:
      "Unwind midweek with breakfast, spa credits, and late checkout at selected Heritance properties.",
    by: "Tourism, Heritance Midweek Getaway",
    imgSrc: "assets/img/offer-escape.jpg",
  },
  {
    tempId: 4,
    testimonial:
      "Commercial solar and energy solutions tailored for industrial campuses and estates.",
    by: "Strategic, Clean Power Partnerships",
    imgSrc: "assets/img/offer-power.jpg",
  },
  {
    tempId: 5,
    testimonial:
      "Guided estate tours with tasting sessions — crafted for partners, clients, and guests.",
    by: "Plantations, Estate Experience Days",
    imgSrc: "assets/img/offer-plantation.jpg",
  },
  {
    tempId: 6,
    testimonial:
      "Conference packages with preferential room rates, AV support, and dedicated event coordination.",
    by: "Corporate, Meetings & Events Advantage",
    imgSrc: "assets/img/offer-corporate.jpg",
  },
]

function mount() {
  const el = document.getElementById("offers-stagger-root")
  if (!el) return

  createRoot(el).render(
    <StaggerTestimonials
      items={OFFER_ITEMS}
      className="as-offers-stagger"
      height={560}
    />
  )
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount)
} else {
  mount()
}
