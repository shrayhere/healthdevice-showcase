# HealthDevice Showcase — Deep Deployment & Handoff Guide (GitHub + Vercel CLI)

> Project owner / maker: **Shaurya Gupta** (Computer Science Diploma Student, Amity University)  
> Stack: **Vite 8 + React 19 + TypeScript + Tailwind CSS v4 + Three.js (R3F/Drei) + KaTeX + Prism + Lenis + MediaPipe Web**  
> Target workflow: Unzip -> Verify build -> Push clean repository to GitHub -> Deploy live link via Vercel CLI.

---

## 1. Repository Architecture & File Manifest

This package intentionally omits `node_modules/` and `dist/` so it stays compact (~12 MB) and safe for GitHub pushes and cloud builds. Vercel installs exact dependencies from `package-lock.json` (`npm ci`) and builds `dist/` automatically.

```text
healthdevice-showcase/
├── public/
│   ├── assets/app_icon.png              # Brand emblem & favicon source
│   ├── audio/                           # Real voice alerts (sir, maam, neutral, reminder .mp3)
│   ├── frames/                          # 10 video frames + 5 hardware enclosure photos (.jpg)
│   ├── oled/                            # All 32 128x64 pixel-art DeviceScreen PNGs (SCR_*.png)
│   ├── video/
│   │   ├── healthdevice-demo.mp4        # Full 51.6s prototype demo video (H.264 + AAC)
│   │   └── hero-poster.jpg              # Clean boot screen poster frame
│   └── favicon.png
├── src/
│   ├── components/
│   │   ├── AiPostureSection.tsx         # 5-landmark slouch simulator, MP3 audio, :8765 API, opt-in MediaPipe webcam
│   │   ├── AlgorithmCards.tsx           # Interactive BPM, SpO2 R-ratio, 4-streak steps, tilt + KaTeX + Prism C++
│   │   ├── AppPreviews.tsx              # Desktop NavigationRail + touch-swipe Android NavigationBar mockups
│   │   ├── BleCommandBuilder.tsx        # Custom GATT UUID ...9000 schema + ASCII command composer
│   │   ├── ComponentsBom.tsx            # Interactive ESP32-C3 pinout SVG + I2C bus + 100k/100k battery divider
│   │   ├── DataFlow.tsx                 # Sensor-to-cloud SVG pipeline + 13-step loop() + 5-tier AlertPriority arbiter
│   │   ├── Device3D.tsx                 # Lazy-loaded Three.js viewport, mode bar, explode/labels/reset/audio controls
│   │   ├── Downloads.tsx                # External GitHub Releases links (Win installer/ZIP, APK, Manual, Notes)
│   │   ├── FeatureTabs.tsx              # 6 interactive firmware domain tabs (HR/SpO2, Activity, Posture, Alarms, Breathing, Power)
│   │   ├── FlutterScreenUi.tsx          # Shared interactive Flutter screen layouts + live BLE LED sync
│   │   ├── Footer.tsx                   # Medical project disclaimer, Shaurya Gupta bio, GitHub/LinkedIn links
│   │   ├── Hero.tsx                     # Clean obsidian studio hero, single demo video player, animated stat strip
│   │   ├── Navbar.tsx                   # Sticky backdrop nav with scroll progress indicator + mobile drawer
│   │   ├── OledSimulator.tsx            # Interactive GPIO 3 single-button FSM (1x/2x/3x/1s/3s gestures)
│   │   ├── Overview.tsx                 # 3-tier system summary + prototype hardware photo gallery
│   │   ├── ScreenGallery.tsx            # Filterable gallery + inspector modal for all 32 OLED screens
│   │   ├── TechStack.tsx                # 4-layer architecture cards + engineering highlights + CLI build snippet
│   │   └── VideoModal.tsx               # Fullscreen Escape/backdrop-dismissible audio video modal
│   ├── data/                            # Single source of truth for all site text, specs, enums, and URLs
│   │   ├── aiPosture.ts
│   │   ├── algorithms.ts
│   │   ├── appScreens.ts                # <-- Update GITHUB_REPO_URL here if hosting under a different repo
│   │   ├── bleCommands.ts
│   │   ├── components.ts
│   │   ├── features.ts
│   │   └── screens.ts
│   ├── three/
│   │   ├── DeviceModel.tsx              # Extruded front shell with OLED/PPG/LED cutouts + 10 animated parts
│   │   └── oledTexture.ts               # Dynamic 256x128 HTML5 canvas texture driven by hardware mode
│   ├── App.tsx
│   ├── index.css                        # Tailwind v4 tokens + clean obsidian studio surfaces
│   └── main.tsx
├── .gitattributes                       # Binary handling for mp4/mp3/png/jpg + LF line endings
├── .gitignore                           # Ignores node_modules, dist, .vercel, .env*
├── .oxlintrc.json                       # Oxlint configuration
├── ANTIGRAVITY_DEPLOY_PROMPT.md         # Copy-paste prompt for your friend's Antigravity agent
├── CONTENT_AUDIT.md                     # Complete firmware, Flutter, and AI tracker audit vs docs
├── DEPLOY_AND_HANDOFF_GUIDE.md          # This deployment guide
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json                          # Vercel SPA rewrites, asset cache headers & security headers
└── vite.config.ts
```

