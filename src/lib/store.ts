import crypto from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { connectMongo, hasMongoUri } from "@/lib/mongodb";
import {
  AdminAuthModel,
  GuestbookModel,
  MediaModel,
  MessageModel,
  ProfileModel,
  ProjectModel,
  type IAdminAuthDoc,
  type IGuestbookDoc,
  type IMessageDoc,
  type IProfileDoc,
  type IProjectDoc,
} from "@/lib/models";
import {
  DEFAULT_EXPERIENCE,
  DEFAULT_PROFILE,
  DEFAULT_SKILLS,
  SEED_GUESTBOOK,
  SEED_MESSAGES,
  SEED_PROJECTS,
} from "@/lib/seed-data";
import type {
  AvailabilityStatus,
  GuestbookEntryRecord,
  InquiryType,
  MessageRecord,
  MessageStatus,
  ProfileRecord,
  ProjectCategory,
  ProjectRecord,
  StorageMeta,
} from "@/types/portfolio";

export interface AdminAuthRecord {
  passwordHash: string;
  passwordVersion: number;
  updatedAt: string;
}

interface LocalStoreFile {
  projects: ProjectRecord[];
  messages: MessageRecord[];
  profile: ProfileRecord;
  guestbook?: GuestbookEntryRecord[];
  adminAuth?: AdminAuthRecord;
}

// On Vercel serverless, process.cwd() (/var/task) is read-only.
// Use os.tmpdir() so fallback preview reads never crash with EROFS if MongoDB is temporarily unreachable.
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sk-jasir-portfolio-data")
  : path.join(process.cwd(), "data");
const LOCAL_STORE_PATH = path.join(DATA_DIR, "local-store.json");
const LOCAL_UPLOADS_DIR = path.join(DATA_DIR, "uploads");

let projectsSeedVerified = false;
let guestbookSeedVerified = false;

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || `project-${Date.now()}`
  );
}

