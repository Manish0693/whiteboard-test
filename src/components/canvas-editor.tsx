"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Canvas, Rect, Circle, Triangle, Line, Group, IText } from "fabric"
import { type ToolState, PAGE_SIZES, type Document } from "../types"
import ToolsPanel from "./tools-panel"
import SlidePanel from "./slide-panel"
import TopBar from "./top-bar"
import { exportAsPNG, exportAsPDF, exportAsJSON } from "../lib/export"

interface CanvasEditorProps {
  contentdoc: Document
  slides: any[]
  currentSlideIndex: number
  onSlidesChange: (slides: any[]) => void
  onSlideChange: (index: number) => void
}

export default function CanvasEditor({
  contentdoc,
  slides,
  currentSlideIndex,
  onSlidesChange,
  onSlideChange,
}: CanvasEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<Canvas | null>(null)
  const [toolState, setToolState] = useState<ToolState>({
    mode: "draw",
    color: "#000000",
    strokeWidth: 2,
    opacity: 1,
  })
  const [zoom, setZoom] = useState(1)
  const [history, setHistory] = useState<any[]>([])
  const [historyStep, setHistoryStep] = useState(0)
  const [isDrawing, setIsDrawing] = useState(false)

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (!canvasRef.current) return

    if(!contentdoc.orientation) contentdoc.orientation = "landscape"
    const pageSize = PAGE_SIZES[contentdoc.orientation] 
    const canvas = new Canvas(canvasRef.current, {
      width: pageSize.width,
      height: pageSize.height,
      backgroundColor: "#ffffff",
      preserveObjectStacking: true,
    })

    fabricCanvasRef.current = canvas

    // Load current slide objects
    if (slides[currentSlideIndex]) {
      canvas.loadFromJSON({ objects: slides[currentSlideIndex].objects || [] }, () => {
        canvas.renderAll()
      })
    }

    // Setup event listeners
    canvas.on("object:added", saveHistory)
    canvas.on("object:modified", saveHistory)
    canvas.on("object:removed", saveHistory)
    canvas.on("mouse:down", () => setIsDrawing(true))
    canvas.on("mouse:up", () => setIsDrawing(false))

    return () => {
      canvas.dispose()
    }
  }, [currentSlideIndex, slides, contentdoc.orientation])

  const saveHistory = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const newHistory = history.slice(0, historyStep + 1)
    newHistory.push(fabricCanvasRef.current.toJSON())
    setHistory(newHistory)
    setHistoryStep(newHistory.length - 1)
  }, [history, historyStep])

  const saveSlide = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const newSlides = [...slides]
    newSlides[currentSlideIndex] = {
      ...newSlides[currentSlideIndex],
      objects: fabricCanvasRef.current.toJSON().objects || [],
    }
    onSlidesChange(newSlides)
  }, [slides, currentSlideIndex, onSlidesChange])

  const handleDraw = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const canvas = fabricCanvasRef.current
    canvas.isDrawingMode = true
    canvas.freeDrawingBrush.color = toolState.color
    canvas.freeDrawingBrush.width = toolState.strokeWidth
  }, [toolState])

  const handleAddShape = useCallback(
    (shapeType: "rect" | "circle" | "triangle" | "line" | "arrow") => {
      if (!fabricCanvasRef.current) return
      const canvas = fabricCanvasRef.current
      canvas.isDrawingMode = false

      let shape
      const commonProps = {
        fill: toolState.color,
        stroke: toolState.color,
        strokeWidth: toolState.strokeWidth,
        opacity: toolState.opacity,
      }

      switch (shapeType) {
        case "rect":
          shape = new Rect({
            left: 100,
            top: 100,
            width: 100,
            height: 100,
            ...commonProps,
          })
          break
        case "circle":
          shape = new Circle({
            left: 100,
            top: 100,
            radius: 50,
            ...commonProps,
          })
          break
        case "triangle":
          shape = new Triangle({
            left: 100,
            top: 100,
            width: 100,
            height: 100,
            ...commonProps,
          })
          break
        case "line":
          shape = new Line([50, 50, 200, 200], {
            stroke: toolState.color,
            strokeWidth: toolState.strokeWidth
          })
          break
        case "arrow":
          shape = new Group([
            new Line([50, 50, 200, 200], {
              stroke: toolState.color,
              strokeWidth: toolState.strokeWidth,
              opacity: toolState.opacity,
            }),
            new Triangle({
              left: 200,
              top: 200,
              width: 15,
              height: 15,
              fill: toolState.color,
              opacity: toolState.opacity,
            }),
          ])
          break
      }

      if (shape) {
        canvas.add(shape)
        canvas.setActiveObject(shape)
        canvas.renderAll()
        saveHistory()
      }
    },
    [toolState, saveHistory],
  )

  const handleAddText = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const canvas = fabricCanvasRef.current
    canvas.isDrawingMode = false

    const text = new IText("Click to edit", {
      left: 100,
      top: 100,
      fontSize: toolState.fontSize || 20,
      fill: toolState.color,
      fontWeight: toolState.bold ? "bold" : "normal",
      fontStyle: toolState.italic ? "italic" : "normal",
    })

    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    saveHistory()
  }, [toolState, saveHistory])

  const handleUndo = useCallback(() => {
    if (historyStep > 0 && fabricCanvasRef.current) {
      const newStep = historyStep - 1
      fabricCanvasRef.current.loadFromJSON(history[newStep], () => {
        fabricCanvasRef.current?.renderAll()
      })
      setHistoryStep(newStep)
    }
  }, [history, historyStep])

  const handleRedo = useCallback(() => {
    if (historyStep < history.length - 1 && fabricCanvasRef.current) {
      const newStep = historyStep + 1
      fabricCanvasRef.current.loadFromJSON(history[newStep], () => {
        fabricCanvasRef.current?.renderAll()
      })
      setHistoryStep(newStep)
    }
  }, [history, historyStep])

  const handleDelete = useCallback(() => {
    if (!fabricCanvasRef.current) return
    const canvas = fabricCanvasRef.current
    const activeObjects = canvas.getActiveObjects()
    canvas.discardActiveObject()
    activeObjects.forEach((obj) => canvas.remove(obj))
    canvas.renderAll()
    saveHistory()
  }, [saveHistory])

  const handleClear = useCallback(() => {
    if (!fabricCanvasRef.current) return
    if (confirm("Clear all objects on this slide?")) {
      fabricCanvasRef.current.clear()
      saveHistory()
    }
  }, [saveHistory])

  const handleZoom = useCallback(
    (direction: "in" | "out") => {
      if (!fabricCanvasRef.current) return
      const canvas = fabricCanvasRef.current
      const newZoom = direction === "in" ? zoom * 1.1 : zoom / 1.1
      setZoom(newZoom)
      canvas.setZoom(newZoom)
      canvas.renderAll()
    },
    [zoom],
  )

  const handleExportPNG = useCallback(async () => {
    if (!canvasRef.current) return
    try {
      await exportAsPNG(canvasRef.current, `${contentdoc.name}-slide-${currentSlideIndex + 1}`)
    } catch (error) {
      console.error("[v0] Export PNG failed:", error)
      alert("Failed to export PNG")
    }
  }, [contentdoc.name, currentSlideIndex])

  const handleExportPDF = useCallback(async () => {
    try {
      // Create temporary canvases for all slides
      const canvases: HTMLCanvasElement[] = []

      for (let i = 0; i < slides.length; i++) {
        const tempCanvas = document.createElement("canvas")
        const pageSize = PAGE_SIZES[contentdoc.orientation]
        tempCanvas.width = pageSize.width
        tempCanvas.height = pageSize.height

        const tempFabricCanvas = new Canvas(tempCanvas, {
          width: pageSize.width,
          height: pageSize.height,
          backgroundColor: "#ffffff",
        })

        // Load slide objects
        if (slides[i]?.objects) {
          await new Promise((resolve) => {
            tempFabricCanvas.loadFromJSON({ objects: slides[i].objects }, () => {
              tempFabricCanvas.renderAll()
              canvases.push(tempCanvas)
              resolve(null)
            })
          })
        }
      }

      await exportAsPDF(contentdoc, canvases)
    } catch (error) {
      console.error("[v0] Export PDF failed:", error)
      alert("Failed to export PDF")
    }
  }, [contentdoc, slides])

  const handleExportJSON = useCallback(() => {
    try {
      exportAsJSON(contentdoc)
    } catch (error) {
      console.error("[v0] Export JSON failed:", error)
      alert("Failed to export JSON")
    }
  }, [contentdoc])

  return (
    <div className="flex h-screen bg-slate-950">
      <ToolsPanel
        toolState={toolState}
        onToolStateChange={setToolState}
        onDraw={handleDraw}
        onAddShape={handleAddShape}
        onAddText={handleAddText}
        onDelete={handleDelete}
        onClear={handleClear}
      />

      <div className="flex-1 flex flex-col">
        <TopBar
          documentId={contentdoc.id}
          documentName={contentdoc.name}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onZoomIn={() => handleZoom("in")}
          onZoomOut={() => handleZoom("out")}
          zoom={zoom}
          onSave={saveSlide}
          onExportPDF={handleExportPDF}
          onExportPNG={handleExportPNG}
          onExportJSON={handleExportJSON}
        />

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex items-center justify-center bg-slate-900 p-8">
            <div className="bg-white shadow-2xl rounded-lg overflow-hidden">
              <canvas ref={canvasRef} />
            </div>
          </div>
        </div>

        <SlidePanel
          slides={slides}
          currentSlideIndex={currentSlideIndex}
          onSlideChange={onSlideChange}
          onAddSlide={() => {
            const newSlides = [...slides, { id: String(slides.length + 1), objects: [] }]
            onSlidesChange(newSlides)
            onSlideChange(newSlides.length - 1)
          }}
          onDeleteSlide={(index) => {
            if (slides.length > 1) {
              const newSlides = slides.filter((_, i) => i !== index)
              onSlidesChange(newSlides)
              onSlideChange(Math.max(0, index - 1))
            }
          }}
          onDuplicateSlide={(index) => {
            const newSlides = [
              ...slides.slice(0, index + 1),
              { ...slides[index], id: String(Date.now()) },
              ...slides.slice(index + 1),
            ]
            onSlidesChange(newSlides)
          }}
        />
      </div>
    </div>
  )
}
