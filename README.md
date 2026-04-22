# Invoice Management App

A responsive full-stack-style invoice management application built with React and Vite, based on the provided Figma direction.

The app supports:

- Creating invoices
- Viewing invoice lists and invoice details
- Editing invoices
- Deleting invoices with confirmation
- Saving drafts
- Marking pending invoices as paid
- Filtering by status
- Light and dark mode
- Persistent state with `localStorage`
- Responsive layouts for mobile, tablet, and desktop

## Tech Stack

- React 18
- React Router
- Vite
- Plain CSS
- `localStorage` for persistence

## Setup Instructions

### Prerequisites

- Node.js 18+ recommended
- npm 9+ recommended

### Install

```bash
npm install
```

If you are on Windows PowerShell with script execution restrictions, use:

```bash
npm.cmd install
```

### Start the development server

```bash
npm run dev
```

Windows PowerShell fallback:

```bash
npm.cmd run dev
```

### Build for production

```bash
npm run build
```

Windows PowerShell fallback:

```bash
npm.cmd run build
```

### Preview the production build

```bash
npm run preview
```

## Project Structure

```text
src/
  assets/                  Static app assets
  components/              UI components and page-level views
  data/                    Seed invoice data
  hooks/                   Reusable hooks
  lib/                     Utility and validation helpers
  state/                   Global React context providers
  App.jsx                  App shell and route layout
  main.jsx                 React entry point
  styles.css               Global styles and responsive layout rules
```

## Architecture Explanation

### 1. App Shell

The application shell lives in [src/App.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/App.jsx). It is responsible for:

- Rendering the sidebar / top navigation
- Hosting the main routes
- Opening the invoice drawer in create or edit mode

### 2. Routing

Routing is handled with React Router:

- `/` shows the invoice list
- `/invoice/:invoiceId` shows a detail page for a specific invoice

This keeps the list and detail flows simple while allowing the form drawer to stay mounted at the app-shell level.

### 3. Global State

Invoice data is managed through [src/state/InvoiceContext.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/state/InvoiceContext.jsx).

It handles:

- CRUD actions
- Status transitions
- Persistent storage in `localStorage`
- Retrieval helpers like `getInvoiceById`

Theme state is handled separately in [src/state/ThemeContext.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/state/ThemeContext.jsx), which stores the current theme and syncs it to the document root for CSS theme variables.

### 4. Form Workflow

The invoice form drawer lives in [src/components/InvoiceFormDrawer.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/components/InvoiceFormDrawer.jsx).

Validation and normalization logic are intentionally moved into [src/lib/invoiceUtils.js](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/lib/invoiceUtils.js) so the component stays focused on rendering and interaction.

This split keeps:

- form rendering in the component
- validation and payload creation in utilities
- persistence in context

### 5. Styling

All styling is currently centralized in [src/styles.css](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/styles.css).

This was chosen to keep the project lightweight and easy to review in a challenge-style setup. The stylesheet includes:

- theme variables
- component styles
- responsive breakpoints
- modal and drawer behavior

## Trade-Offs

### LocalStorage Instead of a Backend

I used `localStorage` instead of a backend API.

Benefits:

- zero setup
- simple persistence across reloads
- easy to demo locally

Trade-off:

- data is browser-specific
- no multi-user sync
- no server validation or shared persistence

### Context + Reducer Instead of a Larger State Library

React Context with a reducer is enough for the current app size.

Benefits:

- less dependency overhead
- easy to trace invoice actions
- simple mental model

Trade-off:

- if the app grows significantly, moving to a more scalable client-state approach could help with performance and organization

### Single Global Stylesheet

Using one stylesheet made it faster to iterate against the Figma layout.

Benefits:

- fast styling iteration
- easy breakpoint management
- low tooling complexity

Trade-off:

- styles are less isolated than CSS Modules or component-scoped styling
- long-term maintenance would benefit from splitting styles by feature or component

### Seed Data

Seed invoices are included for a better first-run experience.

Trade-off:

- challenge demos feel more realistic
- but true empty-state testing requires clearing invoices first

## Accessibility Notes

The app includes several accessibility-focused behaviors:

- Semantic HTML for forms, buttons, headings, and content sections
- `<label>` usage for form fields
- Keyboard-focus styling
- Delete confirmation modal with:
  - `role="dialog"`
  - `aria-modal="true"`
  - escape-key close
  - focus trapping
- Validation errors with visible error states
- Theme-aware color contrast choices
- Buttons remain actual `<button>` elements rather than clickable divs

### Current Accessibility Gaps / Future Improvements

There are still a few areas that could be improved:

- The filter dropdown could use a more complete menu/listbox keyboard interaction model
- More explicit screen-reader announcements could be added for create/edit/delete success events
- A dedicated automated accessibility test pass has not been added yet

## Improvements Beyond Requirements

Beyond the requested core features, the project also includes:

- Exact empty-state illustration asset matching the design reference
- Personalized profile image in the sidebar
- Persistent light/dark theme preference
- Focus-trap hook reused across modal-style UI
- Safer invoice ID generation fallback when `crypto.randomUUID()` is unavailable
- Responsive refinements for the mobile invoice list layout to better match the design reference
- Empty-list persistence support so a truly empty invoice state can remain empty across reloads

## Key Files

- [src/App.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/App.jsx)
- [src/components/InvoiceListPage.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/components/InvoiceListPage.jsx)
- [src/components/InvoiceDetailPage.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/components/InvoiceDetailPage.jsx)
- [src/components/InvoiceFormDrawer.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/components/InvoiceFormDrawer.jsx)
- [src/components/DeleteModal.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/components/DeleteModal.jsx)
- [src/state/InvoiceContext.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/state/InvoiceContext.jsx)
- [src/state/ThemeContext.jsx](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/state/ThemeContext.jsx)
- [src/lib/invoiceUtils.js](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/lib/invoiceUtils.js)
- [src/styles.css](/c:/Users/marce/OneDrive/Desktop/INVOICE/src/styles.css)

## Future Improvements

If this were extended beyond the current scope, the next useful steps would be:

1. Add automated tests for reducers, validation, and key UI flows
2. Replace `localStorage` with a real backend or API layer
3. Split styles into smaller feature-based modules
4. Add better toast/live-region feedback for user actions
5. Add more robust keyboard support for dropdown interactions
