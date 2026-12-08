import { googleProvider } from "./google"
import { openAiProvider } from "./openai"
import { openRouterProvider } from "./openrouter"
import type { ImageProvider, ProviderId } from "./types"

export * from "./types"

export const PROVIDERS: Record<ProviderId, ImageProvider> = {
  openrouter: openRouterProvider,
  google: googleProvider,
  openai: openAiProvider,
}

export const getProvider = (id: string): ImageProvider => {
  const p = PROVIDERS[id as ProviderId]
  if (!p) throw new Error(`Unknown AI provider: ${id}`)
  return p
}

export const describeProviders = () =>
  Object.values(PROVIDERS).map((p) => ({ id: p.id, label: p.label, env_key: p.envKey, configured: p.isConfigured() }))
