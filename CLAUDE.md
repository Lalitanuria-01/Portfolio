# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A **static single-page portfolio website** for Lalit Kumar, a .NET developer with 6+ years of experience. No build system, no package manager, no framework — plain HTML, CSS, and vanilla JavaScript split across three files.

**Deployment:** Vercel (project: `lalit-portfolio`). Auto-deploys on push; no build step.

## File Structure

```
Portfolio/
├── index.html          # HTML structure (~1050 lines)
├── styles.css          # All CSS: themes, layout, components, modals, print
├── script.js           # All JavaScript: 9 labelled sections (see below)
├── resume.pdf          # Linked from Resume dropdown
├── profile.jpg         # Profile photo
├── documents/          # Password-protected private documents
│   ├── Personal/
│   │   ├── aadhar-card.pdf
│   │   ├── pan-card.pdf
│   │   ├── passport.pdf
│   │   └── driving-licence.pdf
│   ├── Education/
│   │   ├── high-school-certificate.pdf
│   │   ├── intermediate-certificate.pdf
│   │   ├── college-provisional-certificate.pdf
│   │   └── college-marksheet.pdf
│   ├── Internship - VDT Pipeline of Integrity/
│   │   ├── vdt-offer-letter.pdf
│   │   ├── vdt-bank-statement.pdf
│   │   └── vdt-training-certificate.pdf
│   ├── Internship - Conqsys IT Pvt Ltd/
│   │   ├── conqsys-offer-letter.pdf
│   │   ├── conqsys-bank-statement.pdf
│   │   ├── conqsys-training-certificate.pdf
│   │   └── conqsys-salary-slip.pdf
│   ├── IDEMIA/
│   │   ├── idemia-offer-letter.pdf
│   │   ├── idemia-appointment-letter.pdf
│   │   ├── idemia-salary-slip-1/2/3.pdf
│   │   ├── idemia-bank-statement.pdf
│   │   ├── idemia-relieving-letter.pdf
│   │   ├── idemia-ff-statement.pdf
│   │   ├── idemia-tax-computation.pdf
│   │   ├── idemia-form16-2025-26.pdf
│   │   └── idemia-form16-2026-27.pdf
│   ├── Net Connect Global (NCG)/
│   │   ├── ncg-offer-letter.pdf
│   │   ├── ncg-experience-letter.pdf
│   │   ├── ncg-relieving-letter.pdf
│   │   ├── ncg-salary-slip-1/2/3.pdf
│   │   ├── ncg-form16-2026-27-part-a.pdf
│   │   └── ncg-form16-2026-27-part-b.pdf
│   ├── HCL Tech/
│   │   └── hcl-offer-letter.pdf
│   └── Other Offer Letters/
│       ├── ibm-offer-letter-2026.pdf
│       └── magic-edtech-offer-letter-2025.pdf
└── .vercel/
    └── project.json    # Vercel project/org IDs (do not delete)
```

> **Note:** All document files must be placed directly in the `documents/` folder (flat), not in sub-folders. The sub-folder names above are logical groupings only. File paths in `DOCUMENT_CATEGORIES` in `script.js` are prefixed with `documents/`.

## How to Run Locally

**ZIP download requires HTTP** — `fetch()` is blocked on `file://` protocol.

```bash
# Python (recommended)
python -m http.server 8080
# Then open http://localhost:8080

# Node
npx serve .
```

## Architecture

### index.html — pure HTML structure

Two inline `<script>` tags stay in `<head>` (run synchronously before paint):
- **Theme-flash prevention** — reads `localStorage`, sets `data-theme` on `<html>`
- **Tailwind config** — remaps Tailwind's colour palette onto CSS custom properties
- **JSZip CDN** — `<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js" defer>` for ZIP downloads

**Body sections in order:**
- `#navbar` — fixed nav, Resume dropdown, lock icon / My Documents dropdown, mobile menu
- `#hero` — typing animation, stats, CTA buttons
- `#about` — bio, education card
- `#experience` — 4-role career timeline
- `#projects` — 4 project cards
- `#skills` — 6 skill category grids
- `#contact` — info cards + Web3Forms contact form
- `#footer`
- Theme switcher FAB (bottom-right)
- `#print-resume` — hidden, visible only during `window.print()`
- `#dl-overlay` — ZIP download progress overlay (spinner / success / error)
- `#login-modal` — password entry modal

