// Original content of nexus-spaces-in-focus (reference site), copied verbatim.
// Used only to generate supabase/migrations/0002_seed.sql.

const I = (f) => `/images/${f}`;

export const images = [
  "nexus-logo-transparent.png", "nexus-full-logo.png", "nexus-logo.webp",
  "clientHouseTrees.jpg", "clientStairLiving.jpg", "clientLounge.jpg", "clientBedroom.jpg",
  "clientFarmhouseFront.jpg", "clientFarmhouseSide.jpg", "clientIvoryBedroom.jpg", "clientIvoryLiving.jpg",
  "clientIvoryLounge.jpg", "clientWhiteKitchen.jpg", "clientKitchenBar.jpg", "clientTerracottaVilla.jpg",
  "clientStoneCottage.jpg", "clientHipRoofBungalow.jpg", "clientBungalowSide.jpg", "clientTwinGableResidence.jpg",
  "clientHouseFront.webp", "clientHousePorch.webp", "clientHouseGarden.webp",
];

export const settings = {
  site_name: "Nexus Architecture and Interior",
  short_name: "Nexus",
  tagline: "Spaces That Inspire. Architecture That Lasts.",
  description:
    "Nexus Architecture and Interior is a design-focused studio creating meaningful architecture and refined interiors — residential, villa, commercial and renovation design.",
  logo_url: I("nexus-logo-transparent.png"),
  favicon_url: "/favicon.png",
  phone: "9846678787",
  landline: "0483 2728787",
  email: "nexus.edp@gmail.com",
  address: "Nexus Architecture & Interior, Edavannappara, Calicut Road, Malappuram 673645",
  hours: "Monday – Saturday, by appointment",
  contact_note: "Site visits and studio meetings by appointment.",
  whatsapp_number: "919846678787",
  whatsapp_message: "Hello Nexus Architecture & Interior, I would like to discuss a project.",
  instagram_url: "https://www.instagram.com/nexus_architecture_interior?vrfl=MWV4b3R2Y3FldDRpbA==",
  facebook_url: "https://www.facebook.com/share/194m3hDRGX/",
  youtube_url: "https://youtube.com/channel/UC6pbwUyiOb-jJp79xGIBE1g?si=9cLcjctWQThbhrCd",
  footer_tags: "Architecture · Interiors · Landscape · Renovation",
  seo_title: "Nexus Architecture and Interior — Spaces That Inspire",
  seo_description:
    "Premium architecture and interior design studio. Contemporary residences, luxury villas, refined interiors, renovation and landscape design — spaces that inspire, architecture that lasts.",
  og_image_url: I("clientHouseTrees.jpg"),
};

export const heroSlides = [
  { image_url: I("clientHouseTrees.jpg"), title: "Spaces That Inspire.\nArchitecture That Lasts.", text: "Thoughtfully designed architecture and interiors that bring vision, functionality, and timeless elegance together." },
  { image_url: I("clientStairLiving.jpg"), title: "Light-Filled Homes,\nDesigned Around You.", text: "Double-height living, open stairs and generous glazing that bring air and daylight deep inside." },
  { image_url: I("clientLounge.jpg"), title: "Interiors Crafted\nfor the Way You Live.", text: "Warm, considered living spaces where light, material and detail work quietly together." },
  { image_url: I("clientBedroom.jpg"), title: "Bedrooms Made\nfor Quiet Comfort.", text: "Calm, warmly lit private spaces finished with care in every detail." },
];

const aboutIntro =
  "Nexus Architecture & Interior brings 13 years of proven expertise in transforming structural concepts into high-caliber residential and commercial spaces with active sites across Kerala. From ground-up civil construction and architectural planning to refined interior fit-outs, we deliver seamless, end-to-end execution under one roof. Our commitment to climate-resilient materials, precision spatial design, and strict timeline management ensures every environment is built to last. Partner with us to craft functional, visually powerful spaces tailored specifically to your lifestyle or business vision anywhere in Kerala.";

const aboutPillars = [
  { title: "Our Vision", body: "To design spaces with lasting character — architecture that feels inevitable in its setting and interiors that grow more loved with time." },
  { title: "Our Design Philosophy", body: "We begin with how a space will be lived in. Proportion, daylight and material honesty guide every decision before ornament ever enters the conversation." },
  { title: "Our Commitment to Quality", body: "From the first sketch to the final site visit, we hold every detail to the same standard — drawings that builders can trust, and finishes chosen to age gracefully." },
  { title: "Architecture Meets Functionality", body: "Beauty and utility are not competing priorities. Our plans choreograph movement, storage, light and airflow so elegance is never at the expense of daily ease." },
];