function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SJ-${year}-${suffix}`;
}

function serializeProject(doc: IProjectDoc): ProjectRecord {
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    subtitle: doc.subtitle || "",
    category: (doc.category as ProjectCategory) || "Full-Stack",
    year: doc.year || String(new Date().getFullYear()),
    role: doc.role || "Full-Stack Developer",
    client: doc.client || "Independent",
    summary: doc.summary,
    challenge: doc.challenge || "",
    architecture: doc.architecture || "",
    highlights: doc.highlights || [],
    techStack: doc.techStack || [],
    coverImage: doc.coverImage || "",
    galleryImages: Array.isArray(doc.galleryImages) ? doc.galleryImages : [],
    liveUrl: doc.liveUrl || "",
    repoUrl: doc.repoUrl || "",
    accentColor: doc.accentColor || "#FF4D1C",
    featured: Boolean(doc.featured),
    published: doc.published !== false,
    order: typeof doc.order === "number" ? doc.order : 100,
    views: typeof doc.views === "number" ? doc.views : 0,
    pulses: typeof doc.pulses === "number" ? doc.pulses : 0,
    demoClicks: typeof doc.demoClicks === "number" ? doc.demoClicks : 0,
    createdAt: doc.createdAt?.toISOString?.() ?? new Date().toISOString(),
    updatedAt: doc.updatedAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

function serializeGuestbook(doc: IGuestbookDoc): GuestbookEntryRecord {
  return {
    id: doc._id.toString(),
    name: doc.name,
    role: doc.role || "",
    message: doc.message,
    accentColor: doc.accentColor || "#C8FF2E",
    approved: Boolean(doc.approved),
    createdAt: doc.createdAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

function serializeMessage(doc: IMessageDoc): MessageRecord {
  return {
    id: doc._id.toString(),
    referenceCode: doc.referenceCode,
    inquiryType: (doc.inquiryType as InquiryType) || "message",
    name: doc.name,
    email: doc.email,
    company: doc.company || "",
    subject: doc.subject,
    projectType: doc.projectType || "",
    budget: doc.budget || "",
    timeline: doc.timeline || "",
    message: doc.message,
    status: (doc.status as MessageStatus) || "new",
    read: Boolean(doc.read),
    starred: Boolean(doc.starred),
    adminNotes: doc.adminNotes || "",
    createdAt: doc.createdAt?.toISOString?.() ?? new Date().toISOString(),
    updatedAt: doc.updatedAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

function serializeProfile(doc: IProfileDoc): ProfileRecord {
  return {
    name: doc.name || DEFAULT_PROFILE.name,
    role: doc.role || DEFAULT_PROFILE.role,
    tagline: doc.tagline || DEFAULT_PROFILE.tagline,
    bio: doc.bio || DEFAULT_PROFILE.bio,
    location: doc.location || DEFAULT_PROFILE.location,
    availabilityStatus:
      (doc.availabilityStatus as AvailabilityStatus) || "available",
    availabilityLabel: doc.availabilityLabel || DEFAULT_PROFILE.availabilityLabel,
    email: doc.email || DEFAULT_PROFILE.email,
    githubUrl: doc.githubUrl || "",
    linkedinUrl: doc.linkedinUrl || "",
    xUrl: doc.xUrl || "",
    resumeUrl: doc.resumeUrl || "",
    yearsExperience: doc.yearsExperience || "4+",
    skills: Array.isArray(doc.skills)
      ? doc.skills.map((s, idx) => ({
          id: s.id || `skill_${idx}`,
          name: s.name,
          tint: s.tint || "#C8FF2E",
        }))
      : DEFAULT_SKILLS,
    experience: Array.isArray(doc.experience)
      ? doc.experience.map((e, idx) => ({
          id: e.id || `exp_${idx}`,
          role: e.role,
          company: e.company,
          period: e.period,
          location: e.location || "",
          summary: e.summary || "",
          highlights: Array.isArray(e.highlights) ? e.highlights : [],
        }))
      : DEFAULT_EXPERIENCE,
    updatedAt: doc.updatedAt?.toISOString?.() ?? new Date().toISOString(),
  };
}

async function ensureLocalStore(): Promise<LocalStoreFile> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as LocalStoreFile;
    return {
      projects: Array.isArray(parsed.projects)
        ? parsed.projects.map((p) => ({
            ...p,
            galleryImages: Array.isArray(p.galleryImages) ? p.galleryImages : [],
            views: typeof p.views === "number" ? p.views : 0,
            pulses: typeof p.pulses === "number" ? p.pulses : 0,
            demoClicks: typeof p.demoClicks === "number" ? p.demoClicks : 0,
          }))
        : SEED_PROJECTS,
      messages: Array.isArray(parsed.messages) ? parsed.messages : SEED_MESSAGES,
      profile: parsed.profile
        ? {
            ...DEFAULT_PROFILE,
            ...parsed.profile,
            skills: Array.isArray(parsed.profile.skills)
              ? parsed.profile.skills
              : DEFAULT_SKILLS,
            experience: Array.isArray(parsed.profile.experience)
              ? parsed.profile.experience
              : DEFAULT_EXPERIENCE,
          }
        : DEFAULT_PROFILE,
      guestbook: Array.isArray(parsed.guestbook)
        ? parsed.guestbook
        : SEED_GUESTBOOK,
      adminAuth: parsed.adminAuth,
    };
  } catch {
    const initial: LocalStoreFile = {
      projects: SEED_PROJECTS,
      messages: SEED_MESSAGES,
      profile: DEFAULT_PROFILE,
      guestbook: SEED_GUESTBOOK,
    };
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
    } catch (writeErr) {
      console.warn("[LocalStore] Unable to persist seed file, serving in-memory fallback:", writeErr);
    }
    return initial;
  }
}

async function writeLocalStore(data: LocalStoreFile): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

async function tryMongo(): Promise<boolean> {
  if (!hasMongoUri()) return false;
  try {
    const conn = await connectMongo();
    return Boolean(conn);
  } catch (err) {
    console.error("[MongoDB] Connection failed, falling back to local store:", err);
    return false;
  }
}

export async function getStorageMeta(): Promise<StorageMeta> {
  if (!hasMongoUri()) {
    return {
      mode: "local-fallback",
      connected: true,
      label: "Local Preview Store (add MONGODB_URI in .env.local to connect MongoDB)",
    };
  }
  const ok = await tryMongo();
  if (ok) {
    return {
      mode: "mongodb",
      connected: true,
      label: "MongoDB Connected",
    };
  }
  return {
    mode: "local-fallback",
    connected: false,
    label: "MongoDB Unreachable — Local Fallback Active",
  };
}

// ==========================================
// PROJECTS
// ==========================================
export async function listProjects(opts?: {
  includeDrafts?: boolean;
}): Promise<ProjectRecord[]> {
  const includeDrafts = opts?.includeDrafts ?? false;

  if (await tryMongo()) {
    const filter = includeDrafts ? {} : { published: true };
    let docs = await ProjectModel.find(filter)
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean<IProjectDoc[]>();

    if (docs.length === 0 && !projectsSeedVerified) {
      const count = await ProjectModel.estimatedDocumentCount();
      if (count === 0) {
        await ProjectModel.insertMany(
          SEED_PROJECTS.map(({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest)
        );
        docs = await ProjectModel.find(filter)
          .sort({ featured: -1, order: 1, createdAt: -1 })
          .lean<IProjectDoc[]>();
      }
      projectsSeedVerified = true;
    } else if (docs.length > 0) {
      projectsSeedVerified = true;
    }

    return docs.map(serializeProject);
  }

  const store = await ensureLocalStore();
  const list = includeDrafts
    ? store.projects
    : store.projects.filter((p) => p.published);
  return [...list].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.order !== b.order) return a.order - b.order;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function getProjectBySlug(
  slug: string,
  opts?: { includeDrafts?: boolean }
): Promise<ProjectRecord | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  const includeDrafts = opts?.includeDrafts ?? false;

  if (await tryMongo()) {
    const filter = includeDrafts
      ? { slug: cleanSlug }
      : { slug: cleanSlug, published: true };
    let doc = await ProjectModel.findOne(filter).lean<IProjectDoc | null>();
    if (!doc && !projectsSeedVerified) {
      const count = await ProjectModel.estimatedDocumentCount();
      if (count === 0) {
        await ProjectModel.insertMany(
          SEED_PROJECTS.map(({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest)
        );
        doc = await ProjectModel.findOne(filter).lean<IProjectDoc | null>();
      }
      projectsSeedVerified = true;
    } else if (doc) {
      projectsSeedVerified = true;
    }
    return doc ? serializeProject(doc) : null;
  }

  const store = await ensureLocalStore();
  const found = store.projects.find(
    (p) =>
      p.slug.toLowerCase() === cleanSlug && (includeDrafts || p.published)
  );
  return found ?? null;
}

export type CreateProjectInput = Omit<
  ProjectRecord,
  "id" | "slug" | "views" | "pulses" | "demoClicks" | "createdAt" | "updatedAt"
> & { slug?: string };

export async function createProject(
  input: CreateProjectInput
): Promise<ProjectRecord> {
  const baseSlug = slugify(input.slug || input.title);

  if (await tryMongo()) {
    let uniqueSlug = baseSlug;
    let suffix = 1;
    while (await ProjectModel.exists({ slug: uniqueSlug })) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }
    const created = await ProjectModel.create({
      ...input,
      slug: uniqueSlug,
    });
    return serializeProject(created.toObject() as IProjectDoc);
  }

  const store = await ensureLocalStore();
  let uniqueSlug = baseSlug;
  let suffix = 1;
  while (store.projects.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffix++}`;
  }
  const now = new Date().toISOString();
  const record: ProjectRecord = {
    ...input,
    id: `proj_${crypto.randomBytes(6).toString("hex")}`,
    slug: uniqueSlug,
    views: 0,
    pulses: 0,
    demoClicks: 0,
    createdAt: now,
    updatedAt: now,
  };
  store.projects.unshift(record);
  await writeLocalStore(store);
  return record;
}