**Key navbar elements:**
- `#docs-lock-btn` / `#docs-lock-btn-mobile` — visible when NOT authenticated
- `#docs-nav-dropdown` — visible when authenticated; contains `#docs-nav-menu` (rendered by JS)
- `#docs-mobile-section` — mobile accordion rendered by JS when authenticated

### styles.css — all CSS

| Section | What it controls |
|---|---|
| THEME TOKENS | CSS custom properties for 6 themes |
| BASE | `gradient-text`, `hero-gradient`, `card-hover` |
| NAVBAR | `nav-link` underline, `mobile-menu` toggle |
| BUTTONS | `glow-btn` |
| ANIMATIONS | `typing-cursor`, `section-reveal`, `floatY` |
| SKILLS | `skill-badge` hover |
| SCROLLBAR | Custom webkit scrollbar |
| EXPERIENCE TIMELINE | `timeline-dot` |
| HERO DECORATIONS | `hero-bg`, blobs, `float-token`, `.NET` watermark |
| PROFILE PHOTO | `photo-ring` glow, `orbit-chip` |
| RESUME DROPDOWN | `resume-dropdown-menu`, `dropDown` keyframe |
| MODALS | `modal-overlay`, `modal-card`, `modal-close-btn` |
| DOCS NAV DROPDOWN | Multi-level nested document menu (see below) |
| PRINT / GENERATE RESUME | `@media print` rules |

**DOCS NAV DROPDOWN CSS classes (4-level hierarchy):**
| Class | Level | Purpose |
|---|---|---|
| `.docs-nav-menu` | container | The dropdown panel |
| `.docs-category-group` / `.docs-cat-header` / `.docs-cat-items` | L1 | Top-level categories |
| `.docs-submenu-group` / `.docs-submenu-header` / `.docs-submenu-items` | L2 | Sub-menus (Internship, IDEMIA…) |
| `.docs-company-group` / `.docs-company-header` / `.docs-company-items` | L3 | Companies / sections |
| `.docs-cat-item` / `.docs-cat-item-deep` | L4 | File download links |
| `.docs-section-file` | L3 | Direct-download section row (no chevron) |
| `.docs-sub-label` | — | College Certificate / section dividers |
| `.docs-cat-dl-all` / `.docs-dl-trigger` | — | Download All as ZIP button |
| `.docs-logout-row` / `.docs-logout-btn` | — | Logout button row |

### script.js — all JavaScript

Nine clearly labelled sections (`/* ── N. LABEL ── */`):

| # | Section | Key things |
|---|---|---|
| 1 | Typing animation | Cycles phrases with delete/type effect |
| 2 | Mobile menu | `closeMobileMenu()` |
| 3 | Scroll reveal | `IntersectionObserver` → adds `.visible` |
| 4 | Active nav highlight | Highlights nav link matching scroll position |
| 5 | Contact form | Web3Forms API — `WEB3FORMS_ACCESS_KEY` |
| 6 | Smooth scroll | Intercepts `a[href^="#"]` clicks |
| 7 | Resume dropdown + Generate | `generateResume()` opens styled resume in new tab |
| 8 | Login & Document access | Full nested document menu system (see below) |
| 8b | Download as ZIP | Core ZIP download functions |
| 9 | Theme switcher | `THEMES` array, `applyTheme()`, `renderThemes()` |

---

## Document Access System (Section 8)

### Authentication
- Password: `DOCS_PASSWORD` constant in `script.js` section 8
- Auth stored in `sessionStorage` under key `portfolio-docs-auth` (clears on tab close)
- On login: lock icon hides → `#docs-nav-dropdown` appears → `renderDocsNav()` is called
- On logout: reversed; `hideDocsNav()` clears session

### DOCUMENT_CATEGORIES data structure

Three category shapes are supported:

**1. Flat (Education, Personal)**
```js
{ id, label, icon, docs: [
    { name, file },          // file download link
    { sectionLabel: '...' }, // visual section divider (no file)
]}
```

