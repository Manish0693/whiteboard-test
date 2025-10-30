import { jsPDF } from "jspdf"
import type { Document } from "../types"

export async function exportAsPNG(canvasElement: HTMLCanvasElement, filename: string) {
  try {
    const link = document.createElement("a")
    link.href = canvasElement.toDataURL("image/png")
    link.download = `${filename}.png`
    link.click()
  } catch (error) {
    console.error("[v0] Error exporting PNG:", error)
    throw error
  }
}

export async function exportAsPDF(doc: Document, canvasElements: HTMLCanvasElement[]) {
  try {
    const pdf = new jsPDF({
      orientation: doc.orientation === "landscape" ? "l" : "p",
      unit: "mm",
      format: "a4",
    })

    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()

    for (let i = 0; i < canvasElements.length; i++) {
      const canvas = canvasElements[i]
      const imgData = canvas.toDataURL("image/png")

      if (i > 0) {
        pdf.addPage()
      }

      // Calculate dimensions to fit the page
      const imgWidth = pageWidth - 10
      const imgHeight = (canvas.height / canvas.width) * imgWidth

      pdf.addImage(imgData, "PNG", 5, 5, imgWidth, Math.min(imgHeight, pageHeight - 10))

      // Add slide number
      pdf.setFontSize(10)
      pdf.text(`Slide ${i + 1}`, pageWidth - 20, pageHeight - 5)
    }

    pdf.save(`${doc.name}.pdf`)
  } catch (error) {
    console.error("[v0] Error exporting PDF:", error)
    throw error
  }
}

export function exportAsJSON(doc: Document) {
  try {
    const dataStr = JSON.stringify(doc, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(dataBlob)
    link.download = `${doc.name}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  } catch (error) {
    console.error("[v0] Error exporting JSON:", error)
    throw error
  }
}

export function importFromJSON(file: File): Promise<Document> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string
        const document = JSON.parse(content)
        resolve(document)
      } catch (error) {
        reject(new Error("Invalid JSON file"))
      }
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsText(file)
  })
}
