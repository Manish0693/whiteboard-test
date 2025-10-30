"use client"
import { Plus, Trash2, Copy, ChevronLeft, ChevronRight } from "lucide-react"
import { useRef, useEffect } from "react"

interface SlidePanelProps {
  slides: any[]
  currentSlideIndex: number
  onSlideChange: (index: number) => void
  onAddSlide: () => void
  onDeleteSlide: (index: number) => void
  onDuplicateSlide: (index: number) => void
}

export default function SlidePanel({
  slides,
  currentSlideIndex,
  onSlideChange,
  onAddSlide,
  onDeleteSlide,
  onDuplicateSlide,
}: SlidePanelProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollContainerRef.current) {
      const currentSlide = scrollContainerRef.current.querySelector(`[data-slide-index="${currentSlideIndex}"]`)
      if (currentSlide) {
        currentSlide.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
      }
    }
  }, [currentSlideIndex])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && currentSlideIndex > 0) {
        onSlideChange(currentSlideIndex - 1)
      } else if (e.key === "ArrowRight" && currentSlideIndex < slides.length - 1) {
        onSlideChange(currentSlideIndex + 1)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [currentSlideIndex, slides.length, onSlideChange])

  const handleScroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
    }
  }

  return (
    <div className="h-32 bg-slate-900 border-t border-slate-700 flex items-center gap-2 px-2">
      {/* Left Scroll Button */}
      <button
        onClick={() => handleScroll("left")}
        className="shrink-0 p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
        title="Scroll left"
      >
        <ChevronLeft size={20} />
      </button>

      {/* Slides Container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 flex items-center gap-3 overflow-x-auto scroll-smooth"
        style={{ scrollBehavior: "smooth" }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            data-slide-index={index}
            className="relative group shrink-0"
            onClick={() => onSlideChange(index)}
          >
            <div
              className={`w-24 h-28 rounded-lg border-2 cursor-pointer transition-all overflow-hidden ${
                currentSlideIndex === index
                  ? "border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/50"
                  : "border-slate-600 bg-slate-800 hover:border-slate-500"
              }`}
            >
              {/* Slide Thumbnail */}
              <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-br from-slate-700 to-slate-800 p-2">
                <div className="text-xs font-semibold text-slate-300 mb-1">Slide {index + 1}</div>
                <div className="text-xs text-slate-400">
                  {slide.objects?.length || 0} {slide.objects?.length === 1 ? "object" : "objects"}
                </div>
              </div>
            </div>

            {/* Hover Actions */}
            <div className="absolute -top-8 left-0 right-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDuplicateSlide(index)
                }}
                className="p-1 bg-slate-700 text-slate-300 rounded hover:bg-slate-600 transition-colors"
                title="Duplicate slide"
              >
                <Copy size={14} />
              </button>
              {slides.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteSlide(index)
                  }}
                  className="p-1 bg-red-600/20 text-red-400 rounded hover:bg-red-600/30 transition-colors"
                  title="Delete slide"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}

        {slides.length < 30 && (
          <button
            onClick={onAddSlide}
            className="shrink-0 w-24 h-28 rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-400 hover:border-slate-500 hover:text-slate-300 transition-colors"
            title="Add new slide"
          >
            <Plus size={24} />
          </button>
        )}
      </div>

      {/* Right Scroll Button */}
      <button
        onClick={() => handleScroll("right")}
        className="shrink-0 p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
        title="Scroll right"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  )
}
