"use client"

import { useState } from "react"
import { Save, Download, Undo2, Redo2, ZoomIn, ZoomOut, FileJson, FileImage, File } from "lucide-react"

interface TopBarProps {
  documentId: string
  documentName: string
  onUndo: () => void
  onRedo: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  zoom: number
  onSave: () => void
  onExportPDF: () => void
  onExportPNG: () => void
  onExportJSON: () => void
}

export default function TopBar({
  documentId,
  documentName,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  zoom,
  onSave,
  onExportPDF,
  onExportPNG,
  onExportJSON,
}: TopBarProps) {
  const [showExportMenu, setShowExportMenu] = useState(false)

  return (
    <div className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-slate-100">{documentName}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Undo/Redo */}
        <button
          onClick={onUndo}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          title="Undo"
        >
          <Undo2 size={20} />
        </button>
        <button
          onClick={onRedo}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          title="Redo"
        >
          <Redo2 size={20} />
        </button>

        <div className="w-px h-6 bg-slate-700" />

        {/* Zoom */}
        <button
          onClick={onZoomOut}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          title="Zoom Out"
        >
          <ZoomOut size={20} />
        </button>
        <span className="text-sm text-slate-400 w-12 text-center">{Math.round(zoom * 100)}%</span>
        <button
          onClick={onZoomIn}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          title="Zoom In"
        >
          <ZoomIn size={20} />
        </button>

        <div className="w-px h-6 bg-slate-700" />

        {/* Save */}
        <button
          onClick={onSave}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          title="Save"
        >
          <Save size={20} />
        </button>

        {/* Export */}
        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
            title="Export"
          >
            <Download size={20} />
          </button>

          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-50">
              <button
                onClick={() => {
                  onExportPDF()
                  setShowExportMenu(false)
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-slate-300 hover:bg-slate-700 transition-colors text-left"
              >
                <File size={16} />
                Export as PDF
              </button>
              <button
                onClick={() => {
                  onExportPNG()
                  setShowExportMenu(false)
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-slate-300 hover:bg-slate-700 transition-colors text-left"
              >
                <FileImage size={16} />
                Export as PNG
              </button>
              <button
                onClick={() => {
                  onExportJSON()
                  setShowExportMenu(false)
                }}
                className="w-full flex items-center gap-2 px-4 py-2 text-slate-300 hover:bg-slate-700 transition-colors text-left"
              >
                <FileJson size={16} />
                Export as JSON
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