export async function updateProject(
  id: string,
  patch: Partial<CreateProjectInput>
): Promise<ProjectRecord | null> {
  if (await tryMongo()) {
    const cleanPatch = { ...patch };
    if (cleanPatch.slug) {
      cleanPatch.slug = slugify(cleanPatch.slug);
    }
    const updated = await ProjectModel.findByIdAndUpdate(
      id,
      { $set: cleanPatch },
      { new: true }
    ).lean<IProjectDoc | null>();
    return updated ? serializeProject(updated) : null;
  }

  const store = await ensureLocalStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const existing = store.projects[idx];
  const updated: ProjectRecord = {
    ...existing,
    ...patch,
    slug: patch.slug ? slugify(patch.slug) : existing.slug,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };
  store.projects[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (await tryMongo()) {
    const res = await ProjectModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  const store = await ensureLocalStore();
  const before = store.projects.length;
  store.projects = store.projects.filter((p) => p.id !== id);
  if (store.projects.length === before) return false;
  await writeLocalStore(store);
  return true;
}

export async function engageProject(
  id: string,
  action: "view" | "pulse" | "demo"
): Promise<{ id: string; views: number; pulses: number; demoClicks: number } | null> {
  const field =
    action === "view" ? "views" : action === "pulse" ? "pulses" : "demoClicks";

  if (await tryMongo()) {
    const updated = await ProjectModel.findByIdAndUpdate(
      id,
      { $inc: { [field]: 1 } },
      { new: true }
    ).lean<IProjectDoc | null>();
    if (!updated) return null;
    return {
      id: updated._id.toString(),
      views: updated.views ?? 0,
      pulses: updated.pulses ?? 0,
      demoClicks: updated.demoClicks ?? 0,
    };
  }

  const store = await ensureLocalStore();
  const idx = store.projects.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const proj = store.projects[idx];
  const next = {
    ...proj,
    [field]: (proj[field] ?? 0) + 1,
  };
  store.projects[idx] = next;
  await writeLocalStore(store);
  return {
    id: next.id,
    views: next.views,
    pulses: next.pulses,
    demoClicks: next.demoClicks,
  };
}

// ==========================================
// GUESTBOOK ("LEAVE A MARK")
// ==========================================
export async function listGuestbook(opts?: {
  includePending?: boolean;
}): Promise<GuestbookEntryRecord[]> {
  const includePending = opts?.includePending ?? false;

  if (await tryMongo()) {
    const filter = includePending ? {} : { approved: true };
    let docs = await GuestbookModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(60)
      .lean<IGuestbookDoc[]>();

    if (docs.length === 0 && !guestbookSeedVerified) {
      const count = await GuestbookModel.estimatedDocumentCount();
      if (count === 0) {
        await GuestbookModel.insertMany(
          SEED_GUESTBOOK.map(({ id: _id, createdAt: _c, ...rest }) => rest)
        );
        docs = await GuestbookModel.find(filter)
          .sort({ createdAt: -1 })
          .limit(60)
          .lean<IGuestbookDoc[]>();
      }
      guestbookSeedVerified = true;
    } else if (docs.length > 0) {
      guestbookSeedVerified = true;
    }

    return docs.map(serializeGuestbook);
  }

  const store = await ensureLocalStore();
  const list = store.guestbook ?? SEED_GUESTBOOK;
  const filtered = includePending ? list : list.filter((g) => g.approved);
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createGuestbookEntry(input: {
  name: string;
  role?: string;
  message: string;
  accentColor?: string;
}): Promise<GuestbookEntryRecord> {
  if (await tryMongo()) {
    const created = await GuestbookModel.create({
      name: input.name,
      role: input.role || "",
      message: input.message,
      accentColor: input.accentColor || "#C8FF2E",
      approved: false,
    });
    return serializeGuestbook(created.toObject() as IGuestbookDoc);
  }

  const store = await ensureLocalStore();
  const entry: GuestbookEntryRecord = {
    id: `gb_${crypto.randomBytes(6).toString("hex")}`,
    name: input.name,
    role: input.role || "",
    message: input.message,
    accentColor: input.accentColor || "#C8FF2E",
    approved: false,
    createdAt: new Date().toISOString(),
  };
  store.guestbook = [entry, ...(store.guestbook ?? SEED_GUESTBOOK)];
  await writeLocalStore(store);
  return entry;
}

export async function updateGuestbookEntry(
  id: string,
  approved: boolean
): Promise<GuestbookEntryRecord | null> {
  if (await tryMongo()) {
    const updated = await GuestbookModel.findByIdAndUpdate(
      id,
      { $set: { approved } },
      { new: true }
    ).lean<IGuestbookDoc | null>();
    return updated ? serializeGuestbook(updated) : null;
  }

  const store = await ensureLocalStore();
  const list = store.guestbook ?? SEED_GUESTBOOK;
  const idx = list.findIndex((g) => g.id === id);
  if (idx === -1) return null;
  const updated = { ...list[idx], approved };
  list[idx] = updated;
  store.guestbook = list;
  await writeLocalStore(store);
  return updated;
}

export async function deleteGuestbookEntry(id: string): Promise<boolean> {
  if (await tryMongo()) {
    const res = await GuestbookModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  const store = await ensureLocalStore();
  const list = store.guestbook ?? SEED_GUESTBOOK;
  const before = list.length;
  store.guestbook = list.filter((g) => g.id !== id);
  if (store.guestbook.length === before) return false;
  await writeLocalStore(store);
  return true;
}

// ==========================================
// MESSAGES & HIRE INQUIRIES
// ==========================================
export async function listMessages(): Promise<MessageRecord[]> {
  if (await tryMongo()) {
    const docs = await MessageModel.find({})
      .sort({ createdAt: -1 })
      .lean<IMessageDoc[]>();
    return docs.map(serializeMessage);
  }

  const store = await ensureLocalStore();
  return [...store.messages].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export interface CreateMessageInput {
  inquiryType: InquiryType;
  name: string;
  email: string;
  company?: string;
  subject: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  message: string;
}

export async function createMessage(
  input: CreateMessageInput
): Promise<MessageRecord> {
  const referenceCode = generateReferenceCode();

  if (await tryMongo()) {
    const created = await MessageModel.create({
      referenceCode,
      inquiryType: input.inquiryType,
      name: input.name,
      email: input.email,
      company: input.company || "",
      subject: input.subject,
      projectType: input.projectType || "",
      budget: input.budget || "",
      timeline: input.timeline || "",
      message: input.message,
      status: "new",
      read: false,
      starred: false,
      adminNotes: "",
    });
    return serializeMessage(created.toObject() as IMessageDoc);
  }

  const store = await ensureLocalStore();
  const now = new Date().toISOString();
  const record: MessageRecord = {
    id: `msg_${crypto.randomBytes(6).toString("hex")}`,
    referenceCode,
    inquiryType: input.inquiryType,
    name: input.name,
    email: input.email,
    company: input.company || "",
    subject: input.subject,
    projectType: input.projectType || "",
    budget: input.budget || "",
    timeline: input.timeline || "",
    message: input.message,
    status: "new",
    read: false,
    starred: false,
    adminNotes: "",
    createdAt: now,
    updatedAt: now,
  };
  store.messages.unshift(record);
  await writeLocalStore(store);
  return record;
}

export interface UpdateMessagePatch {
  read?: boolean;
  starred?: boolean;
  status?: MessageStatus;
  adminNotes?: string;
}

export async function updateMessage(
  id: string,
  patch: UpdateMessagePatch
): Promise<MessageRecord | null> {
  if (await tryMongo()) {
    const updated = await MessageModel.findByIdAndUpdate(
      id,
      { $set: patch },
      { new: true }
    ).lean<IMessageDoc | null>();
    return updated ? serializeMessage(updated) : null;
  }

  const store = await ensureLocalStore();
  const idx = store.messages.findIndex((m) => m.id === id);
  if (idx === -1) return null;

  const updated: MessageRecord = {
    ...store.messages[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store.messages[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (await tryMongo()) {
    const res = await MessageModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  const store = await ensureLocalStore();
  const before = store.messages.length;
  store.messages = store.messages.filter((m) => m.id !== id);
  if (store.messages.length === before) return false;
  await writeLocalStore(store);
  return true;
}

// ==========================================
// PROFILE SETTINGS
// ==========================================
export async function getProfile(): Promise<ProfileRecord> {
  if (await tryMongo()) {
    let doc = await ProfileModel.findOne({ key: "primary" }).lean<IProfileDoc | null>();
    if (!doc) {
      const created = await ProfileModel.create({
        key: "primary",
        ...DEFAULT_PROFILE,
      });
      doc = created.toObject() as IProfileDoc;
    }
    return serializeProfile(doc);
  }

  const store = await ensureLocalStore();
  return store.profile ?? DEFAULT_PROFILE;
}

export async function updateProfile(
  patch: Partial<Omit<ProfileRecord, "updatedAt">>
): Promise<ProfileRecord> {
  if (await tryMongo()) {
    const doc = await ProfileModel.findOneAndUpdate(
      { key: "primary" },
      { $set: { ...patch, key: "primary" } },
      { new: true, upsert: true }
    ).lean<IProfileDoc>();
    return serializeProfile(doc);
  }

  const store = await ensureLocalStore();
  const updated: ProfileRecord = {
    ...DEFAULT_PROFILE,
    ...store.profile,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store.profile = updated;
  await writeLocalStore(store);
  return updated;
}

// ==========================================
// MEDIA UPLOADS (MongoDB or local disk)
// ==========================================
export async function saveMedia(opts: {
  filename: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ id: string; url: string; size: number }> {
  const mediaId = `med_${crypto.randomBytes(8).toString("hex")}`;
  const size = opts.buffer.length;

  if (await tryMongo()) {
    await MediaModel.create({
      mediaId,
      filename: opts.filename,
      mimeType: opts.mimeType,
      dataBase64: opts.buffer.toString("base64"),
      size,
    });
    return { id: mediaId, url: `/api/media/${mediaId}`, size };
  }

  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  const metaPath = path.join(LOCAL_UPLOADS_DIR, `${mediaId}.json`);
  const payload = {
    mediaId,
    filename: opts.filename,
    mimeType: opts.mimeType,
    dataBase64: opts.buffer.toString("base64"),
    size,
    createdAt: new Date().toISOString(),
  };
  await fs.writeFile(metaPath, JSON.stringify(payload), "utf-8");
  return { id: mediaId, url: `/api/media/${mediaId}`, size };
}

export async function readMedia(mediaId: string): Promise<{
  mimeType: string;
  buffer: Buffer;
  filename: string;
} | null> {
  if (!/^med_[a-f0-9]{16}$/.test(mediaId)) {
    return null;
  }

  if (await tryMongo()) {
    const doc = await MediaModel.findOne({ mediaId }).lean();
    if (!doc) return null;
    return {
      mimeType: doc.mimeType,
      buffer: Buffer.from(doc.dataBase64, "base64"),
      filename: doc.filename,
    };
  }

  try {
    const metaPath = path.join(LOCAL_UPLOADS_DIR, `${mediaId}.json`);
    const raw = await fs.readFile(metaPath, "utf-8");
    const parsed = JSON.parse(raw) as {
      mimeType: string;
      dataBase64: string;
      filename: string;
    };
    return {
      mimeType: parsed.mimeType,
      buffer: Buffer.from(parsed.dataBase64, "base64"),
      filename: parsed.filename,
    };
  } catch {
    return null;
  }
}

// ==========================================
// ADMIN AUTH PASSWORD OVERRIDE
// ==========================================
export async function getAdminAuthRecord(): Promise<AdminAuthRecord | null> {
  if (await tryMongo()) {
    const doc = await AdminAuthModel.findOne({ key: "primary" }).lean<IAdminAuthDoc | null>();
    if (!doc || !doc.passwordHash) return null;
    return {
      passwordHash: doc.passwordHash,
      passwordVersion: typeof doc.passwordVersion === "number" ? doc.passwordVersion : 1,
      updatedAt: doc.updatedAt?.toISOString?.() ?? new Date().toISOString(),
    };
  }

  const store = await ensureLocalStore();
  if (!store.adminAuth?.passwordHash) return null;
  return store.adminAuth;
}

export async function saveAdminPasswordHash(
  passwordHash: string
): Promise<AdminAuthRecord> {
  if (await tryMongo()) {
    const existing = await AdminAuthModel.findOne({ key: "primary" }).lean<IAdminAuthDoc | null>();
    const nextVersion = (existing?.passwordVersion ?? 0) + 1;
    const doc = await AdminAuthModel.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          key: "primary",
          passwordHash,
          passwordVersion: nextVersion,
        },
      },
      { new: true, upsert: true }
    ).lean<IAdminAuthDoc>();

    return {
      passwordHash: doc.passwordHash,
      passwordVersion: doc.passwordVersion,
      updatedAt: doc.updatedAt?.toISOString?.() ?? new Date().toISOString(),
    };
  }

  const store = await ensureLocalStore();
  const nextVersion = (store.adminAuth?.passwordVersion ?? 0) + 1;
  const record: AdminAuthRecord = {
    passwordHash,
    passwordVersion: nextVersion,
    updatedAt: new Date().toISOString(),
  };
  store.adminAuth = record;
  await writeLocalStore(store);
  return record;
}
