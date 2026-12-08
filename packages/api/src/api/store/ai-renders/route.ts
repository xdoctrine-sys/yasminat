import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { AI_RENDER_MODULE, AiRenderModuleService } from "../../../modules/ai-render"

// GET ?product_id=…[&variant_id=…] — public, approved renders (a pot's gallery). Read-only:
// customers never trigger a base generation.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const q = req.query as Record<string, string | undefined>
  if (!q.product_id && !q.variant_id) return res.status(400).json({ message: "product_id or variant_id is required" })
  const itemWhere: Record<string, unknown> = {}
  if (q.product_id) itemWhere.product_id = q.product_id
  if (q.variant_id) itemWhere.variant_id = q.variant_id
  const items = await svc.listAiRenderItems(itemWhere, { take: 500, select: ["id", "render_id"] as any })
  const ids = [...new Set(items.map((i: any) => i.render_id).filter(Boolean))]
  const renders = ids.length
    ? await svc.listAiRenders({ id: ids, status: "done", visibility: "public" }, { relations: ["items"], order: { created_at: "DESC" }, take: 100 })
    : []
  res.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  res.json({
    renders: renders.map((r: any) => ({
      id: r.id,
      recipe: r.recipe,
      image: r.file_url,
      created_at: r.created_at,
      items: (r.items || []).map((i: any) => ({ product_id: i.product_id, variant_id: i.variant_id, option_value: i.option_value })),
    })),
  })
}
