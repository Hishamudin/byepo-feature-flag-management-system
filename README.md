# Multi-Tenant Feature Flag Management System

A compact SaaS-style feature flag platform built with Node.js, Express, MongoDB, and three separate React applications.

The project demonstrates tenant isolation, custom JWT authentication, role-based authorization, and a simple unauthenticated feature-check API that product applications could call before enabling functionality.

## Product Overview

The system supports three users:

- Super Admin: creates and views tenant organizations.
- Organization Admin: signs up under an existing organization and manages that organization's feature flags.
- End User: checks whether a feature is enabled for an organization without logging in.

This keeps administrative responsibilities separated while preserving a simple public read path for feature evaluation.

## Architecture

```text
Super Admin App       Organization Admin App       End User App
React + Vite          React + Vite                 React + Vite
      |                     |                           |
      +---------------------+---------------------------+
                            |
                    Express REST API
                            |
                  Mongoose Data Models
                            |
                       MongoDB Atlas
```

The backend exposes one REST API. Each frontend is intentionally separate to reflect the different user roles and responsibilities. JWTs are stored in `localStorage` for the two authenticated applications and sent through Axios authorization headers.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Frontend | React, Vite, React Router |
| HTTP Client | Axios |
| Styling | Plain CSS |
| Config | dotenv |

## Folder Structure

```text
feature-flag-system/
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    seed/
    server.js
  super-admin-frontend/
  admin-frontend/
  user-frontend/
  postman_collection.json
  TESTING.md
  README.md
```

## Setup

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Update `backend/.env` before running:

```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/feature_flags
JWT_SECRET=replace_with_a_long_random_secret
SUPER_ADMIN_EMAIL=superadmin@system.com
SUPER_ADMIN_PASSWORD=admin123
```

Optional seed data:

```bash
npm run seed
```

### Frontends

Each frontend uses the same API URL variable:

```env
VITE_API_URL=http://localhost:5000/api
```

Run each app in a separate terminal:

```bash
cd super-admin-frontend
cp .env.example .env
npm install
npm run dev
```

```bash
cd admin-frontend
cp .env.example .env
npm install
npm run dev
```

```bash
cd user-frontend
cp .env.example .env
npm install
npm run dev
```

Default local ports:

| App | URL |
| --- | --- |
| Super Admin | `http://localhost:5173` |
| Organization Admin | `http://localhost:5174` |
| End User | `http://localhost:5175` |
| Backend API | `http://localhost:5000` |

## Credentials

Static Super Admin:

```text
Email: superadmin@system.com
Password: admin123
```

Seeded Organization Admins:

```text
admin@zoho.com / admin123
admin@acme.com / admin123
```

## API Overview

| Method | Endpoint | Auth | Role | Purpose |
| --- | --- | --- | --- | --- |
| POST | `/api/superadmin/login` | No | Public | Log in as static super admin |
| POST | `/api/admin/signup` | No | Public | Create an org admin for an existing organization |
| POST | `/api/admin/login` | No | Public | Log in as org admin |
| GET | `/api/organizations` | Yes | SUPER_ADMIN | List organizations |
| POST | `/api/organizations` | Yes | SUPER_ADMIN | Create organization |
| GET | `/api/features` | Yes | ORG_ADMIN | List flags for current organization |
| POST | `/api/features` | Yes | ORG_ADMIN | Create flag for current organization |
| PUT | `/api/features/:id` | Yes | ORG_ADMIN | Update flag for current organization |
| DELETE | `/api/features/:id` | Yes | ORG_ADMIN | Delete flag for current organization |
| POST | `/api/check-feature` | No | Public | Check whether a feature is enabled |

Feature check request:

```json
{
  "organizationName": "Zoho",
  "featureKey": "dark_mode"
}
```

Feature check response:

```json
{
  "enabled": true
}
```

## Screenshots

Add screenshots after running locally:

| Screen | Placeholder |
| --- | --- |
| Super Admin Login | `screenshots/super-admin-login.png` |
| Super Admin Dashboard | `screenshots/super-admin-dashboard.png` |
| Organization Admin Signup | `screenshots/admin-signup.png` |
| Organization Admin Dashboard | `screenshots/admin-dashboard.png` |
| End User Checker | `screenshots/user-checker.png` |

## Assumptions and Tradeoffs

- Super Admin credentials are static by requirement, so no database record is created for that role.
- Organization admins can sign up only after a super admin creates the organization.
- Feature keys are unique per organization and may contain letters, numbers, underscores, dots, and hyphens.
- The end-user feature check is unauthenticated because it is designed as a simple public evaluation endpoint.
- JWTs are stored in `localStorage` for assignment simplicity. A production SaaS app would typically evaluate secure cookies, refresh tokens, and CSRF strategy.
- The project avoids UI libraries to keep the implementation transparent and easy to review.

## Testing

Detailed manual and Postman testing steps are available in [TESTING.md](./TESTING.md).

Import [postman_collection.json](./postman_collection.json) into Postman to exercise the full API flow.

## Future Enhancements

- Organization invitation links instead of open organization-name signup.
- Audit log for feature flag changes.
- Percentage rollouts and user targeting rules.
- Environment support, such as development, staging, and production flag values.
- Automated backend tests with an isolated test database.
- Frontend component tests for auth and dashboard flows.
- Docker Compose for local service orchestration.