const philosophy = [
  { title: "Timeless Design", body: "We design for decades, not seasons — forms and palettes that outlast trends." },
  { title: "Purposeful Spaces", body: "Every room earns its place, shaped around the rituals of the people who use it." },
  { title: "Material Excellence", body: "Stone, timber, lime and steel — chosen for honesty, texture and longevity." },
  { title: "Natural Light", body: "Daylight is our primary material. We compose with sun, shade and shadow." },
  { title: "Functional Beauty", body: "Grace and utility designed together, so nothing beautiful is impractical." },
  { title: "Attention to Detail", body: "Junctions, reveals and thresholds — the small decisions that make a space feel complete." },
];

const process = [
  { number: "01", title: "Discovery & Consultation", body: "Understanding the client's vision, requirements, lifestyle, and budget." },
  { number: "02", title: "Concept & Planning", body: "Developing the design direction, space planning, and initial concepts." },
  { number: "03", title: "Design Development", body: "Refining layouts, materials, finishes, and architectural details." },
  { number: "04", title: "Design Presentation", body: "Presenting the developed design, visualisations, and relevant documentation." },
  { number: "05", title: "Execution Coordination", body: "Supporting project execution and coordination according to the agreed scope." },
];

export const pages = {
  studio: {
    about_headline: "Designing Beyond Boundaries.",
    about_intro: aboutIntro,
    about_pillars: aboutPillars,
    philosophy,
    process,
    cta: {
      eyebrow: "Start a Conversation",
      title: "Let's Design Your Next Space.",
      body: "Tell us about your site, your ambitions and your timeline — we'll respond with an honest, considered next step.",
    },
  },
  home: {
    sections: { about: true, philosophy: true, featured: true, interior: true, exterior: true, services: true, process: true, testimonials: true, cta: true },
    about: { eyebrow: "About Nexus", image_main: I("clientFarmhouseFront.jpg"), image_main_alt: "Sculptural white architecture by the studio", image_secondary: I("clientIvoryBedroom.jpg"), image_secondary_alt: "Warm interior detail", link_label: "More About the Studio" },
    philosophy: { eyebrow: "Design Philosophy", heading: "Six principles behind every space we shape." },
    featured: { eyebrow: "Featured Projects", heading: "Selected work from the studio.", link_label: "View All Projects" },
    interior: { eyebrow: "Interior Projects", heading: "Our finest interiors.", link_label: "View Projects" },
    exterior: { eyebrow: "Exterior Projects", heading: "Homes shaped for their setting.", link_label: "View Projects" },
    services: { eyebrow: "Our Services", heading: "From first sketch to final site visit.", link_label: "All Services" },
    process: { eyebrow: "Our Process", heading: "A clear path from vision to reality.", link_label: "The Full Process" },
    testimonials: { eyebrow: "Client Voices" },
  },
  about: {
    hero_image: I("clientTerracottaVilla.jpg"),
    hero_eyebrow: "About Nexus",
    hero_title: "Designing Beyond Boundaries.",
    hero_description: "A design-focused studio dedicated to creating meaningful architectural spaces and refined interiors.",
    studio_eyebrow: "The Studio",
    studio_heading: "Architecture and interiors, designed as one.",
    studio_paragraph: "We work across residential architecture, luxury villas, interior design, commercial spaces and renovation — always with the same intention: spaces that feel calm, purposeful and enduring.",
    side_image: I("clientIvoryLiving.jpg"),
    side_image_alt: "Refined interior composed in warm neutral materials",
    side_caption: "Architecture meets functionality",
    guide_eyebrow: "What Guides Us",
    guide_heading: "Timeless, purposeful, precise.",
    guide_images: [I("clientHouseTrees.jpg"), I("clientIvoryLounge.jpg"), I("clientWhiteKitchen.jpg"), I("clientFarmhouseSide.jpg"), I("clientIvoryBedroom.jpg"), I("clientStairLiving.jpg")],
    team_eyebrow: "Our Team",
    team_heading: "The people behind the practice.",
    awards_eyebrow: "Recognition",
    awards_heading: "Awards & achievements.",
    seo_title: "About Us — Nexus Architecture and Interior",
    seo_description: "Nexus Architecture and Interior is a design-focused studio creating meaningful architectural spaces and refined interiors — our vision, philosophy and commitment to quality.",
  },
  projects: {
    hero_image: I("clientHouseTrees.jpg"),
    hero_eyebrow: "Our Work",
    hero_title: "Projects",
    hero_description: "Completed homes and upcoming design studies by the studio across Kerala.",
    intro_note: "Genuine work by Nexus Architecture & Interior — completed homes and upcoming designs.",
    completed_label: "Completed Project",
    study_label: "Upcoming Projects",
    cta: { eyebrow: "Your Project Next", title: "Have a Site in Mind?", body: "Whether it's a new residence, an interior refresh or a renovation, we'd be glad to discuss it." },
    detail_cta: { eyebrow: "Enquire", title: "Discuss a Project Like This.", body: "Every project starts with a conversation about your site, your brief and your budget." },
    seo_title: "Projects — Nexus Architecture and Interior",
    seo_description: "Residential, villa and interior projects by Nexus Architecture & Interior across Kerala — completed homes and upcoming design studies.",
  },
  services: {
    hero_image: I("clientStoneCottage.jpg"),
    hero_eyebrow: "Our Services",
    hero_title: "Design services for every scale.",
    hero_description: "Complete architectural and interior design services — delivered with the same care whether the project is a compact apartment or a bespoke villa.",
    link_label: "Discuss This Service",
    cta: { eyebrow: "Not Sure Where to Start?", title: "Begin with a Consultation.", body: "A focused design consultation is the simplest way to test ideas, understand feasibility and plan your budget." },
    seo_title: "Services — Nexus Architecture and Interior",
    seo_description: "Architectural design, residential and villa design, interiors, space planning, exterior and landscape design, renovation and design consultation.",
  },
  process: {
    hero_image: I("clientHousePorch.webp"),
    hero_eyebrow: "How We Work",
    hero_title: "Our Design Process",
    hero_description: "Five clear stages take every project from an initial conversation to coordinated execution on site.",
    expect_eyebrow: "Working With Us",
    expect_heading: "What you can expect at every stage.",
    expect_body: "Clear communication, documented decisions and drawings detailed enough to build from. You will always know what stage your project is in, what happens next, and what is needed from you.",
    expect_image: I("clientKitchenBar.jpg"),
    cta: { eyebrow: "Stage One", title: "It Starts with a Conversation.", body: "Book a discovery consultation and we'll map your vision, requirements and budget together." },
    seo_title: "Design Process — Nexus Architecture and Interior",
    seo_description: "Our five-stage design process: discovery and consultation, concept and planning, design development, design presentation, and execution coordination.",
  },
  founder: {
    hero_image: I("clientFarmhouseSide.jpg"),
    hero_eyebrow: "The Person Behind the Practice",
    hero_title: "The Founder",
    hero_description: "Mr. Najeebudheen K, Managing Director of Nexus Architecture & Interior.",
    message_eyebrow: "A Message from the Managing Director",
    highlights_heading: "Selected design highlights",
    highlights_label: "Completed projects",
    cta: { eyebrow: "Speak Directly", title: "Talk with the Architect.", body: "Enquiries reach the studio directly — the founder personally reviews every project brief." },
    seo_title: "Founder — Nexus Architecture and Interior",
    seo_description: "The founder's design philosophy, professional journey and vision for Nexus Architecture and Interior — a studio where every project receives personal attention.",
  },
  contact: {
    hero_image: I("clientHipRoofBungalow.jpg"),
    hero_eyebrow: "Contact & Project Enquiry",
    hero_title: "Let's Discuss Your Project.",
    form_eyebrow: "Project Enquiry",
    form_heading: "Tell us about your project.",
    side_image: I("clientLounge.jpg"),
    budget_options: ["Under ₹50 lakh", "₹50 lakh – ₹1 crore", "₹1 crore – ₹3 crore", "₹3 crore – ₹5 crore", "Above ₹5 crore", "Prefer to discuss"],
    start_options: ["Immediately", "Within 3 months", "3 – 6 months", "6 – 12 months", "Exploring options"],
    success_title: "Thank you — your enquiry has been received.",
    success_body: "The studio reviews every enquiry personally and will respond as soon as possible, usually within two working days.",
    seo_title: "Contact & Project Enquiry — Nexus Architecture and Interior",
    seo_description: "Start your project with Nexus Architecture and Interior. Share your site, project type, budget and timeline — every enquiry is reviewed personally by the studio.",
  },
  privacy: {
    hero_image: I("clientHouseGarden.webp"),
    hero_eyebrow: "Legal",
    hero_title: "Privacy Policy",
    hero_description: "How we collect, use and protect the information you share through this website.",
    sections: [
      { title: "1. Information We Collect", body: "When you submit a project enquiry through this website, we collect the details you provide: your name, email address, phone number, project type, project location, approximate budget, expected start date and your project brief. We collect nothing else beyond what is needed to respond to your enquiry." },
      { title: "2. How We Use Your Information", body: "Enquiry details are used solely to respond to your request — to contact you about your project, prepare a proposal or schedule a consultation. We do not sell, rent or share your personal information with third parties for marketing purposes." },
      { title: "3. Storage and Security", body: "Enquiries are transmitted over an encrypted connection and stored in a secured database with access limited to the studio team. We retain enquiry information only as long as needed to manage your project or enquiry, after which it may be deleted on request." },
      { title: "4. Your Rights", body: "You may request access to, correction of, or deletion of the personal information you have shared with us at any time by contacting the studio using the details on our Contact page." },
      { title: "5. Cookies and Analytics", body: "This website does not use advertising cookies. If basic usage analytics are enabled in future, they will be limited to aggregate, non-identifying data and this policy will be updated accordingly." },
      { title: "6. Updates to This Policy", body: "This policy may be updated from time to time. The current version is always available on this page. Last updated: October 2026." },
    ],
    seo_title: "Privacy Policy — Nexus Architecture and Interior",
    seo_description: "How Nexus Architecture and Interior collects, uses and protects the information you share through this website.",
  },
};

