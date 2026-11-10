# Review report: this UI

Made 2026-11-10 · http://localhost:5174 · 19 probe run(s) · system: none found

## Verdict: FAIL

21 error(s) found in what was checked.

21 errors · 27 warnings · 23 notes · coverage 21/105 cells done

## What was not checked

**Blocked** (21)
- `task:/login|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/login|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/login|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/register|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/register|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/register|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/sendplan|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/sendplan|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/sendplan|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/statusplan|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/statusplan|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/statusplan|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/admin_monitor|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/admin_monitor|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/admin_monitor|text-pixels`: needs pixel reads from capture.py (Playwright not installed)
- `task:/school|reduced-motion`: the in-app browser cannot emulate prefers-reduced-motion
- `task:/school|forced-colors`: the in-app browser cannot emulate forced colors
- `task:/school|text-pixels`: needs pixel reads from capture.py (Playwright not installed)

**Skipped on purpose** (63)
- `task:/login|hover-and-press`: quick pass: not operated
- `task:/login|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/login|motion`: quick pass: not operated
- `task:/login|stress-text`: quick pass: not operated
- `task:/login|console-and-network`: every backend request fails by design in demo mode; read on / and /admin_monitor only
- `task:/login|letter-reveals`: no letter-reveal animation on these pages
- `task:/login|floating-bars`: bars check run on / only (none hit); the bottom nav is the same component on every page
- `task:/login|toggles`: quick pass: not operated
- `task:/register|scroll-walk`: demo mode has no data, so the page is about one screen tall; top-of-page shot only
- `task:/register|focus-walk`: quick pass: Tab walk done on /login and the signed-in shell only
- `task:/register|hover-and-press`: quick pass: not operated
- `task:/register|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/register|motion`: quick pass: not operated
- `task:/register|stress-text`: quick pass: not operated
- `task:/register|console-and-network`: every backend request fails by design in demo mode; read on / and /admin_monitor only
- `task:/register|letter-reveals`: no letter-reveal animation on these pages
- `task:/register|floating-bars`: bars check run on / only (none hit); the bottom nav is the same component on every page
- `task:/register|toggles`: quick pass: not operated
- `task:/|scroll-walk`: demo mode has no data, so the page is about one screen tall; top-of-page shot only
- `task:/|hover-and-press`: quick pass: not operated
- `task:/|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/|motion`: quick pass: not operated
- `task:/|stress-text`: quick pass: not operated
- `task:/|letter-reveals`: no letter-reveal animation on these pages
- `task:/|toggles`: quick pass: not operated
- `task:/sendplan|scroll-walk`: demo mode has no data, so the page is about one screen tall; top-of-page shot only
- `task:/sendplan|focus-walk`: quick pass: Tab walk done on /login and the signed-in shell only
- `task:/sendplan|hover-and-press`: quick pass: not operated
- `task:/sendplan|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/sendplan|motion`: quick pass: not operated
- `task:/sendplan|stress-text`: quick pass: not operated
- `task:/sendplan|console-and-network`: every backend request fails by design in demo mode; read on / and /admin_monitor only
- `task:/sendplan|letter-reveals`: no letter-reveal animation on these pages
- `task:/sendplan|floating-bars`: bars check run on / only (none hit); the bottom nav is the same component on every page
- `task:/sendplan|toggles`: quick pass: not operated
- `task:/statusplan|scroll-walk`: demo mode has no data, so the page is about one screen tall; top-of-page shot only
- `task:/statusplan|focus-walk`: quick pass: Tab walk done on /login and the signed-in shell only
- `task:/statusplan|hover-and-press`: quick pass: not operated
- `task:/statusplan|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/statusplan|motion`: quick pass: not operated
- `task:/statusplan|stress-text`: quick pass: not operated
- `task:/statusplan|console-and-network`: every backend request fails by design in demo mode; read on / and /admin_monitor only
- `task:/statusplan|letter-reveals`: no letter-reveal animation on these pages
- `task:/statusplan|floating-bars`: bars check run on / only (none hit); the bottom nav is the same component on every page
- `task:/statusplan|toggles`: quick pass: not operated
- `task:/admin_monitor|focus-walk`: quick pass: Tab walk done on /login and the signed-in shell only
- `task:/admin_monitor|hover-and-press`: quick pass: not operated
- `task:/admin_monitor|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/admin_monitor|motion`: quick pass: not operated
- `task:/admin_monitor|stress-text`: quick pass: not operated
- `task:/admin_monitor|letter-reveals`: no letter-reveal animation on these pages
- `task:/admin_monitor|floating-bars`: bars check run on / only (none hit); the bottom nav is the same component on every page
- `task:/admin_monitor|toggles`: quick pass: not operated
- `task:/school|scroll-walk`: demo mode has no data, so the page is about one screen tall; top-of-page shot only
- `task:/school|focus-walk`: quick pass: Tab walk done on /login and the signed-in shell only
- `task:/school|hover-and-press`: quick pass: not operated
- `task:/school|states-and-data`: demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen
- `task:/school|motion`: quick pass: not operated
- `task:/school|stress-text`: quick pass: not operated
- `task:/school|console-and-network`: every backend request fails by design in demo mode; read on / and /admin_monitor only

## Errors (21)

### Focused controls show no focus indicator
`M-IN02-5071` · IN-02 Focus ring removed or too faint · **operated** · WCAG 2.4.7
- Where: / · 1440x900 · dark; /login · 1440x900 · dark
- Measured: 2 of 8 stops: ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(2) > button.nav-link.px-2 (Tab 3); div.input-group.input-group-sm > div.input-group-append > button.btn.btn-sidebar (Tab 7)
- Expected: a visible indicator (2 px ring, 2 px offset, not color alone)
- Evidence: `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(2) > button.nav-link.px-2`, `div.input-group.input-group-sm > div.input-group-append > button.btn.btn-sidebar`, `div.form-group.mb-3:nth-of-type(3) > div.d-flex.justify-content-between:nth-of-type(1) > button.btn.btn-link`
- Fix: add a :focus-visible outline

### The page asks for Kanit but it is not the font being drawn (missing)
`M-MS03-5944` · MS-03 The font is not the font · **measured**
- Where: /login · 1440x900 · dark; /login · 390x844 · dark; /register · 1440x900 · dark; /register · 390x844 · dark
- Measured: 23 text element(s) fall back to the next font in the stack
- Expected: Kanit loaded (@font-face file served, or installed)
- Evidence: `div.col-lg-5.text-white:nth-of-type(1) > div:nth-of-type(1) > p.mb-3`, `div.container > div.text-center.mb-4:nth-of-type(1) > p.text-muted.small`
- Fix: check the @font-face src path and the network tab; wait for document.fonts.ready before judging type

