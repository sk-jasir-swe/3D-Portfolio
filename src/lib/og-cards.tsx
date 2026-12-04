import React from "react";
import { ImageResponse } from "next/og";
import type { ProfileRecord, ProjectRecord } from "@/types/portfolio";
import { SITE_URL } from "@/lib/seo";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export function renderPortfolioOgCard(
  profile: ProfileRecord,
  projectCount: number
) {
  const skills = (profile.skills ?? []).slice(0, 5).map((s) => s.name);
  const hostLabel = SITE_URL.replace(/^https?:\/\//, "");
  const tagline =
    (profile.tagline || profile.bio || "").slice(0, 145) +
    ((profile.tagline || profile.bio || "").length > 145 ? "…" : "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#050608",
          backgroundImage:
            "radial-gradient(circle at 86% 18%, rgba(200, 255, 46, 0.20) 0%, rgba(5, 6, 8, 0) 48%), radial-gradient(circle at 12% 88%, rgba(79, 140, 255, 0.14) 0%, rgba(5, 6, 8, 0) 44%)",
          color: "#F4F5F7",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Hardware Header Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(244, 245, 247, 0.18)",
              backgroundColor: "rgba(15, 18, 25, 0.9)",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "999px",
                backgroundColor: "#C8FF2E",
              }}
            />
            <span
              style={{
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              {profile.name}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(200, 255, 46, 0.35)",
              backgroundColor: "rgba(200, 255, 46, 0.10)",
              color: "#C8FF2E",
              fontSize: "17px",
              fontWeight: 600,
            }}
          >
            <span>{profile.availabilityLabel || "Available for work"}</span>
          </div>
        </div>

        {/* Center Hero Typography */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              fontSize: "19px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#98A0AD",
              display: "flex",
            }}
          >
            {profile.role} · {profile.location}
          </div>

          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.04em",
              color: "#F4F5F7",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>FULL-STACK &amp;</span>
            <span style={{ color: "#C8FF2E" }}>SPATIAL WEB ENGINEER</span>
          </div>

          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#C5CCD6",
              maxWidth: "960px",
              display: "flex",
            }}
          >
            {tagline}
          </div>
        </div>

        {/* Bottom Stack & Canonical Domain Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(244, 245, 247, 0.14)",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {skills.map((skill) => (
              <div
                key={skill}
                style={{
                  display: "flex",
                  padding: "7px 16px",
                  borderRadius: "999px",
                  border: "1px solid rgba(244, 245, 247, 0.18)",
                  backgroundColor: "rgba(18, 21, 29, 0.88)",
                  fontSize: "16px",
                  color: "#E4E7EC",
                }}
              >
                {skill}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "4px",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                fontWeight: 700,
                color: "#F4F5F7",
              }}
            >
              {hostLabel}
            </span>
            <span
              style={{
                fontSize: "15px",
                color: "#98A0AD",
              }}
            >
              {projectCount} Published Case Studies
            </span>
          </div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE
  );
}

export function renderProjectOgCard(
  profile: ProfileRecord,
  project: ProjectRecord
) {
  const accent = /^#[0-9a-fA-F]{6}$/.test(project.accentColor)
    ? project.accentColor
    : "#C8FF2E";
  const hostLabel = SITE_URL.replace(/^https?:\/\//, "");
  const summary =
    project.summary.slice(0, 150) +
    (project.summary.length > 150 ? "…" : "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#050608",
          backgroundImage: `radial-gradient(circle at 86% 18%, ${accent}33 0%, rgba(5, 6, 8, 0) 50%), radial-gradient(circle at 14% 86%, rgba(200, 255, 46, 0.12) 0%, rgba(5, 6, 8, 0) 45%)`,
          color: "#F4F5F7",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "9px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(244, 245, 247, 0.18)",
              backgroundColor: "rgba(15, 18, 25, 0.92)",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: "11px",
                height: "11px",
                borderRadius: "999px",
                backgroundColor: accent,
              }}
            />
            <span>{project.category}</span>
            <span style={{ color: "#646C7A" }}>·</span>
            <span style={{ color: "#98A0AD" }}>{project.year}</span>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "18px",
              color: "#98A0AD",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Case Study · {profile.name}
          </div>
        </div>

        {/* Center Project Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div
            style={{
              fontSize: "66px",
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              color: "#F4F5F7",
              display: "flex",
            }}
          >
            {project.title}
          </div>

          {project.subtitle && (
            <div
              style={{
                fontSize: "27px",
                fontWeight: 600,
                color: accent,
                display: "flex",
              }}
            >
              {project.subtitle}
            </div>
          )}

          <div
            style={{
              fontSize: "22px",
              lineHeight: 1.42,
              color: "#C5CCD6",
              maxWidth: "980px",
              display: "flex",
            }}
          >
            {summary}
          </div>
        </div>

        {/* Bottom Stack & URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(244, 245, 247, 0.14)",
            paddingTop: "24px",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {project.techStack.slice(0, 5).map((tech) => (
              <div
                key={tech}
                style={{
                  display: "flex",
                  padding: "7px 16px",
                  borderRadius: "999px",
                  border: "1px solid rgba(244, 245, 247, 0.18)",
                  backgroundColor: "rgba(18, 21, 29, 0.88)",
                  fontSize: "16px",
                  color: "#E4E7EC",
                }}
              >
                {tech}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "18px",
              fontWeight: 700,
              color: "#F4F5F7",
            }}
          >
            {hostLabel}/projects/{project.slug}
          </div>
        </div>
      </div>
    ),
    OG_IMAGE_SIZE
  );
}
