export type ProjectCategory =
  | "Full-Stack"
  | "3D / WebGL"
  | "Systems & APIs"
  | "SaaS & Product";

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  role: string;
  client: string;
  summary: string;
  challenge: string;
  architecture: string;
  highlights: string[];
  techStack: string[];
  coverImage: string;
  galleryImages: string[];
  liveUrl: string;
  repoUrl: string;
  accentColor: string;
  featured: boolean;
  published: boolean;
  order: number;
  views: number;
  pulses: number;
  demoClicks: number;
  createdAt: string;
  updatedAt: string;
}

export type InquiryType = "hire" | "message";
export type MessageStatus = "new" | "in_review" | "replied" | "archived";

export interface MessageRecord {
  id: string;
  referenceCode: string;
  inquiryType: InquiryType;
  name: string;
  email: string;
  company: string;
  subject: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  status: MessageStatus;
  read: boolean;
  starred: boolean;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export type AvailabilityStatus = "available" | "limited" | "booked";

export interface SkillRecord {
  id: string;
  name: string;
  tint: string;
}

export interface ExperienceRecord {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface GuestbookEntryRecord {
  id: string;
  name: string;
  role: string;
  message: string;
  accentColor: string;
  approved: boolean;
  createdAt: string;
}

export interface ProfileRecord {
  name: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  availabilityStatus: AvailabilityStatus;
  availabilityLabel: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  resumeUrl: string;
  yearsExperience: string;
  skills: SkillRecord[];
  experience: ExperienceRecord[];
  updatedAt: string;
}

export interface StorageMeta {
  mode: "mongodb" | "local-fallback";
  connected: boolean;
  label: string;
}
