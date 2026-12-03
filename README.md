# Sk Jasir — Obsidian Atelier 3D Portfolio & Studio Admin

A bespoke full-stack 3D portfolio engineered with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Three.js / React Three Fiber**, and **MongoDB (Mongoose)**.

## Features

- **Interactive 3D Hero Sculpture**: Custom GLSL obsidian/ember/CAD shader core with brushed-metal gimbal rings, 60 instanced precision ticks, cursor inertia, drag-to-orbit, click-to-pulse harmonic waves, and live mode switching (`Obsidian` / `Ember` / `CAD`).
- **3D Spatial Project Gallery & Case Study Inspector**: Cursor-tracked perspective tilt cards, specular sheen, category filters, procedural architectural blueprints when no cover photo is set, and full project case-study modals.
- **Interactive 3D Full-Stack Topology**: 4-tier 3D system architecture visualization synchronized with the frontend, backend, MongoDB, and DevOps specification layers.
- **Dual-Mode Hire Me & Direct Message Studio**: Dedicated **Hire Me / Project Brief** (scope, budget, timeline) and **Send a Message** flows validated with Zod and persisted directly to MongoDB with instant reference receipts.
- **Private Admin Studio (`/admin`)**:
  - Signed HTTP-only cookie authentication.
  - **Project Uploader & Manager**: Create, edit, publish/draft, feature, or delete projects with drag-and-drop cover image upload (`/api/media`, stored directly in MongoDB or local fallback).
  - **Inbox & Hire Brief Console**: Filter unread inquiries, hire briefs, direct messages, starred/archived items, add private admin notes, update status, and reply via email in one click.
  - **Live Profile Settings**: Update availability status, bio, contact email, and social links live.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (optional for instant local preview):
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local`:
   - `MONGODB_URI`: Your MongoDB Atlas or local MongoDB connection URI. *(When left empty, the app automatically uses a local JSON & file preview store in `data/` so you can test everything immediately, then switches seamlessly to MongoDB as soon as `MONGODB_URI` is set.)*
   - `ADMIN_EMAIL`: Admin login email (default in dev: `admin@skjasir.dev`)
   - `ADMIN_PASSWORD`: Admin login passphrase (default in dev: `jasir-studio-admin`)
   - `ADMIN_SESSION_SECRET`: Long random string used to sign admin session cookies.

3. Start the development server:
   ```bash
   npm run dev
   ```
   - Public Portfolio: `http://localhost:3000`
   - Admin Studio Panel: `http://localhost:3000/admin`