export const categories = [
  "Residential Architecture", "Luxury Villas", "Interior Design", "Living Spaces", "Commercial Spaces", "Renovation and Remodelling",
];

// Order and featured flags reproduce the reference homepage
// (Completed first, then the first two design studies).
export const projects = [
  {
    slug: "twin-gable-residence", name: "Twin Gable Residence", category: "Residential Architecture", status: "Design Study",
    location: "Kerala, India", year: "2025", cover: I("clientTwinGableResidence.jpg"), featured: true,
    summary: "A two-storey white residence with twin gables, round feature windows, a covered sit-out and landscaped paved approach.",
    overview: "A bright contemporary family home composed of layered gables and deep balconies, set within a landscaped plot.",
    concept: "Symmetrical gables, timber-framed windows and a shaded sit-out give the home a calm, classic presence suited to the Kerala climate.",
    highlights: ["Twin gable elevation with round feature windows", "Covered sit-out and upper balconies", "Timber-framed glazing throughout", "Paved and landscaped front court"],
    interior: "Large windows bring daylight and cross-ventilation into the living spaces.",
    materials: "Plastered masonry, dark roof tiles, timber windows and natural stone paving.",
    gallery: [[I("clientTwinGableResidence.jpg"), "Front elevation"]],
  },
  {
    slug: "ivory-luxury-interiors", name: "Ivory Luxury Interiors", category: "Interior Design", status: "Design Study",
    location: "Kerala, India", year: "2025", cover: I("clientIvoryLiving.jpg"), featured: true,
    summary: "A complete home interior in soft ivory and warm beige — a luxury kitchen, breakfast bar, formal living and a serene modern bedroom.",
    overview: "This interior brings the whole home into one calm palette. Open living areas, a fully fitted white kitchen with a breakfast bar and a restful master bedroom are designed to feel bright, spacious and easy to live in.",
    concept: "Layered neutral tones, sheer full-height curtains and sculptural pendant lighting create a quiet luxury, while marble-finish floors carry light through every room.",
    highlights: ["Luxury white modular kitchen with island breakfast bar", "Formal living with sculptural pendant lighting", "Modern master bedroom with upholstered headboard and wardrobe wall", "Marble-finish flooring and full-height drapery throughout"],
    interior: "Each room shares the same soft palette, so the home flows seamlessly from kitchen to living to bedroom.",
    materials: "Matte lacquered cabinetry, quartz worktops, marble-finish tiles, fabric upholstery, wall panelling and warm LED lighting.",
    gallery: [
      [I("clientWhiteKitchen.jpg"), "Luxury white kitchen"],
      [I("clientKitchenBar.jpg"), "Kitchen island with breakfast bar"],
      [I("clientIvoryLiving.jpg"), "Formal living room"],
      [I("clientIvoryLounge.jpg"), "Living lounge with pendant light"],
      [I("clientIvoryBedroom.jpg"), "Modern master bedroom"],
    ],
  },
  {
    slug: "white-farmhouse-residence", name: "White Farmhouse Residence", category: "Residential Architecture", status: "Design Study",
    location: "Kerala, India", year: "2025", cover: I("clientFarmhouseFront.jpg"), featured: false,
    summary: "A two-storey white farmhouse-style home with board-and-batten walls, dormer windows and a wraparound porch set in a landscaped garden.",
    overview: "A crisp white family residence with steep dark roofs and dormers, designed around a generous covered porch and a paved garden court.",
    concept: "Classic farmhouse proportions meet a tropical setting — deep porches give shade, and tall windows fill the interiors with daylight.",
    highlights: ["Board-and-batten white facade with dark roofing", "Dormer windows and layered gables", "Wraparound covered porch", "Landscaped garden with paved stepping-stone court"],
    interior: "Large windows along the porch connect the living spaces directly to the garden.",
    materials: "Textured white cladding, dark roof tiles, timber-framed glazing and natural stone paving.",
    gallery: [[I("clientFarmhouseFront.jpg"), "Front elevation with porch"], [I("clientFarmhouseSide.jpg"), "Side view across the garden"]],
  },
  {
    slug: "kerala-signature-homes", name: "Kerala Signature Homes", category: "Luxury Villas", status: "Design Study",
    location: "Kerala, India", year: "2024", cover: I("clientTerracottaVilla.jpg"), featured: false,
    summary: "A collection of the studio's signature residences — a terracotta-roofed villa, a stone-clad cottage home and a classic columned bungalow.",
    overview: "Three homes, three characters: each designed around its plot, its family and the tropical Kerala climate.",
    concept: "Sloping roofs, deep verandas and rich natural materials give each residence a timeless presence among the palms.",
    highlights: ["Terracotta-roofed single-storey villa", "Stone-clad cottage home with arched windows", "Columned bungalow with a grand entrance porch", "Landscaped approaches and driveways"],
    interior: "Interiors open to verandas and gardens, keeping each home bright and naturally ventilated.",
    materials: "Clay roof tiles, natural stone cladding, plastered masonry, timber joinery and paved driveways.",
    gallery: [
      [I("clientTerracottaVilla.jpg"), "Terracotta-roofed villa"],
      [I("clientStoneCottage.jpg"), "Stone cottage home at dusk"],
      [I("clientHipRoofBungalow.jpg"), "Columned bungalow"],
      [I("clientBungalowSide.jpg"), "Bungalow porch and paved court"],
    ],
  },
  {
    slug: "gabled-garden-residence", name: "Gabled Garden Residence", category: "Residential Architecture", status: "Completed",
    location: "Kerala, India", year: "2024", cover: I("clientHouseTrees.jpg"), featured: true,
    summary: "A completed two-storey family home with layered white gables, a generous porch and a garden setting framed by mature trees.",
    overview: "Replacing an older house that lacked rooms and facilities, this completed residence gives the family a spacious landing and sitting area, generous bedrooms and a home that opens fully to its green surroundings.",
    concept: "Multiple gabled roofs break the mass into a calm, residential rhythm, while large glass windows bring in plenty of air and light and frame the natural beauty outside.",
    highlights: ["Layered gable roofs with a crisp white finish", "Spacious landing and sitting area with large glazing", "Covered front porch and upper balcony", "Landscaped lawn and driveway within a tree-lined plot"],
    interior: "Interiors centre on bright, airy shared spaces with views to the garden, designed for comfortable everyday family living.",
    materials: "Plastered masonry walls, sloped roofing, large glazed openings, metal railings and a landscaped garden.",
    gallery: [
      [I("clientHouseFront.webp"), "Front elevation among the trees"],
      [I("clientHousePorch.webp"), "Porch, lawn and balcony"],
      [I("clientHouseGarden.webp"), "Residence framed by greenery"],
      [I("clientHouseTrees.jpg"), "Gabled elevation within the trees"],
      [I("clientStairLiving.jpg"), "Double-height living with timber stair"],
      [I("clientLounge.jpg"), "Sitting lounge with brass screen"],
      [I("clientBedroom.jpg"), "Master bedroom"],
    ],
  },
];

