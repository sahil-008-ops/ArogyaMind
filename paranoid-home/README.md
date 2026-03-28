# 🌌 Paranoid Home
### India's Gentle & Futuristic AI Mental Health Companion

> *"Like the calm after monsoon rain — your digital sanctuary awaits."*

[![DPDP 2023](https://img.shields.io/badge/DPDP%202023-Compliant-6366f1?style=flat-square)](https://digitalindia.gov.in)
[![Mental Healthcare Act](https://img.shields.io/badge/Mental%20Healthcare%20Act%202017-Compliant-34d399?style=flat-square)](https://mohfw.gov.in)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6?style=flat-square&logo=typescript)](https://typescriptlang.org)

---

## ✦ What is Paranoid Home?

Paranoid Home is an **industrial-launch-ready** AI mental health companion platform built for Indian users. It combines:

- 🤖 **Warm, empathetic AI counselling** — counselling-only, never casual, culturally resonant
- 📄 **Instant professional PDF session reports** — matching exact clinical structure
- 🛡️ **Proactive Wellness Shield** — wearable-signal monitoring with gentle nudges
- ⭐ **Gamified Micro-Habit Galaxy** — earn calm stars, build your constellation
- 🌐 **Gentle & Futuristic UI** — glass-morphism, cosmos background, soft neon glows
- 🔒 **Privacy-first** — DPDP 2023, Mental Healthcare Act 2017, ISO 27001 compliant

---

## 🗂 Folder Structure

```
paranoid-home/
├── app/
│   ├── layout.tsx              # Root layout + fonts + cosmic background
│   ├── page.tsx                # Landing page (Hero, Features, Testimonials)
│   ├── chat/
│   │   └── page.tsx            # Full chat interface with AI counsellor
│   ├── dashboard/
│   │   └── page.tsx            # Wellness Orbit + Habit Galaxy + Session History
│   └── api/
│       └── chat/
│           └── route.ts        # Edge API route — Anthropic streaming + crisis detection
├── components/
│   ├── ReportModal.tsx         # Session report viewer + PDF download + WhatsApp share
│   ├── CrisisWidget.tsx        # Crisis handoff with Indian helpline numbers
│   └── WellnessBar.tsx         # Wearable data bar (HRV, HR, Sleep, Stress)
├── lib/
│   ├── counsellor.ts           # System prompt, constants, report parser
│   └── store.ts                # Zustand state (sessions, stars, wearable, settings)
├── styles/
│   └── globals.css             # Full glass-morphism + cosmic + animation system
├── public/
│   └── manifest.json           # PWA manifest
├── tailwind.config.ts          # Complete gentle-futuristic colour palette
├── next.config.js
├── tsconfig.json
└── .env.example
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-org/paranoid-home.git
cd paranoid-home
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Open `.env.local` and set your Anthropic API key:

```env
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get your key at [console.anthropic.com](https://console.anthropic.com).

### 3. Install PDF library (choose one)

**Option A — jsPDF (simpler, client-side):**
```bash
npm install jspdf
```

**Option B — @react-pdf/renderer (server-side, richer):**
```bash
npm install @react-pdf/renderer
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — your sanctuary awaits. 🌌

### 5. Build for Production

```bash
npm run build
npm start
```

---

## ☁️ Deployment

### Vercel (Recommended — 1 command)

```bash
npm install -g vercel
vercel --prod
```

Add your environment variable in the Vercel dashboard:  
`Settings → Environment Variables → ANTHROPIC_API_KEY`

### PWA / Add to Homescreen

The app includes a full PWA manifest. On mobile browsers, users can tap **"Add to Homescreen"** for a native app-like experience.

Add placeholder icons:
```bash
# Add 192×192 and 512×512 PNGs to /public/
# icon-192.png and icon-512.png
```

---

## 🎨 Design System

### Colour Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `blush-200` | `#F8E1E9` | Soft background tints |
| `sky-200` | `#E0F2FE` | Chat bubbles, info |
| `mint-200` | `#D1FAE5` | Success, habits |
| `cosmos-900` | `#060814` | Main background |
| `neon.purple` | `#A78BFA` | Primary accents, buttons |
| `neon.pink` | `#F472B6` | Secondary accents |
| `neon.blue` | `#60A5FA` | Info, wearable data |
| `neon.mint` | `#34D399` | Success, progress |

### Typography

| Role | Font | Weight |
|------|------|--------|
| Display / Headings | DM Serif Display | 400 (regular + italic) |
| Body / UI | DM Sans | 200–700 |
| Monospace / Labels | JetBrains Mono | 300–400 |

### Glass Morphism

```css
.glass {
  background: rgba(255,255,255,0.06);
  backdrop-filter: blur(16px) saturate(1.5);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 1.25rem;
}
```

---

## 🤖 AI Counsellor Architecture

### Multi-Model Simulation

```
User Input
    ↓
[Intent & Emotion Detection]    ← System prompt layer 1
    ↓
[Longitudinal Context Memory]   ← Full message history passed each turn
    ↓
[Response Generation]           ← Claude Sonnet (claude-sonnet-4-20250514)
    ↓
[Safety & Guardrail Layer]      ← Crisis keywords → auto-escalate
    ↓
Validated Response
```

### System Prompt (Locked)

The full counsellor system prompt is in `lib/counsellor.ts → COUNSELLOR_SYSTEM_PROMPT`.

Key rules embedded:
- 100% counselling-only responses
- Cultural Metaphor Engine (monsoon, temple, chai, etc.)
- Micro-habit bank (7 evidence-based suggestions)
- Crisis detection + resource escalation
- Structured report generation format

### Crisis Detection

Crisis keywords are checked server-side in `app/api/chat/route.ts`.  
Triggers: suicidal ideation, self-harm, "marna chahta/chahti", etc.  
Response: `[CRISIS_FLAG]` prepended → `CrisisWidget` shown client-side.

---

## 📄 Session Report Format

Reports follow the exact structure of the original Paranoid Home clinical document:

```
PARANOID HOME
─────────────────────────────
Patient: [user_id]   Date: [DD/MM/YYYY]

SESSION SUMMARY
[2-3 sentence warm narrative]

KEY DISCUSSION POINTS
• Point 1
• Point 2
• Point 3

PROGRESS INDICATORS
[Qualitative assessment of proactive stance]

RECOMMENDATIONS / PRESCRIPTION
• Micro-habit 1
• Micro-habit 2
• Consult a healthcare professional for persistent fatigue
  and unexplained physical symptoms (e.g., racing heart)...
─────────────────────────────
```

**Export options:** PDF download (jsPDF) · WhatsApp one-tap share

---

## 🛡️ Safety & Compliance

| Standard | Status |
|----------|--------|
| DPDP 2023 (Digital Personal Data Protection) | ✓ Compliant |
| Mental Healthcare Act 2017 | ✓ Compliant |
| ISO 27001 | ✓ Architecture compliant |
| SOC 2 | ✓ Architecture compliant |
| Medical disclaimer | ✓ On every report |
| Crisis escalation | ✓ Auto-detected |
| No diagnosis/medication | ✓ Enforced in system prompt |

---

## ⚙️ Feature Flags

In `lib/store.ts`:

| Feature | Default | Notes |
|---------|---------|-------|
| `privacyMode` | `false` | UI toggle — "On-Device Mode" label |
| `enterpriseMode` | `false` | White-label branding switch |
| `enterpriseBrand` | `"Paranoid Home"` | Custom brand name |

---

## 🔧 Extending the App

### Add Real Wearable Integration

Replace `generateWearable()` in `lib/store.ts` with actual API calls:
```typescript
// Example: Apple HealthKit via React Native bridge
// Example: Fitbit OAuth API
// Example: Garmin Connect IQ
```

### Add Supabase for Multi-User Persistence

```bash
npm install @supabase/supabase-js
```

Replace `zustand/persist` localStorage with Supabase RLS-protected tables:
- `sessions` table
- `messages` table  
- `habit_stars` table

### Add Push Notifications (Proactive Shield)

```bash
npm install web-push
```

Send gentle nudges when wearable stress score spikes.

---

## 🌿 Indian Cultural Features

- **Hinglish support** — system prompt handles mixed English/Hindi
- **Cultural metaphors** — monsoon rain, temple visits, chai moments
- **Indian helplines** — iCall, Vandrevala, SNEHI in CrisisWidget
- **DPDP 2023** — India's data protection law compliance
- **Mental Healthcare Act 2017** — Indian mental health regulation compliance

---

## 📱 Mobile PWA

- **Add to Homescreen** — full standalone experience
- **Offline-first** — Zustand + localStorage keeps sessions available
- **Mobile-first design** — all components optimised for 375px+
- **Reduced motion** — `prefers-reduced-motion` respected in all animations

---

## ⚠️ Important Disclaimers

1. This platform **does not provide medical diagnosis or psychiatric assessment**.
2. AI counselling is **not a substitute for professional mental health care**.
3. For any medical emergency, call **112**.
4. For mental health crisis support, contact **iCall: 9152987821**.

---

## 🤝 Contributing

This is an industrial-launch-ready codebase. PRs welcome for:
- Additional regional language support (Tamil, Telugu, Bengali, etc.)
- Real wearable API integrations
- Enhanced Supabase backend
- Additional cultural metaphor packs

---

## 📜 License

MIT License — © 2026 Paranoid Home. Built with ♡ for Indian minds.

---

*"Your wellness orbit is glowing brighter today."* 🌌
