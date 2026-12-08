import { ImageProvider, ProviderError, fetchAsBase64 } from "./types"

const BASE = "https://api.openai.com/v1"
const key = () => process.env.OPENAI_API_KEY || ""

export const openAiProvider: ImageProvider = {
  id: "openai",
  label: "OpenAI",
  envKey: "OPENAI_API_KEY",
  isConfigured: () => !!key(),

  async listModels() {
    if (!key()) throw new ProviderError("openai", "OPENAI_API_KEY is not set")
    const res = await fetch(`${BASE}/models`, { headers: { Authorization: `Bearer ${key()}` } })
    if (!res.ok) throw new ProviderError("openai", `model list failed (${res.status})`, res.status)
    const body = (await res.json()) as { data?: any[] }
    return (body.data || [])
      .filter((m) => /^gpt-image/.test(m.id))
      .map((m) => ({
        model_id: m.id,
        name: m.id,
        input_modalities: ["text", "image"],
        output_modalities: ["image"],
        pricing: null,
        est_usd_per_image: null,
      }))
  },

  // Uses the edits endpoint so the plant and pot photos are passed as references.
  async generate({ model, prompt, references }) {
    if (!key()) throw new ProviderError("openai", "OPENAI_API_KEY is not set")
    const form = new FormData()
    form.append("model", model)
    form.append("prompt", prompt)
    form.append("n", "1")
    form.append("size", "1024x1024")
    for (const [i, r] of references.entries()) {
      const { mimeType, base64 } = await fetchAsBase64(r.url)
      form.append("image[]", new Blob([Buffer.from(base64, "base64")], { type: mimeType }), `ref-${i}.png`)
    }
    const res = await fetch(`${BASE}/images/edits`, { method: "POST", headers: { Authorization: `Bearer ${key()}` }, body: form })
    const text = await res.text()
    if (!res.ok) throw new ProviderError("openai", `generation failed (${res.status}): ${text.slice(0, 300)}`, res.status)
    const img = JSON.parse(text)?.data?.[0]
    if (!img?.b64_json) throw new ProviderError("openai", "no image in response")
    return { mimeType: "image/png", base64: img.b64_json, costUsd: null }
  },
}
