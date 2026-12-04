import type { ProfileRecord, ProjectRecord } from "@/types/portfolio";

export const DEFAULT_SITE_URL = "https://skjasirswe.vercel.app";

function normalizeSiteUrl(raw?: string): string {
  const candidate = (raw || "").trim();
  if (!candidate) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(
      candidate.startsWith("http://") || candidate.startsWith("https://")
        ? candidate
        : `https://${candidate}`
    );
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export function absoluteUrl(pathname = "/"): string {
  if (!pathname) return SITE_URL;
  if (/^https?:\/\//i.test(pathname)) return pathname;
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${cleanPath}`;
}

export function isValidHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function extractTwitterHandle(xUrl?: string): string | undefined {
  if (!xUrl) return undefined;
  try {
    const parsed = new URL(xUrl.trim());
    if (
      parsed.hostname.includes("x.com") ||
      parsed.hostname.includes("twitter.com")
    ) {
      const handle = parsed.pathname.split("/").filter(Boolean)[0];
      if (handle) return `@${handle.replace(/^@/, "")}`;
    }
  } catch {
    // ignore malformed URL
  }
  return undefined;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildPortfolioKeywords(
  profile: ProfileRecord,
  projects: ProjectRecord[]
): string[] {
  const baseKeywords = [
    profile.name,
    "Sk Jasir",
    "Sk Jasir portfolio",
    "Sk Jasir website",
    "Sk Jasir developer",
    "Sk Jasir software engineer",
    "Sk Jasir projects",
    "skjasirswe",
    `${profile.name} portfolio`,
    `${profile.name} software engineer`,
    `${profile.name} full-stack developer`,
    profile.role,
    "Full-Stack Developer",
    "Software Engineer",
    "Interactive 3D Engineer",
    "Next.js Developer",
    "React Developer",
    "TypeScript Developer",
    "MongoDB Developer",
    "Three.js Developer",
    "WebGL Developer",
    "React Three Fiber",
    "Full-Stack Web Applications",
    "Creative Developer Portfolio",
    "Remote Full-Stack Engineer",
  ];

  const skillKeywords = (profile.skills ?? []).map((s) => s.name);
  const projectTechKeywords = projects.flatMap((p) => [
    p.category,
    ...p.techStack,
  ]);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const kw of [...baseKeywords, ...skillKeywords, ...projectTechKeywords]) {
    const clean = kw.trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result.slice(0, 36);
}

function getSocialUrls(profile: ProfileRecord): string[] {
  return [profile.githubUrl, profile.linkedinUrl, profile.xUrl]
    .map((u) => (u || "").trim())
    .filter((u) => isValidHttpUrl(u));
}

function buildPersonNode(profile: ProfileRecord, projects: ProjectRecord[]) {
  const knowsAboutSet = new Set<string>([
    "Full-Stack Web Development",
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "MongoDB",
    "Three.js",
    "WebGL",
    "Software Architecture",
    "REST APIs",
    "Tailwind CSS",
    ...(profile.skills ?? []).map((s) => s.name),
    ...projects.flatMap((p) => p.techStack),
  ]);

  const sameAs = getSocialUrls(profile);
  const currentExp = profile.experience?.[0];

  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: profile.name,
    alternateName: Array.from(
      new Set([profile.name, "Sk Jasir", "skjasirswe", "Jasir"])
    ),
    url: SITE_URL,
    image: {
      "@type": "ImageObject",
      url: absoluteUrl("/opengraph-image"),
      width: 1200,
      height: 630,
    },
    ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
    jobTitle: profile.role || "Full-Stack Developer & Software Engineer",
    description: profile.bio || profile.tagline,
    ...(profile.location
      ? {
          homeLocation: {
            "@type": "Place",
            name: profile.location,
          },
        }
      : {}),
    ...(currentExp?.company
      ? {
          worksFor: {
            "@type": "Organization",
            name: currentExp.company,
          },
        }
      : {}),
    knowsAbout: Array.from(knowsAboutSet).filter(Boolean).slice(0, 30),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildHomeJsonLd(
  profile: ProfileRecord,
  projects: ProjectRecord[]
) {
  const person = buildPersonNode(profile, projects);

  const latestDate = [
    profile.updatedAt,
    ...projects.map((p) => p.updatedAt),
  ]
    .filter(Boolean)
    .sort()
    .pop();

  const itemListElement = projects.map((project, index) => {
    const projectUrl = absoluteUrl(`/projects/${project.slug}`);
    const imageUrl = project.coverImage
      ? absoluteUrl(project.coverImage)
      : absoluteUrl(`/projects/${project.slug}/opengraph-image`);

    return {
      "@type": "ListItem",
      position: index + 1,
      url: projectUrl,
      item: {
        "@type": isValidHttpUrl(project.repoUrl)
          ? "SoftwareSourceCode"
          : "CreativeWork",
        "@id": `${projectUrl}#project`,
        name: project.title,
        headline: project.subtitle || project.title,
        description: project.summary,
        url: projectUrl,
        image: imageUrl,
        genre: project.category,
        keywords: project.techStack.join(", "),
        dateCreated: project.createdAt,
        dateModified: project.updatedAt,
        author: { "@id": `${SITE_URL}/#person` },
        ...(isValidHttpUrl(project.repoUrl)
          ? {
              codeRepository: project.repoUrl,
              programmingLanguage: project.techStack,
            }
          : {}),
        ...(isValidHttpUrl(project.liveUrl) ? { sameAs: project.liveUrl } : {}),
      },
    };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${profile.name} — Official Portfolio`,
        alternateName: ["Sk Jasir", "Sk Jasir Portfolio", "skjasirswe"],
        description: `Official portfolio of ${profile.name} — ${profile.role}. ${profile.tagline || profile.bio}`,
        inLanguage: "en-US",
        publisher: { "@id": `${SITE_URL}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: `${profile.name} — ${profile.role} Portfolio`,
        description: profile.tagline || profile.bio,
        inLanguage: "en-US",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/#person` },
        ...(latestDate ? { dateModified: latestDate } : {}),
      },
      person,
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#projects`,
        name: `Selected Projects by ${profile.name}`,
        numberOfItems: projects.length,
        itemListElement,
      },
    ],
  };
}