export const services = [
  ["Architectural Design", I("clientHouseTrees.jpg"), "Complete architectural design from first sketches to detailed construction documentation — buildings shaped by site, climate and the lives they hold."],
  ["Residential Design", I("clientFarmhouseFront.jpg"), "Homes designed around the daily rituals of the families who live in them, from compact urban plots to generous family houses."],
  ["Villa Design", I("clientTerracottaVilla.jpg"), "Bespoke villa architecture where pools, courts, verandas and gardens are composed as carefully as the rooms themselves."],
  ["Interior Design", I("clientIvoryLiving.jpg"), "Refined interior schemes — space planning, furniture, lighting, materials and bespoke joinery, delivered as one coherent vision."],
  ["Space Planning", I("clientKitchenBar.jpg"), "Rigorous plans that choreograph movement, storage and light, making every square metre work quietly and beautifully."],
  ["Exterior Design", I("clientStoneCottage.jpg"), "Facade composition, material palettes and architectural details that give a building presence in its streetscape."],
  ["Landscape Design", I("clientFarmhouseSide.jpg"), "Gardens, courts and terraces designed with the architecture — shade, water and planting as extensions of the plan."],
  ["Renovation and Remodelling", I("clientStairLiving.jpg"), "Sensitive transformation of existing buildings — retaining what deserves to stay, re-planning what no longer serves."],
  ["Design Consultation", I("clientHipRoofBungalow.jpg"), "Focused advisory sessions on feasibility, layout, materials and budgets — before you commit to a full project."],
];