**2. Company Details (`companies`)**
```js
{ id, label, icon, companies: [
    { id, name, sections: [
        { id, label, type: 'file', file },                      // direct download
        { id, label, type: 'group', docs: [{name, file}] },    // expandable sub-list
    ]}
]}
```

**3. Previous Company (`subMenus`)**
```js
{ id, label, icon, subMenus: [
    { id, label, companies: [
        { id, name, docs: [{name, file}] }
    ]}
]}
```

### Current categories

| Category | Type | Contents |
|---|---|---|
| Previous Company | `subMenus` | Internship → VDT Pipeline of Integrity, Conqsys IT Pvt Ltd |
| Company Details | `companies` | IDEMIA, Net Connect Global (NCG), HCL Tech, Other Offer Letters |
| Education Document | flat | High School, Intermediate, College Certificate (Provisional + Marksheet) |
| Personal Document | flat | Aadhar Card, PAN Card, Passport, Driving Licence |

### Key rendering functions

| Function | Purpose |
|---|---|
| `renderDocsNav()` | Renders desktop dropdown + mobile accordion |
| `buildCatHTML(cat)` | Builds HTML for one category (handles all 3 shapes) |
| `toggleDocCategory(catId)` | L1 expand/collapse |
| `toggleSubMenu(id)` | L2 expand/collapse |
| `toggleCompany(id)` | L3 expand/collapse |
| `toggleMobileDocCat/SubMenu/Company` | Mobile equivalents |
| `showDocsNav()` / `hideDocsNav()` | Show/hide after login/logout |

---

## Download as ZIP System (Section 8b)

Requires the site to be served over **HTTP** (not `file://`).

| Function | Purpose |
|---|---|
| `downloadFilesAsZip(fileDocs, zipName)` | Core: fetches files, bundles into ZIP, triggers download |
| `downloadAllDocs(catId)` | Flat categories (Education / Personal) |
| `getCompanyFiles(catId, companyId)` | Extracts file list from company structure |
| `downloadCompanyDocs(catId, companyId, zipName)` | Company-level ZIP (IDEMIA, NCG, VDT, Conqsys…) |
| `openDlOverlay(icon, title, msg, showClose)` | Shows ZIP progress overlay |
| `closeDlOverlay()` | Hides overlay + resets busy flag |

**Download All buttons appear at the bottom of:**
- Each flat category with files (Education, Personal)
- Each company inside Company Details (IDEMIA, NCG, HCL Tech, Other Offer Letters)
- Each company inside Previous Company → Internship (VDT, Conqsys)

---

## Theme System

Themes driven by `data-theme` on `<html>`. To add a new theme:
1. Add `[data-theme="name"]` ruleset in `styles.css` — THEME TOKENS section
2. Add entry to `THEMES` array in `script.js` section 9
3. `renderThemes()` renders it automatically

## Resume Features

- **Resume dropdown** in navbar: "Download PDF" (opens `resume.pdf`) and "Generate from Portfolio" (`generateResume()` → new tab with full styled HTML)
- Generated resume template lives inside `generateResume()` in `script.js` section 7

## Contact Form

Uses [Web3Forms](https://web3forms.com). Access key: `WEB3FORMS_ACCESS_KEY` in `script.js` section 5.

## Content — Where to Edit

| What to change | File | Where |
|---|---|---|
| Name / headline / typing phrases | `script.js` s.1 + `index.html` `#hero` | `phrases` array + `<h1>` |
| Stats (years, projects, etc.) | `index.html` | `#hero` stat cards |
| Bio text | `index.html` | `#about` paragraphs |
| Education | `index.html` | `#about` education card |
| Work experience | `index.html` | `#experience` timeline |
| Projects | `index.html` | `#projects` cards |
| Skills | `index.html` | `#skills` grids |
| Contact info | `index.html` | `#contact` info cards + `#footer` |
| Theme colors | `styles.css` | THEME TOKENS section |
| Documents password | `script.js` | `DOCS_PASSWORD` (s.8) |
| Document categories / files | `script.js` | `DOCUMENT_CATEGORIES` array (s.8) |
| Generated resume content | `script.js` | `generateResume()` template string (s.7) |
| Profile photo | — | Replace `profile.jpg` |
