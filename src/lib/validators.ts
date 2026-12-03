import { z } from "zod";

export const projectCategorySchema = z.enum([
  "Full-Stack",
  "3D / WebGL",
  "Systems & APIs",
  "SaaS & Product",
]);

export const createProjectSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120),
  slug: z.string().trim().max(80).optional(),
  subtitle: z.string().trim().max(180).default(""),
  category: projectCategorySchema.default("Full-Stack"),
  year: z.string().trim().min(4).max(12).default(String(new Date().getFullYear())),
  role: z.string().trim().max(100).default("Full-Stack Developer"),
  client: z.string().trim().max(100).default("Independent"),
  summary: z.string().trim().min(10, "Summary should be at least 10 characters").max(1200),
  challenge: z.string().trim().max(1500).default(""),
  architecture: z.string().trim().max(1500).default(""),
  highlights: z.array(z.string().trim().min(1)).max(8).default([]),
  techStack: z.array(z.string().trim().min(1)).max(16).default([]),
  coverImage: z.string().trim().max(1000).default(""),
  galleryImages: z.array(z.string().trim().min(1).max(1000)).max(8).default([]),
  liveUrl: z.string().trim().max(500).default(""),
  repoUrl: z.string().trim().max(500).default(""),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Accent color must be a valid hex code")
    .default("#FF4D1C"),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(50),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createMessageSchema = z.object({
  inquiryType: z.enum(["hire", "message"]).default("message"),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  company: z.string().trim().max(120).optional().default(""),
  subject: z.string().trim().min(3, "Please provide a brief subject").max(160),
  projectType: z.string().trim().max(100).optional().default(""),
  budget: z.string().trim().max(80).optional().default(""),
  timeline: z.string().trim().max(80).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details (at least 10 characters)")
    .max(4000),
});

export const updateMessageSchema = z.object({
  read: z.boolean().optional(),
  starred: z.boolean().optional(),
  status: z.enum(["new", "in_review", "replied", "archived"]).optional(),
  adminNotes: z.string().max(2000).optional(),
});

export const skillItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1, "Skill name is required").max(60),
  tint: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Tint must be a valid hex color")
    .default("#C8FF2E"),
});

export const experienceItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  role: z.string().trim().min(2, "Role is required").max(100),
  company: z.string().trim().min(1, "Company is required").max(100),
  period: z.string().trim().min(2, "Period is required").max(60),
  location: z.string().trim().max(80).default(""),
  summary: z.string().trim().max(500).default(""),
  highlights: z.array(z.string().trim().min(1).max(240)).max(6).default([]),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().max(300).optional(),
  bio: z.string().trim().max(1500).optional(),
  location: z.string().trim().max(120).optional(),
  availabilityStatus: z.enum(["available", "limited", "booked"]).optional(),
  availabilityLabel: z.string().trim().max(120).optional(),
  email: z.string().trim().email().max(160).optional(),
  githubUrl: z.string().trim().max(300).optional(),
  linkedinUrl: z.string().trim().max(300).optional(),
  xUrl: z.string().trim().max(300).optional(),
  resumeUrl: z.string().trim().max(500).optional(),
  yearsExperience: z.string().trim().max(20).optional(),
  skills: z.array(skillItemSchema).max(30).optional(),
  experience: z.array(experienceItemSchema).max(15).optional(),
});

export const engageProjectSchema = z.object({
  action: z.enum(["view", "pulse", "demo"]),
});

export const createGuestbookSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(60),
  role: z.string().trim().max(60).optional().default(""),
  message: z
    .string()
    .trim()
    .min(4, "Write a short note (at least 4 characters)")
    .max(200, "Keep your note under 200 characters"),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .default("#C8FF2E"),
});

export const updateGuestbookSchema = z.object({
  approved: z.boolean(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(128, "New password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from your current password.",
    path: ["newPassword"],
  });