### The page asks for SFMono-Regular but it is not the font being drawn (missing)
`M-MS03-0434` · MS-03 The font is not the font · **measured**
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: 2 text element(s) fall back to the next font in the stack
- Expected: SFMono-Regular loaded (@font-face file served, or installed)
- Evidence: `ul.list-unstyled.mb-0 > li:nth-of-type(2) > code.text-white.font-weight-bold:nth-of-type(1)`
- Fix: check the @font-face src path and the network tab; wait for document.fonts.ready before judging type

### Text contrast 1.63:1 is below 3.0:1
`M-MS04-5049` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #ffc107 on #ffffff, 27.1 px, 1 element(s)
- Expected: 3.0:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.justify-content-between > div:nth-of-type(1) > h3.font-weight-bold.mb-1`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.13:1 is below 4.5:1
`M-MS04-5916` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark
- Measured: #28a745 on #ffffff, 15.5 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.justify-content-between:nth-of-type(1) > div.mt-2.mt-sm-0:nth-of-type(2) > button.btn.btn-outline-success:nth`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.13:1 is below 4.5:1
`M-MS04-5916` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /school · 1440x900 · dark; /school · 390x844 · dark
- Measured: #ffffff on #28a745, 13.6 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.align-items-center:nth-of-type(2) > div.btn-group.btn-group-sm > button.btn.btn-success:nth-of-type(1)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.63:1 is below 4.5:1
`M-MS04-9233` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; /school · 1440x900 · dark; /sendplan · 1440x900 · dark; /statusplan · 1440x900 · dark
- Measured: #007bff on #f1f5f9, 10.5 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `button.btn.btn-light > span.d-none.d-sm-inline-block:nth-of-type(2) > span.d-block.text-primary:nth-of-type(2)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.86:1 is below 4.5:1
`M-MS04-9942` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /register · 1440x900 · dark; /register · 390x844 · dark
- Measured: #64748b on #e2e8f0, 15.5 px, 2 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.justify-content-between > div.d-flex.align-items-center:nth-of-type(3) > div.rounded-circle.d-flex:nth-of-typ`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.8:1 is below 4.5:1
`M-MS04-9920` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /editprofile · 1440x900 · dark; /school · 1440x900 · dark; /school · 390x844 · dark; /sendplan · 1440x900 · dark; /sendplan · 390x844 · dark; /statusplan · 1440x900 · dark (+1 more)
- Measured: #007bff on #f8fafc, 12.4 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `ol.breadcrumb.m-0 > li.breadcrumb-item:nth-of-type(1) > a.text-primary`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.98:1 is below 4.5:1
`M-MS04-6969` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #007bff on #ffffff, 15.5 px, 3 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `ul.nav.nav-tabs > li.nav-item:nth-of-type(1) > button.nav-link.font-weight-bold`, `footer.main-footer.small > strong > a.text-primary`, `ul.nav.nav-tabs > li.nav-item:nth-of-type(1) > button.nav-link.border-0`, `div.form-group.mb-3:nth-of-type(3) > div.d-flex.justify-content-between:nth-of-type(1) > button.btn.btn-link`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.98:1 is below 4.5:1
`M-MS04-6969` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #ffffff on #007bff, 9 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.brand-text.d-flex:nth-of-type(2) > div.d-flex.align-items-center > span.badge.badge-primary:nth-of-type(2)`, `form > button.btn.btn-primary > span`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.28:1 is below 4.5:1
`M-MS04-7219` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #6c757d on #f5f3ff, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.col-12.col-sm-4:nth-of-type(3) > a.d-flex.flex-column > span.text-muted`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.31:1 is below 4.5:1
`M-MS04-8477` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #6c757d on #eff6ff, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.col-12.col-sm-4:nth-of-type(1) > a.d-flex.flex-column > span.text-muted`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.34:1 is below 4.5:1
`M-MS04-0400` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #64748b on #f1f5f9, 12.4 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.tw-section-header:nth-of-type(1) > div.tw-tab-switcher > button.tw-tab-btn:nth-of-type(2)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.41:1 is below 4.5:1
`M-MS04-4222` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #dc2626 on #fef2f2, 13.6 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.teacher-workspace-container > div.tw-error-banner.no-print:nth-of-type(2) > span`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.45:1 is below 4.5:1
`M-MS04-6786` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; /register · 1440x900 · dark; /register · 390x844 · dark; /school · 1440x900 · dark (+3 more)
- Measured: #6c757d on #f8f9fa, 9.3 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `footer.main-footer.small > div.float-right.d-none > span.badge.badge-light`, `div.form-group.mb-2:nth-of-type(1) > div.d-flex.justify-content-between > span.badge.badge-light`, `div.d-flex.justify-content-between:nth-of-type(1) > div.d-flex.flex-wrap:nth-of-type(1) > button.btn.btn-sm:nth-of-type(`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.45:1 is below 4.5:1
`M-MS04-6786` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #6c757d on #ecfdf5, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.col-12.col-sm-4:nth-of-type(2) > a.d-flex.flex-column > span.text-muted`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.48:1 is below 4.5:1
`M-MS04-8709` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /editprofile · 1440x900 · dark; /school · 1440x900 · dark; /school · 390x844 · dark; /sendplan · 1440x900 · dark; /sendplan · 390x844 · dark; /statusplan · 1440x900 · dark (+1 more)
- Measured: #6c757d on #f8fafc, 12.4 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.justify-content-between > ol.breadcrumb.m-0 > li.breadcrumb-item.active:nth-of-type(2)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Menu (hamburger) button does nothing: the sidebar never opens on a phone and never collapses on desktop
`H-001` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: all signed-in pages, 390 and 1440
- Expected: one tap opens the sidebar at <992 px; one click collapses it at >=992 px
- Evidence: `opendesigner/review/shots/sendplan-390-light-menu-tap2.jpg`
- Fix: Header.jsx:84-86 has both data-widget=pushmenu (AdminLTE jQuery handler) and a React onClick; they toggle the same class twice. Keep one (remove data-widget) and add aria-expanded

### When every data request fails, admin dashboards show real-looking zeros (0 schools, 0 people, 0%) with no error message
`H-002` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: / (admin) and /admin_monitor, 390 and 1440
- Expected: an error state with a retry, distinct from a true zero
- Evidence: `opendesigner/review/shots/home-admin-1440-light-s00.jpg`
- Fix: AdminMonitor.jsx:227 and the admin home only console.error; set an error state and render the shared error banner

