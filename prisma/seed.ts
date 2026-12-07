import "dotenv/config";
import { PrismaClient, EmploymentType, SkillCategory } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";

const prisma = new PrismaClient();

async function seedAdminUser() {
  const email = (process.env.ADMIN_EMAIL ?? "nicholas@example.com").toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD ?? "ChangeMeStrongPassword123!";
  const hashedPassword = await hashPassword(password);

  const existing = await prisma.user.findUnique({ where: { email } });
  const userId = existing?.id ?? randomUUID();

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "Nicholas",
      role: "admin",
      emailVerified: true,
    },
    create: {
      id: userId,
      name: "Nicholas",
      email,
      role: "admin",
      emailVerified: true,
    },
  });

  const existingAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
  });

  if (existingAccount) {
    await prisma.account.update({
      where: { id: existingAccount.id },
      data: { password: hashedPassword },
    });
  } else {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: hashedPassword,
      },
    });
  }

  console.log(`[seed] Admin user ready: ${user.email}`);
}

async function seedSiteProfile() {
  await prisma.siteProfile.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      fullName: "Nicholas",
      brandMonogram: "NICHOLAS.",
      roleTitle: "Full-Stack Software Engineer",
      heroHeadline: "Engineering enduring digital systems.",
      heroAccentWord: "enduring",
      heroSubtitle:
        "Hi! I'm Nicholas, a Full-Stack Software Engineer with 1.5+ years of experience building fault-tolerant payment flows, enterprise integrations, and scalable web applications — turning complex operational challenges into reliable digital products.",
      aboutManifesto:
        "I engineer reliable, scalable software where resilient backend architecture meets intuitive user experience — built to hold up under real-world pressure and drive measurable business impact.",
      bioHtml:
        "<p>I am <strong>Nicholas</strong>, a Full-Stack Software Engineer with 1.5+ years of professional experience designing, developing, and deploying production software across e-commerce, payment systems, and enterprise operations. I have delivered <strong>6+ end-to-end business systems</strong> — spanning E-Commerce platforms, Warehouse Management Systems (WMS), R&amp;D Dashboards, Production Scheduling, and corporate web applications — shipping <strong>25+ production features</strong> backed by <strong>80% automated test coverage</strong>.</p><p>My focus is building systems that hold up under pressure. I have engineered idempotent <strong>Xendit and Midtrans</strong> payment and ticketing flows that processed <strong>500+ transactions with zero duplicate charges</strong> and zero oversold tickets under concurrent load, while connecting internal platforms to <strong>SAP, Accurate, and IIoT</strong> via API to cut manual reconciliation time by <strong>60%</strong>.</p><p>Working across <strong>Next.js, TypeScript, React, Laravel, Node.js, Golang, PostgreSQL, and Docker</strong>, I thrive in cross-functional environments — translating real business needs into clean, maintainable software. With strong problem-solving and communication skills honed through laboratory assistant experience and national-level competitions, I am passionate about building dependable technology that supports sustainable growth.</p>",
      location: "Surakarta, Indonesia",
      timezone: "Asia/Jakarta",
      coordinates: "7.5755° S, 110.8243° E",
      yearsExperience: 1.5,
      isAvailable: true,
      availabilityLabel: "Available for select engagements",
      email: process.env.ADMIN_EMAIL ?? "tannicholas54@gmail.com",
      seoTitle: "Nicholas — Full-Stack Engineer & Digital Architect",
      seoDescription:
        "Personal portfolio, case studies, and engineering craft of Nicholas.",
    },
  });
  console.log("[seed] SiteProfile ready.");
}

