import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sk Jasir — Full-Stack Developer & Interactive 3D Engineer",
    short_name: "Sk Jasir",
    description:
      "Interactive 3D portfolio and engineering case studies of Sk Jasir — Full-Stack Developer building Next.js, TypeScript, MongoDB applications and WebGL experiences.",
    start_url: "/",
    display: "standalone",
    background_color: "#050608",
    theme_color: "#050608",
    orientation: "portrait-primary",
    categories: ["portfolio", "developer", "technology"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
