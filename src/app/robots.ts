import type { MetadataRoute } from "next";
import { IS_INDEXABLE_ENV, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!IS_INDEXABLE_ENV) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/account",
          "/account/",
          "/cart",
          "/basket",
          "/checkout",
          "/auth/",
          "/join",
          "/play",
          "/design",
          "/*?*sort=",
          "/*?*filter=",
          "/*?*category=",
          "/*?*utm_",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
