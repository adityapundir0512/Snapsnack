# SNAPSNACK • Personalized Food Health Intelligence

> **A food product can be healthy for one person and unsuitable for another.**

SNAPSNACK is a modern, mobile-first food intelligence application that scans packaged food barcodes and instantly calculates a **Personalized Health Score (1 to 10)** tailored specifically to the user's age, medical conditions, allergies, intolerances, and dietary preferences.

---

## 📱 Visual Design System

Built strictly following the **Dark Premium Health-Tech** design direction:
- **Primary Background**: `#101010` (near-black)
- **Secondary Background**: `#171717`
- **Surface Cards**: `#202020` / `#1C1C1C` with soft shadows and 18–26px corner radius
- **Signature Accent**: Warm Orange (`#F26A0A`) with subtle radial glow lighting
- **Typography**: Bold, geometric **Poppins** font hierarchy
- **Status Indicators**: Muted green (`#22C55E`), warm amber (`#F59E0B`), muted red (`#EF4444`)
- **Interactive Mobile Shell**: Toggle between iPhone/Pixel mobile frame view and responsive layout on desktop.

---

## 🧠 2-Layer Deterministic Scoring Engine

The scoring engine is **deterministic, reproducible, and explainable** — never invented by an LLM:

### Layer 1: General Nutritional Quality (Base 1.0 – 10.0)
- **Nutrient Density Evaluation**: Evaluates calories, total sugars, added sugars, saturated fats, trans fats, sodium, protein, and dietary fiber per 100g/100ml against WHO/UK FSA standards.
- **Sugar Penalties**: Deductions for high sugar (>22.5g/100g) and added syrups; bonus for low sugar (≤5g/100g).
- **Fat & Sodium Checks**: Penalties for saturated fat (>5g/100g) and sodium (>600mg/100g); heart-friendly bonus for low sodium (≤120mg/100g).
- **Fiber & Protein Bonuses**: Rewards natural gut-friendly fiber (≥3g and ≥6g/100g) and muscle-repairing protein (≥8g and ≥15g/100g).
- **Ingredient Quality Analyzer**: Scans for artificial sweeteners, hydrogenated trans fats, synthetic preservatives, and whole-grain benefits.

### Layer 2: Personal Compatibility & Condition Matching
- **Diabetes**: Heavy penalties and critical warnings for high sugar (>18g/100g) or excessive refined carbohydrates with low fiber.
- **Hypertension**: Penalties and clinical alerts for elevated sodium (>400mg – 600mg/100g).
- **High Cholesterol**: Penalties for high saturated fats (>4.5g/100g) and trans fats.
- **Lactose Intolerance**: Scans ingredients for dairy, milk solids, whey, lactose, butter, casein; drops status to **Potential Dietary Conflict**.
- **Celiac Disease**: Scans for wheat, barley, rye, malt, gluten grains; triggers immediate conflict alert.
- **Allergens**: Matches user's specific allergy list (peanuts, tree nuts, eggs, milk, soy, wheat, fish, shellfish, sesame) against product formulation.
- **Dietary Patterns**: Strict compliance filters for Vegan, Vegetarian, and Eggetarian lifestyles.
- **Data Completeness & Confidence**: Labels products with **High**, **Medium**, or **Low** confidence, and alerts users if essential nutrition fields are missing.

---

## ⚡ Key Features & Screens

1. **Splash Screen**: Animated circular pulse with scanning laser line on near-black background.
2. **Authentication**: Sign up, Log in, Google Authentication simulation, and Forgot Password recovery.
3. **3-Step Onboarding**:
   - Step 1: Basic profile (Name, Age, Gender)
   - Step 2: Health conditions (Diabetes, Hypertension, High cholesterol, Celiac, Lactose intolerance, etc.) + Allergies + Intolerances
   - Step 3: Dietary preferences + Explicit Sensitive Health Data Consent.
4. **Home Dashboard**:
   - Personalized greeting ("Hey, Alex") with active health profile badge
   - Hero Scanner Card ("Know What You're Eating" with prominent orange button)
   - Daily scanning statistics (Total Scans, Good Fits, Items to Watch)
   - Recent Scans list with thumbnail, brand, score, and suitability badge
   - Saved foods shortcut.
