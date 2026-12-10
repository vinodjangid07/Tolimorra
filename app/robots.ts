import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/dashboard", "/privacy", "/terms"],
        disallow: ["/auth/", "/dashboard/profile"],
      },
    ],
    sitemap: "https://tolimorra.vinodjangid.site/sitemap.xml",
  };
}
