import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { uploadFilesWorkflow } from "@medusajs/medusa/core-flows"
import { AI_RENDER_MODULE, AiRenderModuleService, getProvider, PROMPT_VERSIONS, potFusionPrompt, renderCacheKey } from "../modules/ai-render"

const extFor = (mime: string) => (mime.includes("jpeg") ? "jpg" : mime.includes("webp") ? "webp" : "png")

/** Throws unless AI images are enabled, a model is picked, the key is set and today's budget is not spent. */
export async function assertCanGenerate(svc: AiRenderModuleService) {
  const s = await svc.getSettings()
  if (!s.enabled) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "AI images are disabled in the admin settings")
  if (!s.model) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "No AI model selected")
  const provider = getProvider(s.provider)
  if (!provider.isConfigured()) throw new MedusaError(MedusaError.Types.NOT_ALLOWED, `${provider.envKey} is not set`)
  if ((await svc.spentTodayUsd()) >= s.daily_budget_usd) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "Daily AI budget reached")
  }
  return { settings: s, provider }
}

/**
 * Plant + pot fusion for one pot choice of a product. Reuses the cached render when the same
 * plant photo, pot photo, prompt version and model were already rendered (unless it failed).
 * New base renders start as "pending" so an admin approves them before customers see them.
 */
export async function generatePotFusion(
  container: MedusaContainer,
  input: { product_id: string; option_value: string; force?: boolean }
) {
  const svc = container.resolve<AiRenderModuleService>(AI_RENDER_MODULE)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { settings, provider } = await assertCanGenerate(svc)

  const { data: [product] } = await query.graph({
    entity: "product",
    fields: ["id", "title", "thumbnail", "metadata", "options.title", "variants.id", "variants.options.value", "variants.options.option.title"],
    filters: { id: input.product_id },
  })
  if (!product) throw new MedusaError(MedusaError.Types.NOT_FOUND, "Product not found")
  const media = ((product.metadata as any)?.option_media || {}) as Record<string, Record<string, { image?: string }>>
  const optionTitle = Object.keys(media).find((t) => media[t]?.[input.option_value]?.image)
  const potImage = optionTitle ? media[optionTitle][input.option_value].image : undefined
  if (!optionTitle || !potImage) throw new MedusaError(MedusaError.Types.INVALID_DATA, "This pot has no photo in product.metadata.option_media")
  if (!product.thumbnail) throw new MedusaError(MedusaError.Types.INVALID_DATA, "The plant has no thumbnail photo")

  const variantIds = (product.variants || [])
    .filter((v: any) => (v.options || []).some((o: any) => o.option?.title === optionTitle && o.value === input.option_value))
    .map((v: any) => v.id as string)

  const prompt_version = PROMPT_VERSIONS.pot_fusion
  const cache_key = renderCacheKey({
    recipe: "pot_fusion",
    prompt_version,
    provider: provider.id,
    model: settings.model!,
    items: [
      { product_id: product.id, image_url: product.thumbnail },
      { product_id: product.id, variant_id: `pot:${input.option_value}`, image_url: potImage },
    ],
  })

  const live = (await svc.listAiRenders({ cache_key }, { relations: ["items"] })).filter((r: any) => r.status !== "failed")
  if (live.length && !input.force) return { render: live[0], cached: true }
  if (live.length && input.force) await svc.softDeleteAiRenders(live.map((r: any) => r.id))

  const render: any = await svc.createAiRenders({
    recipe: "pot_fusion",
    cache_key,
    status: "running",
    visibility: "pending",
    provider: provider.id,
    model: settings.model!,
    prompt_version,
    attempts: 1,
    items: (variantIds.length ? variantIds : [null]).map((variant_id: string | null) => ({
      product_id: product.id,
      variant_id,
      option_value: input.option_value,
    })),
  } as any)

  try {
    const img = await provider.generate({
      model: settings.model!,
      prompt: potFusionPrompt(product.title, input.option_value),
      references: [{ url: product.thumbnail, label: "plant" }, { url: potImage, label: "pot" }],
      resolution: settings.resolution,
      aspectRatio: "1:1",
    })
    const { result } = await uploadFilesWorkflow(container).run({
      input: {
        files: [{ filename: `ai-render-${render.id}.${extFor(img.mimeType)}`, mimeType: img.mimeType, content: img.base64, access: "public" }],
      },
    })
    const [modelRow] = await svc.listAiModels({ provider: provider.id, model_id: settings.model! })
    const updated = await svc.updateAiRenders({
      id: render.id,
      status: "done",
      file_key: result[0].id,
      file_url: result[0].url,
      cost_usd: img.costUsd ?? (modelRow as any)?.est_usd_per_image ?? null,
    })
    return { render: updated, cached: false }
  } catch (e: any) {
    await svc.updateAiRenders({ id: render.id, status: "failed", error: String(e?.message || e).slice(0, 1000) })
    throw e
  }
}
