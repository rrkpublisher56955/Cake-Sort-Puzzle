<div align="center">

# 🧁 Cake Sort Puzzle 3D — Patisserie Studio
### *Hyper-Casual 3D Match-6 Cake Sorter • Apple Human Interface Design • TypeSafe AI System One • Official YouTube Playables SDK*

<p>
  <a href="https://rrkpublisher56955.github.io/Cake-Sort-Puzzle/">
    <img src="https://img.shields.io/badge/▶%20Play_Live_Demo-GitHub_Pages-0071e3?style=for-the-badge" alt="Play Live on GitHub Pages" />
  </a>
  <img src="https://img.shields.io/badge/YouTube_Playables_SDK-ytgame_v1-ff0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube Playables SDK v1" />
  <img src="https://img.shields.io/badge/TypeSafe_AI-System_One_Routing-af52de?style=for-the-badge&logo=openai&logoColor=white" alt="TypeSafe AI System One" />
  <img src="https://img.shields.io/badge/Design_Language-Apple_HIG_Fluid-1d1d1f?style=for-the-badge&logo=apple&logoColor=white" alt="Apple HIG" />
  <img src="https://img.shields.io/badge/WebGL-Three.js_ACES_Filmic-34c759?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js ACES Filmic" />
</p>

**[🌐 Play Live: rrkpublisher56955.github.io/Cake-Sort-Puzzle](https://rrkpublisher56955.github.io/Cake-Sort-Puzzle/)** &nbsp;•&nbsp; **[📦 Repository](https://github.com/rrkpublisher56955/Cake-Sort-Puzzle)**

</div>

---

## 📖 Executive Summary

**Cake Sort Puzzle 3D** is a tactile 3D patisserie sorting puzzle engineered for modern web browsers, mobile touchscreens, **GitHub Pages**, and **YouTube Playables**. Lift multi-layered artisanal cake slices across porcelain plates, match **6** identical wedges to bake whole confections, and customize your Parisian patisserie counter in real time.

Built with **Apple Human Interface Design** clarity (SF Pro typography, translucent vibrancy chrome, direct manipulation, and spring physics), guided by a **TypeSafe AI System One** tactical evaluation and routing engine, and wired to every required and recommended API of the official **YouTube Playables Web SDK (`ytgame` v1)**.

```
       ┌────────────────────────────────────────────────────────┐
       │                PARISIAN PATISSERIE STUDIO              │
       │                                                        │
       │     [ Plate 1 ]            [ Plate 2 ]   [ Plate 3 ]   │
       │    (🍓🍓🍫🍫)             (🍓🍓🍓🍓)     (🍵🍵🍵🍵)    │
       │         │                       │                      │
       │         └──────> Transfer ─────>┘                      │
       │                     │                                  │
       │             ★ BAKE 6-SLICE CAKE ★                      │
       │             (Ascending Chime Arp)                      │
       └────────────────────────────────────────────────────────┘
```

---

## 🎨 Apple Human Interface Design (HIG) & Fluid Motion

The visual identity and interaction model follow Apple's **Human Interface Guidelines** and WWDC *Designing Fluid Interfaces* principles:

1. **Translucent Vibrancy Chrome**
   - Multi-layered frosted glass HUD (`backdrop-filter: blur(28px) saturate(190%)`) framed by `1px` specular hairline borders (`rgba(255, 255, 255, 0.65)`).
   - Diffused, physical dual-tier surface elevation shadows without noisy outlines.
2. **Direct Manipulation & Spring Physics**
   - Instant `pointerdown` tactile response (`scale(0.96)` spring dampening) and smooth parabolic slice arcs.
   - Destination plates squash-and-stretch with physical spring impulse equilibrium on slice landing.
3. **Studio 3D Rendering (`Three.js` + `ACESFilmicToneMapping`)**
   - Calibrated 3-point studio lighting (`HemisphereLight`, PCF Soft Shadow `DirectionalLight`, cool rim highlight, warm bounce light) tuned at `exposure: 1.12`.
   - Retina / High-DPI pixel ratio scaling up to `2.5x` and pointer-driven micro-parallax camera float.
   - Full mobile portrait (`9:16`), tablet, and desktop landscape (`16:9`) framing with CSS `env(safe-area-inset-*)` notch safety.

---

## 🧠 TypeSafe AI — System One Evaluation & Routing Engine

Instead of high-latency chat prompts, **Cake Sort Puzzle 3D** runs an in-memory **TypeSafe System One** evaluation/routing model (`src/game/typesafeAI.ts`) that inspects board state synchronously on every move:

```mermaid
flowchart TD
    State["Board State<br/>(Plates, Slices, Entropy, Idle Time)"] --> Evaluator["TypeSafe System One Evaluator"]

    Evaluator --> M1["Board Entropy [0.0 - 1.0]"]
    Evaluator --> M2["Deadlock Likelihood [%]"]
    Evaluator --> M3["Player Flow State<br/>(Flow, Deliberating, Stuck, Frustrated)"]
    Evaluator --> M4["Model Confidence [0.0 - 1.0]"]

    M1 & M2 & M3 & M4 --> Router["System One Tactical Router"]

    Router -->|"6-Slice Ready"| R1["ROUTE_DIRECT_MERGE<br/>(Highlight immediate completion)"]
    Router -->|"Buried Layer"| R2["ROUTE_UNBLOCK_PLATE<br/>(Clear top wedges to uncover base)"]
    Router -->|"Deadlock Imminent"| R3["ROUTE_BOOSTER_RECOMMEND<br/>(Suggest Whisk or +Plate)"]
    Router -->|"Smooth Play"| R4["ROUTE_PASSIVE<br/>(Preserve undisturbed flow)"]
```

- **Live HUD Strategy Chip**: Surfaces real-time board status (`✦ TypeSafe AI`) right in the top bar.
- **Tactical Inspector Modal**: Tap the chip to inspect live Board Entropy, Deadlock Risk, Model Confidence, and one-tap **Apply Recommended Route**.

---

## 🚀 Official YouTube Playables SDK Integration (`ytgame` v1)

Cake Sort Puzzle 3D integrates the **official YouTube Playables Web SDK (`v1`)** in [`index.html`](https://github.com/rrkpublisher56955/Cake-Sort-Puzzle/blob/main/index.html) **before any game code** (`src/ytgame.d.ts`, `src/game/youtubePlayables.ts`):

```html
<head>
  <meta charset="UTF-8" />
  <!-- YouTube Playables Official SDK (Must be loaded before any game code) -->
  <script src="https://www.youtube.com/game_api/v1"></script>
  ...
</head>
```

### Complete SDK Compliance Matrix

| Namespace | API / Property | Implementation Behavior | Requirement |
| :--- | :--- | :--- | :---: |
| **Top-Level** | `ytgame.IN_PLAYABLES_ENV` | Forks cloud persistence (`saveData`/`loadData`) vs. local fallback without ever overriding `window.ytgame` | **Required** |
| | `ytgame.SDK_VERSION` | Logs active YouTube Playables SDK runtime version | **Integrated** |
| **`ytgame.game`** | `firstFrameReady()` | Fired strictly **after** the first WebGL frame renders and strictly **before** `gameReady()` | **Required** |
| | `gameReady()` | Dispatched only after both first frame render and cloud save bootstrap finish (`emitGameReady`) | **Required** |
| | `loadData()` | Loads serialized save state asynchronously on boot in `IN_PLAYABLES_ENV` | **Required** |
| | `saveData(data)` | Validates well-formed UTF-16 (`isWellFormed`) & enforces `<= 3 MiB` payload limit | **Required** |
| **`ytgame.system`** | `isAudioEnabled()` | Synchronizes initial Web Audio synthesis state with YouTube master audio | **Required** |
| | `onAudioEnabledChange(cb)` | Updates active mute state and HUD toggle immediately on YouTube audio changes | **Required** |
| | `onPause(cb)` | Saves progress immediately before eviction, suspends Web Audio, and pauses the 3D clock | **Required** |
| | `onResume(cb)` | Resumes Web Audio and resets delta clock cleanly without animation jumps | **Required** |
| | `getLanguage()` | Fetches user's BCP-47 locale tag and applies `<html lang>` (never stored in cloud save) | **Recommended** |
| **`ytgame.engagement`** | `sendScore({ value })` | Sends single-dimension integer high score (`totalCakesBaked <= Number.MAX_SAFE_INTEGER`) | **Recommended** |
| | `openYTContent(content)` | Helper supporting `ContentType.VIDEO` and `ContentType.PLAYABLE` | **Recommended** |
| **`ytgame.ads`** | `requestInterstitialAd()` | Invoked only at natural level transitions with audio suspension & fallback handling | **Recommended** |
| | `requestRewardedAd(id)` | Uses static, PII-free reward IDs (`"patisserie-bonus-100-coins"`, `"stuck-free-whisk-reward"`) | **Recommended** |
| **`ytgame.health`** | `logError()` / `logWarning()` | Rate-limited telemetry wired to global `error`, `unhandledrejection`, and `webglcontextlost` | **Recommended** |

### Content Security Policy (CSP) & Console Audit
- Zero external runtime scripts, fonts, or network calls outside `'self'` and `https://www.youtube.com/game_api/v1` (passes YouTube's strict CSP sandbox header cleanly).
- Run `runYouTubePlayablesTest()` in the browser Developer Console anytime to execute the 9-point `runComplianceTestSuite()` diagnostic table.

---

## 🍰 Patisserie Flavor Menu & Bakery Studio

| Flavor | Sponge | Glaze | Garnish | Reward |
| :--- | :---: | :---: | :--- | :---: |
| **Wild Strawberry** | `#ffd5c2` | `#ff5d8f` | Conical berry with fresh mint leaf | `60 🪙` |
| **Belgian Truffle** | `#422317` | `#2d150c` | Chocolate truffle with gold leaf | `70 🪙` |
| **Kyoto Matcha** | `#cbe3b3` | `#6b9055` | Whipped cream swirl & green mochi | `75 🪙` |
| **Amalfi Lemon** | `#fff1b0` | `#ffd23f` | Toasted meringue & candied zest | `80 🪙` |
| **Wild Blueberry** | `#c4c3e8` | `#4d4ba8` | Twin blueberries & sugar leaf | `85 🪙` |
| **Royal Red Velvet** | `#8c1d2e` | `#fffaf0` | Cream cheese swirl & ruby crumb | `90 🪙` |
| **Salted Caramel** | `#e5be90` | `#b86828` | Caramel fudge cube & espresso bean | `95 🪙` |
| **Sicilian Pistachio** | `#d7e5b8` | `#87a94b` | Pistachio rosette & crushed nut | `100 🪙` |

- **Countertops**: French Warm Oak, Carrara Italian Marble, Milano Terrazzo, Midnight Slate.
- **Ceramic Plates**: Pure Porcelain White, Royal Gold Gilding, Celadon Mint, Rose Quartz.
- **3D Countertop Props**: Macaron Tower, Vintage Copper Teapot, Pastel Tulips, Golden Chef Trophy, Ambient Fairy Lights.
- **Boosters**: `↩️ Undo`, `🍽️ +Plate`, `🪄 Whisk`, `✨ Auto-Cake`, `💡 Smart Hint`.

---

## 🛠️ Tech Stack & Local Development

- **Frontend**: TypeScript 5.7, Vite 6, Three.js (`r170`), procedural Web Audio synthesis
- **Deployment**: GitHub Actions (`.github/workflows/deploy.yml`) + synced root & `/docs` static bundles for instant GitHub Pages hosting

```bash
# Clone & install
git clone https://github.com/rrkpublisher56955/Cake-Sort-Puzzle.git
cd Cake-Sort-Puzzle
npm install

# Run local dev server
npm run dev

# Build production bundle + sync GitHub Pages targets
npm run build
```

> **Zero-Setup Preview**: Open [`standalone.html`](https://github.com/rrkpublisher56955/Cake-Sort-Puzzle/blob/main/standalone.html) directly in any modern browser, or play live at **[https://rrkpublisher56955.github.io/Cake-Sort-Puzzle/](https://rrkpublisher56955.github.io/Cake-Sort-Puzzle/)**.

---

<div align="center">
  <b>Designed with Apple HIG precision &nbsp;•&nbsp; Routed by TypeSafe AI System One &nbsp;•&nbsp; Built for YouTube Playables</b>
</div>
