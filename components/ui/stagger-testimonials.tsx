"use client"

import React, { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const SQRT_5000 = Math.sqrt(5000)

export type StaggerItem = {
  tempId: number
  testimonial: string
  by: string
  imgSrc: string
}

interface TestimonialCardProps {
  position: number
  testimonial: StaggerItem
  handleMove: (steps: number) => void
  cardSize: number
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  cardSize,
}) => {
  const isCenter = position === 0

  return (
    <div
      data-offer-card={isCenter ? "center" : "side"}
      onClick={() => handleMove(position)}
      className={cn(
        "absolute left-1/2 top-1/2 cursor-pointer overflow-hidden border-2 p-7 transition-all duration-500 ease-in-out sm:p-8",
        isCenter
          ? "z-10 border-[#170b49] bg-[#170b49]"
          : "z-0 border-border bg-card hover:border-[#170b49]/50"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        color: isCenter ? "#ffffff" : "#170b49",
        clipPath:
          "polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)",
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.5) * position}px)
          translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 8px 0px 4px rgba(23, 11, 73, 0.18)"
          : "0px 0px 0px 0px transparent",
      }}
    >
      <span
        className="absolute block origin-top-right rotate-45"
        style={{
          right: -2,
          top: 48,
          width: SQRT_5000,
          height: 2,
          background: isCenter ? "rgba(255,255,255,0.35)" : "rgba(23, 11, 73, 0.16)",
        }}
      />
      <img
        src={testimonial.imgSrc}
        alt={testimonial.by.split(",")[0] || "Offer"}
        className="mb-3 h-14 w-12 object-cover object-top"
        style={{
          background: "#e8eef5",
          boxShadow: isCenter
            ? "3px 3px 0px rgba(255,255,255,0.25)"
            : "3px 3px 0px #f4f7fb",
        }}
      />
      <h3
        className="pr-2 text-[0.95rem] font-medium leading-snug sm:text-lg"
        style={{
          color: isCenter ? "#ffffff" : "#170b49",
          display: "-webkit-box",
          WebkitLineClamp: 6,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        &ldquo;{testimonial.testimonial}&rdquo;
      </h3>
      <p
        className="absolute bottom-7 left-7 right-7 text-sm italic sm:bottom-8 sm:left-8 sm:right-8"
        style={{
          color: isCenter ? "rgba(255,255,255,0.82)" : "#5a5678",
        }}
      >
        — {testimonial.by}
      </p>
    </div>
  )
}

export interface StaggerTestimonialsProps {
  items: StaggerItem[]
  className?: string
  height?: number
}

export const StaggerTestimonials: React.FC<StaggerTestimonialsProps> = ({
  items,
  className,
  height = 600,
}) => {
  const [cardSize, setCardSize] = useState(365)
  const [testimonialsList, setTestimonialsList] = useState(items)

  useEffect(() => {
    setTestimonialsList(items)
  }, [items])

  const handleMove = (steps: number) => {
    const newList = [...testimonialsList]
    if (steps > 0) {
      for (let i = steps; i > 0; i--) {
        const item = newList.shift()
        if (!item) return
        newList.push({ ...item, tempId: Math.random() })
      }
    } else {
      for (let i = steps; i < 0; i++) {
        const item = newList.pop()
        if (!item) return
        newList.unshift({ ...item, tempId: Math.random() })
      }
    }
    setTestimonialsList(newList)
  }

  useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia("(min-width: 640px)")
      setCardSize(matches ? 365 : 290)
    }

    updateSize()
    window.addEventListener("resize", updateSize)
    return () => window.removeEventListener("resize", updateSize)
  }, [])

  return (
    <div
      className={cn("relative w-full overflow-hidden bg-muted/30", className)}
      style={{ height }}
    >
      {testimonialsList.map((testimonial, index) => {
        const position =
          testimonialsList.length % 2
            ? index - (testimonialsList.length + 1) / 2
            : index - testimonialsList.length / 2
        return (
          <TestimonialCard
            key={testimonial.tempId}
            testimonial={testimonial}
            handleMove={handleMove}
            position={position}
            cardSize={cardSize}
          />
        )
      })}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        <button
          type="button"
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center text-2xl transition-colors",
            "border-2 border-border bg-background hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          )}
          aria-label="Previous offer"
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          onClick={() => handleMove(1)}
          className={cn(
            "flex h-14 w-14 items-center justify-center text-2xl transition-colors",
            "border-2 border-border bg-background hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          )}
          aria-label="Next offer"
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}
