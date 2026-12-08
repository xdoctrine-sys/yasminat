import { model } from "@medusajs/framework/utils"
import { AiRenderItem } from "./ai-render-item"

export const RENDER_RECIPES = ["pot_fusion", "studio"] as const
export const RENDER_STATUSES = ["queued", "running", "done", "failed"] as const
export const RENDER_VISIBILITIES = ["private", "pending", "public", "rejected"] as const

// One generated image. Shared by the plant+pot fusion and Nabat Studio.
export const AiRender = model.define("ai_render", {
  id: model.id({ prefix: "airnd" }).primaryKey(),
  recipe: model.enum([...RENDER_RECIPES]),
  cache_key: model.text(),
  status: model.enum([...RENDER_STATUSES]).default("queued"),
  visibility: model.enum([...RENDER_VISIBILITIES]).default("private"),
  owner_customer_id: model.text().nullable(),
  consent_at: model.dateTime().nullable(),
  scene_file_key: model.text().nullable(),
  placement: model.json().nullable(),
  file_key: model.text().nullable(),
  file_url: model.text().nullable(),
  provider: model.text(),
  model: model.text(),
  prompt_version: model.text(),
  cost_usd: model.float().nullable(),
  attempts: model.number().default(0),
  error: model.text().nullable(),
  items: model.hasMany(() => AiRenderItem, { mappedBy: "render" }),
})
  // One live render per cache key; a failed one does not block a retry.
  .indexes([{ on: ["cache_key"], unique: true, where: "status != 'failed' AND deleted_at IS NULL" }])
