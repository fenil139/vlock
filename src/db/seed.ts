import { hash } from "bcryptjs";
import {
  users,
  projectCategories,
  projects,
  projectImages,
  services,
  materials,
  leads,
  consultations,
  appointments,
  projectMilestones,
  documents,
  invoices,
  invoiceItems,
  payments,
  conversations,
  messages,
  testimonials,
  journalPosts,
  notifications,
  teamMembers,
  settings,
} from "./schema";
/* eslint-disable @typescript-eslint/no-explicit-any */
type Db = any;

export async function seedDatabase(db: Db) {
  const existing = await db.select({ id: users.id }).from(users).limit(1);
  if (existing.length > 0) return;

  /* ---------------- Users ---------------- */
  const adminPw = await hash("Vlock@2026", 10);
  const clientPw = await hash("Client@2026", 10);

  const [admin, , designer, , clientA, clientB] = await db
    .insert(users)
    .values([
      {
        name: "Rohan Chauhan",
        email: "admin@vlockstudio.in",
        phone: "+91 98250 00000",
        company: "VLOCK STUDIO",
        role: "SUPER_ADMIN",
        avatar: null,
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: adminPw,
      },
      {
        name: "Studio Operations",
        email: "ops@vlockstudio.in",
        phone: "+91 98250 00001",
        company: "VLOCK STUDIO",
        role: "ADMIN",
        avatar: null,
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: adminPw,
      },
      {
        name: "Ishita Mehta",
        email: "designer@vlockstudio.in",
        role: "DESIGNER",
        company: "VLOCK STUDIO",
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: adminPw,
      },
      {
        name: "Arjun Patel",
        email: "pm@vlockstudio.in",
        role: "PROJECT_MANAGER",
        company: "VLOCK STUDIO",
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: adminPw,
      },
      {
        name: "Ananya Shah",
        email: "client@vlockstudio.in",
        phone: "+91 98765 43210",
        company: "Shah Residence",
        role: "CLIENT",
        avatar: null,
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: clientPw,
      },
      {
        name: "Vikram Desai",
        email: "client2@vlockstudio.in",
        phone: "+91 97654 32100",
        company: "Desai & Co.",
        role: "CLIENT",
        avatar: null,
        status: "ACTIVE",
        emailVerified: true,
        passwordHash: clientPw,
      },
    ])
    .returning();

  /* ---------------- Categories ---------------- */
  const categories = await db
    .insert(projectCategories)
    .values([
      { name: "Residential", slug: "residential", sortOrder: 1 },
      { name: "Commercial", slug: "commercial", sortOrder: 2 },
      { name: "Hospitality", slug: "hospitality", sortOrder: 3 },
      { name: "Turnkey", slug: "turnkey", sortOrder: 4 },
    ])
    .returning();
  const cat = (slug: string) =>
    categories.find((c: { slug: string; id: string }) => c.slug === slug)!.id;

  /* ---------------- Projects ---------------- */
  const projectsSeed = [
    {
      title: "The Monolith House",
      slug: "the-monolith-house",
      categoryId: cat("residential"),
      location: "Bopal, Ahmedabad",
      year: 2025,
      area: "6,400 sq.ft",
      status: "HANDED_OVER",
      progress: 100,
      scope: "Full turnkey architectural design, interiors and construction.",
      description:
        "A monolithic concrete residence designed around a private courtyard. Floor-to-ceiling glass dissolves the boundary between the living spaces and the landscaped garden, while smoked teak panelling adds warmth to the raw material palette.",
      concept:
        "The concept centres on a single sculptural volume — board-formed concrete — punctured by light wells that choreograph daylight across the day. Materials are left honest: concrete, basalt, teak and bronze.",
      featured: true,
      featuredOrder: 1,
      heroImage: "/images/hero-01.jpg",
      coverImage: "/images/hero-01.jpg",
      clientId: clientA.id,
      budget: 48000000,
      timelineText: "14 months",
      published: true,
    },
    {
      title: "Courtyard Villa, Thaltej",
      slug: "courtyard-villa-thaltej",
      categoryId: cat("residential"),
      location: "Thaltej, Ahmedabad",
      year: 2024,
      area: "5,100 sq.ft",
      status: "HANDED_OVER",
      progress: 100,
      scope: "Interior architecture and full turnkey fit-out.",
      description:
        "A family villa re-imagined around a central courtyard. Custom stone hearths, integrated acoustic ceilings and fluted glass partitions define a quiet, luxurious atmosphere.",
      concept:
        "Calacatta marble and Nero Marquina basalt set the material language. Every joinery detail was custom-drawn and site-executed by the studio's own craftsmen.",
      featured: true,
      featuredOrder: 2,
      heroImage: "/images/project-01.jpg",
      coverImage: "/images/project-01.jpg",
      clientId: clientA.id,
      budget: 32000000,
      timelineText: "10 months",
      published: true,
    },
    {
      title: "Flagship Corporate HQ",
      slug: "flagship-corporate-hq",
      categoryId: cat("commercial"),
      location: "SG Highway, Ahmedabad",
      year: 2025,
      area: "18,000 sq.ft",
      status: "CONSTRUCTION",
      progress: 62,
      scope: "Ground-up architecture, interiors and turnkey execution.",
      description:
        "A flagship headquarters for a fintech group: structural steel framing, full-height glazed facades and a double-height reception in patinated bronze and fluted glass.",
      concept:
        "The brief demanded a space that communicates stability and innovation. A restrained monochrome palette is punctuated by warm bronze accents and tactile bouclé upholstery.",
      featured: true,
      featuredOrder: 3,
      heroImage: "/images/project-02.jpg",
      coverImage: "/images/project-02.jpg",
      clientId: clientB.id,
      budget: 95000000,
      timelineText: "18 months",
      published: true,
    },
    {
      title: "The Glass Pavilion",
      slug: "the-glass-pavilion",
      categoryId: cat("hospitality"),
      location: "Kutch, Gujarat",
      year: 2024,
      area: "3,800 sq.ft",
      status: "DESIGN",
      progress: 35,
      scope: "Hospitality pavilion — architecture, interiors, landscaping.",
      description:
        "A boutique hospitality pavilion set within a salt-flat landscape. A floating roof plane shelters a sequence of glass volumes arranged around a reflecting pool.",
      concept: "Minimal structure, maximum landscape. The pavilion frames the horizon rather than competing with it.",
      featured: false,
      heroImage: "/images/project-03.jpg",
      coverImage: "/images/project-03.jpg",
      budget: 26000000,
      timelineText: "12 months",
      published: true,
    },
    {
      title: "Sky Residence Penthouse",
      slug: "sky-residence-penthouse",
      categoryId: cat("residential"),
      location: "Nikol, Ahmedabad",
      year: 2026,
      area: "2,900 sq.ft",
      status: "APPROVED",
      progress: 18,
      scope: "Full interior architecture and turnkey renovation of a penthouse.",
      description:
        "A full renovation of a penthouse near the studio's own headquarters — re-planned around panoramic city views, with a sculptural stone staircase as the centrepiece.",
      concept: "Designing the renovation of a space a few minutes from the studio demanded the highest level of craft discipline.",
      featured: false,
      heroImage: "/images/interior-01.jpg",
      coverImage: "/images/interior-01.jpg",
      clientId: clientA.id,
      budget: 14500000,
      timelineText: "8 months",
      published: true,
    },
    {
      title: "Heritage Retail Boutique",
      slug: "heritage-retail-boutique",
      categoryId: cat("commercial"),
      location: "C.G. Road, Ahmedabad",
      year: 2023,
      area: "1,600 sq.ft",
      status: "HANDED_OVER",
      progress: 100,
      scope: "Retail interiors, joinery and brand integration.",
      description:
        "A jewellery boutique where a monochrome stone envelope makes the product the hero. Hand-finished plaster walls and velvet-lined display niches create a hushed, museum-like atmosphere.",
      concept: "Dark, intimate, precise. A departure from typical retail brightness in favour of drama and focus.",
      featured: false,
      heroImage: "/images/interior-02.jpg",
      coverImage: "/images/interior-02.jpg",
      budget: 9000000,
      timelineText: "6 months",
      published: true,
    },
  ];

  const insertedProjects = await db.insert(projects).values(projectsSeed).returning();

  /* ---------------- Project images ---------------- */
  const galleryFor: Record<string, string[]> = {
    "the-monolith-house": ["/images/hero-01.jpg", "/images/interior-01.jpg", "/images/detail-01.jpg", "/images/material-01.jpg"],
    "courtyard-villa-thaltej": ["/images/project-01.jpg", "/images/interior-02.jpg", "/images/detail-01.jpg"],
    "flagship-corporate-hq": ["/images/project-02.jpg", "/images/material-02.jpg", "/images/interior-01.jpg"],
    "the-glass-pavilion": ["/images/project-03.jpg", "/images/material-01.jpg", "/images/detail-01.jpg"],
    "sky-residence-penthouse": ["/images/interior-01.jpg", "/images/detail-01.jpg", "/images/project-01.jpg"],
    "heritage-retail-boutique": ["/images/interior-02.jpg", "/images/material-02.jpg", "/images/project-03.jpg"],
  };

  const imgRows: (typeof projectImages.$inferInsert)[] = [];
  for (const p of insertedProjects) {
    const urls = galleryFor[p.slug] ?? [p.heroImage ?? "/images/hero-01.jpg"];
    urls.forEach((url, i) => {
      imgRows.push({
        projectId: p.id,
        url,
        alt: `${p.title} — view ${i + 1}`,
        caption: `${p.title}, ${p.location}`,
        sortOrder: i,
        kind: i === 0 ? "HERO" : "GALLERY",
        isBefore: i === 1,
        isAfter: i === 2,
      });
    });
  }
  await db.insert(projectImages).values(imgRows);

  /* ---------------- Milestones ---------------- */
  const milestoneDefs: Array<[string, string, string]> = [
    ["Discovery", "Client brief, site survey and spatial audit.", "COMPLETED"],
    ["Planning", "Programme definition, feasibility and approvals strategy.", "COMPLETED"],
    ["Concept", "Concept design, mood boards and material direction.", "COMPLETED"],
    ["Design", "Detailed architectural and interior design development.", "COMPLETED"],
    ["Approval", "Statutory approvals and structural sign-off.", "COMPLETED"],
    ["Procurement", "Material sourcing, vendor finalisation and BOQ.", "IN_PROGRESS"],
    ["Construction", "Site execution, structural works and MEP.", "PENDING"],
    ["Finishing", "Joinery, stone laying, painting and styling.", "PENDING"],
    ["Handover", "Snagging, commissioning and key handover.", "PENDING"],
  ];

  const msRows: (typeof projectMilestones.$inferInsert)[] = [];
  for (const p of insertedProjects) {
    let completedCount = 0;
    if (p.status === "HANDED_OVER") completedCount = 9;
    else if (p.status === "CONSTRUCTION") completedCount = 6;
    else if (p.status === "DESIGN") completedCount = 4;
    else if (p.status === "APPROVED") completedCount = 5;
    milestoneDefs.forEach(([title, description], i) => {
      const done = i < completedCount;
      const inProgress = i === completedCount;
      msRows.push({
        projectId: p.id,
        title,
        description,
        status: done ? "COMPLETED" : inProgress ? "IN_PROGRESS" : "PENDING",
        progress: done ? 100 : inProgress ? 40 : 0,
        sortOrder: i,
        dueDate: new Date(Date.now() + (i + 1) * 30 * 86400000).toISOString().slice(0, 10),
        completedDate: done ? new Date(Date.now() - (9 - i) * 30 * 86400000).toISOString().slice(0, 10) : null,
      });
    });
  }
  await db.insert(projectMilestones).values(msRows);

  /* ---------------- Services ---------------- */
  await db.insert(services).values([
    {
      title: "Interior Architecture & Design",
      slug: "interior-design",
      category: "Interiors",
      shortDescription:
        "Spatial layout rigor, custom stone fireplace hearths, integrated acoustic ceilings and rare European timber wall cladding.",
      description:
        "We design interiors the way we design buildings — from the plan outward. Every VLOCK interior is developed as a complete architectural proposition: spatial sequencing, bespoke joinery, lighting scenarios and a curated material palette that ages with grace.",
      heroImage: "/images/project-01.jpg",
      icon: "DraftingCompass",
      processSteps: [
        { title: "Brief & Audit", description: "Detailed programme, site audit and lifestyle mapping." },
        { title: "Concept & Direction", description: "Material, light and spatial concept presentation." },
        { title: "Design Development", description: "Drawings, 3D visualisation and joinery details." },
        { title: "Execution", description: "Site supervision and white-glove installation." },
      ],
      deliverables: ["Space planning", "3D visualisation", "Joinery & millwork drawings", "Material board", "Site supervision"],
      featured: true,
      sortOrder: 1,
    },
    {
      title: "Ground-Up Architectural Practice",
      slug: "architecture",
      category: "Architecture",
      shortDescription:
        "Monolithic residential forms, floor-to-ceiling glass facades, structural steel engineering and eco-integrated site massing.",
      description:
        "From first sketch to structural sign-off, our architecture practice produces buildings that are simple in form and obsessive in detail. We work with stone, concrete and steel — materials that define the character of a structure for generations.",
      heroImage: "/images/hero-01.jpg",
      icon: "Landmark",
      processSteps: [
        { title: "Site & Massing", description: "Orientation, climate and site response studies." },
        { title: "Concept Design", description: "Form development and design narrative." },
        { title: "Detailed Design", description: "Structural coordination and construction drawings." },
        { title: "Permits", description: "Statutory approvals and documentation." },
      ],
      deliverables: ["Concept design report", "Architectural drawings", "Structural coordination", "Permit documentation"],
      featured: true,
      sortOrder: 2,
    },
    {
      title: "Full Turnkey Construction & Handover",
      slug: "turnkey-execution",
      category: "Construction",
      shortDescription:
        "End-to-end site management, direct quarry stone sourcing, custom foundry metalwork, white-glove installation and key commissioning.",
      description:
        "Our in-house execution team removes the gap between drawing and reality. From foundations to furniture, one accountable team delivers the project — on programme, on budget, and finished to a standard we are willing to sign.",
      heroImage: "/images/project-02.jpg",
      icon: "HardHat",
      processSteps: [
        { title: "Estimate & BOQ", description: "Transparent cost planning and vendor lock-in." },
        { title: "Procurement", description: "Direct quarry, foundry and millwork sourcing." },
        { title: "Construction", description: "Structured site management with weekly reporting." },
        { title: "Handover", description: "Snagging, commissioning and after-care." },
      ],
      deliverables: ["Cost estimate & BOQ", "Construction schedule", "Weekly progress reports", "Snag-free handover"],
      featured: true,
      sortOrder: 3,
    },
    {
      title: "3D Visualisation & Walkthroughs",
      slug: "3d-visualisation",
      category: "Design",
      shortDescription: "Photorealistic renders, material studies and cinematic walkthroughs that let you see the space before it exists.",
      description:
        "We produce photorealistic imagery and animated walkthroughs at every design stage, so decisions are made with confidence — light, material and scale are tested before a single brick is laid.",
      heroImage: "/images/interior-01.jpg",
      icon: "Box",
      processSteps: [
        { title: "Model", description: "Accurate 3D modelling from design drawings." },
        { title: "Material & Light", description: "Physical material and lighting simulation." },
        { title: "Render", description: "High-resolution stills and cinematic walkthrough." },
      ],
      deliverables: ["Still renders", "Walkthrough film", "Material studies", "Revision sets"],
      featured: false,
      sortOrder: 4,
    },
    {
      title: "Renovation & Adaptive Reuse",
      slug: "renovation",
      category: "Interiors",
      shortDescription: "Surgical renovations that respect what exists — re-planned space, upgraded services and a renewed material story.",
      description:
        "Renovation is an exercise in restraint. We audit the existing structure, retain what deserves to be kept, and rebuild the rest with the same rigour we bring to new construction.",
      heroImage: "/images/interior-02.jpg",
      icon: "Hammer",
      processSteps: [
        { title: "Audit", description: "Structural, services and condition audit." },
        { title: "Re-plan", description: "Spatial re-planning within existing shell." },
        { title: "Upgrade", description: "Services, acoustics and envelope upgrades." },
        { title: "Refinish", description: "New material narrative and styling." },
      ],
      deliverables: ["Condition audit", "Renovation drawings", "Services upgrade plan", "Styled handover"],
      featured: false,
      sortOrder: 5,
    },
    {
      title: "Material & Finish Curation",
      slug: "material-curation",
      category: "Consulting",
      shortDescription: "Direct-sourced stone, rare timber, custom hardware — a curated palette with provenance for every project.",
      description:
        "We maintain a live library of slabs, timbers, metals and textiles sourced from quarries and ateliers we have personally vetted. Our curation service selects, prototypes and installs materials with full provenance documentation.",
      heroImage: "/images/material-01.jpg",
      icon: "Layers",
      processSteps: [
        { title: "Palette", description: "Material direction aligned to design intent." },
        { title: "Sourcing", description: "Direct sourcing with provenance checks." },
        { title: "Prototype", description: "Mocks and samples at full scale." },
        { title: "Install", description: "Installation with documented care." },
      ],
      deliverables: ["Material palette", "Source documentation", "Full-scale samples", "Installation supervision"],
      featured: false,
      sortOrder: 6,
    },
  ]);

  /* ---------------- Materials ---------------- */
  await db.insert(materials).values([
    {
      name: "Rare Basalt & Marble",
      slug: "rare-basalt-marble",
      category: "Marble",
      description: "Calacatta & Nero Marquina slabs, book-matched and hand-finished for feature walls and floors.",
      image: "/images/material-01.jpg",
      finish: "Polished / Honed",
      color: "White, Grey, Black",
      texture: "Veined, Smooth",
      manufacturer: "Direct quarry — Italy & India",
      featured: true,
      sortOrder: 1,
    },
    {
      name: "Smoked European Teak",
      slug: "smoked-european-teak",
      category: "Wood",
      description: "Natural smoke-aged wall millwork and flooring with deep amber undertones.",
      image: "/images/material-02.jpg",
      finish: "Smoked, Oil-waxed",
      color: "Amber Brown",
      texture: "Fine grain, Velvet",
      manufacturer: "European timber atelier",
      featured: true,
      sortOrder: 2,
    },
    {
      name: "Patinated Brushed Bronze",
      slug: "patinated-brushed-bronze",
      category: "Metal",
      description: "Handcrafted Italian hardware, railings and trim in living bronze.",
      image: "/images/detail-01.jpg",
      finish: "Brushed, Patinated",
      color: "Bronze, Raw Umber",
      texture: "Brushed, Matte",
      manufacturer: "Custom foundry — Ahmedabad",
      featured: true,
      sortOrder: 3,
    },
    {
      name: "Tactile Bouclé & Linen",
      slug: "tactile-boucle-linen",
      category: "Fabric",
      description: "Acoustic luxury upholstery in wool bouclé and Belgian linen.",
      image: "/images/interior-01.jpg",
      finish: "Woven",
      color: "Ivory, Sand, Charcoal",
      texture: "Loop pile, Soft",
      manufacturer: "Belgian & Italian mills",
      featured: true,
      sortOrder: 4,
    },
    {
      name: "Fluted Architectural Glass",
      slug: "fluted-architectural-glass",
      category: "Glass",
      description: "Ambient light-diffusing partitions and sliding screens in fluted glass.",
      image: "/images/project-02.jpg",
      finish: "Fluted, Clear / Tinted",
      color: "Clear, Smoke",
      texture: "Ribbed, Translucent",
      manufacturer: "Architectural glass works — Gujarat",
      featured: true,
      sortOrder: 5,
    },
    {
      name: "Hand-plastered Lime Finish",
      slug: "hand-plastered-lime",
      category: "Paint",
      description: "Breathable lime and clay plasters with a soft, mineral depth.",
      image: "/images/interior-02.jpg",
      finish: "Trowelled, Matte",
      color: "Warm White, Sand",
      texture: "Hand-trowelled, Porous",
      manufacturer: "Lime works — Rajasthan",
      featured: false,
      sortOrder: 6,
    },
  ]);

  /* ---------------- Testimonials ---------------- */
  await db.insert(testimonials).values([
    {
      clientName: "Ananya Shah",
      role: "Homeowner",
      company: "Shah Residence, Thaltej",
      text: "VLOCK STUDIO delivered our villa exactly as designed — the stone work alone is a masterclass. Weekly reports kept us informed at every stage, and the handover was genuinely snag-free.",
      rating: 5,
      projectName: "Courtyard Villa, Thaltej",
      featured: true,
    },
    {
      clientName: "Vikram Desai",
      role: "Founder & CEO",
      company: "Fintech group",
      text: "They took our headquarters from an empty shell to a flagship in eighteen months. The attention to detail — from the bronze reception to the acoustic ceilings — is unmatched in Ahmedabad.",
      rating: 5,
      projectName: "Flagship Corporate HQ",
      featured: true,
    },
    {
      clientName: "Meera Krishnan",
      role: "Creative Director",
      company: "Hospitality group",
      text: "The Glass Pavilion concept exceeded our expectations. Their 3D visualisations were so accurate that the built space felt familiar on day one.",
      rating: 5,
      projectName: "The Glass Pavilion",
      featured: true,
    },
    {
      clientName: "Rahul Joshi",
      role: "Director",
      company: "Joshi Jewellers",
      text: "Our boutique feels like a museum. Customers comment on the space before they see the products — exactly the effect we wanted.",
      rating: 4,
      projectName: "Heritage Retail Boutique",
      featured: true,
    },
  ]);

  /* ---------------- Journal ---------------- */
  await db.insert(journalPosts).values([
    {
      title: "Why Honest Materials Age Beautifully",
      slug: "why-honest-materials-age-beautifully",
      excerpt:
        "Concrete, stone and bronze don't just tolerate age — they reward it. A short essay on why we avoid trend finishes in favour of materials that gain character.",
      content:
        "Trend finishes are designed to photograph well on launch day. Honest materials — board-formed concrete, patinating bronze, natural stone — are designed to be lived with.\n\nThe patina of a bronze handrail, the deepening of smoked teak, the way light skims a lime-plastered wall: these are the details a space accumulates over years. When we specify a material, we ask one question first — will it be more beautiful in ten years than it is today?",
      coverImage: "/images/material-01.jpg",
      category: "Materiality",
    },
    {
      title: "The Art of the Site Visit",
      slug: "the-art-of-the-site-visit",
      excerpt:
        "A good site visit changes the design. Notes from the field on how we audit light, orientation and atmosphere before a single drawing is made.",
      content:
        "Before any drawing, we spend time on site — often at different hours. Light vectors, neighbouring massing, the sound of the street, the direction of the breeze. Architecture is the manipulation of these conditions, and you cannot manipulate what you haven't measured.\n\nOur audit sheets are obsessive: solar angles, window sightlines, the character of the approach. The design that follows is a response, not a template.",
      coverImage: "/images/project-02.jpg",
      category: "Process",
    },
    {
      title: "Turnkey: Why One Team Beats Ten Contractors",
      slug: "turnkey-one-team",
      excerpt:
        "The case for a single accountable team — and how it protects your budget, your timeline and your design intent.",
      content:
        "When architecture, interiors and construction sit with one accountable team, the hand-offs that usually leak time and money simply disappear.\n\nThe designer doesn't need to 'defend' a drawing against a contractor who wants to simplify it. The estimator doesn't price against an incomplete design. The client deals with one point of contact from first sketch to key handover.\n\nTurnkey isn't just convenient — it is the only model in which design intent reliably survives the journey to reality.",
      coverImage: "/images/project-03.jpg",
      category: "Practice",
    },
  ]);

  /* ---------------- Documents ---------------- */
  const docProject = insertedProjects.find((p: { slug: string }) => p.slug === "courtyard-villa-thaltej")!;
  await db.insert(documents).values([
    {
      clientId: clientA.id,
      projectId: docProject.id,
      title: "Design & Build Agreement",
      category: "CONTRACT",
      fileUrl: "/api/files/demo-agreement.pdf",
      fileType: "application/pdf",
      fileSize: 248000,
      uploadedBy: "ADMIN",
    },
    {
      clientId: clientA.id,
      projectId: docProject.id,
      title: "Detailed BOQ — Courtyard Villa",
      category: "QUOTATION",
      fileUrl: "/api/files/demo-boq.pdf",
      fileType: "application/pdf",
      fileSize: 312000,
      uploadedBy: "ADMIN",
    },
    {
      clientId: clientA.id,
      projectId: docProject.id,
      title: "Ground Floor Plan — Rev 04",
      category: "FLOOR_PLAN",
      fileUrl: "/api/files/demo-floorplan.pdf",
      fileType: "application/pdf",
      fileSize: 186000,
      uploadedBy: "ADMIN",
    },
    {
      clientId: clientA.id,
      projectId: docProject.id,
      title: "Concept 3D Set — Living & Courtyard",
      category: "3D",
      fileUrl: "/api/files/demo-3d.pdf",
      fileType: "application/pdf",
      fileSize: 454000,
      uploadedBy: "ADMIN",
    },
  ]);

  /* ---------------- Invoices ---------------- */
  const inv1 = (
    await db
      .insert(invoices)
      .values({
        number: "INV-2026-0001",
        clientId: clientA.id,
        projectId: docProject.id,
        issueDate: new Date(Date.now() - 40 * 86400000).toISOString().slice(0, 10),
        dueDate: new Date(Date.now() - 10 * 86400000).toISOString().slice(0, 10),
        status: "PARTIALLY_PAID",
        tax: 18,
        discount: 0,
        notes: "Milestone 2 — Design development & 3D visualisation.",
      })
      .returning()
  )[0];
  await db.insert(invoiceItems).values([
    { invoiceId: inv1.id, description: "Design development — 3D visualisations & walkthrough", quantity: 1, unitAmount: 450000 },
    { invoiceId: inv1.id, description: "Joinery & millwork detailing (36 drawings)", quantity: 36, unitAmount: 12500 },
  ]);
  await db.insert(payments).values([
    {
      invoiceId: inv1.id,
      amount: 450000,
      method: "Bank transfer",
      reference: "UTR 8841235567",
      note: "Advance on milestone 2",
    },
  ]);

  const inv2 = (
    await db
      .insert(invoices)
      .values({
        number: "INV-2026-0002",
        clientId: clientA.id,
        projectId: docProject.id,
        issueDate: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10),
        status: "SENT",
        tax: 18,
        discount: 0,
        notes: "Milestone 3 — Construction documentation.",
      })
      .returning()
  )[0];
  await db.insert(invoiceItems).values([
    { invoiceId: inv2.id, description: "Construction documentation & BOQ finalisation", quantity: 1, unitAmount: 380000 },
  ]);

  /* ---------------- Conversation & messages ---------------- */
  const convo = (
    await db
      .insert(conversations)
      .values({
        clientId: clientA.id,
        projectId: docProject.id,
        staffId: admin.id,
        subject: "Courtyard Villa — stone selection",
      })
      .returning()
  )[0];
  await db.insert(messages).values([
    {
      conversationId: convo.id,
      senderId: admin.id,
      body: "Good morning Ananya — the Calacatta slabs for the living room hearth have arrived at the workshop. Would you like to visit this week to approve the book-match?",
      readAt: new Date(),
    },
    {
      conversationId: convo.id,
      senderId: clientA.id,
      body: "Wonderful! I can come Thursday at 4pm. Please share the workshop address.",
      readAt: new Date(),
    },
    {
      conversationId: convo.id,
      senderId: admin.id,
      body: "Thursday 4pm works. It's the Nikol workshop — I'll send the exact location and parking instructions in a follow-up.",
    },
  ]);

  /* ---------------- Appointments ---------------- */
  await db.insert(appointments).values([
    {
      clientId: clientA.id,
      projectId: docProject.id,
      type: "SITE_VISIT",
      date: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
      time: "16:00",
      location: "Courtyard Villa site, Thaltej",
      notes: "Stone cladding progress review.",
      status: "CONFIRMED",
    },
    {
      clientId: clientA.id,
      projectId: docProject.id,
      type: "OFFICE_MEETING",
      date: new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10),
      time: "11:30",
      location: "VLOCK STUDIO, Roseville Sky, Nikol",
      notes: "Material palette sign-off — furniture package.",
      status: "PENDING",
    },
    {
      clientId: clientB.id,
      projectId: insertedProjects.find((p: { slug: string }) => p.slug === "flagship-corporate-hq")!.id,
      type: "ONLINE_MEETING",
      date: new Date(Date.now() + 6 * 86400000).toISOString().slice(0, 10),
      time: "17:00",
      location: "Google Meet",
      notes: "Façade glazing sample review.",
      status: "CONFIRMED",
      meetingLink: "https://meet.google.com/vlock-demo",
    },
  ]);

  /* ---------------- Leads / consultations ---------------- */
  await db.insert(leads).values([
    {
      name: "Priya Nair",
      email: "priya.nair@example.in",
      phone: "+91 90000 11111",
      projectType: "Residential — New Construction",
      location: "Gandhinagar",
      propertySize: "4,200 sq.ft",
      budget: "₹2.5 Cr – ₹3 Cr",
      timeline: "Start within 6 months",
      requirements: "Ground-up villa with a central courtyard, 4 bedrooms, home office.",
      status: "NEW",
      assignedTo: null,
      notes: null,
    },
    {
      name: "Kunal Mehta",
      email: "kunal.mehta@example.in",
      phone: "+91 90000 22222",
      projectType: "Commercial — Office Fit-out",
      location: "SG Highway, Ahmedabad",
      propertySize: "8,000 sq.ft",
      budget: "₹1.8 Cr – ₹2.2 Cr",
      timeline: "Immediate",
      requirements: "Full turnkey fit-out of a two-floor office, 60 workstations.",
      status: "CONTACTED",
      assignedTo: admin.id,
      notes: "Intro call done; site visit scheduled.",
    },
    {
      name: "Sana Kapoor",
      email: "sana.kapoor@example.in",
      phone: "+91 90000 33333",
      projectType: "Interior Renovation",
      location: "Bopal, Ahmedabad",
      propertySize: "2,100 sq.ft",
      budget: "₹60 L – ₹80 L",
      timeline: "Flexible",
      requirements: "Full renovation of an apartment — kitchen, bathrooms, flooring.",
      status: "QUALIFIED",
      assignedTo: designer.id,
      notes: "Budget confirmed. Awaiting floor plans.",
    },
  ]);

  await db.insert(consultations).values([
    {
      name: "Harshil Vyas",
      email: "harshil@example.in",
      phone: "+91 90000 44444",
      projectType: "Hospitality",
      message: "Interested in a design consultation for a 12-key boutique stay near Kutch.",
      budget: "₹4 Cr",
      timeline: "Next quarter",
      status: "NEW",
    },
    {
      name: "Deepa Raman",
      email: "deepa@example.in",
      phone: "+91 90000 55555",
      projectType: "Residential — Interiors",
      message: "We need help with materials and finishes for our penthouse in Nikol.",
      budget: "₹1.2 Cr",
      timeline: "This month",
      status: "NEW",
    },
  ]);

  /* ---------------- Notifications ---------------- */
  await db.insert(notifications).values([
    { userId: clientA.id, title: "Site visit confirmed", body: "Your site visit on the Courtyard Villa is confirmed for 4:00 PM." },
    { userId: clientA.id, title: "New invoice", body: "INV-2026-0002 has been issued. Due in 25 days." },
    { userId: admin.id, title: "New inquiry", body: "Priya Nair submitted a construction inquiry." },
  ]);

  /* ---------------- Team ---------------- */
  await db.insert(teamMembers).values([
    { name: "Rohan Chauhan", role: "Principal Architect & Founder", bio: "Leads the studio's architectural practice and design vision.", sortOrder: 1 },
    { name: "Ishita Mehta", role: "Head of Interiors", bio: "Directs the interiors practice and material curation.", sortOrder: 2 },
    { name: "Arjun Patel", role: "Director — Projects & Construction", bio: "Owns site execution, procurement and handover.", sortOrder: 3 },
  ]);

  /* ---------------- Settings ---------------- */
  await db.insert(settings).values([
    {
      key: "site",
      value: {
        tagline: "Transforming spaces through architecture, interiors and turnkey execution.",
        contactEmail: "",
        contactPhone: "",
        businessHours: "",
        heroImage: "/images/hero-01.jpg",
        social: { instagram: "", linkedin: "", behance: "" },
      },
    },
  ]);

  /* ---------------- Sample files ---------------- */
  await generateSampleFiles();

  console.log("[seed] VLOCK STUDIO database seeded.");
}

