export type ProviderId = "openrouter" | "google" | "openai"

export type RemoteImageModel = {
  model_id: string
  name: string
  description?: string | null
  input_modalities?: string[] | null
  output_modalities?: string[] | null
  pricing?: Record<string, unknown> | null
  /** Rough price of one 1K image in USD, when the provider publishes enough to tell. */
  est_usd_per_image?: number | null
}

export type ReferenceImage = { url: string; label?: string }

export type GenerateInput = {
  model: string
  prompt: string
  references: ReferenceImage[]
  aspectRatio?: string
  resolution?: string
}

export type GeneratedImage = { mimeType: string; base64: string; costUsd?: number | null }

export interface ImageProvider {
  id: ProviderId
  label: string
  /** Env var holding the API key. Keys are never stored in the database. */
  envKey: string
  isConfigured(): boolean
  listModels(): Promise<RemoteImageModel[]>
  generate(input: GenerateInput): Promise<GeneratedImage>
}

export class ProviderError extends Error {
  constructor(public provider: ProviderId, message: string, public status?: number) {
    super(`[${provider}] ${message}`)
  }
}

/** Downloads an image and returns it as base64 + mime type (for providers that need inline bytes). */
export async function fetchAsBase64(url: string): Promise<{ mimeType: string; base64: string }> {
  if (url.startsWith("data:")) {
    const m = /^data:([^;]+);base64,(.*)$/s.exec(url)
    if (!m) throw new Error("Invalid data URL")
    return { mimeType: m[1], base64: m[2] }
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Could not download reference image (${res.status}): ${url}`)
  const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/png"
  return { mimeType, base64: Buffer.from(await res.arrayBuffer()).toString("base64") }
}
