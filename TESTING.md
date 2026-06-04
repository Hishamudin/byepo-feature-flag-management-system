# Testing Guide

## Prerequisites

- Node.js 18 or newer
- MongoDB Atlas connection string
- Four terminal windows

## 1. Configure Environment

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/feature_flags
JWT_SECRET=replace_with_a_long_random_secret
SUPER_ADMIN_EMAIL=superadmin@system.com
SUPER_ADMIN_PASSWORD=admin123
```

Create `.env` in each frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

## 2. Install Dependencies

Run these commands from each folder:

```bash
cd backend
npm install
```

```bash
cd super-admin-frontend
npm install
```

```bash
cd admin-frontend
npm install
```

```bash
cd user-frontend
npm install
```

## 3. Optional Seed Data

From `backend`:

```bash
npm run seed
```

Seeded organization admins:

- `admin@zoho.com` / `admin123`
- `admin@acme.com` / `admin123`

## 4. Start the Backend

From `backend`:

```bash
npm run dev
```

Expected health check:

```bash
curl http://localhost:5000/
```

Response:

```json
{
  "message": "Feature Flag Management API is running"
}
```

## 5. Start the Frontends

Super Admin:

```bash
cd super-admin-frontend
npm run dev
```

Open `http://localhost:5173`.

Organization Admin:

```bash
cd admin-frontend
npm run dev
```

Open `http://localhost:5174`.

End User:

```bash
cd user-frontend
npm run dev
```

Open `http://localhost:5175`.

## 6. Super Admin Flow

1. Open the Super Admin app.
2. Log in with `superadmin@system.com` and `admin123`.
3. Create an organization named `Zoho`.
4. Confirm `Zoho` appears in the organizations list.
5. Log out.

Expected API behavior:

- Missing token on `/api/organizations` returns `401`.
- Admin token on `/api/organizations` returns `403`.
- Super admin token can create and list organizations.

## 7. Organization Admin Flow

1. Open the Organization Admin app.
2. Sign up with an organization name that already exists, such as `Zoho`.
3. Create a feature flag with key `dark_mode` and enabled state checked.
4. Toggle the feature flag off and on.
5. Edit the feature key.
6. Delete the feature flag.

Expected API behavior:

- Missing token on `/api/features` returns `401`.
- Super admin token on `/api/features` returns `403`.
- Organization admin token only accesses flags for its own organization.
- Invalid feature IDs return `400`.

## 8. End User Flow

1. Open the End User app.
2. Enter organization name `Zoho`.
3. Enter feature key `dark_mode`.
4. Click `Check Feature`.

Expected result:

- If the flag is enabled, the page shows `Feature Enabled`.
- If the flag is disabled, the page shows `Feature Disabled`.
- If the organization or flag does not exist, the page shows the backend error message.

## 9. Postman Testing

1. Import `postman_collection.json` into Postman.
2. Run `Super Admin Login`.
3. Run `Create Organization`.
4. Run `Admin Signup` or `Admin Login`.
5. Run the feature flag CRUD requests.
6. Run `Check Feature`.

The collection stores `superAdminToken`, `adminToken`, and `featureId` automatically after successful responses.

## 10. Build Verification

Run:

```bash
npm run build
```

from each frontend folder.

Run:

```bash
node --check server.js
```

from the backend folder.
