# Aditya Bhatia · Portfolio

Single-page React portfolio. Vite + React 18 + Tailwind v4. Interactive Vasicek
Monte Carlo simulator in the hero, Monte Carlo convergence intro loader.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```

## Deploy to Vercel (recommended path)

### Option A: through GitHub (best, auto redeploys on every push)
1. Create a new GitHub repo (e.g. `portfolio`) under github.com/adityajbhatia
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "Portfolio v1"
   git branch -M main
   git remote add origin https://github.com/adityajbhatia/portfolio.git
   git push -u origin main
   ```
3. Go to vercel.com, sign in with GitHub, click "Add New… > Project",
   import the `portfolio` repo. Vercel auto detects Vite. Click Deploy.
4. Live in about a minute at `<project>.vercel.app`.
   Every future `git push` redeploys automatically.

### Option B: straight from the terminal, no GitHub
```bash
npm i -g vercel
vercel          # follow prompts, accept defaults
vercel --prod
```

## Custom domain (optional)
Buy a domain (Namecheap or Cloudflare, roughly $10 to $12 a year), then in the
Vercel project: Settings > Domains > add it and follow the DNS instructions.
`adityabhatia.com` on a resume header reads clean.

## Editing content
Everything lives in `src/App.jsx`: HIGHLIGHTS, PROJECTS, EXPERIENCE, SKILLS,
and LINKS are plain arrays near the top. Edit, push, done.
