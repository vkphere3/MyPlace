# Copy each file into your repo as shown by the file headers below.


==== file: README.md ====
# Meetup Replica — Boilerplate v0 (Hello World)


A minimal, production-friendly Next.js (App Router) + TypeScript + Tailwind starter. No auth/payments yet. Good base to grow into RSVP/ticketing later.


## Quick start
```bash
# 1) Node 20+ and pnpm
# macOS/Linux (recommended):
# install nvm then: nvm install 20 && nvm use 20
# enable pnpm via corepack
corepack enable && corepack prepare pnpm@9 --activate


# 2) Create project folder
mkdir meetup-replica && cd meetup-replica


# 3) Initialize package.json and install deps
pnpm init -y
pnpm add next@14 react@18 react-dom@18
pnpm add -D typescript@5 @types/node@20 @types/react@18 @types/react-dom@18 eslint@8 eslint-config-next tailwindcss@3 postcss autoprefixer


# 4) Create tsconfig, next config and Tailwind configs
pnpm exec tsc --init --jsx react-jsx --target ES2022 --module ESNext --moduleResolution Bundler
pnpm exec tailwindcss init -p


# 5) Create files from this repo (see '==== file: ...' sections)
# 6) Run dev server
pnpm dev
```


Open http://localhost:3000 — you should see "Hello, Bengaluru!".


## Scripts
- `pnpm dev` — run local dev server
- `pnpm build` — production build
- `pnpm start` — start production server
- `pnpm lint` — lint code


## Deploy
- Vercel: connect repo → set framework "Next.js" → deploy. No env vars needed for this hello