### Labels break across lines
`M-MS15-1746` · MS-15 A label breaks across lines · **measured**
- Where: /admin_monitor · 390x844 · dark; /register · 390x844 · dark
- Measured: div.province-breakdown-card:nth-of-type(3) > div.province-breakdown-items:nth-of-type(2) > div.province-pill-stat:nth-of: "จ.พิษณุโลก: ส่งแล้ว 0 / 0 โรงเรียน (0%)" on 2 lines; div.province-breakdown-card:nth-of-type(3) > div.province-breakdown-items:nth-of-type(2) > div.province-pill-stat:nth-of: "จ.อุตรดิตถ์: ส่งแล้ว 0 / 0 โรงเรียน (0%)" on 2 lines
- Expected: every button, tab, chip and tag label on one line
- Evidence: `div.province-breakdown-card:nth-of-type(3) > div.province-breakdown-items:nth-of-type(2) > div.province-pill-stat:nth-of`, `form > div.card-footer.bg-light:nth-of-type(3) > a.btn.btn-outline-secondary`
- Fix: keep the label on one line (white-space: nowrap) and give it room: widen the column, drop the icon or shorten the label; let the row wrap, never the label

## Warnings (27)

### Focus ring thinner than 2 px
`M-IN02-8964` · IN-02 Focus ring removed or too faint · **operated** · guardrails 4
- Where: / · 1440x900 · dark; /login · 1440x900 · dark
- Measured: 4 stops: ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link (Tab 1); ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold (Tab 2); div.wrapper:nth-of-type(1) > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex (Tab 5); ul.nav.nav-pills > li.nav-item.menu-open:nth-of-type(1) > a.nav-link.d-flex (Tab 8)
- Expected: 2 px ring at a 2 px offset
- Evidence: `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link`, `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `div.wrapper:nth-of-type(1) > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex`, `ul.nav.nav-pills > li.nav-item.menu-open:nth-of-type(1) > a.nav-link.d-flex`, `div.row.mx-n1:nth-of-type(2) > div.col-12.col-sm-4:nth-of-type(1) > a.d-flex.flex-column`, `div.row.mx-n1:nth-of-type(2) > div.col-12.col-sm-4:nth-of-type(2) > a.d-flex.flex-column`

### Duplicate ids
`M-IN03-9619` · IN-03 Names, roles and structure · **measured** · HTML
- Where: / · 1440x900 · dark
- Measured: sidebar-overlay
- Expected: each id once (labels and aria-labelledby point at ids)
- Evidence: `#sidebar-overlay`

### Heading levels skip
`M-IN03-4522` · IN-03 Names, roles and structure · **measured** · best practice (axe: heading-order)
- Where: / · 1440x900 · dark; / · 390x844 · dark; /register · 1440x900 · dark; /register · 390x844 · dark; /school · 1440x900 · dark; /school · 390x844 · dark (+4 more)
- Measured: h3 is followed by h5 (1 skip(s))
- Expected: levels go down one at a time
- Evidence: `h5`, `h3`, `h4`
- Fix: use the real level and style it with CSS

### No level-1 heading
`M-IN03-0539` · IN-03 Names, roles and structure · **measured** · WCAG 2.4.6 (best practice)
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark; /login · 390x844 · dark (+2 more)
- Measured: headings: [5]
- Expected: one h1 that names the page
- Evidence: `h1`
- Fix: make the page title an h1

### Touch targets under 44 px
`M-IN04-9748` · IN-04 Touch · **measured** · Apple HIG, Android accessibility guide
- Where: /login · 390x844 · dark
- Measured: 1 target(s), e.g. div.form-group.mb-3:nth-of-type(3) > div.d-flex.justify-content-between:nth-of-type(1) > button.btn.btn-link at 147.67x21.06
- Expected: Apple's default control size is 44 pt (minimum 28 pt); Android recommends 48 dp
- Evidence: `div.form-group.mb-3:nth-of-type(3) > div.d-flex.justify-content-between:nth-of-type(1) > button.btn.btn-link`
- Fix: enlarge the hit area on touch (padding, or an ::after inset)

### Controls a keyboard can reach but nobody can see
`M-IN08-7821` · IN-08 In the DOM is not the same as seen or reachable · **measured** · WCAG 2.4.7 / 1.3.2
- Where: /school · 390x844 · dark
- Measured: 15: ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link (inside aria-hidden); ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(2) > button.nav-link.px-2 (inside aria-hidden); ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(3) > button.btn.btn-light (inside aria-hidden)
- Expected: focusable things are visible when focused
- Evidence: `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(2) > button.nav-link.px-2`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(3) > button.btn.btn-light`
- Fix: hide with display: none or inert until they are meant to appear

### Spacing off the 4 px grid (21 value(s), 131 of 385 uses)
`M-MS01-9677` · MS-01 Spacing judged by eye · **measured** · tokens
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: 8.99px x24; 15.5px x22; 5.81px x18; 3px x12; 10.07px x8; 23.25px x8
- Expected: multiples of 4 px
- Evidence: `ul.nav.nav-pills > li.nav-item.menu-open:nth-of-type(1) > a.nav-link.d-flex`, `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link`, `div.d-flex.justify-content-between:nth-of-type(1) > div.mt-2.mt-sm-0:nth-of-type(2) > button.btn.btn-outline-success:nth`, `div.wrapper > aside.main-sidebar.sidebar-dark-primary > div.sidebar.pt-2:nth-of-type(1)`, `ul.nav.nav-treeview > li.nav-item:nth-of-type(1) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(2) > a.nav-link`
- Fix: use the spacing tokens; 1-2 px values are usually borders or browser defaults

### 14 font sizes
`M-MS02-2810` · MS-02 Type scale drift · **measured** · preflight 7
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: 9, 9.5, 10.5, 11, 12, 12.5, 13, 13.5, 14.5, 15, 15.5, 16.5, 19.5, 25.5; within 10% of each other: 9/9.5, 10.5/11, 11/12, 12/12.5
- Expected: about 8 sizes at most, all from one scale, none within 10% of another (preflight 7)
- Fix: map each size to the nearest step of one scale

### Font sizes between whole pixels
`M-MS02-5955` · MS-02 Type scale drift · **measured** · preflight 7
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: 9.3 px x1; 10.5 px x1; 10.9 px x1; 11.2 px x1; 12.1 px x4; 12.4 px x5
- Expected: whole-pixel sizes from the scale: a fluid size (clamp, vw) or an rem step that does not land on a pixel gives a different size at every width, so nothing matches (preflight 7)
- Evidence: `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `div.sidebar-user-card:nth-of-type(1) > div.d-flex.flex-column:nth-of-type(2) > span.sidebar-user-name:nth-of-type(1)`, `a.nav-link.active > p.d-flex.align-items-center > span.sidebar-link-text`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.d-none:nth-of-type(1) > span.text-muted.small`, `div.d-flex.justify-content-between:nth-of-type(1) > div.mt-2.mt-sm-0:nth-of-type(2) > button.btn.btn-outline-success:nth`, `div.d-flex.justify-content-between:nth-of-type(1) > div:nth-of-type(1) > p.text-muted.mb-0`
- Fix: step the size at breakpoints instead of a fluid clamp, or round the scale to whole pixels; 13.33 px on a button is the browser default

### Font weights one step apart
`M-MS02-9112` · MS-02 Type scale drift · **measured** · DC-L19-24
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: 400 on 20 element(s), 600 on 23 element(s), 700 on 19 element(s); 600 and 700 are one step apart, which can read as a mistake rather than a level
- Expected: three weights at most in a system, and two in any one view, clearly apart, such as 400 and 600 (DC-L19-24; it marks two neighbouring weights reading as a mistake as inferred)
- Evidence: `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.d-none:nth-of-type(1) > span.text-muted.small`, `button.btn.btn-light > span.d-none.d-sm-inline-block:nth-of-type(2) > span.d-block.text-primary:nth-of-type(2)`, `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small`, `div.sidebar-user-card:nth-of-type(1) > div.d-flex.flex-column:nth-of-type(2) > span.sidebar-user-name:nth-of-type(1)`, `div.brand-text.d-flex:nth-of-type(2) > div.d-flex.align-items-center > span.font-weight-bold.text-white:nth-of-type(1)`
- Fix: give each weight a job (body, labels, headings) and merge the near ones; try size or space before a third weight

### Text smaller than 12 px
`M-MS02-1083` · MS-02 Type scale drift · **measured**
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: 9 px: 'v3.0' in div.brand-text.d-flex:nth-of-type(2) > div.d-flex.align-items-center > span.badge.badge-primary:nth-of-type(2)
- Expected: at least 12 px
- Evidence: `div.brand-text.d-flex:nth-of-type(2) > div.d-flex.align-items-center > span.badge.badge-primary:nth-of-type(2)`, `ul.list-unstyled.mb-0 > li:nth-of-type(2) > code.text-white.font-weight-bold:nth-of-type(1)`, `div.form-group.mb-2:nth-of-type(1) > div.d-flex.justify-content-between > span.badge.badge-light`
- Fix: raise it to a text style

### 4 color families on one page
`M-MS08-3295` · MS-08 Color drift from the tokens · **measured** · DC-L01-08
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: blue (#94a3b8, #007bff) x11; green (#28a745, #10b981) x6; red (#f87171, #dc3545) x2; teal (#17a2b8) x2
- Expected: grays, one accent with one job, and status colors (DC-L01-08), with the danger color only on the part that is going wrong (making.md section 12: "More visual" means more information, not more colour)
- Evidence: `a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small`, `div.d-flex.justify-content-between:nth-of-type(1) > div.mt-2.mt-sm-0:nth-of-type(2) > button.btn.btn-outline-success:nth`, `div.sidebar-footer:nth-of-type(2) > button.sidebar-logout-btn > span`, `div.monitor-kpi-card.kpi-theme-cyan:nth-of-type(4) > div.monitor-kpi-info:nth-of-type(2) > div.monitor-kpi-val.text-info`, `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `section.content > div.container-fluid > div.alert.alert-warning`
- Fix: pick the one accent; turn decorative colors gray; keep status colors for status, and red only on the part that is going wrong

