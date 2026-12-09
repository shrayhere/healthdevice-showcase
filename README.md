# HealthDevice Showcase Website

Interactive 3D engineering showcase website for **HealthDevice** by **Shaurya Gupta** (Computer Science Diploma Student, Amity University) — covering the ESP32-C3 wearable sensor capsule, cross-platform Flutter companion apps (Windows x64 & Android), and local MediaPipe AI webcam posture tracker.

## Verified Source of Truth

All specifications, UUIDs, math constants, 32 OLED screen enums, button FSM timings, and software interfaces were audited directly from the workspace source code and logged in [`CONTENT_AUDIT.md`](./CONTENT_AUDIT.md).

## Stack

- **Framework:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- **3D Teardown:** Three.js + React Three Fiber + Drei
- **Math & Code Highlighting:** KaTeX + Prism (`prism-react-renderer`)
- **Smooth Scrolling & Icons:** Lenis (respects `prefers-reduced-motion`) + Lucide React

## Commands

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Type-check and build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

## Deployment & Friend Handoff

- Follow [`DEPLOY_AND_HANDOFF_GUIDE.md`](./DEPLOY_AND_HANDOFF_GUIDE.md) for complete GitHub upload and Vercel CLI deployment steps.
- Paste [`ANTIGRAVITY_DEPLOY_PROMPT.md`](./ANTIGRAVITY_DEPLOY_PROMPT.md) into Antigravity IDE to automate GitHub push and `vercel --prod` deployment.

## Security & Releases

- No API keys, Supabase tokens, webhook URLs, or personal Wi-Fi credentials are stored in this repository.
- Binary installer and APK artifacts are linked externally via GitHub Releases (`github.com/shrayhere/HealthDevice/releases`).

## Disclaimer

HealthDevice is a student engineering project. It is not a medical device and its readings must not be used for diagnosis or treatment.
