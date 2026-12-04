import { NextResponse } from "next/server";
import { getProfile, listProjects } from "@/lib/store";
import { absoluteUrl, isValidHttpUrl, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const [profile, projects] = await Promise.all([
    getProfile(),
    listProjects({ includeDrafts: false }),
  ]);

  const lines: string[] = [
    `# ${profile.name} — ${profile.role}`,
    "",
    `> ${profile.tagline || profile.bio}`,
    "",
    `- Canonical URL: ${SITE_URL}`,
    `- Projects Archive: ${absoluteUrl("/projects")}`,
    `- Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    `- Location: ${profile.location}`,
    `- Availability: ${profile.availabilityLabel}`,
    ...(profile.yearsExperience
      ? [`- Experience: ${profile.yearsExperience} years`]
      : []),
    "",
    "## About",
    profile.bio || profile.tagline,
    "",
  ];

  if (profile.skills?.length) {
    lines.push("## Core Skills");
    for (const skill of profile.skills) {
      lines.push(`- ${skill.name}`);
    }
    lines.push("");
  }

  if (profile.experience?.length) {
    lines.push("## Experience");
    for (const exp of profile.experience) {
      lines.push(
        `- **${exp.role}** at ${exp.company} (${exp.period}${exp.location ? `, ${exp.location}` : ""}): ${exp.summary}`
      );
    }
    lines.push("");
  }

  if (projects.length > 0) {
    lines.push("## Selected Engineering Case Studies");
    for (const project of projects) {
      const url = absoluteUrl(`/projects/${project.slug}`);
      const stack = project.techStack.length
        ? ` | Stack: ${project.techStack.join(", ")}`
        : "";
      lines.push(
        `- [${project.title}](${url}) (${project.category}, ${project.year}): ${project.summary}${stack}`
      );
    }
    lines.push("");
  }

  lines.push("## Contact & Profiles");
  if (profile.email) lines.push(`- Email: mailto:${profile.email}`);
  if (isValidHttpUrl(profile.githubUrl)) {
    lines.push(`- GitHub: ${profile.githubUrl}`);
  }
  if (isValidHttpUrl(profile.linkedinUrl)) {
    lines.push(`- LinkedIn: ${profile.linkedinUrl}`);
  }
  if (isValidHttpUrl(profile.xUrl)) {
    lines.push(`- X / Twitter: ${profile.xUrl}`);
  }
  if (profile.resumeUrl) {
    lines.push(`- Resume: ${absoluteUrl(profile.resumeUrl)}`);
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
