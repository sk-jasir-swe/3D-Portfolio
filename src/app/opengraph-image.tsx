import { getProfile, listProjects } from "@/lib/store";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-cards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const alt =
  "Sk Jasir — Full-Stack Developer & Interactive 3D Engineer Portfolio";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [profile, projects] = await Promise.all([
    getProfile(),
    listProjects({ includeDrafts: false }),
  ]);

  return renderPortfolioOgCard(profile, projects.length);
}
