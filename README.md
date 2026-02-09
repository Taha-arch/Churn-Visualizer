# Churn Visualizer

**Overview**
A full-stack TypeScript app (Express + Vite + React) that visualizes customer churn clusters. The server expects a PostgreSQL database and the client runs via Vite in development.

**Prerequisites**
- Node.js 18+ and npm
- Git (optional)
- Docker (optional, recommended for local Postgres)

**Environment**
Create a `.env` file in the project root with:

```
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
```
- If your DB password contains special characters (e.g. `/`), URL-encode them (`/` → `%2F`).
- Example (Supabase):
```
DATABASE_URL=postgresql://postgres:MY%2FSECRET@aws-1-us-west-1.pooler.supabase.com:6543/postgres
```

**Install dependencies**
```bash
npm install
```

**Supabase (required for this setup)**

1. Create a project at https://supabase.com and wait until the project is active.
2. In the project dashboard go to **Settings → Database → Connection string** and copy the **URI**.
3. Create a `.env` file in the project root containing the exact URI you copied:

```
DATABASE_URL=postgresql://postgres:MY%2FSECRET@aws-1-us-west-1.pooler.supabase.com:6543/postgres
```

- URL-encode special characters in the password (for example `/` → `%2F`).

4. Install dependencies, run migrations, and start the app:

```powershell
npm install
npm run db:push
npm run dev
```

If `npm run db:push` fails with DNS or connectivity errors, verify the host from the Supabase dashboard and test DNS resolution as shown in Troubleshooting below.

**Build for production**
```bash
npm run build
NODE_ENV=production node dist/index.cjs
```
(Note: `npm run build` bundles client and server.)

**Windows notes**
The project uses `cross-env` and `dotenv-cli` so the `dev` and `start` scripts load `.env` on Windows. If you prefer manual env injection:
```powershell
$env:DATABASE_URL = (Get-Content .env).Split('=')[1]
npm run dev
```

**Troubleshooting**
- `ENOTFOUND` for Supabase host: test DNS and connectivity:
```powershell
nslookup <host>
node -e "require('dns').lookup('<host>', {all:true}, (e,a)=>console.log(e||a))"
```
- If DNS fails, try switching network, use Google DNS (8.8.8.8), or use Docker Postgres locally.

**Files you can remove (optional)**
- `attached_assets/` (data notebooks, CSVs)
- Replit files: `.replit`, `replit.nix`
- `dist/` build artifacts

If you want, I can delete the optional files, start a local Docker Postgres container, or re-run the dev server now.