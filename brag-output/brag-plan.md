# Brag Plan: hostelLog

## What is this app?
`hostelLog` is a live hostel management platform for the three campus hostels of Alipurduar Government Engineering and Management College (AGEMC) that replaces paper registers with real-time `IN`/`OUT` attendance, meal counts, OTP-verified onboarding, and transparent fee proof tracking.

## The angle
Every college hostel still runs on corridor walks, shouted meal counts, and messy WhatsApp payment screenshots. `hostelLog` turns all of that into one live register that updates across every device the second someone taps `IN` or `OUT`.

## Hook (first 2-3 seconds)
A crisp, bold headline on deep indigo (`#210064`): **"Stop walking corridors to count who's in."** — then a snappy cut straight into the real `hostelLog` register UI.

## Key moments (the middle)
- **Live register toggle (centerpiece):** The actual `HeroSection` sample register renders with 5 fictional hostellers (`Arnab Roy`, `Priya Das`, `Sourav Barman`, `Neha Sharma`, `Rohit Oraon`). One switch flips from `IN` to `OUT`, and the live headcount (`4 of 5` → `3 of 5`) and meal counter (`2 Veg / 2 Non-Veg` → `2 Veg / 1 Non-Veg`) update instantly.
- **Paper vs. Live contrast:** Quick two-line comparison pulled from `Landing.jsx` — Attendance, Meals, and Fees replacing paper registers, meal guesswork, and manual screenshot matching.
- **Two role-themed dashboards:** Side-by-side cards showing **Hostellers** (violet `#8c52ff` — live `IN`/`OUT`, monthly fees, upload payment proof) and **Hostel Administration** (plum `#a21caf` — approve join requests, live headcounts, verify payment proofs).

## Outro / punchline
Clean brand lockup on deep indigo: **hostelLog** — *"The hostel register, always up to date."* with `hostellog.netlify.app`.

## User flow worth showing
1. Open the live register showing current `IN` / `OUT` status and meal counts.
2. Tap a hosteller's `IN` / `OUT` switch to mark them away.
3. Watch the headcount and `Meals to prepare` count update instantly in real time.

## Tone
- Preset: `polished`
- Creative direction: crisp, confident student-built campus product launch
- Interpretation: Fast, clean entrances with generous settled holds so every label and count is easy to read. High contrast, zero clutter, zero generic SaaS fluff.

## Format: landscape — 1920x1080
## Duration: 20s

## Visual identity (from the project)
- Background: `#210064` (indigo) and `#f6f3fe` (mist)
- Accent: `#8c52ff` / `#7638f5` (hosteller violet) and `#a21caf` (hostel admin plum)
- Text: `#1e1b2e` (ink) on light, `#ffffff` on indigo
- Display font: `Plus Jakarta Sans`
- Body font: `Inter`
- Strongest visual element: The interactive `Today's register` table with `IN`/`OUT` switches and the live `Meals to prepare` footer from `src/components/HeroSection.jsx`

## Share copy (draft)
Built hostelLog to replace paper registers, shouted meal counts, and messy fee screenshots at AGEMC's campus hostels with one live register.

## Audio direction
- Role: silent / optional visual-first launch video (bundled SFX/music assets can be added if Hyperframes is configured)
- Music: none (or clean upbeat corporate-minimal bed if added later)
- SFX posture: sparse, motion-matched
- Restraint rule: keep audio subtle so the UI tells the story

## Storyboard

### Scene 1 — Hook — 3s (0.0s–3.0s)
Deep indigo (`#210064`) canvas with subtle violet glow. Headline slams in cleanly and holds:
- **"Paper registers are out."**
- Sub-label: `AGEMC · Three campus hostels`
Sequential/interaction: none
Transition mood: clean wipe → Scene 2

### Scene 2 — Live Register Reveal — 6s (3.0s–9.0s)
Recreate the `Today's register` card from `src/components/HeroSection.jsx` using the exact sample data (`101 Arnab Roy`, `104 Priya Das`, `107 Sourav Barman`, `112 Neha Sharma`, `115 Rohit Oraon`).
- At `5.0s`, an animated cursor/highlight taps `Arnab Roy`'s `IN` → `OUT` toggle.
- Headcount updates immediately from **`4 of 5 in hostel`** to **`3 of 5 in hostel`**.
- Footer updates immediately from **`2 Veg and 2 Non-Veg`** to **`2 Veg and 1 Non-Veg`**.
Sequential/interaction: yes — simulated `IN` → `OUT` toggle with instant counter update
Transition mood: smooth slide → Scene 3

### Scene 3 — Paper vs. Live — 4s (9.0s–13.0s)
Light mist (`#f6f3fe`) canvas. Three crisp rows from `COMPARISON` in `src/pages/Landing.jsx` appear one by one with generous hold:
1. **Attendance** — Live `IN` / `OUT` headcount
2. **Meals** — Exact Veg & Non-Veg counts for those present
3. **Fees** — Payment proofs with bank reference, ready to verify
Sequential/interaction: yes — 3 rows enter sequentially (~0.4s stagger), then hold
Transition mood: soft crossfade → Scene 4

### Scene 4 — Two Dashboards — 4s (13.0s–17.0s)
Two side-by-side cards showing the dual theme identity from `src/index.css`:
- Left (**Hostellers**, `#8c52ff` violet accent): Mark `IN`/`OUT`, check monthly fees, upload payment proof.
- Right (**Hostel Admin**, `#a21caf` plum accent): Approve join requests, live headcount, verify payments.
Sequential/interaction: yes — cards slide in left and right, then hold
Transition mood: clean fade → Scene 5

### Scene 5 — Outro — 3s (17.0s–20.0s)
Deep indigo (`#210064`) canvas. Centered brand lockup:
- **hostelLog** (bold `Plus Jakarta Sans`, violet highlight on `Log`)
- **"The hostel register, always up to date."**
- `hostellog.netlify.app`
Sequential/interaction: none
Transition mood: hold on frame 0 / final lockup
