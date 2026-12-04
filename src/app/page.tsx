import React from "react";
import type { Metadata } from "next";
import {
  getCachedApprovedGuestbook,
  getCachedProfile,
  getCachedPublishedProjects,
} from "@/lib/public-data";
import {
  buildHomeJsonLd,
  buildPortfolioKeywords,
  extractTwitterHandle,
  serializeJsonLd,
  SITE_URL,
} from "@/lib/seo";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const [profile, projects] = await Promise.all([
    getCachedProfile(),
    getCachedPublishedProjects(),
  ]);

  const title = `${profile.name} — ${profile.role} Portfolio | Software & 3D Web Engineer`;
  const tagline = (profile.tagline || profile.bio || "").trim();
  const baseIntro = `Official portfolio of ${profile.name} (skjasirswe) — ${profile.role}.`;
  const description = tagline
    ? `${baseIntro} ${tagline}`.slice(0, 165)
    : `${baseIntro} Building production Next.js, TypeScript, MongoDB applications and interactive Three.js WebGL experiences.`;
  const keywords = buildPortfolioKeywords(profile, projects);
  const twitterHandle = extractTwitterHandle(profile.xUrl);

  return {
    title: {
      absolute: title,
    },
    description,
    keywords,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      siteName: `${profile.name} Portfolio`,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(twitterHandle ? { creator: twitterHandle } : {}),
    },
  };
}

export default async function HomePage() {
  const [projects, profile, guestbook] = await Promise.all([
    getCachedPublishedProjects(),
    getCachedProfile(),
    getCachedApprovedGuestbook(),
  ]);

  const jsonLd = buildHomeJsonLd(profile, projects);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <PortfolioShell
        initialProjects={projects}
        initialProfile={profile}
        initialGuestbook={guestbook}
      />
    </>
  );
}
