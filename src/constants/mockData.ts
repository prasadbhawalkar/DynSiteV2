import { DynsiteData, DynpageComponentType } from "../types";

export const MOCK_DYNSITE_DATA: DynsiteData = {
  homePage: "Home",
  settings: {
    site_name: "Dynasite Demo Site",
    tagline: "The Future of Dynamic Web",
    footer_text: "Built with ❤️ using Dynasite",
    hero_style_waves: "canvas-waves bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white py-24 px-6 text-center rounded-3xl shadow-2xl overflow-hidden my-8 border border-indigo-500/20",
    hero_style_particles: "canvas-particles bg-slate-950 text-emerald-400 py-20 px-6 text-center rounded-2xl shadow-xl overflow-hidden my-8 border border-emerald-900/40",
    hero_style_grid: "canvas-grid bg-neutral-900 text-cyan-400 py-20 px-6 text-center rounded-2xl shadow-xl overflow-hidden my-8 border border-cyan-900/40",
    hero_style_minimal: "canvas-none bg-white text-slate-900 border border-slate-200 py-16 px-6 text-center rounded-xl shadow-sm my-8",
    card_featured: "p-8 bg-gradient-to-br from-indigo-50 to-white rounded-3xl border border-indigo-100 shadow-md",
    frame_grid_2col: "grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 border-2 border-indigo-100 rounded-3xl bg-white shadow-xl my-8 max-w-4xl mx-auto",
    frame_browser: "frame_browser max-w-4xl mx-auto border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-2xl my-8",
    frame_circle: "frame_circle rounded-full aspect-square w-64 h-64 mx-auto shadow-2xl border-4 border-white my-8",
    frame_glass: "frame_glass max-w-4xl mx-auto p-6 rounded-3xl backdrop-blur-2xl bg-white/40 dark:bg-slate-900/50 border border-white/70 dark:border-slate-700/60 shadow-2xl my-8",
    flashcard_front: "bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700",
    flashcard_back: "bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white border-indigo-500/40 shadow-2xl",
    carousel_card_modern: "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl hover:shadow-2xl hover:border-indigo-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between",
    carousel_card_dark: "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-slate-950 text-white border border-slate-800/80 rounded-3xl shadow-2xl hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition-all duration-300 overflow-hidden flex flex-col justify-between",
    carousel_card_gradient: "min-w-[280px] sm:min-w-[320px] max-w-[360px] snap-center shrink-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white border border-indigo-500/30 rounded-3xl shadow-2xl hover:border-indigo-400/60 hover:shadow-indigo-500/20 transition-all duration-300 overflow-hidden flex flex-col justify-between",
    btn_primary: "px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all"
  },
  formFields: [], // Will be populated by parser
  pages: {
    "_Theme": {
      sheetName: "_Theme",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "_Theme",
        description: "Global Design Tokens and Tailwind Class Overrides",
        logoUrl: ""
      },
      content: [
        { id: "t1", type: "Config" as any, content: "hero_style_waves", ctaUrl: "canvas-waves bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white py-24 px-6 text-center rounded-3xl shadow-2xl overflow-hidden my-8 border border-indigo-500/20" },
        { id: "t2", type: "Config" as any, content: "hero_style_particles", ctaUrl: "canvas-particles bg-slate-950 text-emerald-400 py-20 px-6 text-center rounded-2xl shadow-xl overflow-hidden my-8 border border-emerald-900/40" },
        { id: "t3", type: "Config" as any, content: "hero_style_grid", ctaUrl: "canvas-grid bg-neutral-900 text-cyan-400 py-20 px-6 text-center rounded-2xl shadow-xl overflow-hidden my-8 border border-cyan-900/40" },
        { id: "t4", type: "Config" as any, content: "hero_style_minimal", ctaUrl: "canvas-none bg-white text-slate-900 border border-slate-200 py-16 px-6 text-center rounded-xl shadow-sm my-8" },
        { id: "t5", type: "Config" as any, content: "card_featured", ctaUrl: "p-8 bg-gradient-to-br from-indigo-50 to-white rounded-3xl border border-indigo-100 shadow-md" },
        { id: "t6", type: "Config" as any, content: "frame_grid_2col", ctaUrl: "grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 border-2 border-indigo-100 rounded-3xl bg-white shadow-xl my-8 max-w-4xl mx-auto" },
        { id: "t6_1", type: "Config" as any, content: "frame_browser", ctaUrl: "frame_browser max-w-4xl mx-auto border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-900 shadow-2xl my-8" },
        { id: "t6_2", type: "Config" as any, content: "frame_circle", ctaUrl: "frame_circle rounded-full aspect-square w-64 h-64 mx-auto shadow-2xl border-4 border-white my-8" },
        { id: "t6_3", type: "Config" as any, content: "frame_glass", ctaUrl: "frame_glass max-w-4xl mx-auto p-6 rounded-3xl backdrop-blur-2xl bg-white/40 dark:bg-slate-900/50 border border-white/70 dark:border-slate-700/60 shadow-2xl my-8" },
        { id: "t7", type: "Config" as any, content: "btn_primary", ctaUrl: "px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all" },
        { id: "t8", type: "Config" as any, content: "Badge_Style_Pill", ctaUrl: "inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide bg-gradient-to-r from-indigo-900/80 via-purple-900/80 to-indigo-900/80 text-indigo-100 border border-indigo-500/40 shadow-lg backdrop-blur-md" },
        { id: "t9", type: "Config" as any, content: "Badge_Style_Pill_Background", ctaUrl: "#1e1b4b" },
        { id: "t10", type: "Config" as any, content: "Badge_Style_Pill_Text_Color", ctaUrl: "#e0e7ff" },
        { id: "t11", type: "Config" as any, content: "Banner_Style_Glow", ctaUrl: "my-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 text-white border border-indigo-500/40 shadow-xl" },
        { id: "t12", type: "Config" as any, content: "Banner_Badge_Background", ctaUrl: "#6366f1" },
        { id: "t13", type: "Config" as any, content: "Stats_Style_Cards", ctaUrl: "my-8 p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 text-white shadow-2xl" },
        { id: "t14", type: "Config" as any, content: "Stats_Number_Color", ctaUrl: "#818cf8" },
        { id: "t15", type: "Config" as any, content: "Tabs_Style_Pill", ctaUrl: "my-8 p-6 rounded-3xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 text-white shadow-xl" },
        { id: "t16", type: "Config" as any, content: "Tabs_Active_Background", ctaUrl: "#4f46e5" },
        { id: "t17", type: "Config" as any, content: "ComparisonTable_Style_Featured", ctaUrl: "my-8 p-8 rounded-3xl bg-slate-950 border border-slate-800 text-white shadow-2xl" },
        { id: "t18", type: "Config" as any, content: "ComparisonTable_Checkmark_Color", ctaUrl: "#38bdf8" },
        { id: "t19", type: "Config" as any, content: "Testimonial_Style_Glass", ctaUrl: "my-8 p-8 rounded-3xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 text-white shadow-2xl relative" },
        { id: "t20", type: "Config" as any, content: "Testimonial_Star_Color", ctaUrl: "#f59e0b" }
      ]
    },
    "_Settings": {
      sheetName: "_Settings",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "_Settings",
        description: "Configuration and Form Fields",
        logoUrl: ""
      },
      content: [
        { id: "c1", type: "Config" as any, content: "site_name", ctaUrl: "Dynasite Demo Site" },
        { id: "c2", type: "Config" as any, content: "tagline", ctaUrl: "The Future of Dynamic Web" },
        { id: "c3", type: "Config" as any, content: "footer_text", ctaUrl: "Built with ❤️ using Dynasite" },
        { id: "c4", type: "Config" as any, content: "form_button_text", ctaUrl: "Send Message Now" },
        { id: "c5", type: "Config" as any, content: "phone", ctaUrl: "+91 9876543210" },
        { id: "c6", type: "Config" as any, content: "email", ctaUrl: "hello@dynasite.run.app" },
        { id: "c7", type: "Config" as any, content: "enable_payments", ctaUrl: "true" },
        { id: "c8", type: "Config" as any, content: "payment_button_id", ctaUrl: "pl_HpbR3uW5N4E2mG" },
        { id: "c9", type: "Config" as any, content: "payment_gateway_name", ctaUrl: "Razorpay Standard Button" },
        { id: "c10", type: "Config" as any, content: "payment_instructions", ctaUrl: "Please complete secure verification to complete payments instantly." },
        
        { id: "m1", type: "FormField" as any, content: "UserForm" },
        { id: "f1", type: "FormField" as any, content: "Name", ctaLabel: "text" },
        { id: "f2", type: "FormField" as any, content: "Contact Number", ctaLabel: "text" },
        { id: "f3", type: "FormField" as any, content: "Email ID", ctaLabel: "email" },
        
        { id: "m2", type: "FormField" as any, content: "ContactForm" },
        { id: "f4", type: "FormField" as any, content: "Service Type", ctaLabel: "select", ctaUrl: "Web Design, SEO, App Dev" },
        { id: "f5", type: "FormField" as any, content: "Urgency", ctaLabel: "radio", ctaUrl: "Low, Medium, High" },
        { id: "f6", type: "FormField" as any, content: "Comments", ctaLabel: "textarea" }
      ]
    },
    "Home": {
      sheetName: "Home",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "Welcome to the Dynasite Home Page",
        description: "Experience the power of Dynapage rendering directly from your spreadsheet.",
        logoUrl: "https://picsum.photos/seed/dynasite/200/200",
        validFrom: "",
        validTo: ""
      },
      content: [
        {
          id: "row-banner-1",
          type: DynpageComponentType.BANNER,
          content: "Unified Component Theme Engine v2.0 is now live! Configure Banner, Stats, Tabs, and Comparison Tables directly from Google Sheets.",
          imageUrl: "",
          ctaLabel: "Explore Documentation",
          ctaUrl: "features",
          tags: ["RELEASE v2.0"],
          rating: 0,
          styleOverride: "Banner_Style_Glow"
        },
        {
          id: "row-5",
          type: DynpageComponentType.BADGE,
          content: "Unified Component Theme Engine Active",
          imageUrl: "",
          ctaLabel: "",
          ctaUrl: "features",
          tags: ["Unified Theme Engine", "v2.0"],
          rating: 0,
          styleOverride: "Badge_Style_Pill"
        },
        {
          id: "row-stats-1",
          type: DynpageComponentType.STATS,
          content: "99.9% | Uptime SLA | Enterprise availability\n10M+ | API Requests | Processed seamlessly\n50k+ | Active Sites | Powered by Dynasite\n< 50ms | Latency | Global CDN delivery",
          imageUrl: "",
          ctaLabel: "",
          ctaUrl: "",
          tags: [],
          rating: 0,
          styleOverride: "Stats_Style_Cards"
        },
        {
          id: "row-tabs-1",
          type: DynpageComponentType.TABS,
          content: "Tab: Overview | Content: Dynasite turns Google Sheets into a headless CMS with real-time UI updates.\nTab: Theme Engine | Content: Hierarchical token resolution handles exact keys, component variants, and safe fallbacks.\nTab: Integration | Content: Compatible with standard CSV and Google Workspace API sheets.",
          imageUrl: "",
          ctaLabel: "Learn More",
          ctaUrl: "features",
          tags: [],
          rating: 0,
          styleOverride: "Tabs_Style_Pill"
        },
        {
          id: "row-comparison-1",
          type: DynpageComponentType.COMPARISON_TABLE,
          content: "Plan: Starter | Price: $0 | Period: /month | Desc: Personal projects | Features: 3 Sheets, Standard Support, Community | Highlight: false | CTA: Get Started | Link: signup\nPlan: Pro | Price: $29 | Period: /month | Desc: Growing teams | Features: Unlimited Sheets, 24/7 Support, Custom Domain, Team Access | Highlight: true | CTA: Start Pro Trial | Link: pricing\nPlan: Enterprise | Price: $99 | Period: /month | Desc: Scale & SLA | Features: Dedicated Server, Custom Integration, 99.9% Uptime, Audit Logs | Highlight: false | CTA: Contact Sales | Link: contact",
          imageUrl: "",
          ctaLabel: "",
          ctaUrl: "",
          tags: [],
          rating: 0,
          styleOverride: "ComparisonTable_Style_Featured"
        },
        {
          id: "row-testimonial-1",
          type: DynpageComponentType.TESTIMONIAL,
          content: "Dynasite transformed how our engineering team builds client portals. Managing content directly from Google Sheets saved us over 200 development hours.",
          imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
          ctaLabel: "",
          ctaUrl: "",
          tags: ["Samantha Vance", "Head of Digital, TechCorp"],
          rating: 5,
          styleOverride: "Testimonial_Style_Glass"
        },
        {
          id: "row-5b",
          type: DynpageComponentType.TEXT,
          content: "Dynasite is a modern CMS that uses Google Sheets as a source of truth. This page is rendered dynamically using Dynapage technology.",
          imageUrl: "",
          ctaLabel: "",
          ctaUrl: "",
          tags: [],
          rating: 0
        },
        {
          id: "row-6",
          type: DynpageComponentType.IMAGE,
          content: "A beautiful workspace for dynamic creators.",
          imageUrl: "https://picsum.photos/seed/workspace/1200/600",
          ctaLabel: "",
          ctaUrl: "",
          tags: [],
          rating: 0
        },
        {
          id: "row-7",
          type: DynpageComponentType.URL,
          content: "Check out our latest features and updates.",
          imageUrl: "",
          ctaLabel: "Explore Features",
          ctaUrl: "Services",
          tags: [],
          rating: 0
        },
        {
          id: "row-7_pay",
          type: DynpageComponentType.URL,
          content: "Settle invoice balances or support our project securely.",
          imageUrl: "",
          ctaLabel: "Make Payments Securely",
          ctaUrl: "_Payments",
          tags: [],
          rating: 0
        },
        {
          id: "row-8",
          type: DynpageComponentType.SLIDER,
          content: "Ultra-Fast Website Generator",
          imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
          ctaLabel: "Build dynamic web pages powered directly by your spreadsheet data.",
          ctaUrl: "features",
          tags: ["New", "Slider"],
          rating: 4.9,
          hotspots: "x:30%,y:45%,label:Live Spreadsheet Data,url:features | x:75%,y:35%,label:Instant Theme Engine,price:Included"
        } as any,
        {
          id: "row-8b",
          type: DynpageComponentType.SLIDER,
          content: "Interactive Hotspot Overlays",
          imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
          ctaLabel: "Click interactive hotspot pins on slides to highlight key features or products.",
          ctaUrl: "contact",
          tags: ["Interactive", "Hotspots"],
          rating: 5.0,
          hotspots: "x:40%,y:50%,label:Smart Pin Marker,url:contact | x:80%,y:30%,label:Interactive Hotspot,price:Pro Feature"
        } as any,
        {
          id: "row-9",
          type: DynpageComponentType.CAROUSEL,
          content: "Featured Product Two",
          imageUrl: "https://picsum.photos/seed/product2/800/400",
          ctaLabel: "",
          ctaUrl: "",
          tags: ["Best Seller", "Pro"],
          rating: 4.7
        },
        {
          id: "row-10",
          type: DynpageComponentType.COLLAPSIBLE,
          content: "Dynasite uses a React frontend and a Google Apps Script backend to fetch and render your spreadsheet data in real-time.",
          imageUrl: "",
          ctaLabel: "How does it work?",
          ctaUrl: "",
          tags: [],
          rating: 0
        },
        {
          id: "row-11",
          type: DynpageComponentType.FLASHCARDS,
          content: "It stands for Generative Engine Optimization - ensuring your content is clear for AI models.",
          imageUrl: "",
          ctaLabel: "What is GEO?",
          ctaUrl: "",
          tags: [],
          rating: 0
        },
        {
          id: "row-12",
          type: DynpageComponentType.FLASHCARDS,
          content: "It stands for Search Engine Optimization - ensuring your content ranks well on search engines.",
          imageUrl: "",
          ctaLabel: "What is SEO?",
          ctaUrl: "",
          tags: [],
          rating: 0
        },
        {
          id: "row-13",
          type: DynpageComponentType.KNOWLEDGE_MAP,
          content: JSON.stringify({
            nodes: [
              { id: "1", name: "Dynasite", group: 1 },
              { id: "2", name: "React", group: 2 },
              { id: "3", name: "GAS", group: 2 },
              { id: "4", name: "Sheets", group: 3 }
            ],
            links: [
              { source: "1", target: "2", value: 5 },
              { source: "1", target: "3", value: 5 },
              { source: "3", target: "4", value: 3 }
            ]
          }),
          ctaLabel: "System Architecture"
        }
      ]
    },
    "Services": {
      sheetName: "Services",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "Our Services",
        description: "High-quality solutions for your business.",
        logoUrl: "https://picsum.photos/seed/dynasite/200/200",
        validFrom: "",
        validTo: ""
      },
      content: [
        {
          id: "s1",
          type: DynpageComponentType.CAROUSEL,
          content: "Web Development",
          imageUrl: "https://picsum.photos/seed/web/800/400",
          tags: ["Tech", "Modern"],
          rating: 5.0
        },
        {
          id: "s2",
          type: DynpageComponentType.CAROUSEL,
          content: "SEO Optimization",
          imageUrl: "https://picsum.photos/seed/seo/800/400",
          tags: ["Growth", "SEO"],
          rating: 4.8
        },
        {
          id: "s3",
          type: DynpageComponentType.COLLAPSIBLE,
          content: "We use the latest technologies to build scalable web applications that grow with your business.",
          ctaLabel: "How we build"
        }
      ]
    },
    "Contact": {
      sheetName: "Contact",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "Get in Touch",
        description: "We are here to help you with your next project.",
        logoUrl: "https://picsum.photos/seed/dynasite/200/200",
        validFrom: "",
        validTo: ""
      },
      content: [
        {
          id: "c1",
          type: DynpageComponentType.FLASHCARDS,
          content: "We typically respond within 24 hours during business days.",
          ctaLabel: "What is your response time?"
        },
        {
          id: "c2",
          type: DynpageComponentType.FORM,
          content: "Please fill out the form below to get in touch.",
          ctaLabel: "Send Message Now"
        }
      ]
    },
    "_Payments": {
      sheetName: "_Payments",
      header: {
        siteName: "Dynasite Demo Site",
        pageTitle: "Premium Payment Gate",
        description: "Choose a payment option below to secure your slots or pay invoices.",
        logoUrl: "https://picsum.photos/seed/dynasite/200/200",
        validFrom: "",
        validTo: ""
      },
      content: [
        {
          id: "p1",
          type: DynpageComponentType.TEXT,
          content: "Thank you for supporting of our project! Complete the secure checkout and we of course process your transaction instandly.",
          tags: [],
          rating: 0
        }
      ]
    }
  }
};
