"use client"

import { useState } from "react"
import type { Document } from "./types"
import DocumentList from "./components/document-list"
import CanvasEditor from "./components/canvas-editor"
import { updateDocument } from "./lib/supabase"

export default function App() {
  const [currentDocument, setCurrentDocument] = useState<Document | null>(null)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [slides, setSlides] = useState<any[]>([])

  const handleSelectDocument = (doc: Document) => {
    setCurrentDocument(doc)
    setSlides(doc.slides || [{ id: "1", objects: [] }])
    setCurrentSlideIndex(0)
  }

  const handleSlidesChange = async (newSlides: any[]) => {
    setSlides(newSlides)
    if (currentDocument) {
      try {
        await updateDocument(currentDocument.id, {
          slides: newSlides,
          updated_at: new Date().toISOString(),
        })
      } catch (error) {
        console.error("Failed to save slides:", error)
      }
    }
  }

  const handleBackToDashboard = () => {
    setCurrentDocument(null)
    setSlides([])
    setCurrentSlideIndex(0)
  }

  if (currentDocument) {
    return (
      <div>
        <button
          onClick={handleBackToDashboard}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-slate-800 text-slate-300 rounded-md hover:bg-slate-700 transition-colors text-sm"
        >
          ← Back to Documents
        </button>
        <CanvasEditor
          contentdoc={currentDocument}
          slides={slides}
          currentSlideIndex={currentSlideIndex}
          onSlidesChange={handleSlidesChange}
          onSlideChange={setCurrentSlideIndex}
        />
      </div>
    )
  }

  return <DocumentList onSelectDocument={handleSelectDocument} />
}
