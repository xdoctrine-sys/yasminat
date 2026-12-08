import { ImageProvider, ProviderError, RemoteImageModel, fetchAsBase64 } from "./types"

const BASE = "https://openrouter.ai/api/v1"
// A 1K image is ~1,120 output image tokens on Gemini image models.
const TOKENS_PER_1K_IMAGE = 1120

const headers = () => ({
  Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
  "Content-Type": "application/json",
  "HTTP-Referer": process.env.STORE_URL || "https://yasminat.com",
  "X-Title": "Yasminat",
})

export const openRouterProvider: ImageProvider = {
  id: "openrouter",
  label: "OpenRouter",
  envKey: "OPENROUTER_API_KEY",
  isConfigured: () => !!process.env.OPENROUTER_API_KEY,

  // The catalogue is public, so syncing works before any key is added.
  async listModels() {
    const res = await fetch(`${BASE}/models?output_modalities=image`)
    if (!res.ok) throw new ProviderError("openrouter", `model list failed (${res.status})`, res.status)
    const body = (await res.json()) as { data?: any[] }
    return (body.data || [])
      .filter((m) => (m.architecture?.output_modalities || []).includes("image"))
      .map((m): RemoteImageModel => {
        const perToken = Number(m.pricing?.image_output)
        return {
          model_id: m.id,
          name: m.name || m.id,
          description: m.description || null,
          input_modalities: m.architecture?.input_modalities || null,
          output_modalities: m.architecture?.output_modalities || null,
          pricing: m.pricing || null,
          est_usd_per_image: Number.isFinite(perToken) && perToken > 0 ? +(perToken * TOKENS_PER_1K_IMAGE).toFixed(4) : null,
        }
      })
  },

  async generate({ model, prompt, references, aspectRatio, resolution }) {
    if (!this.isConfigured()) throw new ProviderError("openrouter", "OPENROUTER_API_KEY is not set")
    const input_references = await Promise.all(
      references.map(async (r) => {
        const { mimeType, base64 } = await fetchAsBase64(r.url)
        return { type: "image_url", image_url: { url: `data:${mimeType};base64,${base64}` } }
      })
    )
    const res = await fetch(`${BASE}/images`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        model,
        prompt,
        input_references,
        n: 1,
        resolution: resolution || "1K",
        aspect_ratio: aspectRatio || "1:1",
      }),
    })
    const text = await res.text()
    if (!res.ok) throw new ProviderError("openrouter", `generation failed (${res.status}): ${text.slice(0, 300)}`, res.status)
    const body = JSON.parse(text)
    const img = body?.data?.[0]
    if (!img?.b64_json) throw new ProviderError("openrouter", "no image in response")
    return { mimeType: img.media_type || "image/png", base64: img.b64_json, costUsd: body?.usage?.cost ?? null }
  },
}