async function seedProjects() {
  const projects = [
    {
      slug: "desa-wisata-jatirejo",
      title: "Desa Wisata Jatirejo",
      summary:
        "Official tourism destination and community web platform showcasing local heritage, thematic attractions, and visitor guides with smooth GSAP motion and technical SEO.",
      contentHtml:
        "<h2>Overview</h2><p>Designed and developed the official digital portal for <strong>Desa Wisata Jatirejo</strong>, presenting local cultural tourism, thematic village attractions, and destination guides through an engaging editorial interface.</p><h3>Engineering Highlights</h3><ul><li>Built with <strong>Next.js, React, TypeScript, Tailwind CSS, and ShadCN UI</strong> for fast page loads and clean component architecture.</li><li>Choreographed responsive scroll and entrance transitions using <strong>GSAP</strong> while keeping mobile performance smooth.</li><li>Implemented structured semantic metadata and technical <strong>SEO</strong> to strengthen organic discoverability for regional travelers.</li></ul>",
      category: "Web Platform",
      role: "Full-Stack Developer",
      year: "2026",
      clientName: "Panggawe Jatirejo Community Empowerment Team - Beswan Djarum Semarang",
      techStack: ["Next.js", "React", "TypeScript", "GSAP", "ShadCN UI", "Tailwind CSS", "SEO"],
      liveUrl: "https://desawisatajatirejo.id/",
      featured: true,
      isPublished: true,
      isNda: false,
      sortOrder: 0,
    },
    {
      slug: "duniatex-corporate-website",
      title: "Duniatex Group Corporate Website",
      summary:
        "Enterprise corporate web presence for one of Indonesia's largest integrated textile manufacturers, powered by Next.js, Strapi headless CMS, PostgreSQL, and Framer Motion.",
      contentHtml:
        "<h2>Overview</h2><p>Engineered the corporate digital platform for <strong>Duniatex Group</strong>, presenting its integrated textile manufacturing divisions — spinning, weaving, dyeing, and finishing — to domestic and international B2B partners.</p><h3>Engineering Highlights</h3><ul><li>Architected a decoupled frontend with <strong>Next.js, React, Sass, and Framer Motion</strong> paired with a <strong>Strapi</strong> headless CMS backed by <strong>PostgreSQL</strong>.</li><li>Enabled non-technical corporate communications teams to publish news, business unit profiles, and updates without developer intervention.</li><li>Optimized rendering, structured metadata, and technical <strong>SEO</strong> for global B2B search visibility.</li></ul>",
      category: "Web Platform",
      role: "Full-Stack Developer",
      year: "2025",
      clientName: "Duniatex Group",
      techStack: ["Next.js", "React", "Sass", "Framer Motion", "Strapi", "PostgreSQL", "SEO"],
      liveUrl: "https://duniatex.com/",
      featured: true,
      isPublished: true,
      isNda: false,
      sortOrder: 1,
    },
    {
      slug: "saktitemp-platform",
      title: "SAKTITEMP Architectural Glass Platform",
      summary:
        "Full-stack product showcase and CMS platform for precision architectural tempered glass manufacturing, featuring Drizzle ORM, Redis caching, Tiptap editor, GSAP motion, and Gemini API.",
      contentHtml:
        "<h2>Overview</h2><p>Built a full-stack web platform and content management suite for <strong>SAKTITEMP</strong>, a precision architectural tempered glass manufacturer serving commercial and residential building projects.</p><h3>Engineering Highlights</h3><ul><li>Developed end-to-end with <strong>Next.js, React, TypeScript, Tailwind CSS, and ShadCN UI</strong>, backed by <strong>PostgreSQL</strong> and type-safe <strong>Drizzle ORM</strong>.</li><li>Added <strong>Redis Cache</strong> for low-latency product and article delivery, a custom <strong>Tiptap</strong> rich-text authoring experience, and <strong>GSAP</strong> visual choreography.</li><li>Integrated the <strong>Gemini API</strong> for AI-assisted product/content workflows alongside comprehensive technical <strong>SEO</strong>.</li></ul>",
      category: "Full-Stack & AI",
      role: "Full-Stack Developer",
      year: "2025",
      clientName: "SAKTITEMP",
      techStack: [
        "Next.js",
        "React",
        "TypeScript",
        "ShadCN UI",
        "PostgreSQL",
        "Drizzle ORM",
        "Redis Cache",
        "Tiptap",
        "GSAP",
        "Tailwind CSS",
        "Gemini API",
        "SEO",
      ],
      liveUrl: "https://saktitemp.com/",
      featured: true,
      isPublished: true,
      isNda: false,
      sortOrder: 2,
    },
    {
      slug: "tjutruss-platform",
      title: "TJU Truss Construction Platform",
      summary:
        "Modern full-stack web platform and AI-assisted CMS for precision light-steel roof truss fabrication, engineered with Next.js, PostgreSQL, Drizzle, Redis Cache, Tiptap, GSAP, and Gemini API.",
      contentHtml:
        "<h2>Overview</h2><p>Engineered the digital platform for <strong>TJU Truss (CV. Trijaya Utama)</strong>, highlighting high-precision light-steel roof truss fabrication, structural specifications, and project portfolios.</p><h3>Engineering Highlights</h3><ul><li>Architected with <strong>Next.js, React, TypeScript, ShadCN UI, and Tailwind CSS</strong> with smooth <strong>GSAP</strong> motion choreography.</li><li>Backed by <strong>PostgreSQL + Drizzle ORM</strong>, accelerated with <strong>Redis Cache</strong>, and equipped with an integrated <strong>Tiptap</strong> rich-text CMS.</li><li>Integrated the <strong>Gemini API</strong> and technical <strong>SEO</strong> to accelerate content creation and organic lead acquisition.</li></ul>",
      category: "Full-Stack & AI",
      role: "Full-Stack Developer",
      year: "2025",
      clientName: "TJU Truss",
      techStack: [
        "Next.js",
        "React",
        "TypeScript",
        "ShadCN UI",
        "PostgreSQL",
        "Drizzle ORM",
        "Redis Cache",
        "Tiptap",
        "GSAP",
        "Tailwind CSS",
        "Gemini API",
        "SEO",
      ],
      liveUrl: "https://tjutruss.com/",
      featured: true,
      isPublished: true,
      isNda: false,
      sortOrder: 3,
    },
    {
      slug: "duniatex-quotation-system",
      title: "Duniatex Enterprise Quotation System",
      summary:
        "Internal B2B quotation & pricing platform integrating Laravel, MySQL, SAP ERP, asynchronous Job & Queue processing, live Bank Indonesia exchange rates, and automated SFTP document exchange.",
      contentHtml:
        "<h2>Overview</h2><p>Built an enterprise quotation management application for <strong>Duniatex Group</strong> to streamline multi-currency B2B pricing workflows, approval pipelines, and ERP synchronization.</p><h3>Engineering Highlights</h3><ul><li>Developed with <strong>Laravel, MySQL, and Tailwind CSS</strong> featuring role-based access and background <strong>Job &amp; Queue</strong> workers for heavy ERP/document operations.</li><li>Integrated directly with <strong>SAP ERP</strong> for synchronized master pricing and order handoff, eliminating manual re-entry across departments.</li><li>Connected the <strong>Bank Indonesia API</strong> for real-time automated currency conversion and <strong>SFTP (FileZilla)</strong> pipelines for secure enterprise document uploads.</li></ul>",
      category: "Enterprise & ERP",
      role: "Full-Stack Software Engineer",
      year: "2025",
      clientName: "Duniatex Group",
      techStack: [
        "Laravel",
        "MySQL",
        "Tailwind CSS",
        "SAP Integration",
        "Job & Queue",
        "Bank Indonesia API",
        "SFTP",
      ],
      liveUrl: "https://quotation.duniatex.com/login",
      featured: true,
      isPublished: true,
      isNda: true,
      sortOrder: 4,
    },
    {
      slug: "hybrix-athlete-platform",
      title: "Hybrix Athlete Platform",
      summary:
        "Production sports ecosystem platform built with Next.js, TypeScript, PostgreSQL, Midtrans payment gateway, BullMQ + Redis queues, Google Maps API, offline-capable Dexie IndexedDB, GSAP, Docker CI/CD, and Sentry monitoring.",
      contentHtml:
        "<h2>Overview</h2><p>Engineered the full-stack platform for <strong>Hybrix Athlete</strong>, connecting athletes, event organizers, and sports communities with high-reliability event registration, idempotent payment processing, location discovery, and resilient client state.</p><h3>Engineering Highlights</h3><ul><li>Built on <strong>Next.js, React, TypeScript, PostgreSQL, Tailwind CSS, Zod, and Zustand</strong> with <strong>GSAP</strong> motion and <strong>Google Maps API</strong> venue integration.</li><li>Integrated <strong>Midtrans Payment Gateway</strong> with fault-tolerant webhook callbacks for reliable event ticketing and zero duplicate charges.</li><li>Engineered asynchronous background processing with <strong>BullMQ &amp; Redis Cache</strong> and resilient offline/local persistence via <strong>Dexie (IndexedDB)</strong>.</li><li>Established full DevOps &amp; observability pipelines using <strong>Docker, GitHub Actions CI/CD, and Sentry</strong> error tracking alongside technical <strong>SEO</strong>.</li></ul>",
      category: "SaaS & SportsTech",
      role: "Full-Stack Software Engineer",
      year: "2026",
      clientName: "Hybrix Athlete",
      techStack: [
        "Next.js",
        "React",
        "TypeScript",
        "PostgreSQL",
        "Tailwind CSS",
        "Midtrans",
        "BullMQ",
        "Redis Cache",
        "GSAP",
        "Google Maps API",
        "Dexie IndexedDB",
        "Zod",
        "Zustand",
        "Docker",
        "CI/CD",
        "GitHub Actions",
        "Sentry",
        "SEO",
      ],
      liveUrl: "https://dev.hybrixathlete.com/",
      featured: true,
      isPublished: true,
      isNda: false,
      sortOrder: 5,
    },
    {
      slug: "microservice-api-hr",
      title: "HR Microservice API",
      summary:
        "Decoupled JavaScript backend microservice exposing standardized, secure REST endpoints for employee directory, attendance, and internal HR system integrations.",
      contentHtml:
        "<h2>Overview</h2><p>Designed and implemented an internal <strong>HR Microservice API</strong> in JavaScript to centralize employee and HR data access across multiple enterprise applications.</p><h3>Engineering Highlights</h3><ul><li>Decoupled core HR queries from monolithic consumers into a dedicated, maintainable <strong>JavaScript / Node.js</strong> service boundary.</li><li>Standardized payload contracts, validation, and authentication so downstream internal dashboards and ERP connectors consume consistent HR data reliably.</li></ul>",
      category: "Enterprise & ERP",
      role: "Backend Software Engineer",
      year: "2025",
      clientName: "Internal Enterprise System",
      techStack: ["JavaScript", "Node.js", "REST API", "Microservices"],
      featured: false,
      isPublished: true,
      isNda: true,
      sortOrder: 6,
    },
    {
      slug: "sql-server-export-service",
      title: "SQL Server Automated Export Service",
      summary:
        "High-reliability JavaScript data extraction and automated export pipeline querying enterprise Microsoft SQL Server databases for operational reporting and downstream sync.",
      contentHtml:
        "<h2>Overview</h2><p>Built an automated <strong>SQL Server Export Service</strong> in JavaScript to extract, transform, and deliver large operational datasets from legacy Microsoft SQL Server databases into structured reporting outputs.</p><h3>Engineering Highlights</h3><ul><li>Automated recurring high-volume database queries and structured file generation, eliminating error-prone manual exports.</li><li>Implemented batched query handling and resilient error logging to keep scheduled operational jobs predictable and auditable.</li></ul>",
      category: "Enterprise & ERP",
      role: "Backend Software Engineer",
      year: "2025",
      clientName: "Internal Enterprise System",
      techStack: ["JavaScript", "Node.js", "SQL Server", "Automation"],
      featured: false,
      isPublished: true,
      isNda: true,
      sortOrder: 7,
    },
    {
      slug: "modbus-tcp-machine-monitoring",
      title: "Modbus TCP Machine Monitoring & Alarm System",
      summary:
        "Real-time IIoT JavaScript telemetry service polling factory machines over Modbus TCP to track live On/Off operational states and trigger immediate fault alarms.",
      contentHtml:
        "<h2>Overview</h2><p>Engineered a real-time Industrial IoT (IIoT) monitoring service in JavaScript communicating directly with shop-floor PLCs and machinery over <strong>Modbus TCP</strong>.</p><h3>Engineering Highlights</h3><ul><li>Continuously polls machine registers over <strong>Modbus TCP</strong> to capture live <strong>On / Off</strong> runtime states and anomaly conditions with low latency.</li><li>Implemented instant <strong>alarm detection and event logging</strong> to help production and maintenance teams respond faster to unplanned downtime.</li></ul>",
      category: "IIoT & Automation",
      role: "IIoT & Backend Engineer",
      year: "2025",
      clientName: "Industrial Manufacturing",
      techStack: ["JavaScript", "Node.js", "Modbus TCP", "IIoT", "Alarm Monitoring"],
      featured: false,
      isPublished: true,
      isNda: true,
      sortOrder: 8,
    },
    {
      slug: "modbus-lifetime-counter-sap",
      title: "Modbus Machine Lifetime Counter & SAP Integration",
      summary:
        "Industrial JavaScript telemetry bridge reading machine operating lifetime counters via Modbus TCP and synchronizing preventive maintenance metrics directly into SAP ERP.",
      contentHtml:
        "<h2>Overview</h2><p>Developed an end-to-end IIoT-to-ERP integration service in JavaScript that reads cumulative machine operating counters over <strong>Modbus</strong> and synchronizes lifetime metrics directly into <strong>SAP</strong>.</p><h3>Engineering Highlights</h3><ul><li>Automated reading and aggregation of physical machine lifetime counters from factory PLC registers without manual operator logbooks.</li><li>Built fault-tolerant <strong>SAP ERP integration</strong> pipelines to feed accurate runtime hours into preventive maintenance and asset lifecycle schedules.</li></ul>",
      category: "IIoT & Automation",
      role: "IIoT & Integration Engineer",
      year: "2025",
      clientName: "Industrial Manufacturing",
      techStack: ["JavaScript", "Node.js", "Modbus TCP", "SAP Integration", "IIoT"],
      featured: false,
      isPublished: true,
      isNda: true,
      sortOrder: 9,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: project,
    });
  }
  console.log(`[seed] ${projects.length} projects ready.`);
}

