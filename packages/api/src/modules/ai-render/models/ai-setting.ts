import { model } from "@medusajs/framework/utils"

// One row (id "default"): which provider + model every AI feature uses.
// API keys never live here; they come from env vars (see providers/index.ts).
export const AiSetting = model.define("ai_setting", {
  id: model.text().primaryKey(),
  enabled: model.boolean().default(false),
  provider: model.text().default("openrouter"),
  model: model.text().nullable(),
  resolution: model.text().default("1K"),
  daily_budget_usd: model.float().default(5),
})
