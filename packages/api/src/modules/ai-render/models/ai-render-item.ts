import { model } from "@medusajs/framework/utils"
import { AiRender } from "./ai-render"

// A Yasminat item shown in a render (1 for a pot fusion, several in Studio).
// A pot's gallery = public renders that have an item with that variant_id.
export const AiRenderItem = model.define("ai_render_item", {
  id: model.id({ prefix: "airit" }).primaryKey(),
  product_id: model.text(),
  variant_id: model.text().nullable(),
  option_value: model.text().nullable(),
  position: model.number().default(0),
  render: model.belongsTo(() => AiRender, { mappedBy: "items" }),
}).indexes([{ on: ["variant_id"] }, { on: ["product_id"] }])
