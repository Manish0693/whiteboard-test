"use client"
import { Pencil, Square, Circle, Type, Trash2, Eraser, Triangle, Minus, ArrowRight, Bold, Italic } from "lucide-react"
import type { ToolState } from "../types"

interface ToolsPanelProps {
  toolState: ToolState
  onToolStateChange: (state: ToolState) => void
  onDraw: () => void
  onAddShape: (shape: "rect" | "circle" | "triangle" | "line" | "arrow") => void
  onAddText: () => void
  onDelete: () => void
  onClear: () => void
}

export default function ToolsPanel({
  toolState,
  onToolStateChange,
  onDraw,
  onAddShape,
  onAddText,
  onDelete,
  onClear,
}: ToolsPanelProps) {
  return (
    <div className="w-64 bg-slate-900 border-r border-slate-700 flex flex-col overflow-y-auto">
      {/* Glassmorphism Panel */}
      <div className="p-4 space-y-4">
        {/* Drawing Tools */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">Drawing</h3>
          <button
            onClick={onDraw}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
              toolState.mode === "draw" ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            <Pencil size={18} />
            <span>Pencil</span>
          </button>
        </div>

        {/* Shape Tools */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">Shapes</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onAddShape("rect")}
              className="flex items-center justify-center gap-1 px-2 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors text-sm"
              title="Rectangle"
            >
              <Square size={16} />
              Rect
            </button>
            <button
              onClick={() => onAddShape("circle")}
              className="flex items-center justify-center gap-1 px-2 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors text-sm"
              title="Circle"
            >
              <Circle size={16} />
              Circle
            </button>
            <button
              onClick={() => onAddShape("triangle")}
              className="flex items-center justify-center gap-1 px-2 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors text-sm"
              title="Triangle"
            >
              <Triangle size={16} />
              Triangle
            </button>
            <button
              onClick={() => onAddShape("line")}
              className="flex items-center justify-center gap-1 px-2 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors text-sm"
              title="Line"
            >
              <Minus size={16} />
              Line
            </button>
            <button
              onClick={() => onAddShape("arrow")}
              className="flex items-center justify-center gap-1 px-2 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors text-sm col-span-2"
              title="Arrow"
            >
              <ArrowRight size={16} />
              Arrow
            </button>
          </div>
        </div>

        {/* Text Tool */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <button
            onClick={onAddText}
            className="w-full flex items-center gap-2 px-3 py-2 bg-slate-700 text-slate-300 rounded-md hover:bg-slate-600 transition-colors"
          >
            <Type size={18} />
            <span>Add Text</span>
          </button>
        </div>

        {/* Text Formatting */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">Text</h3>

          {/* Font Size */}
          <div className="mb-3">
            <label className="text-xs font-medium text-slate-300 block mb-2">
              Font Size: {toolState.fontSize || 20}px
            </label>
            <input
              type="range"
              min="8"
              max="72"
              value={toolState.fontSize || 20}
              onChange={(e) =>
                onToolStateChange({
                  ...toolState,
                  fontSize: Number.parseInt(e.target.value),
                })
              }
              className="w-full"
            />
          </div>

          {/* Text Style Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() =>
                onToolStateChange({
                  ...toolState,
                  bold: !toolState.bold,
                })
              }
              className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md transition-colors text-sm ${
                toolState.bold ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
              title="Bold"
            >
              <Bold size={16} />
            </button>
            <button
              onClick={() =>
                onToolStateChange({
                  ...toolState,
                  italic: !toolState.italic,
                })
              }
              className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-md transition-colors text-sm ${
                toolState.italic ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
              title="Italic"
            >
              <Italic size={16} />
            </button>
          </div>
        </div>

        {/* Color Picker */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <label className="text-sm font-semibold text-slate-200 block mb-2">Color</label>
          <div className="flex gap-2 mb-3">
            <input
              type="color"
              value={toolState.color}
              onChange={(e) => onToolStateChange({ ...toolState, color: e.target.value })}
              className="w-full h-10 rounded-md cursor-pointer"
            />
          </div>

          {/* Quick Color Presets */}
          <div className="grid grid-cols-6 gap-2">
            {["#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF", "#FFFF00"].map((color) => (
              <button
                key={color}
                onClick={() => onToolStateChange({ ...toolState, color })}
                className={`w-full h-6 rounded-md border-2 transition-colors ${
                  toolState.color === color ? "border-slate-300" : "border-slate-600"
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Stroke Width */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <label className="text-sm font-semibold text-slate-200 block mb-2">
            Stroke Width: {toolState.strokeWidth}px
          </label>
          <input
            type="range"
            min="1"
            max="20"
            value={toolState.strokeWidth}
            onChange={(e) =>
              onToolStateChange({
                ...toolState,
                strokeWidth: Number.parseInt(e.target.value),
              })
            }
            className="w-full"
          />
        </div>

        {/* Opacity */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50">
          <label className="text-sm font-semibold text-slate-200 block mb-2">
            Opacity: {Math.round(toolState.opacity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={toolState.opacity}
            onChange={(e) =>
              onToolStateChange({
                ...toolState,
                opacity: Number.parseFloat(e.target.value),
              })
            }
            className="w-full"
          />
        </div>

        {/* Actions */}
        <div className="bg-slate-800/40 backdrop-blur-md rounded-lg p-4 border border-slate-700/50 space-y-2">
          <button
            onClick={onDelete}
            className="w-full flex items-center gap-2 px-3 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition-colors text-sm"
          >
            <Trash2 size={16} />
            Delete
          </button>
          <button
            onClick={onClear}
            className="w-full flex items-center gap-2 px-3 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition-colors text-sm"
          >
            <Eraser size={16} />
            Clear Slide
          </button>
        </div>
      </div>
    </div>
  )
}
