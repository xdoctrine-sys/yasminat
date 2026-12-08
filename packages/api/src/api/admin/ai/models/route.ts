import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { AI_RENDER_MODULE, AiRenderModuleService } from "../../../../modules/ai-render"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const q = req.query as Record<string, string | undefined>
  const where: Record<string, unknown> = { available: true }
  if (q.provider) where.provider = q.provider
  const models = await svc.listAiModels(where, { take: 2000, order: { provider: "ASC", model_id: "ASC" } })
  res.json({ models })
}
