# Dynasite Sample Spreadsheet Data

Copy and paste the following tables into separate tabs in your Google Spreadsheet.

---

## Tab 1: Home
**Format**: Content Page Schema (6-row header + content)

| Column A | Column B | Column C | Column D | Column E | Column F | Column G | Column H | Column I |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Site Name | My Dynamic Site | | | | | | | |
| Page Title | Welcome to our Homepage | | | | | | | |
| Description | A dynamic website powered entirely by Google Sheets. | | | | | | | |
| Logo URL | https://picsum.photos/seed/logo/200/200 | | | | | | | |
| Valid From | | | | | | | | |
| Valid To | | | | | | | | |
| | | | | | | | | |
| **Type** | **Content** | **Image URL** | **CTA Label** | **CTA URL** | **Tags** | **Rating** | **Valid From** | **Valid To** |
| Text | Dynasite allows you to manage your website content directly from a spreadsheet. Changes reflect instantly! | | | | | | | |
| Image | Our Modern Workspace | https://picsum.photos/seed/office/1200/600 | | | | | | |
| URL | Explore Our Services | | View Services | /Services | | | | |
| Carousel | Premium Feature | https://picsum.photos/seed/feature1/800/400 | | | New, Pro | 4.9 | | |
| Collapsible | How does it work? | | Learn More | | | | | |
| Flashcards | It uses Google Apps Script to serve JSON data to a React frontend. | | What is the tech stack? | | | | | |
| KnowledgeMap | {"nodes": [{"id": "1", "name": "Dynasite", "group": 1}, {"id": "2", "name": "React", "group": 2}, {"id": "3", "name": "GAS", "group": 2}, {"id": "4", "name": "Sheets", "group": 3}], "links": [{"source": "1", "target": "2", "value": 5}, {"source": "1", "target": "3", "value": 5}, {"source": "3", "target": "4", "value": 3}]} | | System Architecture | | | | | |

---

## Tab 2: Contact
**Format**: Key-Value Schema (Based on your CSV)

| key | value | type | options | valid_from | valid_to |
| :--- | :--- | :--- | :--- | :--- | :--- |
| opening_hours | Mon-Sun 10:00-22:00 | | | | |
| phone | +91 9876543210 | | | | |
| address | 123 Innovation Street, Tech City | | | | |
| email | hello@example.com | | | | |
| site_name | My Dynamic Site | | | | |
| tagline | The Future of Dynamic Web | | | | |
| footer_description | A dynamic website builder powered by Google Spreadsheets and Google Apps Script. | | | | |
| footer_text | Built with ❤️ using Dynamic Technology | | | | |
| form_button_text | Send Message Now | | | | |
| | | | | | |
| **UserForm** | **UserForm Section** | | | | |
| Name | | | | | |
| Contact Number | | | | | |
| Email ID | | | | | |
| Preferred Date | | | | | |
| Service Type | | select | Web Design, SEO, App Dev | | |
| Urgency | | radio | Low, Medium, High | | |
| Limited Time Offer | | text | | | 2026-12-31 |
| Location | | | | | |
| Comments | | | | | |

---

## Tab 3: Services
**Format**: Content Page Schema (6-row header + content)

| Column A | Column B | Column C | Column D | Column E | Column F | Column G | Column H | Column I |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Site Name | My Dynamic Site | | | | | | | |
| Page Title | Our Services | | | | | | | |
| Description | High-quality solutions for your business. | | | | | | | |
| Logo URL | https://picsum.photos/seed/logo/200/200 | | | | | | | |
| Valid From | | | | | | | | |
| Valid To | | | | | | | | |
| | | | | | | | | |
| **Type** | **Content** | **Image URL** | **CTA Label** | **CTA URL** | **Tags** | **Rating** | **Valid From** | **Valid To** |
| Text | We offer a wide range of dynamic services. | | | | | | | |
| Carousel | Web Development | https://picsum.photos/seed/web/800/400 | | | Tech | 5.0 | | |
| Carousel | SEO Optimization | https://picsum.photos/seed/seo/800/400 | | | Growth | 4.8 | | |

---

## Instructions for Google Sheets:
1. Create a new Google Spreadsheet.
2. Rename the first sheet to **Home**.
3. Select cell **A1** in the Home sheet and paste the data from the "Tab 1: Home" table above.
4. Create a new tab and rename it to **Contact**.
5. Select cell **A1** and paste the data from the "Tab 2: Contact" table.
6. Create a new tab and rename it to **Services**.
7. Select cell **A1** and paste the data from the "Tab 3: Services" table.
8. Follow the GAS deployment instructions in `DYNSITE_GAS_CODE.js`.
