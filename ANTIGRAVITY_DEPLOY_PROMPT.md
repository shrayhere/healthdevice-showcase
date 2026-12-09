# Master Prompt for Friend's Antigravity Agent (GitHub + Vercel CLI Deploy)

Copy everything inside the prompt block below and paste it into Antigravity IDE **with the unzipped `healthdevice-showcase/` folder open as the active workspace**.

---

```text
You are helping me publish and deploy the **HealthDevice Showcase Website** (`healthdevice-showcase/`), which is open in this workspace.

Start by reading `README.md`, `DEPLOY_AND_HANDOFF_GUIDE.md`, `CONTENT_AUDIT.md`, `package.json`, and `vercel.json` so you have full context on the project and deployment setup.

Execute these steps end-to-end, stopping only to ask me when interactive browser login (GitHub / Vercel) or repo naming choice is genuinely required:

### Step 1 — Pre-Flight Security & Build Verification
1. Verify `.gitignore` excludes `node_modules`, `dist`, `.vercel`, `.env`, and `.env.*`.
2. Scan `src/`, `public/`, `index.html`, and markdown files to confirm zero API keys, Supabase tokens, Groq keys, Wi-Fi passwords, or personal emails exist.
3. Run `npm ci`, `npm run lint`, and `npm run build` cleanly. Fix any environment/TypeScript/lint issue before touching Git or Vercel. (Do NOT modify design, copy, or verified hardware/software facts in `src/data/` or `CONTENT_AUDIT.md`.)

### Step 2 — Check Repo Links & Push to GitHub
1. Check `GITHUB_REPO_URL` in `src/data/appScreens.ts` (currently `https://github.com/shrayhere/HealthDevice`). Ask me briefly whether I want to:
   - Keep `GITHUB_REPO_URL` pointing to `shrayhere/HealthDevice` for release downloads and push this showcase site to a new GitHub repo (e.g. `healthdevice-showcase`), OR
   - Update `GITHUB_REPO_URL` to my own GitHub repository URL before committing.
2. Check Git identity (`git config user.name` and `git config user.email`) and GitHub CLI auth (`gh auth status`). If not authenticated, guide me to run `gh auth login` (or provide the remote HTTPS URL) and wait.
3. Initialize Git (`git init -b main` if not already a repo), stage clean project files (`git status` must NOT include `node_modules/`, `dist/`, or `.vercel/`), commit cleanly, create/connect the GitHub repository, and push `main` (`git push -u origin main`).
4. Verify on GitHub that all files (`src/`, `public/oled/`, `public/video/`, `public/frames/`, `public/audio/`, `vercel.json`, `CONTENT_AUDIT.md`) pushed without large-file rejections.

### Step 3 — Deploy Live Link Using Vercel CLI
1. Check if Vercel CLI is installed (`vercel --version` or `vercel.cmd --version` on Windows). Install globally (`npm install -g vercel`) if missing.
2. Check authentication with `vercel whoami` (or `vercel.cmd whoami`). If not signed in, instruct me to run `vercel login` in terminal and confirm once completed — never try to bypass auth.
3. Link and deploy to Vercel production using the Vercel CLI:
   - Run `vercel --prod --yes` (or `vercel link` first if needed; confirm framework preset `Vite`, build command `npm run build`, output directory `dist`).
   - Capture the production `https://*.vercel.app` URL from the CLI output.
   - Optionally connect the Vercel project to the GitHub repo (`vercel git connect`) so future pushes auto-deploy.

### Step 4 — Verify Live Production Deployment
1. Verify the deployed `https://*.vercel.app` URL returns HTTP `200` on `/` and serves `/video/healthdevice-demo.mp4`, `/oled/SCR_HOME.png`, `/audio/voice_sir.mp3`, and `/assets/app_icon.png` without 404 errors.
2. Confirm no secrets or build errors exist, and reply with a concise summary containing:
   - **Live Vercel Production URL**
   - **GitHub Repository URL**
   - **Exact verification results** (`lint`, `build`, Git push, and live URL HTTP checks).
```
