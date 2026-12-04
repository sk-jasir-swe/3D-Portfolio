import { cache } from "react";
import {
  getProfile,
  getProjectBySlug,
  listGuestbook,
  listProjects,
} from "@/lib/store";

export const getCachedProfile = cache(async () => getProfile());

export const getCachedPublishedProjects = cache(async () =>
  listProjects({ includeDrafts: false })
);

export const getCachedProjectBySlug = cache(async (slug: string) =>
  getProjectBySlug(slug, { includeDrafts: false })
);

export const getCachedApprovedGuestbook = cache(async () =>
  listGuestbook({ includePending: false })
);