export function buildProjectsArchiveJsonLd(
  profile: ProfileRecord,
  projects: ProjectRecord[]
) {
  const archiveUrl = absoluteUrl("/projects");
  const person = buildPersonNode(profile, projects);

  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "CollectionPage",
        "@id": `${archiveUrl}#webpage`,
        url: archiveUrl,
        name: `Projects & Engineering Case Studies — ${profile.name}`,
        description: `Complete portfolio of full-stack web applications, backend systems, and interactive 3D/WebGL projects built by ${profile.name}.`,
        inLanguage: "en-US",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#person` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: projects.length,
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: project.title,
            url: absoluteUrl(`/projects/${project.slug}`),
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: archiveUrl,
          },
        ],
      },
    ],
  };
}

export function buildProjectJsonLd(
  profile: ProfileRecord,
  project: ProjectRecord
) {
  const projectUrl = absoluteUrl(`/projects/${project.slug}`);
  const archiveUrl = absoluteUrl("/projects");
  const imageUrl = project.coverImage
    ? absoluteUrl(project.coverImage)
    : absoluteUrl(`/projects/${project.slug}/opengraph-image`);
  const hasRepo = isValidHttpUrl(project.repoUrl);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: profile.name,
        url: SITE_URL,
        jobTitle: profile.role,
        sameAs: getSocialUrls(profile),
      },
      {
        "@type": hasRepo ? "SoftwareSourceCode" : "CreativeWork",
        "@id": `${projectUrl}#project`,
        name: project.title,
        headline: project.subtitle
          ? `${project.title} — ${project.subtitle}`
          : project.title,
        description: project.summary,
        url: projectUrl,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": projectUrl,
        },
        image: imageUrl,
        genre: project.category,
        keywords: project.techStack.join(", "),
        inLanguage: "en-US",
        datePublished: project.createdAt,
        dateModified: project.updatedAt,
        author: { "@id": `${SITE_URL}/#person` },
        creator: { "@id": `${SITE_URL}/#person` },
        ...(hasRepo
          ? {
              codeRepository: project.repoUrl,
              programmingLanguage: project.techStack,
            }
          : {}),
        ...(isValidHttpUrl(project.liveUrl) ? { sameAs: project.liveUrl } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: archiveUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: projectUrl,
          },
        ],
      },
    ],
  };
}
