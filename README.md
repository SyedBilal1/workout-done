# WorkOut Done — 3D Biomechanics, AI Form Coach & Body Recomposition Engine

**WorkOut Done** is an offline-first, cross-platform mobile and web fitness application built with **Expo SDK 58**, **React Native 0.88**, **TypeScript 6.0 (Strict)**, **Three.js / `@react-three/fiber` / `expo-gl`**, and **SQLite (`expo-sqlite`)**.

It combines **real-time skinned 3D human anatomy demonstrations**, **130+ strength, gym machine, treadmill, and fit massager workouts**, **on-device AI camera posture verification**, **Mifflin-St Jeor body recomposition & automatic diet scaling**, and **48–72h 3D muscle recovery heatmaps**.

---

## ✨ Key Features

### 1. Real-Time 3D Skinned Humanoid & UV Muscle-Map Engine
- **Organic Rigged 3D Male & Female Models (`SkinnedMesh` + 20-Bone Skeleton):**
  - Loads bundled binary glTF 2.0 humanoid models (`assets/models/male_humanoid.glb` and `assets/models/female_humanoid.glb`) rigged to the standard 20 Mixamo/Khronos bones (`hips`, `spine`, `spine1`, `spine2`, `neck`, `head`, `leftShoulder`, `leftArm`, `leftForeArm`, `leftHand`, `rightShoulder`, `rightArm`, `rightForeArm`, `rightHand`, `leftUpLeg`, `leftLeg`, `leftFoot`, `rightUpLeg`, `rightLeg`, `rightFoot`).
- **Custom `onBeforeCompile` Muscle-Map Shader (`assets/textures/muscle_uv_mask.png`):**
  - Renders seamless monochrome silver-slate ecorché anatomy (`#CBD5E1` highlights to `#334155` contours) with matte compression shorts (`#0F172A`), subsurface Fresnel rim lighting, **Electric Cobalt Blue (`#3B82F6`)** primary muscle illumination, and **Soft Periwinkle (`#818CF8`)** secondary stabilizer glow.
- **BMI-Linked Morph Targets (Blendshapes):**
  - Dynamically drives `muscleDefinition` and `bodyMassScale` morph targets from the athlete's live BMI and contraction intensity.
- **360° Touch Orbit, Pinch Zoom & Live 3D Protractor:**
  - Inspect any exercise from `Optimal Form`, `Side (90°)`, `3/4 (45°)`, `Front (0°)`, or `Rear (180°)` presets, scrub `0%–100%` across the 4-phase rep timeline (`Setup & Brace` → `Eccentric` → `Peak Contraction` → `Controlled Return`), adjust playback speed (`0.25x`, `0.5x`, `1.0x`), and tap any 3D muscle to inspect its Latin name, origin/insertion, and biomechanical role.

### 2. 130+ Workouts across 11 Categories (Free Weights, Machines, Treadmill & Fit Massager)
Every workout in `src/data/completeWorkouts.ts` includes a 3D humanoid demonstration, live joint-angle protractor telemetry, and a step-by-step `equipmentSetup` guide (`seatAndPadAdjustment`, `consoleOrResistanceConfig`, `gripAndStanceCue`, `safetyWarnings`):
1. **Chest (12):** Flat/Incline/Decline Barbell & Dumbbell Presses, Flyes, Push-Ups, Parallel Dips, Cable Crossovers.
2. **Back (12):** Wide Pull-Ups, Chin-Ups, Conventional Deadlift, Pendlay Row, Single-Arm DB Row, T-Bar Row, Chest-Supported Row, Straight-Arm Pulldown, 45° Roman Chair Hyperextension, Rack Pull.
3. **Shoulders (11):** Standing Barbell OHP, Seated DB Press, Arnold Press, Scapular Lateral Raise, Cable Lateral Raise, Front Raise, Rear-Delt Fly, Rope Face Pull, Wide Upright Row, Shrugs, Landmine Press.
4. **Biceps (10):** EZ-Bar Curl, Straight-Bar Curl, 45° Incline Stretch Curl, Hammer Curl, Preacher Curl, Bayesian Cable Curl, Concentration Curl, Spider Curl, Pinwheel Curl, High-Pulley Crucifix Curl.
5. **Triceps (10):** Rope Pushdown, Overhead Cable Extension, Lying EZ Skull Crusher, Close-Grip Bench Press, Diamond Push-Up, Upright Dip, Overhead DB Extension, V-Bar Pressdown, Kickback, Bench Dip.
6. **Forearms (6):** Barbell Wrist Flexor Curl, Reverse Wrist Extensor Curl, Pronated Reverse Curl, Behind-the-Back Wrist Curl, Heavy Farmer's Carry Hold, Active Scapular Bar Hang.
7. **Legs (14):** High-Bar Back Squat, Clean-Grip Front Squat, Goblet Squat, Barbell & DB Romanian Deadlift, Bulgarian Split Squat, Walking Lunge, Barbell Hip Thrust, Sumo Deadlift, High-Box Step-Up, Nordic Hamstring Curl, Deficit Standing & Seated Soleus Calf Raises, Russian Kettlebell Swing.
8. **Core & Six-Pack (13):** `-30°` Decline Bench Crunch, Hanging Straight-Leg Raise, Captain's Chair Knee Raise, Kneeling Rope Cable Crunch, Ab Wheel Rollout, RKC Forearm Plank & Vacuum, Supine Floor Crunch, Seated V-Up Tuck, Slow Bicycle Crunch, Half-Kneeling Pallof Twist, Russian Twist, Dead Bug, Overhead Anti-Extension March.
9. **Modern Gym Machines (17):** Wide & Neutral Lat Pulldown, Seated Low-Pulley Row, Iso-Lateral Converging Chest Press, Pec Deck Butterfly, Reverse Pec Deck Rear-Delt, Iso-Lateral Shoulder Press, Dual Cable Crossover, `45°` Sled Leg Press, Linear Hack Squat, Seated Leg Extension, Seated & Lying Leg Curl, Hip Abductor & Adductor, Smith Machine Incline Press & Squat, Counterweight Assisted Pull-Up/Dip Station.
10. **Cardio & Treadmill Programs (13):**
    - **3D Motorized Treadmill** with moving belt slats, console, and incline deck: *12-3-30 Incline Fat-Burn Walk*, *30/60 HIIT Sprint Intervals*, *Zone-2 Endurance Jog*, *15% Steep Uphill Power Stride*.
    - **Cardio Machines:** Concept2 Rowing Ergometer (4-phase catch/drive/finish/recovery), StairMaster / StepMill, Elliptical Cross-Trainer, Assault Air Bike Tabata, plus plyometric conditioning drills.