### 6 gray text colors
`M-MS08-1974` · MS-08 Color drift from the tokens · **measured** · DC-L15-02
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #cbd5e1 x11; #475569 x9; #64748b x7; #6c757d x6; #343a40 x3; #0f172a x1
- Expected: three: main text, secondary text and hints (DC-L15-02), each at 4.5:1 or more on its background (WCAG 1.4.3)
- Evidence: `li.nav-item.menu-open:nth-of-type(1) > a.nav-link.d-flex > span.text-truncate:nth-of-type(1)`, `thead > tr.text-center.bg-light > th:nth-of-type(1)`, `div.monitor-kpi-card.kpi-theme-indigo:nth-of-type(1) > div.monitor-kpi-info:nth-of-type(2) > div.monitor-kpi-title:nth-o`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.d-none:nth-of-type(1) > span.text-muted.small`, `div.d-flex.justify-content-between:nth-of-type(1) > div:nth-of-type(1) > p.text-muted.mb-0`, `a.nav-link > p.d-flex.align-items-center > span.sidebar-link-text`
- Fix: give each gray one of the three jobs and replace the rest with it

### Colors that look the same but are typed differently (3 groups)
`M-MS08-7230` · MS-08 Color drift from the tokens · **measured** · STD-visual-details-26
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: #ffffff x26 = #f8fafc x13; #cbd5e1 x16 = #ced4da x1; #f8f9fa x3 = #f1f5f9 x1 (21 opaque colors in all)
- Expected: one value per color, named once and reused (STD-visual-details-26: never a parallel set; preflight 2: count the values that do not come from one system)
- Evidence: `body`, `div.input-group > div.input-group-prepend > span.input-group-text.bg-white`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(3) > button.btn.btn-light`, `footer.main-footer.small > div.float-right.d-none > span.badge.badge-light`, `nav.mobile-bottom-nav.no-print:nth-of-type(2) > a.bottom-nav-item.active:nth-of-type(1) > div.bottom-nav-icon-wrap`, `div.row.mx-n1:nth-of-type(2) > div.col-12.col-sm-4:nth-of-type(3) > a.d-flex.flex-column`
- Fix: keep the most used value in each group and replace the others with it: the first step towards a palette

### Raw technical error text 'TypeError: Failed to fetch' is shown to users, in three different patterns: inline banner (teacher home), blocking modal with an English OK button (school), nothing at all (admin dashboards)
`H-003` · MS-12 Things the model 'sees' that are not there · **seen**
- Where: /, /school, /admin_monitor
- Expected: one plain-Thai message and one pattern for load errors
- Evidence: `opendesigner/review/shots/school-390-light-s00-error-modal.jpg`
- Fix: one shared <LoadError> component + one error-to-Thai mapper; keep modals for confirmations only

### On a phone the login form starts below the fold: brand panel is 525 px tall, first field at y=690, the sign-in button at y=928 on an 844 px screen (read from getBoundingClientRect)
`H-004` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: /login, 390
- Expected: the ID field and the sign-in button visible without scrolling
- Evidence: `opendesigner/review/shots/login-390-light-s00.jpg`
- Fix: on <992 px shrink the brand panel to a compact header and move the sign-in tips into a collapsible below the form

### A grey band runs down the left edge of every phone screen: the off-canvas sidebar sits at x=-275..0 but its shadow (4px 0 24px) reaches 28 px into the viewport (read from computed style)
`H-005` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: all signed-in pages, 390
- Expected: no shadow while the sidebar is closed
- Evidence: `opendesigner/review/shots/home-390-light-s00.jpg`
- Fix: main.css .main-sidebar: apply the box-shadow only under body.sidebar-open at <992 px

