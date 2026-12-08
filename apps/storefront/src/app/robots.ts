import { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_BASE_URL || "https://yasminat.com").replace(/\/$/, "")
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/*/cart", "/*/checkout", "/*/user", "/*/login", "/*/register", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
  }
}
