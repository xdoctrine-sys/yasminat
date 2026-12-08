import { Module } from "@medusajs/framework/utils"
import AiRenderModuleService from "./service"

export const AI_RENDER_MODULE = "aiRender"
export { AiRenderModuleService }
export * from "./service"
export { PROMPT_VERSIONS, potFusionPrompt } from "./prompts"
export { describeProviders, getProvider, PROVIDERS } from "./providers"

export default Module(AI_RENDER_MODULE, { service: AiRenderModuleService })
