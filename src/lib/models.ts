import mongoose, { Schema, type Model } from "mongoose";

export interface IProjectDoc {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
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
  views?: number;
  pulses?: number;
  demoClicks?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessageDoc {
  _id: mongoose.Types.ObjectId;
  referenceCode: string;
  inquiryType: string;
  name: string;
  email: string;
  company: string;
  subject: string;
  projectType: string;
  budget: string;
  timeline: string;
  message: string;
  status: string;
  read: boolean;
  starred: boolean;
  adminNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProfileDoc {
  _id: mongoose.Types.ObjectId;
  key: string;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  availabilityStatus: string;
  availabilityLabel: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  xUrl: string;
  resumeUrl: string;
  yearsExperience: string;
  skills?: Array<{ id: string; name: string; tint: string }>;
  experience?: Array<{
    id: string;
    role: string;
    company: string;
    period: string;
    location: string;
    summary: string;
    highlights: string[];
  }>;
  updatedAt: Date;
}

export interface IGuestbookDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  role: string;
  message: string;
  accentColor: string;
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMediaDoc {
  _id: mongoose.Types.ObjectId;
  mediaId: string;
  filename: string;
  mimeType: string;
  dataBase64: string;
  size: number;
  createdAt: Date;
}

export interface IAdminAuthDoc {
  _id: mongoose.Types.ObjectId;
  key: string;
  passwordHash: string;
  passwordVersion: number;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProjectDoc>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    category: { type: String, default: "Full-Stack", trim: true },
    year: { type: String, default: () => String(new Date().getFullYear()) },
    role: { type: String, default: "Full-Stack Developer" },
    client: { type: String, default: "Independent" },
    summary: { type: String, required: true },
    challenge: { type: String, default: "" },
    architecture: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    coverImage: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    accentColor: { type: String, default: "#FF4D1C" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 100 },
    views: { type: Number, default: 0 },
    pulses: { type: Number, default: 0 },
    demoClicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const MessageSchema = new Schema<IMessageDoc>(
  {
    referenceCode: { type: String, required: true, unique: true },
    inquiryType: { type: String, enum: ["hire", "message"], default: "message" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    company: { type: String, default: "", trim: true },
    subject: { type: String, required: true, trim: true },
    projectType: { type: String, default: "" },
    budget: { type: String, default: "" },
    timeline: { type: String, default: "" },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "in_review", "replied", "archived"],
      default: "new",
    },
    read: { type: Boolean, default: false },
    starred: { type: Boolean, default: false },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

const ProfileSchema = new Schema<IProfileDoc>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    name: { type: String, default: "Sk Jasir" },
    role: { type: String, default: "Full-Stack Developer" },
    tagline: { type: String, default: "" },
    bio: { type: String, default: "" },
    location: { type: String, default: "" },
    availabilityStatus: { type: String, default: "available" },
    availabilityLabel: { type: String, default: "" },
    email: { type: String, default: "" },
    githubUrl: { type: String, default: "" },
    linkedinUrl: { type: String, default: "" },
    xUrl: { type: String, default: "" },
    resumeUrl: { type: String, default: "" },
    yearsExperience: { type: String, default: "4+" },
    skills: {
      type: [
        {
          id: { type: String, required: true },
          name: { type: String, required: true, trim: true },
          tint: { type: String, default: "#C8FF2E" },
        },
      ],
      default: undefined,
    },
    experience: {
      type: [
        {
          id: { type: String, required: true },
          role: { type: String, required: true, trim: true },
          company: { type: String, required: true, trim: true },
          period: { type: String, required: true, trim: true },
          location: { type: String, default: "", trim: true },
          summary: { type: String, default: "", trim: true },
          highlights: { type: [String], default: [] },
        },
      ],
      default: undefined,
    },
  },
  { timestamps: true }
);

const GuestbookSchema = new Schema<IGuestbookDoc>(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "", trim: true },
    message: { type: String, required: true, trim: true },
    accentColor: { type: String, default: "#C8FF2E" },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const MediaSchema = new Schema<IMediaDoc>(
  {
    mediaId: { type: String, required: true, unique: true, index: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    dataBase64: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

const AdminAuthSchema = new Schema<IAdminAuthDoc>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    passwordHash: { type: String, required: true },
    passwordVersion: { type: Number, required: true, default: 1 },
  },
  { timestamps: true }
);

export const ProjectModel: Model<IProjectDoc> =
  (mongoose.models.Project as Model<IProjectDoc>) ||
  mongoose.model<IProjectDoc>("Project", ProjectSchema);

export const MessageModel: Model<IMessageDoc> =
  (mongoose.models.Message as Model<IMessageDoc>) ||
  mongoose.model<IMessageDoc>("Message", MessageSchema);

export const ProfileModel: Model<IProfileDoc> =
  (mongoose.models.Profile as Model<IProfileDoc>) ||
  mongoose.model<IProfileDoc>("Profile", ProfileSchema);

export const MediaModel: Model<IMediaDoc> =
  (mongoose.models.Media as Model<IMediaDoc>) ||
  mongoose.model<IMediaDoc>("Media", MediaSchema);

export const AdminAuthModel: Model<IAdminAuthDoc> =
  (mongoose.models.AdminAuth as Model<IAdminAuthDoc>) ||
  mongoose.model<IAdminAuthDoc>("AdminAuth", AdminAuthSchema);

export const GuestbookModel: Model<IGuestbookDoc> =
  (mongoose.models.Guestbook as Model<IGuestbookDoc>) ||
  mongoose.model<IGuestbookDoc>("Guestbook", GuestbookSchema);
