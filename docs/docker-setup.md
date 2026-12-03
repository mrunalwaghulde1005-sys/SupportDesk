# SupportDesk Docker Setup / SupportDesk Docker सेटअप

Run these commands from the repository root in PowerShell. The Compose database
service keeps the existing `postgres` name and `postgres_data` named volume.

## Docker fundamentals / Docker ची मूलभूत माहिती

- **Docker:** Runs SupportDesk and its dependencies in isolated, repeatable
  environments. / SupportDesk आणि त्याच्या dependencies वेगळ्या, पुन्हा वापरता
  येणाऱ्या environment मध्ये चालवते.
- **Image:** A packaged blueprint for one service, such as the API or web app. /
  API किंवा web app साठी तयार केलेला package म्हणजे image.
- **Container:** A running instance of an image. / Image चालू केल्यावर तयार होणारी
  प्रक्रिया म्हणजे container.
- **Dockerfile:** Instructions for building a service image. / Image कशी तयार
  करायची याच्या सूचना म्हणजे Dockerfile.
- **Docker Compose:** Starts the PostgreSQL, API, and web services together. /
  PostgreSQL, API आणि web सेवा एकत्र सुरू करणारे साधन.
- **Docker volume:** Persistent storage mounted at PostgreSQL's data directory;
  it survives container restarts and ordinary `docker compose down`. / Database
  चा data container restart नंतरही टिकवणारे storage.
- **Docker network:** Compose's private service network; the API reaches the
  database using hostname `postgres`. / Compose चे private network; API database
  ला `postgres` या service नावाने शोधते.
- **Port mapping:** Exposes a container port on the Windows host. By default,
  web is `5173:8080`, API is `3000:3000`, and PostgreSQL is `5432:5432`. /
  Container मधील port संगणकावर उपलब्ध करून देणे.
- **Containerization:** Packaging each app component with its runtime and
  configuration so it runs consistently. / प्रत्येक भाग runtime व configuration
  सहित package करून एकसारखा चालवणे.

## Prerequisites / आवश्यक गोष्टी

- Docker Desktop running with Linux containers enabled.
- Docker Compose v2 (`docker compose`).
- A local `.env` at the repository root. Never commit it.

## Architecture / रचना

```text
Browser http://localhost:5173
          |
          v
Web container: unprivileged Nginx on 8080
          | /auth, /tickets, /api/admin, /health
          v
API container: Node.js on 3000
          |
          v
PostgreSQL container: postgres:5432
          |
          v
Named volume: postgres_data -> /var/lib/postgresql/data
```

The browser uses same-origin API paths. Nginx forwards those paths to the API
over Compose's private network; browser code does not need a public API URL.
/ Browser आणि frontend एकाच origin वर राहतात; Nginx API requests private
network मधून API कडे पाठवतो.

## Dockerfile and Compose notes / Dockerfile आणि Compose

- `apps/api/Dockerfile` uses Node 24 Debian slim build and production stages. It
  installs from the app lockfile, generates Prisma Client with
  `prisma7.config.ts`, compiles TypeScript, and runs the compiled app as the
  unprivileged `node` user with production dependencies only.
- `apps/web/Dockerfile` builds Vite production assets in Node 24 and serves
  them from the unprivileged Nginx image on port 8080.
- The API `.dockerignore` excludes dependencies, generated build output,
  environment files, logs, and temporary files while keeping Prisma schema,
  migrations, and config available. The root `.dockerignore` gives the web
  build only the app files and the API's shared ticket schema/domain module
  (the frontend imports that schema), without sending local dependencies or
  secrets into the build context.
- Compose waits for PostgreSQL's `pg_isready` health check before starting the
  API, then waits for the API `/health` check before starting the frontend.
  `depends_on` without health conditions would only order startup, not readiness.
- The database is not automatically migrated or reset. Apply reviewed schema
  migrations separately when appropriate.

## Environment setup / Environment variables

1. Copy `.env.example` to `.env` only if you do not already have a root `.env`.
   If it already exists, preserve its database settings and add only missing
   keys. Also keep `apps/api/.env` locally (copy `apps/api/.env.example` if
   needed); Compose reads both files for API configuration.
2. Set `API_KEY` and `JWT_SECRET` in the root `.env` to independent, random
   values of at least 32 characters. Keep them out of source control and never
   put them in a Dockerfile or build arguments.
3. Keep `POSTGRES_PASSWORD` URL-safe when possible. Compose builds the API's
   internal `DATABASE_URL` using `postgres` as the hostname; URL-encode reserved
   characters in a password if needed.
4. `GEMINI_API_KEY` is optional only when it is absent from both env files.
   If provided in either file, it must be a valid provider key for AI features.
5. Root `.env` and `apps/api/.env` are ignored by Git. For shared/production deployments, use the
   platform's secret manager instead of committed files or image layers.

## Build and start / Build व सुरू करा

```powershell
docker --version
docker compose version
docker info
docker compose build
docker compose up -d
docker compose ps
```

The default URLs are `http://localhost:5173` for the frontend,
`http://localhost:3000/health` for the API health response, and port `5432` for
local PostgreSQL clients. Override host ports with `WEB_PORT`, `API_PORT`, or
`POSTGRES_PORT` in `.env` if those ports are already in use.

## Verify containers and connectivity / तपासणी

```powershell
docker compose ps
docker compose logs
docker compose logs api
docker compose logs web
docker compose logs postgres
Invoke-WebRequest http://localhost:3000/health
Invoke-WebRequest http://localhost:5173/
Invoke-WebRequest http://localhost:5173/health
```

The final `/health` request goes through Nginx to the API and checks the
frontend-to-API route. A database connection can be checked from the API
container with a PostgreSQL `SELECT 1` using the `pg` driver. Prisma Client is
generated during the API image build; startup failure in that step fails the
image build.

## Persistence and shutdown / Data टिकवणे आणि बंद करणे

PostgreSQL data lives in the Compose named volume `postgres_data`, not in the
container's writable layer. Restart without deleting data:

```powershell
docker compose restart postgres
docker compose ps
```

Stop and remove the containers/network while keeping the database volume:

```powershell
docker compose down
```

Do **not** add `-v` to `docker compose down`; that removes the named database
volume. / `-v` वापरू नका; त्यामुळे database volume delete होईल.

## Troubleshooting / अडचणी सोडवणे

- **Docker daemon unavailable:** Start Docker Desktop, wait until its engine is
  ready, then retry `docker info`.
- **Missing environment variable:** Check required key names in `.env`; do not
  paste secret values into chat or logs.
- **Port already allocated:** Change the corresponding host port variable in
  `.env`, then run `docker compose up -d`.
- **API waits for database:** Run `docker compose logs postgres`; the API only
  starts after PostgreSQL reports healthy.
- **Frontend loads but requests fail:** Check `docker compose logs api web` and
  open `http://localhost:5173/health` to verify the Nginx proxy path.
- **Database schema is not present:** Review existing migrations, then apply
  them with the project's approved migration process. This setup never runs a
  reset command automatically.
- **Need more detail:** `docker compose logs --tail=100 api web postgres`.

## Security practices / सुरक्षा

- Do not commit `.env`, API keys, passwords, or JWT secrets.
- Do not pass secrets as Docker build arguments or copy them into image layers.
- Use private environment/secret stores for deployment.
- API runs as the non-root Node user; web uses an unprivileged Nginx image.
- API and web drop Linux capabilities and disable privilege escalation.
- Keep authentication enabled; do not make protected routes public.
- PostgreSQL remains on the Compose network for service-to-service traffic;
  its host port is exposed only for local development and can be removed for
  deployments that do not need host access.
