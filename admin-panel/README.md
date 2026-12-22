# Alpa Galaxy Admin Panel

Production-oriented Next.js admin console for the supplied FastAPI backend.

## Covered backend modules

- Admin login and current-admin session
- Dashboard overview
- Users: search, details, activate/deactivate
- Wallets: search, details, activate/deactivate
- Transactions: search/filter, details, ledger visibility
- Monnify accounts: search/filter, details, enable/disable
- ChangeNOW exchanges: search/filter, details, provider status update
- Bigisub provider wallet/status and service plans endpoint area
- Audit logs and audit details
- Settings/security guidance based strictly on currently exposed backend APIs

## Run

1. Copy `.env.local.example` to `.env.local`.
2. Set `NEXT_PUBLIC_API_URL` to the FastAPI URL ending in `/api/v1`.
3. Install dependencies with `npm install`.
4. Start with `npm run dev`.

The supplied backend uses `Authorization: Bearer <admin_access_token>` and the panel stores the token in the browser for the current implementation. For a production deployment where frontend and API are under the same trusted domain, prefer migrating the session to a secure, httpOnly cookie.

## Important backend boundary

The supplied FastAPI project does not currently expose CRUD endpoints for admin accounts/roles, fee configuration, notification templates, or general application settings. The panel therefore does not fabricate those controls. Add the corresponding FastAPI endpoints and database models before enabling such management features.
