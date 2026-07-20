import { DynsiteData, DynpageComponentType } from "../types";

export const MOCK_DYNSITE_DATA: DynsiteData = {
  homePage: "Home",
  settings: {}, // Will be populated by parser
  formFields: [], // Will be populated by parser
  pages: {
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
          id: "row-5",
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
          type: DynpageComponentType.CAROUSEL,
          content: "Featured Product One",
          imageUrl: "https://picsum.photos/seed/product1/800/400",
          ctaLabel: "",
          ctaUrl: "",
          tags: ["New", "Premium"],
          rating: 4.9
        },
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
