import { ImageProvider, ProviderError, fetchAsBase64 } from "./types"

const BASE = "https://generativelanguage.googleapis.com/v1beta"
const key = () => process.env.GOOGLE_AI_API_KEY || ""

export const googleProvider: ImageProvider = {
  id: "google",
  label: "Google AI Studio (Gemini)",
  envKey: "GOOGLE_AI_API_KEY",
  isConfigured: () => !!key(),

  async listModels() {
    if (!key()) throw new ProviderError("google", "GOOGLE_AI_API_KEY is not set")
    const res = await fetch(`${BASE}/models?pageSize=1000`, { headers: { "x-goog-api-key": key() } })
    if (!res.ok) throw new ProviderError("google", `model list failed (${res.status})`, res.status)
    const body = (await res.json()) as { models?: any[] }
    return (body.models || [])
      .filter((m) => /image/i.test(m.name) && (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => ({
        model_id: String(m.name).replace(/^models\//, ""),
        name: m.displayName || m.name,
        description: m.description || null,
        input_modalities: ["text", "image"],
        output_modalities: ["image", "text"],
        pricing: null,
        est_usd_per_image: null,
      }))
  },

  async generate({ model, prompt, references, aspectRatio, resolution }) {
    if (!key()) throw new ProviderError("google", "GOOGLE_AI_API_KEY is not set")
    const parts: any[] = [{ text: prompt }]
    for (const r of references) {
      const { mimeType, base64 } = await fetchAsBase64(r.url)
      parts.push({ inline_data: { mime_type: mimeType, data: base64 } })
    }
    const res = await fetch(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key(), "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseModalities: ["IMAGE"],
          imageConfig: { aspectRatio: aspectRatio || "1:1", ...(/gemini-2/.test(model) ? {} : { imageSize: resolution || "1K" }) },
        },
      }),
    })
    const text = await res.text()
    if (!res.ok) throw new ProviderError("google", `generation failed (${res.status}): ${text.slice(0, 300)}`, res.status)
    const body = JSON.parse(text)
    const out = (body?.candidates?.[0]?.content?.parts || []).find((p: any) => p.inlineData || p.inline_data)
    const data = out?.inlineData || out?.inline_data
    if (!data?.data) throw new ProviderError("google", "no image in response")
    return { mimeType: data.mimeType || data.mime_type || "image/png", base64: data.data, costUsd: null }
  },
}