export const testimonials = [
  ["We had an old two-story house that didn't have enough rooms or proper facilities. After seeing a YouTube video by Nexus Architecture featuring a house in Valanchery, we really liked their work. We contacted their Edavanna office and collaborated with them to plan our new home. The design includes a spacious landing and sitting area with large glass windows that let in plenty of air and light, making it perfect for enjoying the natural beauty outside. Overall, the house is exactly what we dreamed of, with all facilities we need, and we are incredibly happy and satisfied with the result....", "Gopinadhan Neerad, Near Calicut Airport"],
  ["Since I live in Germany, the entire project was managed seamlessly online. The team handled everything from the planning stage to execution, and I only visited here to see the final output. Seeing the final elevation in reality for the first time was an incredible experience. Arriving late at night and going straight to see the project without even calling the team shows how eager we were, and the result exceeded expectations. The close collaboration on every detail of the elevation ensured our vision was perfectly executed. The team's immense effort and dedication brought our ideas to life, making the entire project truly exciting.", "Mr . MohammedAli Nishad"],
  ["We discovered Nexus' work through a home video on YouTube and were highly impressed. After completing our home with them, we couldn’t be happier. We were impressed by their quality and design from the start, and the daily construction updates made the process wonderful. Najeeb and the team handled everything professionally and supportively, exceeding our expectations. We highly recommend the Nexus team...", "Jiji Benny Kotttayam."],
];

