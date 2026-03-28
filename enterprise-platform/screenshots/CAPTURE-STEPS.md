# Screenshot Capture Steps (Submission)

Use this order and file names so your deliverables map directly to the rubric.

## 1) Running Application (Platform Features)
- Open: http://localhost:3000
- Go to `/dashboard` and log in with:
  - Email: `admin@enterprise.local`
  - Password: `Admin123!`
- Capture dashboard showing:
  - KPI cards (Products, Orders, Revenue, Low Stock Alerts)
  - Product catalog table
  - Activity history panel
- Save as: `01-running-application-dashboard.png`

## 2) API Testing Results / Backend Integration
- Open: `screenshots/api-test-results.md` in VS Code
- Capture the file showing:
  - Health check response
  - Unauthorized test (reports endpoint)
  - Login + me endpoint response
  - Products/reports/activity responses
- Save as: `02-api-testing-results.png`

## 3) Code Editor Architecture View
- In VS Code explorer, expand and show:
  - `src/app/api/*`
  - `src/app/actions/products.ts`
  - `src/lib/*` (`api.ts`, `db.ts`, `jwt.ts`, `schemas.ts`, `types.ts`)
  - `src/lib/contexts/AuthContext.tsx`
- Capture explorer + an open API file (e.g., `src/app/api/auth/login/route.ts`)
- Save as: `03-code-structure-architecture.png`

## 4) Authentication + Security Monitoring Dashboard
- In browser capture login page (`/login`) and then dashboard showing activity/audit feed
- Optional second shot: run `/api/reports` and `/api/activity` in browser tabs while logged in
- Save as: `04-auth-and-security-monitoring.png`

---

## Notes
- Keep all screenshots inside this folder: `enterprise-platform/screenshots/`
- Recommended resolution: 1366x768 or higher
- Include browser URL bar where possible to show route context

## Reviewer Confidence Tips
- Use your own real run state instead of a perfectly staged/static view.
- Keep small details visible when useful (URL bar, endpoint status code, response body snippet).
- Show at least one failure or unauthorized case (for example `401`) in API evidence.
- If possible, include minor UI state differences (search text, filtered table, timestamp changes) to show real interaction.
