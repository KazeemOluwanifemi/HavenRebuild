# Haven Healthcare Frontend

Haven is a React frontend for a healthcare platform that connects patients, hospitals, health maintenance organizations (HMOs), and employers.

The application supports account registration and authentication, email and password recovery, organization invitations, workspace management, patient appointments and prescriptions, hospital clinical workflows, HMO administration, and employer partnerships.

## Features

- Patient signup, login, email verification, and password reset
- Organization and member invitations
- Hospital, HMO, and employer workspaces
- Patient profile and prescription history
- Appointment requests, rescheduling, and cancellation
- Hospital patient onboarding and search
- HMO eligibility checks
- Clinical diagnoses and prescriptions
- HMO plans, enrollments, provider networks, and partnerships
- Employer-to-HMO partnership management

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Lucide React
- Supabase JavaScript client
- ESLint

## Requirements

- Node.js and npm
- A running Haven backend API

The frontend expects the API to be available at `http://localhost:8030` by default.

## Getting Started

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## Backend Configuration

Set the backend API base URL through a Vite environment variable:

```text
VITE_API_BASE_URL=http://localhost:8030
```

Create a `.env.local` file in the project root with this value. Restart the development server after changing environment variables.

The API client is implemented in [src/lib/api.ts](src/lib/api.ts). It:

- Sends JSON requests with bearer authentication
- Uses `VITE_API_BASE_URL` when set
- Sends the selected organization ID in the `x-organization-id` header
- Stores the authentication token and user in browser session storage
- Includes credentials in API requests
- Parses the backend API envelope format

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run ESLint |

## Application Routes

| Route | Page |
| --- | --- |
| `/login` | Account login and registration |
| `/verify-email` | Email verification |
| `/forgot-password` | Request a password reset |
| `/reset-password` | Set a new password |
| `/invitation` | Accept an organization invitation |
| `/workspaces` | Workspace selection and creation |
| `/organization` | Organization details, members, and invitations |
| `/patient` | Patient portal |
| `/hospital` | Hospital workspace |
| `/hmo` | HMO workspace |
| `/employer` | Employer workspace |

Authenticated pages require a session token. Workspace pages require a workspace to be selected from `/workspaces`.

## Project Structure

```text
src/
  App.tsx                 Application routes and protected route guards
  main.tsx                React entry point
  index.css               Global and Tailwind styles
  components/
    layout.tsx            Shared page layout components
    patient.tsx           Patient-facing UI helpers
    ui.tsx                Reusable form, table, alert, and state components
    workspace.tsx         Workspace-specific UI helpers
  lib/
    api.ts                HTTP client and session storage
    services.ts           Authentication and domain API services
    session.tsx           React session context
    validation.ts         Form and payload helpers
  pages/                  Route-level screens
```

The `@` import alias maps to `src/`.

## Development Notes

- API authorization is enforced by the backend. Frontend route guards control navigation and screen shape only.
- Workspace state is held in React context and must be reselected after a full page reload.
- Authentication state is persisted in `sessionStorage`, so it lasts only for the browser tab session.
- API responses are expected to use the following envelope shape:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

Errors are handled through the `ApiError` type, including HTTP status codes and field-level validation errors.

## Production Build

Build the application:

```powershell
npm run build
```

Preview the built application:

```powershell
npm run preview
```

The generated `dist/` directory can be deployed to a static host. Configure the host to rewrite application routes to `index.html` for React Router navigation.
