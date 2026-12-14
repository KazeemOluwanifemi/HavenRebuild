# Project memory

## Product intent & audience

- Haven Healthcare Platform frontend: Vite + React SPA for an Express backend with auth, workspaces, patient portal, and hospital/HMO/employer workflows.
- Audiences: patients, hospital staff, HMO admins, employers, invited organization members.
- Production-quality, fully featured, non-cookie-cutter UI is an explicit standing instruction (see `.bolt/prompt`).

## Brand personality & voice

- Trustworthy, calm, professional healthcare tone; clear labeling of record limitations (e.g., appointment actions labeled as request records since backend has no appointment list).

## Visual design & UX direction

- Teal/navy healthcare theme (sourced from the user's UI file).
- Tailwind CSS + lucide-react icons only; no extra UI/icon packages unless necessary (per `.bolt/prompt`).
- Responsive layouts; consistent loading/empty/error states on all data surfaces.
- Confirmation dialogs for consequential actions (revokes, prescriptions).
- Password rules shown with live checks in registration forms; password entry used only per-request for prescription confirmation, never stored.

## Decisions, constraints & rationale

- API base via `VITE_API_BASE_URL` (default `http://localhost:8030`); not wired to Supabase — intentionally uses the existing Express backend.
- SPA fallback matters: deep links like `/invitation?token=…` must resolve after refresh.
- Clinical routes send hospital ID via `x-organization-id` header.
- Where backend lacks directories (hospitals, HMOs, employers, patients), forms use clearly labeled numeric ID fields with hints instead of fake lists.
- Invitation flow: token link verifies invite; signed-in users accept directly, others are routed to sign in or member registration (token + invited email pre-bound).
- Auth flows: sign in/up (patient / organization / invited member), email verification, forgot/reset password, sign out.

## Open questions & assumptions

- Backend running and reachable for live data in preview; no mock data layer.
- Assumed backend capabilities: no appointment list endpoint, no organization directories — revisit if backend adds them.
- Appointment cancel/reschedule are request-based; actual scheduling behavior depends on backend processing.