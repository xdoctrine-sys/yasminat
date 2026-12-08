import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { AI_RENDER_MODULE, AiRenderModuleService } from "../../../../../modules/ai-render"

// POST { provider: "openrouter" } — refreshes that provider's image-model list.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const provider = String(((req.body || {}) as any).provider || "openrouter")
  try {
    res.json(await svc.syncModels(provider))
  } catch (e: any) {
    // Provider unreachable or key missing: say so instead of a generic 500.
    res.status(502).json({ message: String(e?.message || e).slice(0, 300) })
  }
}
