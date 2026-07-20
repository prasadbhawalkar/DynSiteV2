# Dynasite Spreadsheet Template

Dynasite uses a **Two-Spreadsheet Architecture** for security and organization:
1. **Content Spreadsheet**: Stores your website pages, components, and branding.
2. **Form Spreadsheet**: Stores user responses and contact data.

## 1. Content Spreadsheet Setup
Create a spreadsheet with tabs for each page.

### Page Tabs (e.g., `Home`, `About`)
Follow the **6-row header** + content rows structure:
| Row | Column A (Key/Type) | Column B (Value/Content) | ... |
|-----|-------------------|-------------------------|-----|
| 1   | Site Name         | My Business             |     |
| 2   | Page Title        | Welcome to Home         |     |
| 3   | Description       | Best services in town   |     |
| 4   | Logo URL          | https://...             |     |
| 5   | Valid From        | 2024-01-01              |     |
| 6   | Valid To          | 2024-12-31              |     |
| 7   | **Type**          | **Content**             | ... |

**Component Types:**
- `Text`: Standard text block (supports multi-line).
- `Image`: Full-width image with optional caption.
- `URL`: Button that links to a page or external URL.
- `Carousel`: Consecutive rows of this type are grouped into a horizontal scroll.
- `Collapsible`: An accordion-style dropdown.
- `Flashcards`: Interactive cards that flip on click.
- `Form`: Renders the contact form defined in the `Contact` tab.
- `KnowledgeMap`: Interactive D3.js mind map. The `Content` column must contain a JSON string of nodes and links.

**How to create a Carousel (Horizontal Scroll):**
To create a horizontal scroll/carousel, simply add multiple rows with the type `Carousel` one after another. The application will automatically group consecutive `Carousel` rows into a single horizontal scrolling section.

### Settings/Contact Tab (e.g., `Contact`)
Follow the **Key-Value schema** (as seen in your uploaded CSV):
| key           | value                     |
|---------------|---------------------------|
| opening_hours | Mon-Sun 10:00-22:00       |
| phone         | +91 xxxxxxxxxx            |
| address       | thakur village address    |
| email         | hello@yourdomain.com      |
|               |                           |
| **UserForm**  | **UserForm Section**      |
| Name          |                           |
| Contact Number|                           |
| Email ID      |                           |
| Location      |                           |
| Comments      |                           |

**Note**: The rows under `UserForm` will automatically define the fields in your website's contact form.

## 2. Form Spreadsheet Setup
Create a **separate** spreadsheet. You don't need to add any tabs or headers; the Dynasite GAS script will automatically initialize it with headers based on your form fields on the first submission.

## 4. Advanced Features

### Caching
The GAS script includes an automatic 1800-second (30-minute) cache to speed up responses. If you update your spreadsheet, you can bypass or refresh the cache by:
1. Setting the `VITE_CACHE_DURATION` environment variable in Vercel to `0`.
2. Appending the `?cache=0` parameter to the URL to bypass the cache and force-fetch the newest columns immediately.
3. Passing a custom cache time in seconds (e.g., `?cache=300` for 5 minutes).

### Static Site Generation (SSG)
For maximum performance, you can fetch data during build:
1. Set `VITE_USE_STATIC_DATA=true`.
2. Run `npm run build`.
3. The build process will fetch the data and save it to `public/site-data.json`.

### Database Switch
You can switch to **Supabase** by setting `VITE_DB_PROVIDER=SUPABASE` and providing the required Supabase URL and Key.
You will deploy **two separate** GAS Web Apps (or one with both functions):

### Script 1: Content Fetcher
- Paste the `doGet` code from `DYNSITE_GAS_CODE.js`.
- Set Script Property `DYNSITE_SPREADSHEET_ID` to your **Content Spreadsheet ID**.
- Set Script Property `DYNSITE_API_KEY` to a secret key for security.
- Deploy as Web App (Access: Anyone).
- Copy the URL to `VITE_DYNSITE_GAS_URL`.
- Set `VITE_DYNSITE_API_KEY` in your environment.

### Script 2: Form Submitter
- Paste the `doPost` code from `DYNSITE_GAS_CODE.js`.
- Set Script Property `DYNSITE_FORM_SPREADSHEET_ID` to your **Form Spreadsheet ID**.
- Deploy as Web App (Access: Anyone).
- Copy the URL to `VITE_DYNSITE_FORM_GAS_URL`.
