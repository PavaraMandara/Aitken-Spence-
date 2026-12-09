"use client"

import React, { useState, useEffect, useCallback, useRef } from "react"
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CarouselItem {
  tag?: string
  titleLine1: string
  titleLine2?: string
  desc?: string
  img: string
  ctaText?: string
  ctaUrl?: string
}

export interface CoverFlowCarouselProps {
  items?: CarouselItem[]
  sectionLabel?: string
  autoplay?: boolean
  autoplayDelay?: number
  className?: string
  onCtaClick?: (item: CarouselItem) => void
}

/** Default Instagram-style posts for Aitken Spence (generated feed assets). */
export const defaultDishes: CarouselItem[] = [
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

export function CoverFlowCarousel({
  items = defaultDishes,
  sectionLabel = "ON INSTAGRAM",
  autoplay = true,
  autoplayDelay = 5000,
  className = "",
  onCtaClick,
}: CoverFlowCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const touchStartX = useRef(0)
  const total = items.length

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total)
  }, [total])

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  const goToSlide = (idx: number) => {
    setCurrentIndex(idx % total)
  }

  useEffect(() => {
    if (!autoplay || isHovered || total <= 1) return
    const interval = setInterval(nextSlide, autoplayDelay)
    return () => clearInterval(interval)
  }, [autoplay, autoplayDelay, isHovered, nextSlide, total])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prevSlide()
      if (e.key === "ArrowRight") nextSlide()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [nextSlide, prevSlide])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(diff) > 45) {
      if (diff < 0) nextSlide()
      else prevSlide()
    }
  }

  if (!items || items.length === 0) return null

  const accent = "#1492dc"
  const navy = "#170b49"

  return (
    <section
      className={cn(
        "relative flex w-full min-h-[420px] select-none items-center justify-center overflow-hidden py-5",
        className
      )}
      style={{
        background: "transparent",
        color: navy,
        fontFamily: '"Poppins", "Segoe UI", system-ui, sans-serif',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label={sectionLabel || "Instagram coverflow"}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-full flex-col items-center px-2">
        {sectionLabel ? (
          <div className="mb-4 flex items-center gap-3">
            <span
              style={{
                width: "28px",
                height: "1px",
                background: `linear-gradient(90deg, transparent, ${accent})`,
              }}
            />
            <h3
              style={{
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: accent,
                margin: 0,
              }}
            >
              {sectionLabel}
            </h3>
            <span
              style={{
                width: "28px",
                height: "1px",
                background: `linear-gradient(90deg, ${accent}, transparent)`,
              }}
            />
          </div>
        ) : null}

        <div
          className="as-ig-stage relative mb-5 flex h-[340px] w-full items-center justify-center"
          style={{ perspective: "1200px" }}
        >
          {items.map((item, idx) => {
            const offset = (idx - currentIndex + total) % total

            let transform = "translateX(0px) scale(0.4) rotateY(0deg)"
            let opacity = 0
            let zIndex = 0
            let filter = "brightness(0.85) blur(1px)"
            let isCenter = false

            if (offset === 0) {
              isCenter = true
              transform = "translateX(0px) scale(1) rotateY(0deg)"
              opacity = 1
              zIndex = 30
              filter = "brightness(1)"
            } else if (offset === 1) {
              transform = "translateX(118px) scale(0.82) rotateY(-22deg)"
              opacity = 0.72
              zIndex = 20
              filter = "brightness(0.96)"
            } else if (offset === 2) {
              transform = "translateX(210px) scale(0.68) rotateY(-34deg)"
              opacity = 0.35
              zIndex = 10
              filter = "brightness(0.92) blur(1px)"
            } else if (offset === total - 1) {
              transform = "translateX(-118px) scale(0.82) rotateY(22deg)"
              opacity = 0.72
              zIndex = 20
              filter = "brightness(0.96)"
            } else if (offset === total - 2) {
              transform = "translateX(-210px) scale(0.68) rotateY(34deg)"
              opacity = 0.35
              zIndex = 10
              filter = "brightness(0.92) blur(1px)"
            }

            return (
              <div
                key={`${item.titleLine1}-${idx}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${total}`}
                aria-hidden={!isCenter}
                onClick={() => !isCenter && goToSlide(idx)}
                style={{
                  position: "absolute",
                  width: "210px",
                  height: "320px",
                  borderRadius: "14px",
                  overflow: "hidden",
                  backgroundColor: "#ffffff",
                  border: isCenter
                    ? "1px solid rgba(20, 146, 220, 0.35)"
                    : "1px solid rgba(23, 11, 73, 0.1)",
                  transform,
                  opacity,
                  zIndex,
                  filter,
                  transformOrigin: "center center",
                  transition: "all 800ms cubic-bezier(0.25, 1, 0.5, 1)",
                  boxShadow: isCenter
                    ? "0 1.2rem 2.4rem rgba(23, 55, 110, 0.18), 0 0 0 1px rgba(20,146,220,0.12)"
                    : "0 0.7rem 1.4rem rgba(23, 55, 110, 0.1)",
                  cursor: isCenter ? "default" : "pointer",
                }}
              >
                <img
                  src={item.img}
                  alt={item.titleLine1}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, transparent 55%, rgba(12,20,40,0.55) 100%)",
                    pointerEvents: "none",
                    zIndex: 10,
                  }}
                />

                {/* Center card: View post only — no titles / tags / copy */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 20,
                    padding: "0 12px 16px",
                    display: "flex",
                    justifyContent: "center",
                    opacity: isCenter ? 1 : 0,
                    transform: isCenter ? "translateY(0)" : "translateY(10px)",
                    transition: "opacity 500ms ease, transform 500ms ease",
                    pointerEvents: isCenter ? "auto" : "none",
                  }}
                >
                  <a
                    href={item.ctaUrl || "#"}
                    onClick={(e) => {
                      if (onCtaClick) {
                        e.preventDefault()
                        onCtaClick(item)
                      }
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "7px 16px",
                      borderRadius: "9999px",
                      background: "#ffffff",
                      color: navy,
                      fontSize: "0.62rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      boxShadow: "0 4px 12px rgba(12, 30, 60, 0.22)",
                      cursor: "pointer",
                    }}
                  >
                    <span>{item.ctaText || "View post"}</span>
                    <ArrowRight size={12} strokeWidth={2.5} aria-hidden />
                  </a>
                </div>
              </div>
            )
          })}
        </div>

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous post"
          className="as-ig-nav as-ig-nav--prev"
          style={{
            position: "absolute",
            left: "4px",
            top: "48%",
            transform: "translateY(-50%)",
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(23,11,73,0.12)",
            color: navy,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 6px 16px rgba(23, 55, 110, 0.12)",
            zIndex: 40,
          }}
        >
          <ChevronLeft size={18} strokeWidth={2.5} aria-hidden />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next post"
          className="as-ig-nav as-ig-nav--next"
          style={{
            position: "absolute",
            right: "4px",
            top: "48%",
            transform: "translateY(-50%)",
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(23,11,73,0.12)",
            color: navy,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 6px 16px rgba(23, 55, 110, 0.12)",
            zIndex: 40,
          }}
        >
          <ChevronRight size={18} strokeWidth={2.5} aria-hidden />
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "7px",
            zIndex: 30,
          }}
        >
          {items.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === currentIndex ? "true" : undefined}
              style={{
                height: "7px",
                width: idx === currentIndex ? "22px" : "7px",
                borderRadius: "9999px",
                backgroundColor:
                  idx === currentIndex ? accent : "rgba(23,11,73,0.2)",
                border: "none",
                cursor: "pointer",
                transition: "all 300ms ease",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export const Component = CoverFlowCarousel
export default CoverFlowCarousel