### Same situation, two designs: 'user not found' is a pale dashed card with an icon on /sendplan and a solid yellow alert on /editprofile; neither offers a button to sign in again
`H-006` · MS-12 Things the model 'sees' that are not there · **seen**
- Where: /sendplan, /editprofile
- Expected: one empty/blocked-state component with an action
- Evidence: `opendesigner/review/shots/editprofile-1440-light-s00.jpg`
- Fix: use the existing EmptyState component with a 'sign in again' button

### Login offers 'forgot password' twice (link above the password field and a button under sign-in), and the link sits between the ID and password fields in the Tab order
`H-007` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: /login
- Expected: one forgot-password control, after the password field in Tab order
- Evidence: `opendesigner/review/shots/login-1440-light-s00.jpg`
- Fix: keep the button, remove the link (or move it after the field)

### No main landmark, no skip link, and no level-1 heading in the signed-in shell (landmarks read from the DOM: nav, aside, nav, footer, nav)
`H-009` · MS-12 Things the model 'sees' that are not there · **operated**
- Where: all signed-in pages
- Expected: a <main> around page content, a skip link, one h1 per page
- Evidence: `opendesigner/review/probes/home-admin-1440-light.json`
- Fix: AppLayout.jsx: wrap <Outlet> in <main id=main>, render the page title as h1

### 2 different fills for the main button
`M-MS16-9521` · MS-16 More than one primary action · **measured** · STD-visual-details-36
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: #333a4a on "LMSS Onlinev3.0สพม.พิษณุโลก อุตรดิตถ์"; #2563eb on "ศูนย์กำกับติดตามการนิเทศ"
- Expected: one primary style, the same on every page, plus red for an action that destroys something (DC-L08-05; STD-visual-details-36: same look, same behaviour)
- Evidence: `div.wrapper > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex`, `ul.nav.nav-treeview > li.nav-item:nth-of-type(1) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(9) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(2) > a.nav-link.active`, `div.d-flex.justify-content-between:nth-of-type(1) > div.d-flex.align-items-center:nth-of-type(2) > a.btn.btn-primary`, `div.d-flex.align-items-center:nth-of-type(2) > div.btn-group.btn-group-sm > button.btn.btn-success:nth-of-type(1)`
- Fix: pick one fill for the main action and use it everywhere; give the other buttons the secondary style

