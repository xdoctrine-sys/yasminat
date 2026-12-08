import { model } from "@medusajs/framework/utils"

// Image-capable models synced from a provider's catalogue.
export const AiModel = model.define("ai_model", {
  id: model.id({ prefix: "aimod" }).primaryKey(),
  provider: model.text(),
  model_id: model.text(),
  name: model.text(),
  description: model.text().nullable(),
  input_modalities: model.json().nullable(),
  output_modalities: model.json().nullable(),
  pricing: model.json().nullable(),
  est_usd_per_image: model.float().nullable(),
  available: model.boolean().default(true),
  synced_at: model.dateTime(),
}).indexes([{ on: ["provider", "model_id"], unique: true }])
