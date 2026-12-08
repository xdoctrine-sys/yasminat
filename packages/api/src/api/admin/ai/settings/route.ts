import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { AI_RENDER_MODULE, AiRenderModuleService, describeProviders, RESOLUTIONS } from "../../../../modules/ai-render"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  res.json({
    settings: await svc.getSettings(),
    providers: describeProviders(),
    resolutions: RESOLUTIONS,
    spent_today_usd: await svc.spentTodayUsd(),
  })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const b = (req.body || {}) as Record<string, unknown>
  const input: Record<string, unknown> = {}
  if (typeof b.enabled === "boolean") input.enabled = b.enabled
  if (typeof b.provider === "string") input.provider = b.provider
  if (b.model === null || typeof b.model === "string") input.model = b.model || null
  if (typeof b.resolution === "string") input.resolution = b.resolution
  if (b.daily_budget_usd !== undefined) input.daily_budget_usd = Number(b.daily_budget_usd)
  res.json({ settings: await svc.saveSettings(input as any) })
}
