import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/today",
        "/words",
        "/cards",
        "/week",
        "/calendar",
        "/kept",
        "/refused",
        "/export",
        "/guide",
        "/notices",
        "/profile",
        "/settings",
        "/api/",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