async function seedExperiences() {
  const count = await prisma.experience.count();
  if (count > 0) return;

  await prisma.experience.createMany({
    data: [
      {
        company: "Build By Empiris",
        role: "Freelance Web Developer",
        employmentType: EmploymentType.FREELANCE,
        location: "Semarang, Indonesia",
        startDate: new Date("2025-10-01T00:00:00Z"),
        endDate: null,
        isCurrent: true,
        descriptionHtml:
          "<p>Architecting high-reliability client web platforms, payment pipelines, and automated quality gates using Next.js App Router and PostgreSQL.</p><ul><li>Eliminated <strong>100% of duplicate payments and e-ticket emails</strong> under simultaneous callbacks by building idempotent, signature-verified <strong>Midtrans</strong> Next.js Route Handlers with row-level locking.</li><li>Prevented ticket overselling with <strong>0 oversold items across 100 parallel requests</strong> for 10 tickets using PostgreSQL row-level locking inside atomic database transactions.</li><li>Cut order-query count by <strong>96% (51 to 2)</strong> and latency from <strong>793ms to 32ms (24.7x faster)</strong> by replacing N+1 loops with batched queries.</li><li>Delivered <strong>3+ client platforms</strong> (POS, CMS, ticketing) within 2–4 weeks each using Next.js App Router and SSR/SSG, raising <strong>Lighthouse SEO scores to 90+</strong>.</li><li>Automated TDD quality gates across <strong>143 GitHub Actions CI/CD workflow runs</strong> using Vitest unit/integration tests alongside Playwright end-to-end suites.</li></ul>",
        techTags: ["Next.js", "TypeScript", "PostgreSQL", "Midtrans", "Vitest", "Playwright", "GitHub Actions", "SEO"],
        sortOrder: 0,
        isPublished: true,
      },
      {
        company: "PT. Duniatex Group",
        companyUrl: "https://duniatex.com/",
        role: "IT Developer Staff",
        employmentType: EmploymentType.FULL_TIME,
        location: "Karanganyar, Indonesia",
        startDate: new Date("2025-04-01T00:00:00Z"),
        endDate: null,
        isCurrent: true,
        descriptionHtml:
          "<p>Designing and integrating enterprise manufacturing dashboards, ERP connectors, and real-time Industrial IoT (IIoT) telemetry across core operational divisions.</p><ul><li>Cut cross-department data reconciliation time by <strong>60%</strong> by integrating <strong>SAP APIs</strong> into internal dashboards for real-time production and inventory synchronization.</li><li>Saved <strong>15 hours of manual data entry per week</strong> by connecting <strong>Accurate accounting APIs</strong> to internal dashboards for automated financial and stock reporting.</li><li>Reduced production-data delay by <strong>99% (from 8-hour shifts to under 1 minute)</strong> by integrating live <strong>IIoT machine metrics</strong> into management monitoring dashboards.</li><li>Cut manual reporting time by <strong>40% across 3 departments</strong> by building unified <strong>Laravel</strong> dashboards for R&amp;D, Warehouse Management (WMS), and Production Scheduling.</li><li>Increased online customer inquiries by <strong>20%</strong> by developing and launching the official corporate profile and e-commerce storefront on <strong>Shopify</strong>.</li></ul>",
        techTags: ["Laravel", "SAP Integration", "Accurate API", "IIoT / Modbus", "WMS", "Shopify", "MySQL"],
        sortOrder: 1,
        isPublished: true,
      },
      {
        company: "Exantara",
        role: "Freelance Full-Stack Developer",
        employmentType: EmploymentType.FREELANCE,
        location: "Kediri, Indonesia",
        startDate: new Date("2025-02-01T00:00:00Z"),
        endDate: new Date("2026-03-01T00:00:00Z"),
        isCurrent: false,
        descriptionHtml:
          "<p>Co-building production SME SaaS modules, subscription billing pipelines, and test-driven engineering workflows in an agile 3-developer team.</p><ul><li>Processed <strong>500+ transactions across 20+ monthly and yearly subscriptions</strong> with <strong>0 duplicate charges</strong> by integrating signature-verified <strong>Xendit</strong> callbacks and idempotency keys in Next.js.</li><li>Shipped <strong>25+ production features across 12 two-week sprints</strong> with <strong>0 major defects</strong> in a 3-developer team, co-building Next.js and TypeScript SME modules.</li><li>Maintained <strong>80% unit test coverage</strong> using TDD with <strong>Vitest</strong>, cutting post-deploy bug reports by <strong>70%</strong> (from 5–7 to 1–2 minor issues per release).</li><li>Reduced pull request review rounds by <strong>67% (from 3+ to 1 round)</strong> through structured peer code reviews and collaborative debugging.</li></ul>",
        techTags: ["Next.js", "TypeScript", "Xendit", "PostgreSQL", "Vitest", "TDD", "Agile"],
        sortOrder: 2,
        isPublished: true,
      },
      {
        company: "Infolahtadam Kodam IV/Diponegoro",
        role: "Web Developer Intern",
        employmentType: EmploymentType.INTERNSHIP,
        location: "Semarang, Indonesia",
        startDate: new Date("2024-09-01T00:00:00Z"),
        endDate: new Date("2024-10-01T00:00:00Z"),
        isCurrent: false,
        descriptionHtml:
          "<p>Engineered a full-stack cooperative management system digitizing cash ledgers, savings, loans, and daily cashier operations.</p><ul><li>Handled <strong>1,000+ cooperative transactions</strong> across cash ledgers, savings, and loan units by designing a normalized relational database schema and full-stack <strong>Laravel</strong> application.</li><li>Cut manual administrative work by <strong>45%</strong> and user-reported issues by <strong>30%</strong> by building automated cashier, inventory input, and report-printing workflows directly with end users.</li></ul>",
        techTags: ["Laravel", "PHP", "MySQL", "Relational DB Design"],
        sortOrder: 3,
        isPublished: true,
      },
    ],
  });
  console.log("[seed] Experiences ready.");
}