11. **Recovery & Fit Massager Equipment (11):**
    - **3D Standing Belt / Vibration Fit Massager:** *Abdominal & Waist Toning*, *Lumbar & Erector Relaxation*, *Hamstring & Gluteal Circulation*, *Gastrocnemius & Calf Recovery*.
    - **Guided Myofascial Release:** High-Density Foam Roller (Quads, IT Band/TFL, Thoracic Spine, Lats, Calves) & Percussion Massage Gun protocols.

### 3. Live Camera AI Form Coach, Voice Tempo Pacer & Recovery Heatmap
- **Live Camera AI Form Coach (`src/screens/LiveFormCoachScreen.tsx`):** Uses `expo-camera` with a real-time 17-keypoint skeletal wireframe & joint-angle protractor overlay, comparing live joint angles against target biomechanical keyframes and counting only full-range-of-motion reps.
- **Interactive Voice Coach (`src/utils/voiceCoach.ts`):** Hands-free `expo-speech` 3-1-2-0 tempo cadence calls, breathing cues, rest countdowns, and treadmill interval transitions.
- **3D Muscle Recovery & Fatigue Heatmap (`src/components/three/RecoveryHeatmap3D.tsx`):** Computes 48–72 hour recovery percentages per muscle group from SQLite training volume (`#10B981` Ready, `#F59E0B` Recovering, `#EF4444` Fatigued) with a one-tap **"⚡ Train Today's Fresh Muscles"** session generator.
- **Gamification & PR Celebrations (`src/utils/gamification.ts`):** Tracks Athlete XP, Levels, Workout & Nutrition Streaks with earnable Streak Freeze Shields, milestone badges, and shareable glassmorphic Personal Record (PR) cards.
- **Mifflin-St Jeor Biometrics & Automatic Diet Adjuster:** Computes BMR, TDEE, lean mass, protein MPS targets (`2.2g/kg`), regional whole-food meal plans, and LP-scaled custom diet portions in 100% local SQLite storage.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `>= 20`
- **npm**

### Install & Run

```bash
# Install dependencies
npm install

# Generate offline 3D humanoid .glb models and anatomical UV mask texture
npm run setup:3d-assets

# Start Expo Web (http://localhost:8081)
npm run web

# Start Expo Dev Client (Android / iOS)
npm start
```

### Quality Checks & Tests

```bash
npm run typecheck   # Strict TypeScript (tsc --noEmit)
npm run lint        # ESLint (expo lint)
npm test            # Jest unit & biomechanics test suites
npx expo-doctor     # Expo SDK & dependency health check
```

---

## 📱 Building the Android APK for Mobile Testing

### Option 1: Automated GitHub Actions APK Build (Zero Local Android SDK Required)
Every push to `main` (or manual trigger in the **Actions → Build Android APK** tab on GitHub) automatically compiles a standalone installable release `.apk` (`WorkOut-Done-Android-APK`) on Ubuntu using Java 17 + Android SDK and attaches the `.apk` to the workflow run artifacts and GitHub Releases.

### Option 2: Cloud APK Build via Expo EAS
```bash
npx eas-cli@latest build --platform android --profile preview
```
*(Configured in `eas.json` with `"buildType": "apk"` under the `preview` and `development` profiles.)*

### Option 3: Local Gradle APK Build (Requires Android SDK + JDK 17)
```bash
npm run build:apk:local
```

---

## 📄 License
MIT License — see [LICENSE](LICENSE).
