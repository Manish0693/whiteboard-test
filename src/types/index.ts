export interface Document {
  id: string
  name: string
  orientation: "portrait" | "landscape"
  slides: Slide[]
  createdAt: Date
  updatedAt: Date
}

export interface Slide {
  id: string
  objects: any[]
  thumbnail?: string
}

export interface ToolState {
  mode: "draw" | "shape" | "text" | "select" | "eraser"
  color: string
  strokeWidth: number
  opacity: number
  shapeType?: "rect" | "circle" | "triangle" | "line" | "arrow"
  fontSize?: number
  bold?: boolean
  italic?: boolean
}

export const PAGE_SIZES = {
  portrait: { width: 595, height: 842 },
  landscape: { width: 1000, height: 700 },
}
