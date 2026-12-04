import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects", "/projects/", "/api/media/"],
        disallow: [
          "/admin",
          "/admin/",
          "/api/auth/",
          "/api/messages/",
          "/api/projects/",
          "/api/profile/",
          "/api/guestbook/",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
