import { getProfile, getProjectBySlug, listProjects } from "@/lib/store";
import {
  OG_IMAGE_SIZE,
  renderPortfolioOgCard,
  renderProjectOgCard,
} from "@/lib/og-cards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt = "Engineering Case Study — Sk Jasir Portfolio";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [profile, project] = await Promise.all([
    getProfile(),
    getProjectBySlug(slug, { includeDrafts: false }),
  ]);

  if (!project) {
    const projects = await listProjects({ includeDrafts: false });
    return renderPortfolioOgCard(profile, projects.length);
  }

  return renderProjectOgCard(profile, project);
}
