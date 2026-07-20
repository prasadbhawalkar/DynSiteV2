# Dynasite - Spreadsheet to Website Engine (User Manual)

Welcome to the **Dynasite** User Manual! Dynasite is a powerful front-end engine that converts spreadsheet tabs directly into fully functional, responsive, and beautifully styled modern websites in real time.

This manual explains exactly how spreadsheets are configured, how tabs behave, form management, stylistic control, and the exact structures of supported content types.

---

## Table of Contents
1. [Core Architectural Concept](#1-core-architectural-concept)
2. [Global Settings & Form Configurations (`_Settings`)](#2-global-settings--form-configurations-_settings)
   - [Config Keys (Parameters)](#config-keys-parameters)
   - [FormField Setup (Dynamic Inputs)](#formfield-setup-dynamic-inputs)
   - [Creating Multiple Forms](#creating-multiple-forms)
3. [Component Library (Sheet Rows)](#3-component-library-sheet-rows)
   - [Text (`Text`) Component](#text-text-component)
   - [Image (`Image`) Component](#image-image-component)
   - [Button/Link (`URL`) Component](#buttonlink-url-component)
   - [Dynamic Forms (`Form`) Component](#dynamic-forms-form-component)
   - [Accordion Accordions (`Collapsible`)](#accordion-accordions-collapsible)
   - [FAQ Quiz Card (`Flashcards`)](#faq-quiz-card-flashcards)
   - [Interactive Graphs (`KnowledgeMap`)](#interactive-graphs-knowledgemap)
4. [Advanced Stylistic Controls](#4-advanced-stylistic-controls)
   - [Layout Columns (`||` Splitting)](#layout-columns--splitting)
   - [Fine-grained Typography Overrides (`Style Override`)](#fine-grained-typography-overrides-style-override)
   - [Raw CSS Injection (`Style` Rows)](#raw-css-injection-style-rows)
5. [Secure Payments Engine (`_Payments`)](#5-secure-payments-engine-_payments)

---

## 1. Core Architectural Concept

Dynasite acts as a headless renderer. When loaded, it retrieves your Google Sheet or database rows, processes the sheet names as navigable pages, and evaluates their rows sequentially from top to bottom.

- **Tab Names** represent website pages (e.g., `Home`, `About`, `Services`, `Contact`).
- **Tab Prefixes Guide:**
  - Standard tabs appear directly in public navigation.
  - Tabs prefixed with `_` (such as `_Settings` or `_Payments`) are hidden utility tables containing system configurations, secure payments, or form parameters. 
- **Row Columns Sequence:** Ensure your page tabs follow this structure:
  - `Type` (Case-insensitive component selectors: Text, Image, URL, Collapsible, Flashcards, Form, KnowledgeMap, Style)
  - `Content` (The main body copy, instructions, or labels)
  - `Image URL` (The picture source, matching your type)
  - `CTA Label` (Button texts or summary labels)
  - `CTA URL` (Button redirect destinations, page links, or specific form names)
  - `Tags` (Comma-separated labels or inline badge titles)
  - `Rating` (Numeric star rankings, up to 5)
  - `Style Override` (Tailwind classes for targeted aesthetics)
  - `Valid From` (Datetime ISO stamp filter - content loads only after date)
  - `Valid To` (Datetime ISO stamp filter - content hidden after expiration)

---

## 2. Global Settings & Form Configurations (`_Settings`)

The `_Settings` (or `Settings`) tab is the nervous system of your site. It is divided into two row categories: `Config` and `FormField`.

### Config Keys (Parameters)
Config rows map fundamental variables directly to global UI sections (such as site header, logo, or footers).

| Column: Type | Column: Content (Key) | Column: CTA URL (Value) | Description |
| :--- | :--- | :--- | :--- |
| `Config` | `site_name` | `Your Custom Site Title` | Displayed on browser headers and nav bars. |
| `Config` | `tagline` | `Spreadsheet Powered CMS` | Shown in navigation subheadings or banners. |
| `Config` | `form_button_text` | `Submit Now` | Default text on dynamic forms when not overridden. |
| `Config` | `footer_description`| `Built with spreadsheet engine.` | Narrative on footer widgets. |
| `Config` | `footer_text` | `© 2026 Your Name` | Small copyright metadata at base footer. |
| `Config` | `payment_button_id` | `pl_HpbR3uW5N4E2mG` | Razorpay checkout button credential. |
| `Config` | `payment_gateway_name`| `Razorpay Secured Checkout`| Human label for billing gateway. |
| `Config` | `payment_instructions`| `Verify billing info to complete.` | Displayed directly above payment buttons. |

---

### FormField Setup (Dynamic Inputs)
FormField entries dynamically construct inputs (e.g., in user inquiries, newsletter registrations, or booking schedules).

| Column: Type | Column: Content (Field Label) | Column: CTA Label (Input Type) | Column: CTA URL (Options) |
| :--- | :--- | :--- | :--- |
| `FormField` | `Full Name` | `text` | *(Empty)* |
| `FormField` | `Email Address` | `email` | *(Empty)* |
| `FormField` | `Choose Department` | `select` | `Sales, Customer Care, Careers` |
| `FormField` | `Services Required` | `multiselect` | `Design, Engineering, Consulting` |
| `FormField` | `Describe Project` | `textarea` | *(Empty)* |

**Supported Input Types:** `text`, `textarea`, `email`, `number`, `select`, `multiselect`.

---

### Creating Multiple Forms
By default, fields are loaded into a `default` group. You can define multiple distinct forms using a Form marker:

1. Insert a `FormField` row with **Content** ending with `Form` (e.g., `ContactForm`, `NewsletterForm`). This acts as an partition boundary.
2. Every field beneath this separator is bundled into that specific form until a new separator is declared.
3. Call this form on any page by placing a `Form` row, typing your separator name (`NewsletterForm`) inside the **CTA URL** column of the page row!

---

## 3. Component Library (Sheet Rows)

### Text (`Text`) Component
Displays blocks of descriptive narrative. 
- **Column values used:** `Content`, `Style Override`.
- **Formatting styles:** Parses markdown (like bolding statements via asterisks, headings, and bullet logs) natively while formatting paragraphs automatically.

### Image (`Image`) Component
Inserts high-contrast, fully responsive image elements.
- **Column values used:** `Image URL` (image source), `Content` (serves as the caption overlay).

### Button/Link (`URL`) Component
An elegant call-to-action button perfectly themed with the site's accent rules.
- **Internal Routing:** If the **CTA URL** represents a tab name (e.g., `Services`), clicking navigates smoothly without standard page refills.
- **External Routing:** If **CTA URL** starts with `http://` or `https://`, clicking opens the destination securely in a new browser tab.
- **Column values used:** `CTA Label` (button text), `CTA URL` (routing target).

### Dynamic Forms (`Form`) Component
Renders a fully responsive validation form matching your sheet configurations and processes submissions.
- **How to target forms:** Put a form identifier (e.g. `ContactForm`) under the **CTA URL** column. If empty, the default fields are rendered.
- **Column values used:** `Content` (displayed as safe descriptive caption), `CTA Label` (submit button text), `CTA URL` (form identifier key).

### Accordion Accordions (`Collapsible`)
Creates highly interactive summary widgets ideal for FAQ sections or legal declarations.
- **Column values used:** `CTA Label` (the summary toggle header), `Content` (the narrative body contents revealed on click).

### FAQ Quiz Card (`Flashcards`)
Draws elegant content panels that flip smoothly in response to hovers or touch triggers.
- **Column values used:** `CTA Label` (acts as primary questions/challenges), `Content` (the reverse answer).

### Interactive Graphs (`KnowledgeMap`)
Generates structured flowcharts or mind maps directly inline by rendering standard JSON models.
- **Column values used:** `CTA Label` (heading banner), `Content` (Structured Node JSON array with child node points).

---

## 4. Advanced Stylistic Controls

Without changing a single line of application source code, spreadsheet authors can customize layouts, styling alignments, and typography properties explicitly.

### Layout Columns (`||` Splitting)
To render rich multi-column layouts side-by-side, split your statements inside the `Content` column of a `Text` row using double pipes (`||`).
- **How it works:** `Left Column Text Here || Right Column Column Content Here`
- **Responsive behavior:** Splits automatically into an elegant side-by-side column grid layout on desktops, and collapses gracefully down into standard sequential blocks on compact phone devices. You can specify as many columns as needed!

---

### Fine-grained Typography Overrides (`Style Override`)
By adding raw Tailwind styles to the `Style Override` column of any row, you can redesign that particular component instantly. The engine dynamically parses and replaces default element settings with your custom values.

**Examples of safe style override values:**
- `text-3xl font-extrabold text-[#ca8a04] italic text-center` (Turns headings into dynamic bold golden text centered)
- `leading-loose font-mono text-emerald-500 tracking-wide` (Applies styled, spaced terminal typography)

---

### Raw CSS Injection (`Style` Rows)
For absolute design freedom, you can inject global visual rules directly into your pages:
1. Create a row with **Type** as `Style`.
2. Place custom, pure CSS within the **Content** column.
3. *Example content value:*
   ```css
   strong { color: #4f46e5; font-weight: 800; border-bottom: 2px solid #e0e7ff; }
   p { line-height: 2.2; text-indent: 1.5rem; }
   ```
4. This CSS is instantly parsed and written into the HTML webpage header, allowing you to custom-style markdown markers, classes, or general page tags effortlessly!

---

## 5. Secure Payments Engine (`_Payments`)

Payments are handled beautifully via a secure billing portal.

### Setup Instructions
1. Ensure your spreadsheet contains a sheet tab named exactly `_Payments`.
2. In the `_Settings` sheet, create a row with **Type** as `Config`, **Content** as `payment_button_id`, and your Razorpay Payment Button ID under **CTA URL** (e.g., `pl_HpbR3uW5N4E2mG`).
3. You can set `payment_gateway_name` (e.g., `Razorpay Standard Gateway`) and `payment_instructions` (e.g., `Please settle invoice securely`) in the same config schema to guide users.
4. Set the environment variable `VITE_ENABLE_PAYMENTS = true` in the application environment (managed securely through Settings).
5. When users click secure purchase links or billing menus, they are redirected to a highly polished payment board that initializes Razorpay checkout widgets dynamically inside a secure, SSL 256-bit encrypted card. No customer banking secrets are ever exposed!