export const founder = {
  name: "Mr. Najeebudheen K",
  designation: "Managing Director",
  message:
    "“At Nexus Architecture & Interior, our commitment goes beyond constructing buildings—we design functional environments built to last. For 13 years, our focus has remained steadfast on engineering precision, honest material choices, and seamless execution. Whether crafting a family home or a high-performance commercial space, we take complete ownership of every structural and design detail.”",
};

export const interiorShowcase = [
  [I("clientStairLiving.jpg"), "Double-Height Living"], [I("clientWhiteKitchen.jpg"), "Luxury White Kitchen"],
  [I("clientIvoryBedroom.jpg"), "Modern Bedroom"], [I("clientLounge.jpg"), "Brass Screen Lounge"],
  [I("clientKitchenBar.jpg"), "Kitchen Breakfast Bar"], [I("clientIvoryLiving.jpg"), "Ivory Living Room"],
  [I("clientBedroom.jpg"), "Master Bedroom"],
];

export const exteriorShowcase = [
  [I("clientHouseTrees.jpg"), "Residence in the Trees"], [I("clientFarmhouseFront.jpg"), "White Farmhouse Residence"],
  [I("clientTerracottaVilla.jpg"), "Terracotta Villa"], [I("clientStoneCottage.jpg"), "Stone Cottage Home"],
  [I("clientHipRoofBungalow.jpg"), "Columned Bungalow"], [I("clientHouseFront.webp"), "Gabled Garden Residence"],
  [I("clientFarmhouseSide.jpg"), "Farmhouse Garden View"],
];
