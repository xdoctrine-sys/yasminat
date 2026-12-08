import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { AI_RENDER_MODULE, AiRenderModuleService } from "../../../../../modules/ai-render"

// POST { visibility: "public" | "rejected" | "pending" | "private" } — admin approval queue.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const visibility = String(((req.body || {}) as any).visibility || "")
  if (!["public", "rejected", "pending", "private"].includes(visibility)) return res.status(400).json({ message: "invalid visibility" })
  const render: any = await svc.retrieveAiRender(req.params.id)
  if (visibility === "public" && render.status !== "done") return res.status(400).json({ message: "only finished renders can be published" })
  res.json({ render: await svc.updateAiRenders({ id: render.id, visibility: visibility as any }) })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const svc = req.scope.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  await svc.softDeleteAiRenders([req.params.id])
  res.json({ id: req.params.id, deleted: true })
}
