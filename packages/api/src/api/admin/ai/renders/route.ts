import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { generatePotFusion } from "../../../../lib/ai-render"
import { AI_RENDER_MODULE, AiRenderModuleService } from "../../../../modules/ai-render"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const q = req.query as Record<string, string | undefined>
  const where: Record<string, unknown> = {}
  if (q.visibility) where.visibility = q.visibility
  if (q.status) where.status = q.status
  const limit = Math.min(200, Number(q.limit) || 50)
  const offset = Number(q.offset) || 0
  const [renders, count] = await svc.listAndCountAiRenders(where, { relations: ["items"], order: { created_at: "DESC" }, take: limit, skip: offset })
  res.json({ renders, count, limit, offset })
}

// POST { product_id, option_value, force? } — plant + pot fusion, generated only from the admin.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const b = (req.body || {}) as any
  if (!b.product_id || !b.option_value) return res.status(400).json({ message: "product_id and option_value are required" })
  res.json(await generatePotFusion(req.scope, { product_id: String(b.product_id), option_value: String(b.option_value), force: b.force === true }))
}