async function seedEducation() {
  const count = await prisma.education.count();
  if (count > 0) return;

  await prisma.education.createMany({
    data: [
      {
        institution: "Universitas Indonesia",
        degree: "Bachelor of Computer Science",
        fieldOfStudy: "Software Engineering & Distributed Systems",
        location: "Depok, Indonesia",
        startDate: new Date("2018-08-01T00:00:00Z"),
        endDate: new Date("2022-07-01T00:00:00Z"),
        isCurrent: false,
        gpa: "3.86 / 4.00",
        description:
          "Graduated with Honors. Thesis focused on resilient web architectures and automated end-to-end verification.",
        sortOrder: 0,
        isPublished: true,
      },
    ],
  });
  console.log("[seed] Education ready.");
}

async function seedSkills() {
  const count = await prisma.skill.count();
  if (count > 0) return;

  const skills: Array<{
    name: string;
    category: SkillCategory;
    iconKey: string;
    proficiency: number;
    isFeatured: boolean;
  }> = [
    { name: "Next.js", category: SkillCategory.FRONTEND, iconKey: "nextjs", proficiency: 96, isFeatured: true },
    { name: "TypeScript", category: SkillCategory.FRONTEND, iconKey: "typescript", proficiency: 95, isFeatured: true },
    { name: "React", category: SkillCategory.FRONTEND, iconKey: "react", proficiency: 95, isFeatured: true },
    { name: "Tailwind CSS", category: SkillCategory.FRONTEND, iconKey: "tailwindcss", proficiency: 94, isFeatured: true },
    { name: "ShadCN UI", category: SkillCategory.FRONTEND, iconKey: "shadcn", proficiency: 94, isFeatured: true },
    { name: "Node.js", category: SkillCategory.BACKEND, iconKey: "nodejs", proficiency: 92, isFeatured: true },
    { name: "Laravel", category: SkillCategory.BACKEND, iconKey: "laravel", proficiency: 93, isFeatured: true },
    { name: "PHP", category: SkillCategory.BACKEND, iconKey: "php", proficiency: 90, isFeatured: false },
    { name: "Golang", category: SkillCategory.BACKEND, iconKey: "golang", proficiency: 86, isFeatured: true },
    { name: "Express.js", category: SkillCategory.BACKEND, iconKey: "express", proficiency: 90, isFeatured: false },
    { name: "Prisma ORM", category: SkillCategory.BACKEND, iconKey: "prisma", proficiency: 92, isFeatured: true },
    { name: "Drizzle ORM", category: SkillCategory.BACKEND, iconKey: "drizzle", proficiency: 92, isFeatured: true },
    { name: "Better Auth", category: SkillCategory.BACKEND, iconKey: "shield", proficiency: 88, isFeatured: false },
    { name: "Zod", category: SkillCategory.BACKEND, iconKey: "check-circle", proficiency: 94, isFeatured: true },
    { name: "Midtrans", category: SkillCategory.BACKEND, iconKey: "midtrans", proficiency: 94, isFeatured: true },
    { name: "PostgreSQL", category: SkillCategory.DATABASE_CLOUD, iconKey: "postgresql", proficiency: 92, isFeatured: true },
    { name: "MySQL", category: SkillCategory.DATABASE_CLOUD, iconKey: "mysql", proficiency: 90, isFeatured: false },
    { name: "Redis", category: SkillCategory.DATABASE_CLOUD, iconKey: "redis", proficiency: 90, isFeatured: true },
    { name: "MongoDB", category: SkillCategory.DATABASE_CLOUD, iconKey: "mongodb", proficiency: 84, isFeatured: false },
    { name: "Supabase", category: SkillCategory.DATABASE_CLOUD, iconKey: "supabase", proficiency: 90, isFeatured: true },
    { name: "AWS", category: SkillCategory.DATABASE_CLOUD, iconKey: "aws", proficiency: 85, isFeatured: false },
    { name: "Vercel", category: SkillCategory.DATABASE_CLOUD, iconKey: "vercel", proficiency: 92, isFeatured: false },
    { name: "Docker", category: SkillCategory.DEVOPS_TOOLS, iconKey: "docker", proficiency: 90, isFeatured: true },
    { name: "GitHub Actions", category: SkillCategory.DEVOPS_TOOLS, iconKey: "githubactions", proficiency: 89, isFeatured: true },
    { name: "GitHub", category: SkillCategory.DEVOPS_TOOLS, iconKey: "github", proficiency: 94, isFeatured: false },
    { name: "Sentry", category: SkillCategory.DEVOPS_TOOLS, iconKey: "sentry", proficiency: 88, isFeatured: false },
    { name: "Playwright", category: SkillCategory.DEVOPS_TOOLS, iconKey: "test-tube", proficiency: 88, isFeatured: true },
    { name: "Vitest", category: SkillCategory.DEVOPS_TOOLS, iconKey: "flask", proficiency: 90, isFeatured: false },
    { name: "Grafana k6", category: SkillCategory.DEVOPS_TOOLS, iconKey: "k6", proficiency: 85, isFeatured: false },
    { name: "GSAP", category: SkillCategory.DESIGN_MOTION, iconKey: "sparkles", proficiency: 91, isFeatured: true },
    { name: "Locomotive Scroll", category: SkillCategory.DESIGN_MOTION, iconKey: "move-vertical", proficiency: 88, isFeatured: true },
  ];

  await prisma.skill.createMany({
    data: skills.map((s, idx) => ({ ...s, sortOrder: idx, isVisible: true })),
  });
  console.log(`[seed] ${skills.length} skills ready.`);
}