5. **Barcode Scanner**:
   - Real camera scanner with HTML5 QR/Barcode engine supporting EAN-13, EAN-8, UPC-A, UPC-E, CODE-128
   - Central rectangular scanning frame with animated glowing orange laser line
   - Flashlight / Torch toggle and front/rear camera switching
   - **One-Click Sample Products Drawer**: Quick testing with real-world packaged foods (Nutella, Coca-Cola, Quaker Oats, Chobani Greek Yogurt, Lay's Chips, Maggi Noodles, Silk Almond Milk, KIND Bar)
   - Barcode image upload / photo scanner
   - Manual barcode input bar.
6. **"Analyzing your food..." Animated State**: Smooth progress loader querying Open Food Facts and evaluating rules.
7. **Product Not Found & Manual Entry**:
   - Custom modal if barcode is not in database with "Try Again" or "Enter Product Details Manually"
   - Full manual nutrient and ingredient input form.
8. **Product Result Screen**:
   - Product photo, brand, name, category, barcode
   - Prominent Health Score Card with circular SVG score gauge (e.g. `8.4 / 10`)
   - Suitability Badge (*Good Fit*, *Moderate Fit*, *Not a Great Fit*, *Potential Dietary Conflict*, *Insufficient Information*)
   - Data-backed bullet reasons
   - "See Why" prominent button
   - Save / Bookmark toggle.
9. **Detailed Analysis Screen**:
   - **Why This Score?**: Breakdown showing base nutrition score + personalized adjustment
   - **Nutrition Breakdown Table**: Toggle between *Per 100g* and *Per serving*
   - **Ingredient Analysis**: Parsed items with tags (*Contains gluten*, *Contains lactose*, *High sugar*, *Added preservatives*, etc.) + expandable text
   - **Personalized Health Warnings**: Dedicated alert cards
   - **Dietary Recommendations & Whole-Food Alternatives**.
10. **Scan History**: Filter by *All*, *Good Fit*, *Moderate Fit*, *Not a Great Fit*, instant search, delete single scan, clear all.
11. **Saved Products**: Quick access to bookmarked items.
12. **User Profile & Settings**:
    - Live edit health profile (future scans immediately reflect updated rules)
    - Privacy Policy and Terms & Medical Disclaimer modals
    - Delete Health Data & Permanent Account Deletion.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, html5-qrcode
- **Backend API**: Node.js, Express.js, REST APIs, CORS
- **Food Database**: Open Food Facts API (`https://world.openfoodfacts.org`) + offline cached dataset
- **State & Storage**: LocalStorage / Session service with data isolation and full CRUD.

---

## 🚀 Running the Project

### Option A: Running in Expo Go (iOS & Android Mobile)
1. **Start the Expo server**:
   \`\`\`bash
   npm run expo
   \`\`\`
   *(or `cd mobile && npx expo start`)*

2. **Open in Expo Go on your phone**:
   - **Android**: Open the **Expo Go** app and scan the terminal QR code.
   - **iOS**: Open the native **Camera** app, scan the terminal QR code, and tap to open in **Expo Go**.
3. **Scan barcodes**:
   - Point your phone's camera at any packaged food item (EAN-13, UPC, etc.) to get an instant personalized score.
   - Or tap **"Sample Products"** inside the app for instant 1-click test items (Nutella, Coke, Quaker Oats, Chobani, Lay's, Maggi, Silk Almond Milk).

---

### Option B: Running in Web Browser (Vite)
\`\`\`bash
npm run dev
\`\`\`
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

### Option C: Standalone Backend API (Express)
\`\`\`bash
npm run server
\`\`\`
The backend server runs on [http://localhost:3001](http://localhost:3001).

---

### Running Deterministic Scoring Engine Unit Tests
\`\`\`bash
node test/scoringEngine.test.js
\`\`\`

---

## ⚖️ Medical & Privacy Notice

> *This application provides general nutritional information and personalized food insights. Its scores are estimates based on available product information and your voluntarily provided profile. They are not medical advice, a diagnosis, or a guarantee that a product is safe for you. Consult a qualified healthcare professional for medical dietary guidance.*
