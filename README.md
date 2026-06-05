# Nexus Admin Panel

This folder contains the React + Vite admin dashboard for Nexus.

## Local development

```powershell
cd C:\Nexus\nexus_admin
npm install
npm run dev
```

## Production build

```powershell
cd C:\Nexus\nexus_admin
npm install
npm run build
```

## Cloudflare Pages deployment

This app is compatible with Cloudflare Pages as a static SPA.

Use these build settings:

- Root directory: `nexus_admin`
- Build command: `npm run build:cloudflare`
- Build output directory: `dist`

Set this environment variable in Cloudflare Pages:

- `VITE_API_URL=https://your-live-api-domain.com/api`
- `VITE_ADMIN_API_URL=https://your-live-api-domain.com/api` is also supported as an alias

The API must also allow the Cloudflare Pages admin origin in the backend env:

- `ADMIN_URL=https://your-admin.pages.dev` or your custom admin domain
- `ALLOWED_ORIGINS=https://your-admin.pages.dev,https://your-custom-admin-domain.com`

If you use Wrangler locally after logging in:

```powershell
npm run deploy:cloudflare
```

The `public/_redirects` file ensures React Router routes work on refresh.

Do not ship the admin panel without a live API URL. The app uses `http://localhost:5000/api` only in local development and fails fast in production if `VITE_API_URL` or `VITE_ADMIN_API_URL` is missing.