async function seedSocialsAndFaqs() {
  if ((await prisma.socialLink.count()) === 0) {
    await prisma.socialLink.createMany({
      data: [
        { platform: "GitHub", label: "@TanNicholas80", url: "https://github.com/TanNicholas80", iconKey: "github", sortOrder: 0, isVisible: true },
        { platform: "LinkedIn", label: "in/tan-nicholas-octavian", url: "https://www.linkedin.com/in/tan-nicholas-octavian/", iconKey: "linkedin", sortOrder: 1, isVisible: true },
        { platform: "Email", label: "tannicholas54@gmail.com", url: "mailto:tannicholas54@gmail.com", iconKey: "mail", sortOrder: 2, isVisible: true },
      ],
    });
    console.log("[seed] Social links ready.");
  }

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({
      data: [
        {
          question: "What types of projects or roles are you currently open to?",
          answerHtml:
            "<p>I partner with ambitious startups, studios, and engineering teams on full-stack web products, design systems, and senior product engineering roles — both full-time and select high-impact contract engagements.</p>",
          category: "Hiring",
          sortOrder: 0,
          isPublished: true,
        },
        {
          question: "What is your primary technical stack?",
          answerHtml:
            "<p>My core stack centers on <strong>Next.js (App Router)</strong>, <strong>TypeScript</strong>, <strong>PostgreSQL + Prisma</strong>, <strong>Supabase</strong>, <strong>Tailwind CSS</strong>, and <strong>GSAP</strong> for 60fps interaction engineering, backed by Vitest and Playwright automated testing.</p>",
          category: "Technical",
          sortOrder: 1,
          isPublished: true,
        },
        {
          question: "How quickly do you respond to new inquiries?",
          answerHtml:
            "<p>All messages submitted through the contact form go directly to my inbox and dashboard. I typically respond within <strong>24 business hours</strong>.</p>",
          category: "Process",
          sortOrder: 2,
          isPublished: true,
        },
        {
          question: "Do you handle both UI craft and backend database architecture?",
          answerHtml:
            "<p>Yes. I take ownership across the entire vertical slice — from PostgreSQL schema modeling, authentication, and caching strategy all the way to editorial typography and responsive motion choreography.</p>",
          category: "Process",
          sortOrder: 3,
          isPublished: true,
        },
      ],
    });
    console.log("[seed] FAQs ready.");
  }
}

async function main() {
  await seedAdminUser();
  await seedSiteProfile();
  await seedProjects();
  await seedExperiences();
  await seedEducation();
  await seedSkills();
  await seedSocialsAndFaqs();
  console.log("[seed] Database seeding completed.");
}

main()
  .catch((error) => {
    console.error("[seed] Error seeding database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
