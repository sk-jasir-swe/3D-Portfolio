import React from "react";
import { getProfile, listGuestbook, listProjects } from "@/lib/store";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, profile, guestbook] = await Promise.all([
    listProjects({ includeDrafts: false }),
    getProfile(),
    listGuestbook({ includePending: false }),
  ]);

  return (
    <PortfolioShell
      initialProjects={projects}
      initialProfile={profile}
      initialGuestbook={guestbook}
    />
  );
}