### 2 primary buttons in the first screen
`M-MS16-9738` · MS-16 More than one primary action · **measured** · preflight 36
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: 2 filled buttons stand out in the first screen: "LMSS Onlinev3.0สพม.พิษณุโลก อุตรดิตถ์" (#333a4a), "ศูนย์กำกับติดตามการนิเทศ" (#2563eb)
- Expected: one primary button per view, for the one action the view exists for; the others quieter (an outline or a text link), and nothing the header already offers repeated as a button (preflight 36; DC-L08-05: one primary per view; DC-L13-18: at most one per group or dialog)
- Evidence: `div.wrapper > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex`, `ul.nav.nav-treeview > li.nav-item:nth-of-type(1) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(9) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(2) > a.nav-link.active`, `div.teacher-workspace-container > div.tw-error-banner.no-print:nth-of-type(2) > button.tw-btn-retry`, `div.d-flex.align-items-center:nth-of-type(2) > div.btn-group.btn-group-sm > button.btn.btn-success:nth-of-type(1)`
- Fix: keep the fill on the one action this view is for and make the others outline or text buttons; opposite actions go on one row, secondary left, primary right (preflight 41)

### Tracking gets looser as text gets bigger
`M-MS17-7580` · MS-17 Tracking and kerning that break words · **measured** · preflight 5
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: 16.3 px is tracked 0.018em but 9.3 px is tracked 0em (8 pair(s) like this)
- Expected: tracking tightens as size grows: body near 0, display text slightly negative, only capitals and tiny labels open (preflight 5; the system's tracking per size)
- Evidence: `div.brand-text.d-flex:nth-of-type(2) > div.d-flex.align-items-center > span.font-weight-bold.text-white:nth-of-type(1)`, `footer.main-footer.small > div.float-right.d-none > span.badge.badge-light`, `a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small`
- Fix: give the large sizes the tighter value; set tracking with each text style, not per element

### 4 button styles
`M-MS19-6860` · MS-19 Too many button styles, or labels too small · **measured** · DC-L08-07
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: filled, pill, 36 px tall, 15.5 px: "Demo Userผู้ดูแลระบบระดับเขต"; filled, 0 px corners, 68 px tall, 19.4 px: "LMSS Onlinev3.0สพม.พิษณุโลก อุตรดิตถ์"; filled, 10 px corners, 36 px tall, 13 px: "ศูนย์กำกับติดตามการนิเทศ"; outline, 8 px corners, 36 px tall, 15.5 px caps: "สรุปติดตามค้างส่งเข้า LINE"; 4 corner shapes, UPPERCASE and normal case mixed
- Expected: a primary, a secondary and at most one quieter style, sharing one corner shape, one case and a height scale such as 32, 40 and 48 px (DC-L08-05; DC-L08-07; STD-visual-details-36)
- Evidence: `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(3) > button.btn.btn-light`, `div.wrapper > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex`, `ul.nav.nav-treeview > li.nav-item:nth-of-type(1) > a.nav-link.active`, `div.d-flex.justify-content-between:nth-of-type(1) > div.mt-2.mt-sm-0:nth-of-type(2) > button.btn.btn-outline-success:nth`, `ul.nav.nav-pills > li.nav-item:nth-of-type(9) > a.nav-link.active`, `div.teacher-workspace-container > div.tw-error-banner.no-print:nth-of-type(2) > button.tw-btn-retry`
- Fix: make every button from one component with a size and a variant; the corner shape is one decision for all of them

### Button labels too small
`M-MS19-0722` · MS-19 Too many button styles, or labels too small · **measured**
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: primary "ศูนย์กำกับติดตามการนิเทศ" at 13 px
- Expected: a primary label of 15 px or more (owner review 2026-11-05), and no capitals under 14 px on a button
- Evidence: `ul.nav.nav-treeview > li.nav-item:nth-of-type(1) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(9) > a.nav-link.active`, `ul.nav.nav-pills > li.nav-item:nth-of-type(2) > a.nav-link.active`, `div.teacher-workspace-container > div.tw-error-banner.no-print:nth-of-type(2) > button.tw-btn-retry`, `div.d-flex.align-items-center:nth-of-type(2) > div.btn-group.btn-group-sm > button.btn.btn-success:nth-of-type(1)`, `div.d-flex.justify-content-between:nth-of-type(1) > div.d-flex.align-items-center:nth-of-type(2) > a.btn.btn-primary`
- Fix: raise the label to the body size or a step above; drop uppercase on small labels

### An animation loops forever
`M-TM03-7735` · TM-03 Loops and autoplay · **measured** · WCAG 2.2.2
- Where: /school · 390x844 · dark
- Measured: div.swal2-popup.swal2-modal > div.swal2-actions:nth-of-type(6) > div.swal2-loader: swal2-rotate-loading, 1500 ms per loop
- Expected: anything that moves for over 5 s can be paused (WCAG 2.2.2)
- Evidence: `div.swal2-popup.swal2-modal > div.swal2-actions:nth-of-type(6) > div.swal2-loader`
- Fix: give it a pause control, stop it after a few loops, or make it a state change

### transition: all
`M-TM09-9910` · TM-09 Motion that is slow or janky · **measured** · STD-easing-duration-17
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: 8 element(s)
- Expected: list the properties that change
- Fix: name the properties (color, background-color, transform, opacity)

## Notes (23)

### Before launch: share image, favicon or indexing
`M-EN09-0433` · EN-09 Share card and llms.txt out of step with the page · **measured**
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: missing a share image (og:image), a meta description
- Expected: a public page has a share image, a favicon and a description; noindex only on drafts

### Controls placed outside the page box
`M-IN08-2014` · IN-08 In the DOM is not the same as seen or reachable · **measured**
- Where: /admin_monitor · 390x844 · dark; / · 390x844 · dark; /sendplan · 390x844 · dark; /statusplan · 390x844 · dark
- Measured: div.wrapper > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex; div.px-1.mb-2:nth-of-type(2) > div.input-group.input-group-sm > input.form-control.form-control-sidebar; div.input-group.input-group-sm > div.input-group-append > button.btn.btn-sidebar
- Expected: a skip link that appears on focus is fine; anything else is off-canvas content
- Evidence: `div.wrapper > aside.main-sidebar.sidebar-dark-primary > a.brand-link.d-flex`, `div.px-1.mb-2:nth-of-type(2) > div.input-group.input-group-sm > input.form-control.form-control-sidebar`, `div.input-group.input-group-sm > div.input-group-append > button.btn.btn-sidebar`
- Fix: Tab to it and confirm it appears

### Two text typefaces
`M-MS02-4691` · MS-02 Type scale drift · **measured** · DC-L02-03
- Where: /login · 1440x900 · dark; /login · 390x844 · dark; /register · 1440x900 · dark; /register · 390x844 · dark
- Measured: Kanit on 23 element(s); Prompt on 7 element(s); SFMono-Regular on 2 element(s) (mono)
- Expected: one family for the interface, plus a mono for code; a second text face only with a named job, such as display headings on a marketing page (DC-L02-03; quality.md Q3: one or two typefaces)
- Evidence: `div.col-lg-5.text-white:nth-of-type(1) > div:nth-of-type(1) > p.mb-3`, `div.d-flex.align-items-center:nth-of-type(1) > div:nth-of-type(2) > span.badge.px-2`, `ul.list-unstyled.mb-0 > li:nth-of-type(2) > code.text-white.font-weight-bold:nth-of-type(1)`, `div.container > div.text-center.mb-4:nth-of-type(1) > p.text-muted.small`, `div.container > div.text-center.mb-4:nth-of-type(1) > h3.font-weight-bold.text-dark`
- Fix: keep the second face only if it has a named job (display headings, a marketing page); inside the product, one family is the default

### Text contrast 1.09:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-6671` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #eff6ff on #ffffff, 12.4 px, 6 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.p-3.rounded:nth-of-type(2) > ul.list-unstyled.mb-0 > li:nth-of-type(1)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.15:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-4476` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #e0f2fe on #ffffff, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.align-items-center:nth-of-type(1) > div:nth-of-type(2) > span.badge.px-2`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.1:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-3511` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #99f6e4 on #dcf4f2, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.tw-hero-info:nth-of-type(2) > div.tw-hero-badges > span.tw-hero-badge.accent:nth-of-type(2)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.22:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-3034` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #dbeafe on #ffffff, 14.4 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.col-lg-5.text-white:nth-of-type(1) > div:nth-of-type(1) > p.mb-3`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.42:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-2780` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #bfdbfe on #ffffff, 13.3 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div:nth-of-type(1) > div.p-3.rounded:nth-of-type(2) > div.font-weight-bold.mb-2`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.48:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-5410` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #cbd5e1 on #ffffff, 13 px, 11 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `li.nav-item.menu-open:nth-of-type(1) > a.nav-link.d-flex > span.text-truncate:nth-of-type(1)`, `a.nav-link > p.d-flex.align-items-center > span.sidebar-link-text`, `div.col-lg-5.text-white:nth-of-type(1) > div.pt-3:nth-of-type(2) > div.small:nth-of-type(2)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.49:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-8867` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #c7d2fe on #ffffff, 11.2 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.tw-hero-info:nth-of-type(2) > div.tw-hero-badges > span.tw-hero-badge:nth-of-type(1)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1.73:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-9504` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: #bdc6d0 on #ffffff, 15.5 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.row.align-items-center > div.col-lg-4.text-lg-right:nth-of-type(2) > a.btn.btn-outline-light`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1:1 is below 3.0:1 (background is an image or gradient: sample the pixels)
`M-MS04-1282` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark; /login · 390x844 · dark
- Measured: #ffffff on #ffffff, 24 px, 1 element(s)
- Expected: 3.0:1 (no rounding up: 4.49 fails)
- Evidence: `div.row.align-items-center > div.col-lg-8.mb-3:nth-of-type(1) > h2.font-weight-bold.mb-1`, `div.d-flex.align-items-center:nth-of-type(1) > div:nth-of-type(2) > h5.font-weight-bold.mb-0`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 1:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-5464` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #ffffff on #ffffff, 14.3 px, 8 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.sidebar.pt-2:nth-of-type(1) > div.sidebar-user-card:nth-of-type(1) > div.sidebar-avatar:nth-of-type(1)`, `ul.list-unstyled.mb-0 > li:nth-of-type(2) > code.text-white.font-weight-bold:nth-of-type(1)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 2.56:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-1330` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: #94a3b8 on #ffffff, 11.2 px, 5 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.d-flex.flex-column:nth-of-type(2) > span.sidebar-user-role:nth-of-type(2) > span.text-truncate:nth-of-type(2)`, `div.col-lg-5.text-white:nth-of-type(1) > div.pt-3:nth-of-type(2) > div.mt-2:nth-of-type(3)`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 3.9:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-6305` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: #f87171 on #423b49, 13 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `div.sidebar-footer:nth-of-type(2) > button.sidebar-logout-btn > span`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Text contrast 4.45:1 is below 4.5:1 (background is an image or gradient: sample the pixels)
`M-MS04-4866` · MS-04 Contrast judged by eye · **measured** · WCAG 1.4.3
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: #94a3b8 on #333a4a, 10.9 px, 1 element(s)
- Expected: 4.5:1 (no rounding up: 4.49 fails)
- Evidence: `a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small`
- Fix: darken the text or lighten the surface with a token pair that passes; check the same pair in dark mode

### Wrapped text with tight line height
`M-MS07-6394` · MS-07 Line length and line height · **measured** · WCAG 1.4.12
- Where: /admin_monitor · 390x844 · dark; /register · 390x844 · dark
- Measured: div.d-flex.justify-content-between:nth-of-type(1) > div:nth-of-type(1) > h5.m-0.font-weight-bold: line height 1.2x its size over several lines
- Expected: at least 1.3x for body text; 1.5x survives WCAG 1.4.12
- Evidence: `div.d-flex.justify-content-between:nth-of-type(1) > div:nth-of-type(1) > h5.m-0.font-weight-bold`, `div.container > div.text-center.mb-4:nth-of-type(1) > h3.font-weight-bold.text-dark`

### Image files far larger than needed
`M-MS10-0747` · MS-10 Images · **measured**
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+9 more)
- Measured: a.brand-link.d-flex > div:nth-of-type(1) > img: file 700 px wide, shown 28 px
- Expected: about the shown size times the pixel ratio
- Evidence: `a.brand-link.d-flex > div:nth-of-type(1) > img`, `div.d-flex.align-items-center:nth-of-type(1) > div.bg-white.rounded-circle:nth-of-type(1) > img`, `div.text-center.mb-4:nth-of-type(1) > div.d-inline-flex.align-items-center > img`
- Fix: resize or use srcset

### Negative margins in use
`M-MS11-5224` · MS-11 Overlaps, clipping and stacking · **measured**
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /login · 1440x900 · dark (+7 more)
- Measured: div.px-1.mb-2:nth-of-type(2) > div.input-group.input-group-sm > div.input-group-append marginLeft -1 px
- Expected: usually a workaround that overlaps neighbours
- Evidence: `div.px-1.mb-2:nth-of-type(2) > div.input-group.input-group-sm > div.input-group-append`, `div#root > div.wrapper > aside.main-sidebar.sidebar-dark-primary`, `div.form-group.mb-2:nth-of-type(1) > div.input-group > div.input-group-prepend`

### Three different stat-card designs for the same job across admin home, monitor and school pages (icon right in a circle / icon left in a rounded square / small inline)
`H-008` · MS-12 Things the model 'sees' that are not there · **seen**
- Where: / (admin), /admin_monitor, /school
- Expected: one StatCard component
- Evidence: `opendesigner/review/shots/admin_monitor-1440-light-s00.jpg`
- Fix: extract a shared StatCard

### Most controls have no :hover style
`M-ST01-8541` · ST-01 Hover, focus, pressed and disabled never appeared · **measured**
- Where: /admin_monitor · 1440x900 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; /login · 1440x900 · dark; /school · 1440x900 · dark; /sendplan · 1440x900 · dark (+1 more)
- Measured: 18 of 31 have none in the stylesheets I can read
- Expected: a hover cue on pointer devices (and nothing that only appears on hover)
- Evidence: `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item:nth-of-type(1) > a.nav-link`, `ul.navbar-nav.align-items-center:nth-of-type(1) > li.nav-item.d-none:nth-of-type(2) > a.nav-link.font-weight-bold`, `ul.navbar-nav.ml-auto:nth-of-type(2) > li.nav-item.dropdown:nth-of-type(2) > button.nav-link.px-2`, `input#login_user`, `div.form-group.mb-3:nth-of-type(3) > div.d-flex.justify-content-between:nth-of-type(1) > button.btn.btn-link`, `input#login_password`
- Fix: confirm by hovering a few; touch-only products can skip this

### Text is cut with an ellipsis
`M-ST04-1894` · ST-04 Long text and long unbroken strings · **measured** · WCAG 1.4.4
- Where: /admin_monitor · 1440x900 · dark; /admin_monitor · 390x844 · dark; /editprofile · 1440x900 · dark; / · 1440x900 · dark; / · 390x844 · dark; /school · 1440x900 · dark (+5 more)
- Measured: a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small: 'สพม.พิษณุโลก อุตรดิตถ์' needs 137 px, has 137 px
- Expected: intentional, with the full text reachable (title, tooltip, expand)
- Evidence: `a.brand-link.d-flex > div.brand-text.d-flex:nth-of-type(2) > small`
- Fix: confirm the full value can be read elsewhere

### Text is cut with an ellipsis
`M-ST04-1894` · ST-04 Long text and long unbroken strings · **measured** · WCAG 1.4.4
- Where: / · 1440x900 · dark; / · 390x844 · dark
- Measured: div.tw-hero-left:nth-of-type(1) > div.tw-hero-info:nth-of-type(2) > h2.tw-hero-title: 'สวัสดีตอนเช้า, คุณครู' needs 201 px, has 201 px
- Expected: intentional, with the full text reachable (title, tooltip, expand)
- Evidence: `div.tw-hero-left:nth-of-type(1) > div.tw-hero-info:nth-of-type(2) > h2.tw-hero-title`
- Fix: confirm the full value can be read elsewhere

## Coverage

| Cell | Status | Evidence |
|---|---|---|
| `/login|390x844|light` | done | opendesigner/review/probes/login-390-light.json, opendesigner/review/shots/login-390-light-s00.jpg, opendesigner/review/shots/login-390-light-s01.jpg |
| `/login|1440x900|light` | done | opendesigner/review/probes/login-1440-light.json, opendesigner/review/shots/login-1440-light-focus-register.jpg, opendesigner/review/shots/login-1440-light-s00.jpg |
| `/register|390x844|light` | done | opendesigner/review/probes/register-390-light.json, opendesigner/review/shots/register-390-light-s00.jpg |
| `/register|1440x900|light` | done | opendesigner/review/probes/register-1440-light.json |
| `/|390x844|light` | done | opendesigner/review/probes/home-390-light.json, opendesigner/review/shots/home-390-light-s00.jpg |
| `/|1440x900|light` | done | opendesigner/review/probes/home-1440-light.json, opendesigner/review/shots/home-1440-light-s00.jpg |
| `/sendplan|390x844|light` | done | opendesigner/review/probes/sendplan-390-light.json, opendesigner/review/shots/sendplan-390-light-menu-tap1.jpg, opendesigner/review/shots/sendplan-390-light-menu-tap2.jpg |
| `/sendplan|1440x900|light` | done | opendesigner/review/probes/sendplan-1440-light.json, opendesigner/review/shots/sendplan-1440-light-s00.jpg |
| `/statusplan|390x844|light` | done | opendesigner/review/probes/statusplan-390-light.json, opendesigner/review/shots/statusplan-390-light-s00.jpg |
| `/statusplan|1440x900|light` | done | opendesigner/review/probes/statusplan-1440-light.json, opendesigner/review/shots/statusplan-1440-light-s00.jpg |
| `/admin_monitor|390x844|light` | done | opendesigner/review/probes/admin_monitor-390-light.json, opendesigner/review/shots/admin_monitor-390-light-s00.jpg |
| `/admin_monitor|1440x900|light` | done | opendesigner/review/probes/admin_monitor-1440-light.json, opendesigner/review/shots/admin_monitor-1440-light-s00.jpg, opendesigner/review/shots/admin_monitor-1440-light-s01.jpg |
| `/school|390x844|light` | done | opendesigner/review/probes/school-390-light.json, opendesigner/review/shots/school-390-light-s00-error-modal.jpg |
| `/school|1440x900|light` | done | opendesigner/review/probes/school-1440-light.json, opendesigner/review/shots/school-1440-light-s00.jpg |
| `task:/login|scroll-walk` | done | opendesigner/review/shots/login-390-light-s00.jpg, opendesigner/review/shots/login-390-light-s01.jpg |
| `task:/login|focus-walk` | done | opendesigner/review/focus/focus-login-1440-light.json |
| `task:/login|hover-and-press` | skipped | quick pass: not operated |
| `task:/login|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/login|motion` | skipped | quick pass: not operated |
| `task:/login|stress-text` | skipped | quick pass: not operated |
| `task:/login|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/login|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/login|console-and-network` | skipped | every backend request fails by design in demo mode; read on / and /admin_monitor only |
| `task:/login|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/login|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/login|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/login|toggles` | skipped | quick pass: not operated |
| `task:/register|scroll-walk` | skipped | demo mode has no data, so the page is about one screen tall; top-of-page shot only |
| `task:/register|focus-walk` | skipped | quick pass: Tab walk done on /login and the signed-in shell only |
| `task:/register|hover-and-press` | skipped | quick pass: not operated |
| `task:/register|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/register|motion` | skipped | quick pass: not operated |
| `task:/register|stress-text` | skipped | quick pass: not operated |
| `task:/register|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/register|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/register|console-and-network` | skipped | every backend request fails by design in demo mode; read on / and /admin_monitor only |
| `task:/register|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/register|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/register|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/register|toggles` | skipped | quick pass: not operated |
| `task:/|scroll-walk` | skipped | demo mode has no data, so the page is about one screen tall; top-of-page shot only |
| `task:/|focus-walk` | done | opendesigner/review/focus/focus-home-admin-1440-light.json |
| `task:/|hover-and-press` | skipped | quick pass: not operated |
| `task:/|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/|motion` | skipped | quick pass: not operated |
| `task:/|stress-text` | skipped | quick pass: not operated |
| `task:/|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/|console-and-network` | done | opendesigner/review/shots/home-admin-1440-light-s00.jpg |
| `task:/|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/|floating-bars` | done | opendesigner/review/probes/home-390-light.json |
| `task:/|toggles` | skipped | quick pass: not operated |
| `task:/sendplan|scroll-walk` | skipped | demo mode has no data, so the page is about one screen tall; top-of-page shot only |
| `task:/sendplan|focus-walk` | skipped | quick pass: Tab walk done on /login and the signed-in shell only |
| `task:/sendplan|hover-and-press` | skipped | quick pass: not operated |
| `task:/sendplan|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/sendplan|motion` | skipped | quick pass: not operated |
| `task:/sendplan|stress-text` | skipped | quick pass: not operated |
| `task:/sendplan|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/sendplan|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/sendplan|console-and-network` | skipped | every backend request fails by design in demo mode; read on / and /admin_monitor only |
| `task:/sendplan|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/sendplan|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/sendplan|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/sendplan|toggles` | skipped | quick pass: not operated |
| `task:/statusplan|scroll-walk` | skipped | demo mode has no data, so the page is about one screen tall; top-of-page shot only |
| `task:/statusplan|focus-walk` | skipped | quick pass: Tab walk done on /login and the signed-in shell only |
| `task:/statusplan|hover-and-press` | skipped | quick pass: not operated |
| `task:/statusplan|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/statusplan|motion` | skipped | quick pass: not operated |
| `task:/statusplan|stress-text` | skipped | quick pass: not operated |
| `task:/statusplan|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/statusplan|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/statusplan|console-and-network` | skipped | every backend request fails by design in demo mode; read on / and /admin_monitor only |
| `task:/statusplan|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/statusplan|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/statusplan|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/statusplan|toggles` | skipped | quick pass: not operated |
| `task:/admin_monitor|scroll-walk` | done | opendesigner/review/shots/admin_monitor-1440-light-s00.jpg, opendesigner/review/shots/admin_monitor-1440-light-s01.jpg |
| `task:/admin_monitor|focus-walk` | skipped | quick pass: Tab walk done on /login and the signed-in shell only |
| `task:/admin_monitor|hover-and-press` | skipped | quick pass: not operated |
| `task:/admin_monitor|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/admin_monitor|motion` | skipped | quick pass: not operated |
| `task:/admin_monitor|stress-text` | skipped | quick pass: not operated |
| `task:/admin_monitor|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/admin_monitor|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/admin_monitor|console-and-network` | done | opendesigner/review/shots/admin_monitor-1440-light-s00.jpg |
| `task:/admin_monitor|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/admin_monitor|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/admin_monitor|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/admin_monitor|toggles` | skipped | quick pass: not operated |
| `task:/school|scroll-walk` | skipped | demo mode has no data, so the page is about one screen tall; top-of-page shot only |
| `task:/school|focus-walk` | skipped | quick pass: Tab walk done on /login and the signed-in shell only |
| `task:/school|hover-and-press` | skipped | quick pass: not operated |
| `task:/school|states-and-data` | skipped | demo mode (no backend): only the empty and load-error states exist; one item, many items, long text and loading were not seen |
| `task:/school|motion` | skipped | quick pass: not operated |
| `task:/school|stress-text` | skipped | quick pass: not operated |
| `task:/school|reduced-motion` | blocked | the in-app browser cannot emulate prefers-reduced-motion |
| `task:/school|forced-colors` | blocked | the in-app browser cannot emulate forced colors |
| `task:/school|console-and-network` | skipped | every backend request fails by design in demo mode; read on / and /admin_monitor only |
| `task:/school|letter-reveals` | skipped | no letter-reveal animation on these pages |
| `task:/school|text-pixels` | blocked | needs pixel reads from capture.py (Playwright not installed) |
| `task:/school|floating-bars` | skipped | bars check run on / only (none hit); the bottom nav is the same component on every page |
| `task:/school|toggles` | skipped | quick pass: not operated |

## Re-run

Fix, then run the same cells again and `review.py check` on the new probe files: it prints what was resolved and what is new. Do not mark a cell done from memory.
