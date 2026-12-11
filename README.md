# PREGAME — India's Biggest Party Competition

A premium cinematic 3D interactive web experience built with React 19, Three.js, React Three Fiber, GSAP, and Lenis.

## Features

- **6-Scene Cinematic Narrative**: Continuous spatial scroll through Hero → Prize Reveal → Manifesto → How It Works → Dares → Apply
- **Locked 3D Systems**: HeroLogo, HeroDice, HeroCards, MoneyField (cash rain), HeroParticles, HeroCamera, HeroEnvironment
- **Smooth Scroll**: Lenis + GSAP ScrollTrigger with custom desktop/mobile scroll orchestration
- **Application Form**: 2-step process with validation, localStorage persistence, Google Apps Script submission
- **Live Dares**: Fetched from Google Apps Script with infinite scroll overlay
- **Trailer Modal**: YouTube 9:16 portrait embed with PiP/Theater modes
- **Performance**: Code-split bundles (react-vendor, three-vendor), InstancedMesh for particles/cash, mobile 30fps cap

## Quick Start

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Environment Variables

Create a `.env` file from `.env.example`:

```env
VITE_GOOGLE_SHEETS_URL=your_google_apps_script_url
VITE_DARES_API_ENDPOINT=your_dares_api_endpoint
VITE_YOUTUBE_TRAILER_ID=your_youtube_video_id
```

## Tech Stack

- **React 19** + **TypeScript 5.9**
- **Vite 7** with React plugin
- **Three.js 0.179** + **React Three Fiber 9.7** + **Drei 10.7**
- **GSAP 3.13** + **ScrollTrigger** + **@gsap/react**
- **Lenis 1.3** for smooth scroll
- **Motion (Framer Motion 13)** for DOM animations
- **Zustand 5** for state management
- **@use-gesture/react** for touch/pointer gestures

## Architecture

### 6-Scene Narrative (Locked)
1. **ENTER PREGAME** — Hero logo, dice, particles, cash rain, trailer CTA
2. **₹10,00,000 PRIZE REVEAL** — Spatial camera descent, grand prize artwork, flanking cards
3. **WHAT IS PREGAME?** — 6-chapter manifesto with horizontal card swipe (mobile)
4. **HOW IT WORKS** — 3-step editorial cards, champagne bottle 3D, aurora background
5. **DARES / CHALLENGES** — 3-round horizontal reel, "VIEW ALL 100 DARES" CTA
6. **ENTER / APPLY** — Liquid vortex portal CTA, application form modal

### Locked Systems (Do Not Modify)
- **Cash Rain**: Continuous ₹500 notes via InstancedMesh (380 desktop / 120 mobile)
- **HeroParticles**: Ambient dust, 220 desktop / 60 mobile
- **HeroCards**: 2 physical cards, counter-rotation, touch inertia
- **HeroLogo**: Shader-based, spatial Y-axis travel (+6.2 units), full opacity
- **HeroDice**: Crystal physics, startup roll, hover/click interactions
- **PrizeReveal**: Grand prize artwork, spatial arrival from below
- **HeroCamera**: Single camera, continuous vertical flight (Y: +1.35 → -20.60)

### Motion Architecture
```
LENIS → GSAP ScrollTrigger → ZUSTAND → R3F/THREE (Canvas) + MOTION (DOM)
```

## Deployment

### Vercel (Recommended)
```bash
vercel deploy
```
Uses `vercel.json` for SPA rewrites and cache headers.

### Netlify
Uses `public/_headers` and `public/_redirects` for SPA routing and cache headers.

## Performance Budgets

- **Desktop**: 60 FPS, < 50 draw calls
- **Mobile**: 30 FPS cap, DPR ≤ 1.25, no MSAA
- **Draw Calls**: < 50/frame via InstancedMesh
- **Bundle**: Code-split (react-vendor ~75KB, three-vendor ~250KB gzipped)

## License

Private — All rights reserved.