# Screenshots Submission

Store all required screenshot files in this folder using these exact names:

1. `01-running-application-dashboard.png`
2. `02-api-testing-results.png`
3. `03-code-structure-architecture.png`
4. `04-auth-and-security-monitoring.png`

## What Each Screenshot Must Show

### 1) Running application showing platform features
File: `01-running-application-dashboard.png`

- Browser open to `/dashboard` with URL visible
- KPI cards and primary table/list visible
- Activity/audit section visible
- At least one interactive state visible (search/filter/pagination)

### 2) API testing results and backend integration
File: `02-api-testing-results.png`

- API tool (Postman/Thunder Client/Insomnia) with request + response shown
- Include one success and one security/validation failure case
- Recommended calls:
	- `GET /api/health` -> 200
	- `GET /api/reports` without auth -> 401
	- `POST /api/auth/login` -> 200
- Keep endpoint URL and status code visible

### 3) Code editor with project structure and backend architecture
File: `03-code-structure-architecture.png`

- VS Code explorer expanded with:
	- `src/app/api`
	- `src/app/actions/products.ts`
	- `src/lib` (auth/validation/db helpers)
- Open one backend route file that shows validation/auth/business logic
- Keep tabs and explorer visible in the same capture

### 4) Authentication system and security monitoring dashboard
File: `04-auth-and-security-monitoring.png`

- Show auth flow evidence (`/login` and authenticated `/dashboard`)
- Show activity/audit monitoring panel
- If possible, include role-protected area or unauthorized redirect behavior

## Caption Template (Add Under Each Image in Submission Notes)

Use this format in your report or LMS notes:

- `01-running-application-dashboard.png`: Dashboard view after admin login showing KPI cards, product listing, and activity history with active filter/search.
- `02-api-testing-results.png`: API integration evidence showing health check success, unauthorized reports access (401), and authenticated login request.
- `03-code-structure-architecture.png`: VS Code project structure with API routes, server action, and shared backend libraries for auth, validation, and datastore access.
- `04-auth-and-security-monitoring.png`: Authentication and protected dashboard flow with security monitoring via activity/audit events.

Validation command:

```bash
npm run verify:submission
```

If a screenshot is missing, the command fails and prints the missing file names.
