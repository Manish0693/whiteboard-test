import { createBrowserClient } from "@supabase/ssr"

const getEnvVar = (key: string): string => {
  try {
    return (import.meta.env as any)?.[key] || ""
  } catch {
    return ""
  }
}

const supabaseUrl =
  getEnvVar("VITE_SUPABASE_URL") || getEnvVar("NEXT_PUBLIC_SUPABASE_URL") || process.env.NEXT_PUBLIC_SUPABASE_URL || ""

const supabaseKey =
  getEnvVar("VITE_SUPABASE_ANON_KEY") ||
  getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ""

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "[v0] Supabase environment variables not configured. Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in your environment.",
  )
}

export const supabase = createBrowserClient(supabaseUrl, supabaseKey)

export async function getDocuments() {
  try {
    const { data, error } = await supabase.from("documents").select("*").order("updated_at", { ascending: false })

    if (error) {
      console.error("[v0] Error fetching documents:", error)
      throw error
    }
    return data || []
  } catch (error) {
    console.error("[v0] Failed to get documents:", error)
    throw error
  }
}

export async function getDocument(id: string) {
  try {
    const { data, error } = await supabase.from("documents").select("*").eq("id", id).single()

    if (error) {
      console.error("[v0] Error fetching document:", error)
      throw error
    }
    return data
  } catch (error) {
    console.error("[v0] Failed to get document:", error)
    throw error
  }
}

export async function createDocument(name: string, orientation: "portrait" | "landscape") {
  try {
    const { data, error } = await supabase
      .from("documents")
      .insert([
        {
          name,
          orientation,
          slides: [{ id: "1", objects: [] }],
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("[v0] Error creating document:", error)
      throw error
    }
    return data
  } catch (error) {
    console.error("[v0] Failed to create document:", error)
    throw error
  }
}

export async function updateDocument(id: string, updates: any) {
  try {
    const { data, error } = await supabase.from("documents").update(updates).eq("id", id).select().single()

    if (error) {
      console.error("[v0] Error updating document:", error)
      throw error
    }
    return data
  } catch (error) {
    console.error("[v0] Failed to update document:", error)
    throw error
  }
}

export async function deleteDocument(id: string) {
  try {
    const { error } = await supabase.from("documents").delete().eq("id", id)

    if (error) {
      console.error("[v0] Error deleting document:", error)
      throw error
    }
  } catch (error) {
    console.error("[v0] Failed to delete document:", error)
    throw error
  }
}

export async function saveDocument(id: string, slides: any[]) {
  return updateDocument(id, { slides, updated_at: new Date().toISOString() })
}