/**
 * Generates small, valid sample files (PDF) used by seeded documents.
 * These live outside the repo build and are served by the protected file API.
 */
async function generateSampleFiles() {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "data", "uploads");
  fs.mkdirSync(dir, { recursive: true });

  const samples: Record<string, string> = {
    "demo-agreement.pdf": "VLOCK STUDIO by RC — Design & Build Agreement (sample)",
    "demo-boq.pdf": "VLOCK STUDIO by RC — Detailed Bill of Quantities (sample)",
    "demo-floorplan.pdf": "VLOCK STUDIO by RC — Ground Floor Plan Rev 04 (sample)",
    "demo-3d.pdf": "VLOCK STUDIO by RC — Concept 3D Set (sample)",
  };

  for (const [file, text] of Object.entries(samples)) {
    const fp = path.join(dir, file);
    if (!fs.existsSync(fp)) {
      fs.writeFileSync(fp, makePdf(text));
    }
  }
}

function makePdf(text: string): Buffer {
  const lines = text.split("\n");
  const objs: string[] = [];
  const add = (s: string) => {
    objs.push(s);
    return objs.length;
  };
  let content = "BT /F1 14 Tf 60 760 Td 14 TL\n";
  for (const line of lines) {
    content += `(${line}) Tj T*\n`;
  }
  content += "ET";
  const cid = add(`${content.length} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const fid = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageId = add(
    `<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Contents ${cid} 0 R /Resources << /Font << /F1 ${fid} 0 R >> >> >>`
  );
  const pagesId = add(`<< /Type /Pages /Kids [${pageId} 0 R] /Count 1 >>`);
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let i = 0; i < objs.length; i++) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}
