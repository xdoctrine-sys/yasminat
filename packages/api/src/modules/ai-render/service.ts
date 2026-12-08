import { MedusaError, MedusaService } from "@medusajs/framework/utils"
import { createHash } from "crypto"
import { AiModel, AiRender, AiRenderItem, AiSetting } from "./models"
import { getProvider, type RemoteImageModel } from "./providers"

export const SETTINGS_ID = "default"
export const RESOLUTIONS = ["1K", "2K", "4K"] as const

export type AiSettingsDTO = {
  id: string
  enabled: boolean
  provider: string
  model: string | null
  resolution: string
  daily_budget_usd: number
}

export type CacheKeyInput = {
  recipe: string
  prompt_version: string
  provider: string
  model: string
  items: { variant_id?: string | null; product_id: string; image_url: string }[]
  scene_hash?: string | null
  placement?: unknown
}

/** Same inputs => same key, so a plant+pot render is generated once and reused by everyone. */
export function renderCacheKey(i: CacheKeyInput): string {
  const items = [...i.items]
    .map((x) => [x.product_id, x.variant_id || "", x.image_url])
    .sort((a, b) => a.join("|").localeCompare(b.join("|")))
  return createHash("sha256")
    .update(JSON.stringify([i.recipe, i.prompt_version, i.provider, i.model, items, i.scene_hash || null, i.placement ?? null]))
    .digest("hex")
}

class AiRenderModuleService extends MedusaService({ AiSetting, AiModel, AiRender, AiRenderItem }) {
  async getSettings(): Promise<AiSettingsDTO> {
    const [row] = await this.listAiSettings({ id: SETTINGS_ID })
    if (row) return row as unknown as AiSettingsDTO
    return (await this.createAiSettings({ id: SETTINGS_ID })) as unknown as AiSettingsDTO
  }

  async saveSettings(input: Partial<Omit<AiSettingsDTO, "id">>): Promise<AiSettingsDTO> {
    const current = await this.getSettings()
    const next = { ...current, ...input }
    getProvider(next.provider)
    if (next.resolution && !RESOLUTIONS.includes(next.resolution as any)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, `resolution must be one of ${RESOLUTIONS.join(", ")}`)
    }
    if (next.model) {
      const [m] = await this.listAiModels({ provider: next.provider, model_id: next.model, available: true })
      if (!m) throw new MedusaError(MedusaError.Types.INVALID_DATA, `Model ${next.model} is not in the synced ${next.provider} list`)
    }
    if (next.enabled) {
      if (!next.model) throw new MedusaError(MedusaError.Types.INVALID_DATA, "Pick a model before enabling AI images")
      if (!getProvider(next.provider).isConfigured()) {
        throw new MedusaError(MedusaError.Types.INVALID_DATA, `${getProvider(next.provider).envKey} is not set on the server`)
      }
    }
    if (typeof next.daily_budget_usd !== "number" || next.daily_budget_usd < 0) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "daily_budget_usd must be a positive number")
    }
    const { id: _id, ...data } = next as any
    return (await this.updateAiSettings({ id: SETTINGS_ID, ...pick(data) })) as unknown as AiSettingsDTO
  }

  /** Replaces the stored model list of one provider with its live catalogue. */
  async syncModels(providerId: string): Promise<{ provider: string; count: number }> {
    const provider = getProvider(providerId)
    const remote: RemoteImageModel[] = await provider.listModels()
    const now = new Date()
    const existing = await this.listAiModels({ provider: provider.id }, { take: 5000 })
    const byId = new Map(existing.map((m: any) => [m.model_id, m]))
    const seen = new Set<string>()
    for (const r of remote) {
      seen.add(r.model_id)
      const data = { ...r, provider: provider.id, available: true, synced_at: now } as any
      const prev = byId.get(r.model_id) as any
      if (prev) await this.updateAiModels({ id: prev.id, ...data })
      else await this.createAiModels(data)
    }
    const gone = existing.filter((m: any) => !seen.has(m.model_id) && m.available)
    if (gone.length) await this.updateAiModels(gone.map((m: any) => ({ id: m.id, available: false })))
    return { provider: provider.id, count: remote.length }
  }

  /** Sum of today's spend (UTC), used by the daily budget guard. */
  async spentTodayUsd(): Promise<number> {
    const start = new Date()
    start.setUTCHours(0, 0, 0, 0)
    const rows = await this.listAiRenders({ created_at: { $gte: start } } as any, { take: 10000, select: ["cost_usd"] })
    return rows.reduce((s: number, r: any) => s + (Number(r.cost_usd) || 0), 0)
  }
}

const pick = (d: any) => {
  const out: any = {}
  for (const k of ["enabled", "provider", "model", "resolution", "daily_budget_usd"]) if (k in d) out[k] = d[k]
  return out
}

export default AiRenderModuleService
