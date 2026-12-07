# 04 — Database Schema & ERD (PostgreSQL + Prisma)

> **Engine:** Supabase Cloud PostgreSQL 15+  
> **ORM:** Prisma ORM (Transaction Pooler `DATABASE_URL` + Direct `DIRECT_URL` for migrations)  
> **Postgres Best Practices Applied:** `TIMESTAMPTZ` everywhere, `TEXT` over arbitrary `VARCHAR`, equality-first composite B-tree indexes, RLS locked on all `public` tables against unintended PostgREST access.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Account : has

    SiteProfile {
        string id PK
        string fullName
        string headline
        string subtitle
        string bioHtml
        string location
        string timezone
        boolean isAvailable
        string availabilityLabel
        string email
        string avatarUrl
        string avatarPath
        string resumeUrl
        string resumePath
        string resumeFileName
        datetime resumeUpdatedAt
    }

    Project {
        string id PK
        string slug UK
        string title
        string summary
        string contentHtml
        string category
        string role
        string year
        string thumbnailUrl
        string thumbnailPath
        json gallery
        string[] techStack
        string liveUrl
        string repoUrl
        boolean isNda
        boolean featured
        boolean isPublished
        int sortOrder
    }

    Experience {
        string id PK
        string company
        string role
        enum employmentType
        string location
        datetime startDate
        datetime endDate
        boolean isCurrent
        string descriptionHtml
        string[] techTags
        string companyUrl
        string logoUrl
        int sortOrder
        boolean isPublished
    }

    Education {
        string id PK
        string institution
        string degree
        string fieldOfStudy
        datetime startDate
        datetime endDate
        boolean isCurrent
        string gpa
        string description
        string logoUrl
        int sortOrder
        boolean isPublished
    }

    Skill {
        string id PK
        string name
        enum category
        string iconKey
        int proficiency
        boolean isFeatured
        int sortOrder
        boolean isVisible
    }

    SocialLink {
        string id PK
        string platform
        string label
        string url
        string iconKey
        int sortOrder
        boolean isVisible
    }

    Faq {
        string id PK
        string question
        string answerHtml
        string category
        int sortOrder
        boolean isPublished
    }

    ContactMessage {
        string id PK
        string name
        string email
        string subject
        string message
        enum status
        string ipHash
        string userAgent
        datetime createdAt
    }

    AnalyticsEvent {
        string id PK
        enum eventType
        string path
        string projectId FK
        string targetLabel
        string referrer
        string deviceType
        string country
        string sessionHash
        datetime createdAt
    }

    Project ||--o{ AnalyticsEvent : tracks
```

---

## 2. Prisma Schema Blueprint (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ============================================================================
// BETTER AUTH MODELS (Single-Admin Locked)
// ============================================================================

model User {
  id            String    @id
  name          String
  email         String    @unique
  emailVerified Boolean   @default(false)
  image         String?
  role          String    @default("admin")
  createdAt     DateTime  @default(now()) @db.Timestamptz(6)
  updatedAt     DateTime  @updatedAt @db.Timestamptz(6)
  sessions      Session[]
  accounts      Account[]

  @@map("user")
}

model Session {
  id        String   @id
  expiresAt DateTime @db.Timestamptz(6)
  token     String   @unique
  createdAt DateTime @default(now()) @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @db.Timestamptz(6)
  ipAddress String?
  userAgent String?
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("session")
}

model Account {
  id                    String    @id
  accountId             String
  providerId            String
  userId                String
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime? @db.Timestamptz(6)
  refreshTokenExpiresAt DateTime? @db.Timestamptz(6)
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now()) @db.Timestamptz(6)
  updatedAt             DateTime  @updatedAt @db.Timestamptz(6)

  @@index([userId])
  @@map("account")
}

model Verification {
  id         String    @id
  identifier String
  value      String
  expiresAt  DateTime  @db.Timestamptz(6)
  createdAt  DateTime? @default(now()) @db.Timestamptz(6)
  updatedAt  DateTime? @updatedAt @db.Timestamptz(6)

  @@index([identifier])
  @@map("verification")
}

// ============================================================================
// PORTFOLIO CONTENT MODELS
// ============================================================================

model SiteProfile {
  id                String    @id @default("singleton")
  fullName          String
  brandMonogram     String    @default("NICHOLAS.")
  roleTitle         String
  heroHeadline      String
  heroAccentWord    String?
  heroSubtitle      String
  aboutManifesto    String
  bioHtml           String
  location          String
  timezone          String    @default("Asia/Jakarta")
  coordinates       String?
  yearsExperience   Int       @default(3)
  isAvailable       Boolean   @default(true)
  availabilityLabel String    @default("Available for select engagements")
  email             String
  avatarUrl         String?
  avatarPath        String?
  resumeUrl         String?
  resumePath        String?
  resumeFileName    String?
  resumeSizeBytes   Int?
  resumeUpdatedAt   DateTime? @db.Timestamptz(6)
  seoTitle          String?
  seoDescription    String?
  updatedAt         DateTime  @updatedAt @db.Timestamptz(6)

  @@map("site_profile")
}

model Project {
  id             String           @id @default(cuid())
  slug           String           @unique
  title          String
  summary        String
  contentHtml    String
  category       String
  role           String
  year           String
  clientName     String?
  thumbnailUrl   String?
  thumbnailPath  String?
  gallery        Json             @default("[]") // Array<{ url: string; path: string; caption?: string }>
  techStack      String[]         @default([])
  liveUrl        String?
  repoUrl        String?
  isNda          Boolean          @default(false)
  featured       Boolean          @default(false)
  isPublished    Boolean          @default(true)
  sortOrder      Int              @default(0)
  createdAt      DateTime         @default(now()) @db.Timestamptz(6)
  updatedAt      DateTime         @updatedAt @db.Timestamptz(6)
  analyticsEvents AnalyticsEvent[]

  @@index([isPublished, featured, sortOrder])
  @@index([isPublished, sortOrder])
  @@map("projects")
}

enum EmploymentType {
  FULL_TIME
  PART_TIME
  CONTRACT
  FREELANCE
  INTERNSHIP
}

model Experience {
  id              String         @id @default(cuid())
  company         String
  role            String
  employmentType  EmploymentType @default(FULL_TIME)
  location        String
  startDate       DateTime       @db.Timestamptz(6)
  endDate         DateTime?      @db.Timestamptz(6)
  isCurrent       Boolean        @default(false)
  descriptionHtml String
  techTags        String[]       @default([])
  companyUrl      String?
  logoUrl         String?
  logoPath        String?
  sortOrder       Int            @default(0)
  isPublished     Boolean        @default(true)
  createdAt       DateTime       @default(now()) @db.Timestamptz(6)
  updatedAt       DateTime       @updatedAt @db.Timestamptz(6)

  @@index([isPublished, sortOrder])
  @@map("experiences")
}

model Education {
  id           String    @id @default(cuid())
  institution  String
  degree       String
  fieldOfStudy String
  location     String?
  startDate    DateTime  @db.Timestamptz(6)
  endDate      DateTime? @db.Timestamptz(6)
  isCurrent    Boolean   @default(false)
  gpa          String?
  description  String?
  logoUrl      String?
  logoPath     String?
  sortOrder    Int       @default(0)
  isPublished  Boolean   @default(true)
  createdAt    DateTime  @default(now()) @db.Timestamptz(6)
  updatedAt    DateTime  @updatedAt @db.Timestamptz(6)

  @@index([isPublished, sortOrder])
  @@map("educations")
}

enum SkillCategory {
  FRONTEND
  BACKEND
  DATABASE_CLOUD
  DEVOPS_TOOLS
  DESIGN_MOTION
}

model Skill {
  id          String        @id @default(cuid())
  name        String
  category    SkillCategory
  iconKey     String?
  proficiency Int?          // Optional 1-100 indicator for CMS/tooltip
  isFeatured  Boolean       @default(true)
  isVisible   Boolean       @default(true)
  sortOrder   Int           @default(0)
  createdAt   DateTime      @default(now()) @db.Timestamptz(6)
  updatedAt   DateTime      @updatedAt @db.Timestamptz(6)

  @@index([isVisible, category, sortOrder])
  @@index([isVisible, isFeatured, sortOrder])
  @@map("skills")
}

model SocialLink {
  id        String   @id @default(cuid())
  platform  String
  label     String
  url       String
  iconKey   String
  isVisible Boolean  @default(true)
  sortOrder Int      @default(0)
  createdAt DateTime @default(now()) @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @db.Timestamptz(6)

  @@index([isVisible, sortOrder])
  @@map("social_links")
}

model Faq {
  id          String   @id @default(cuid())
  question    String
  answerHtml  String
  category    String   @default("General")
  isPublished Boolean  @default(true)
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now()) @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @db.Timestamptz(6)

  @@index([isPublished, sortOrder])
  @@map("faqs")
}

// ============================================================================
// INBOX & FIRST-PARTY ANALYTICS MODELS
// ============================================================================

enum MessageStatus {
  UNREAD
  READ
  REPLIED
  ARCHIVED
}

model ContactMessage {
  id        String        @id @default(cuid())
  name      String
  email     String
  subject   String
  message   String
  status    MessageStatus @default(UNREAD)
  ipHash    String?
  userAgent String?
  repliedAt DateTime?     @db.Timestamptz(6)
  createdAt DateTime      @default(now()) @db.Timestamptz(6)
  updatedAt DateTime      @updatedAt @db.Timestamptz(6)

  @@index([status, createdAt(sort: Desc)])
  @@index([createdAt(sort: Desc)])
  @@map("contact_messages")
}

enum AnalyticsEventType {
  PAGE_VIEW
  PROJECT_VIEW
  RESUME_DOWNLOAD
  SOCIAL_CLICK
  CONTACT_SUBMIT
}

model AnalyticsEvent {
  id          String             @id @default(cuid())
  eventType   AnalyticsEventType
  path        String
  projectId   String?
  project     Project?           @relation(fields: [projectId], references: [id], onDelete: SetNull)
  targetLabel String?
  referrer    String?
  deviceType  String?            // "desktop" | "mobile" | "tablet"
  country     String?
  sessionHash String
  createdAt   DateTime           @default(now()) @db.Timestamptz(6)

  @@index([eventType, createdAt(sort: Desc)])
  @@index([projectId, createdAt(sort: Desc)])
  @@index([createdAt(sort: Desc), sessionHash])
  @@map("analytics_events")
}
```

---

## 3. Supabase PostgreSQL Security Migration (PostgREST RLS Lockdown)

Include a custom SQL migration after the initial Prisma migration to lock every table from direct Supabase PostgREST (`anon` / `authenticated`) exposure while Prisma accesses PostgreSQL via the server-side DB connection:

```sql
ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "site_profile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "experiences" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "educations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "skills" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "social_links" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "faqs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "contact_messages" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "analytics_events" ENABLE ROW LEVEL SECURITY;
```

---

## 4. Storage Cleanup & Integrity Rules
- Every media column stores BOTH **`*Url`** (public CDN URL for rendering) and **`*Path`** (Supabase Storage object key such as `projects/uuid.webp`), enabling reliable cleanup of orphaned objects when editing or deleting records.
- Deleting a `Project` sets `AnalyticsEvent.projectId = NULL` (`onDelete: SetNull`) so historical traffic totals remain intact.