---

## 2. Pre-Flight Verification (Local)

Before pushing to GitHub or deploying to Vercel, run:

```bash
npm ci
npm run lint
npm run build
```

Expected results:
- `npm run lint`: `0 warnings and 0 errors` (`oxlint` across 30 files).
- `npm run build`: `tsc -b && vite build` writes clean production output into `dist/`.
- **Secret check**: confirm zero API keys, Supabase project URLs/tokens, Groq keys, Google Apps Script webhooks, Wi-Fi passwords, or personal emails exist anywhere in `src/`, `public/`, or `dist/`.

---

## 3. GitHub Upload Instructions

### Option A — Using GitHub CLI (`gh`) (Fastest)

```bash
git init -b main
git add .
git status   # Confirm node_modules/, dist/, .vercel/ are NOT staged
git commit -m "feat: initial HealthDevice interactive 3D showcase website"

# Authenticate if needed: gh auth login
gh repo create healthdevice-showcase --public --source=. --remote=origin --push
```

### Option B — Pushing to an Existing Empty GitHub Repository

```bash
git init -b main
git add .
git commit -m "feat: initial HealthDevice interactive 3D showcase website"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```

### Download Links & Optional GitHub Release Assets

Currently `src/data/appScreens.ts` sets:

```ts
export const GITHUB_REPO_URL = 'https://github.com/shrayhere/HealthDevice';
```

All 5 buttons in the **Downloads** section link to `${GITHUB_REPO_URL}/releases/latest/download/<filename>`:
1. `HealthDevice_Setup_x64.exe` (16.18 MB)
2. `Health_Device_Windows_x64.zip` (18.13 MB)
3. `Health_Device.apk` (56.74 MB)
4. `HealthDevice_Software_and_AI_Manual.pdf` (265 KB)
5. `HealthDevice_Study_Notes.pdf` (398 KB)

If the friend hosts those release artifacts under a **different** GitHub repo, update `GITHUB_REPO_URL` in `src/data/appScreens.ts` before committing, and upload the 5 release files to GitHub Releases:

```bash
gh release create v1.0.0 \
  "HealthDevice_Setup_x64.exe" \
  "Health_Device_Windows_x64.zip" \
  "Health_Device.apk" \
  "HealthDevice_Software_and_AI_Manual.pdf" \
  "HealthDevice_Study_Notes.pdf" \
  --title "HealthDevice v1.0.0" \
  --notes "Initial release binaries and documentation."
```

---

## 4. Vercel CLI Deployment Instructions

### 4.1 Install & Authenticate Vercel CLI

```bash
npm install -g vercel
vercel --version
vercel whoami
```

If `vercel whoami` says you are not logged in:

```bash
vercel login
```

### 4.2 Link & Deploy Production Link via Vercel CLI

Run from inside `healthdevice-showcase/`:

```bash
# 1. Link project / deploy preview first (accept defaults: Vite, build="npm run build", out="dist")
vercel --yes

# 2. Deploy production URL (prints https://<project>.vercel.app)
vercel --prod --yes
```

> **Windows PowerShell tip:** If `vercel` hits a PowerShell script execution policy error (`running scripts is disabled`), invoke `vercel.cmd` instead of `vercel`.

### 4.3 Optional — Connect Vercel Project to GitHub for Auto-Deploys

Once `origin` is pushed to GitHub and the Vercel project is linked:

```bash
vercel git connect
```

---

## 5. Post-Deploy Verification Checklist

After receiving the live `https://...vercel.app` URL from `vercel --prod`:
- [ ] Homepage `/` loads cleanly with HTTP `200` and zero console errors.
- [ ] Hero demo video (`/video/healthdevice-demo.mp4`) plays cleanly with audio toggle (`Muted`/`Sound On`) and pauses when **Watch Full Demo** opens.
- [ ] Interactive 3D Hardware Teardown loads WebGL `<canvas>`, rotates cleanly, explodes all 10 parts with visible OLED screen inside the faceplate cutout, and switches LED/OLED modes.
- [ ] All 6 Feature tabs, all 32 OLED Screen cards (`/oled/SCR_*.png`), Single-Button FSM Simulator, 5 KaTeX Algorithm cards, AI Posture Camera skeleton + 4 `.mp3` voice clips, Windows/Android app mockups, BLE command builder, and Downloads section render accurately.
- [ ] Medical disclaimer and Shaurya Gupta attribution appear in the footer.
