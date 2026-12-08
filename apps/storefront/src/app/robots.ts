import { MetadataRoute } from "next"

// OpenAI's crawlers are blocked entirely (ben, 2026-12-08): training (GPTBot),
// ChatGPT search (OAI-SearchBot) and pages opened on a ChatGPT user's request (ChatGPT-User).
const BLOCKED_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User"]

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_BASE_URL || "https://yasminat.com").replace(/\/$/, "")
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/*/cart", "/*/checkout", "/*/user", "/*/login", "/*/register", "/api/"] },
      { userAgent: BLOCKED_BOTS, disallow: "/" },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
