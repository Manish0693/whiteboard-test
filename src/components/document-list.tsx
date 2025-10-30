"use client"

import { useEffect, useState } from "react"
import { Plus, Trash2, Edit2, Search, Clock, LayoutGrid, List } from "lucide-react"
import { getDocuments, deleteDocument, createDocument } from "../lib/supabase"
import type { Document } from "../types"

interface DocumentListProps {
  onSelectDocument: (doc: Document) => void
}

export default function DocumentList({ onSelectDocument }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [newDocName, setNewDocName] = useState("")
  const [newDocOrientation, setNewDocOrientation] = useState<"portrait" | "landscape">("portrait")
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const docs = await getDocuments()
      setDocuments(docs)
    } catch (error) {
      console.error("Failed to load documents:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateDocument = async () => {
    if (!newDocName.trim()) return

    try {
      const doc = await createDocument(newDocName, newDocOrientation)
      setDocuments([doc, ...documents])
      setNewDocName("")
      setShowNewDialog(false)
      onSelectDocument(doc)
    } catch (error) {
      console.error("Failed to create document:", error)
    }
  }

  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Delete this document?")) return

    try {
      await deleteDocument(id)
      setDocuments(documents.filter((doc) => doc.id !== id))
    } catch (error) {
      console.error("Failed to delete document:", error)
    }
  }

  const filteredDocuments = documents.filter((doc) => doc.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const recentDocuments = filteredDocuments.slice(0, 3)
  const allDocuments = filteredDocuments

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-100 mb-2">Whiteboard</h1>
            <p className="text-slate-400">Create and manage your documents</p>
          </div>
          <button
            onClick={() => setShowNewDialog(true)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-lg"
          >
            <Plus size={20} />
            New Document
          </button>
        </div>

        {/* Search and View Controls */}
        <div className="flex gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex gap-2 bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded transition-colors ${
                viewMode === "grid" ? "bg-slate-700 text-blue-400" : "text-slate-400 hover:text-slate-300"
              }`}
              title="Grid view"
            >
              <LayoutGrid size={20} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded transition-colors ${
                viewMode === "list" ? "bg-slate-700 text-blue-400" : "text-slate-400 hover:text-slate-300"
              }`}
              title="List view"
            >
              <List size={20} />
            </button>
          </div>
        </div>

        {/* New Document Dialog */}
        {showNewDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-900 rounded-lg p-6 w-96 border border-slate-700 shadow-xl">
              <h2 className="text-xl font-semibold text-slate-100 mb-4">Create New Document</h2>
              <input
                type="text"
                placeholder="Document name"
                value={newDocName}
                onChange={(e) => setNewDocName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-slate-100 placeholder-slate-500 mb-4 focus:outline-none focus:border-blue-500 transition-colors"
                autoFocus
              />
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">Orientation</label>
                <select
                  value={newDocOrientation}
                  onChange={(e) => setNewDocOrientation(e.target.value as "portrait" | "landscape")}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCreateDocument}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowNewDialog(false)}
                  className="flex-1 px-4 py-2 bg-slate-800 text-slate-300 rounded-md hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="text-center text-slate-400 py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
            <p>Loading documents...</p>
          </div>
        ) : allDocuments.length === 0 ? (
          <div className="text-center text-slate-400 py-12">
            <p className="mb-4">No documents yet. Create one to get started!</p>
            <button
              onClick={() => setShowNewDialog(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={18} />
              Create First Document
            </button>
          </div>
        ) : (
          <>
            {/* Recent Documents Section */}
            {recentDocuments.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center gap-2 mb-4">
                  <Clock size={20} className="text-blue-400" />
                  <h2 className="text-xl font-semibold text-slate-100">Recent</h2>
                </div>
                <div
                  className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-3"}
                >
                  {recentDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      onSelect={onSelectDocument}
                      onDelete={handleDeleteDocument}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* All Documents Section */}
            <div>
              <h2 className="text-xl font-semibold text-slate-100 mb-4">All Documents</h2>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {allDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      onSelect={onSelectDocument}
                      onDelete={handleDeleteDocument}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {allDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      onSelect={onSelectDocument}
                      onDelete={handleDeleteDocument}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

interface DocumentCardProps {
  doc: Document
  onSelect: (doc: Document) => void
  onDelete: (id: string) => void
  viewMode: "grid" | "list"
}

function DocumentCard({ doc, onSelect, onDelete, viewMode }: DocumentCardProps) {
  if (viewMode === "list") {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors flex items-center justify-between group">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-100">{doc.name}</h3>
          <p className="text-sm text-slate-400 mt-1">
            {doc.orientation} • {doc.slides?.length || 1} slides
          </p>
        </div>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onSelect(doc)}
            className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
          >
            <Edit2 size={16} />
            Edit
          </button>
          <button
            onClick={() => onDelete(doc.id)}
            className="px-3 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden hover:border-slate-600 transition-colors group">
      {/* Document Preview */}
      <div className="w-full h-40 bg-linear-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border-b border-slate-700">
        <div className="text-center">
          <div className="text-4xl font-bold text-slate-400 mb-2">{doc.slides?.length || 1}</div>
          <div className="text-sm text-slate-400">slides</div>
        </div>
      </div>

      {/* Document Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-slate-100 truncate">{doc.name}</h3>
        <p className="text-sm text-slate-400 mt-1">
          {doc.orientation} • {doc.slides?.length || 1} slides
        </p>

        {/* Actions */}
        <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onSelect(doc)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
          >
            <Edit2 size={16} />
            Edit
          </button>
          <button
            onClick={() => onDelete(doc.id)}
            className="px-3 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
