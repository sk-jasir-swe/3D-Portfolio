import type { MetadataRoute } from "next";
import { getProfile, listProjects } from "@/lib/store";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

function safeDate(iso?: string): Date {
  if (!iso) return new Date();
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [profile, projects] = await Promise.all([
    getProfile(),
    listProjects({ includeDrafts: false }),
  ]);

  const latestTimestamp = [
    profile.updatedAt,
    ...projects.map((p) => p.updatedAt),
  ]
    .filter(Boolean)
    .sort()
    .pop();

  const latestDate = safeDate(latestTimestamp);

  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => {
    const projectImages = [
      project.coverImage,
      ...(project.galleryImages ?? []),
    ]
      .filter((img): img is string => Boolean(img && img.trim()))
      .map((img) => absoluteUrl(img))
      .filter((img) => !img.includes("&"));

    return {
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: safeDate(project.updatedAt || project.createdAt),
      changeFrequency: "monthly",
      priority: project.featured ? 0.85 : 0.8,
      ...(projectImages.length > 0 ? { images: projectImages.slice(0, 6) } : {}),
    };
  });

  return [
    {
      url: SITE_URL,
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [absoluteUrl("/opengraph-image")],
    },
    {
      url: absoluteUrl("/projects"),
      lastModified: latestDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...projectEntries,
  ];
}
