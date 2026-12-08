// Bump a version whenever its prompt changes: it is part of the cache key, so old renders stop being served.
export const PROMPT_VERSIONS = { pot_fusion: "pot-fusion-v1", studio: "studio-v1" } as const

export const potFusionPrompt = (plantName: string, potName: string) =>
  [
    `Photorealistic product photo: the plant "${plantName}" from the first reference image, planted in the pot "${potName}" from the second reference image.`,
    "Keep the pot's exact shape, colour, finish and proportions, and the plant's exact species, leaves and size.",
    "Remove the plant's original pot. Soil surface covered neatly. Soft daylight, a calm light interior background, the whole plant and pot in frame.",
    "No text, no logos, no watermarks, no people.",
  ].join(" ")
