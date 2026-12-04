# COSMO VERSE — Space Sustainability Intelligence Platform

> **"Making Space Exploration Sustainable."**

Production-grade, fully responsive, interactive web application for **Space Sustainability Intelligence** built by **TEAM ROCKET**. Unifies orbital debris monitoring, satellite lifecycle compliance, collision risk, fuel efficiency, launch environmental impact, atmospheric re-entry impact, and spacecraft reusability into one transparent intelligence suite.

---

## 🚀 Development Team — TEAM ROCKET
* **Akanksha Verma** — `26BCE10841` (Lead Systems Architect & Aerospace UX Specialist)
* **Vaibhav Kumar** — `26BAI10529` (Full-Stack Engineer & SGP4 Orbital Algorithms Lead)

---

## 🛰️ Key Features & Modules

### 1. Home / Landing Console (`/`)
* Interactive animated 3D Earth-orbit canvas background with orbital rings and dynamic debris/satellite vectors.
* Executive problem-to-mission narrative on LEO/GEO congestion, Kessler syndrome, and upper-atmosphere pollution.
* Seven Sustainability Dimensions interactive grid linking to deeper intelligence views.
* 3-step visual data pipeline (*Ingest & Organize* → *Evaluate 7 Vectors* → *Deliver Actionable Risk & Mitigation*).

### 2. Main Dashboard (`/dashboard`)
* Transparent prototype methodology banner calibrated against CelesTrak, ESA, and NASA reference baselines.
* Top KPI row: Overall Space Sustainability Score (with active Data Confidence % completeness badge), Total Tracked Objects (35,286), Active Satellites (17,489), Tracked Debris & Spent Stages (14,851), and High-Risk Conjunction Watchlist (142).
* **Missing Telemetry Simulator:** Demonstrates how COSMO VERSE re-normalizes weights dynamically and penalizes missing telemetry rather than silently treating missing inputs as zero-risk.
* Interactive Recharts: 7-Dimension Radar Chart, 1970–2024 Historical Orbital Growth Area Chart, and Fleet Disposal Compliance Pie Chart.
* Filterable Watchlist Table with search by name/NORAD ID, regime (LEO, SSO, GEO), and risk rating, with card fallback on mobile.

### 3. 3D Orbital Debris Monitor (`/orbital-monitor`)
* Real-time 3D Earth globe rendered with Three.js (WebGL), atmospheric rim glow, and terminator lighting.
* SGP4 orbit propagation powered by `satellite.js` using sample Two-Line Element (TLE) sets.
* Color-coded and shaped 3D markers for Active Satellites, Debris Fragments, and Spent Rocket Bodies.
* Interactive camera controls: Zoom In/Out, Reset View, Toggle Orbits, Toggle Debris Layer, Auto-Rotate.
* Selected-Object Telemetry Inspector: Name, Catalog ID, Regime, Altitude, Velocity, Inclination, Apogee/Perigee, Collision Probability ($P_c$), and Conjunction Targets.
* Synchronized table allowing 1-click focus of any object on the 3D globe.

### 4. Sustainability Assessment & Self-Calculator (`/sustainability`)
* 3 Preset Mission Profiles: *LEO Earth Observation CubeSat*, *Commercial Mega-Constellation Node*, and *Reusable Upper-Stage / Serviced GEO Platform*, with support for custom configurations.
* Live validated inputs across all 7 dimensions: Orbit Altitude, Planned Lifetime, Disposal Strategy (<5y de-orbit, Graveyard, Uncontrolled), Fuel Margin (%), Conjunction Avoidance Maneuver readiness, Launch Propellant Class, Spacecraft Demisability, and On-Orbit Servicing / Grapple readiness.
* Sticky summary card with live score updates, tailored engineering recommendations, and export options (**Download JSON Assessment** and **Printable Evaluation Report**).

### 5. What-If Proliferation & Policy Simulator (`/simulator`)
* Interactive scenario modeling sandbox for constellation expansion and policy trade-offs.
* Interactive levers: Additional Deployed Satellites (0 to +10,000), Average Lifetime (1 to 15 yrs), Disposal Compliance Rate (0% to 100%), Launch Reusability (0% to 100%), and Active Mitigation toggles (Automated Collision Avoidance, EOL Passivation, 5-Year De-orbit Rule, Design-for-Demise Materials).
* Real-time Before vs. After Score comparison card with net delta badge.
* Dynamic rule-based AI insight box explaining directional sensitivities and trade-offs.
* Grouped bar chart comparing all 7 dimensions and 10-year illustrative orbital congestion curves.

### 6. Environmental Intelligence (`/environmental`)
* Comprehensive deep-dive into the ecological footprint of spaceflight:
  1. **Launch Propellants:** RP-1 Kerosene (black carbon soot in the stratosphere) vs. Hydrolox (clean water vapor) vs. Methalox (low soot, high reusability) vs. Solid Rocket Boosters (alumina, chlorine HCl, ozone depletion).
  2. **Stratospheric Chemistry:** Aerosol residence times (3–6 years above 15 km) and middle-atmosphere radiative forcing.
  3. **Atmospheric Re-entry Demise:** Alumina ($Al_2O_3$) particulate formation vs. ground casualty risks of surviving titanium/stainless steel components.
  4. **Servicing & Reusability:** Milestones including ISRO SpaDeX, ISRO POEM-4, Northrop Grumman MEV-1/2, and SpaceX booster recovery.

### 7. About COSMO VERSE (`/about`)
* Mission vision, architectural philosophy, and scientific transparency commitment.
* Full credits for **TEAM ROCKET** (Akanksha Verma - `26BCE10841` & Vaibhav Kumar - `26BAI10529`).

### 8. Data Sources & Lineage (`/data-sources`)
* Authoritative registry covering CelesTrak, NASA Orbital Debris Program Office (ODPO), ESA Space Debris Office (DISCOS), ISRO NETRA & IS4OM, and NASA Earthdata.
* Data domains, integration status badges, update cadences, documentation links, parameters provided, and scientific honesty notes.

### 9. Global "Book a Demo" Modal
* Accessible from every CTA button across the platform.
* Responsive modal with field-level regex validation, date/time pickers, role and purpose selectors, multiline reason helper, and realistic loading state (800ms).
* Clean confirmation card labeled as a **Demo Environment Submission** ready for enterprise backend dispatch.

---

## 🛠️ Tech Stack & Architecture

* **Frontend:** React 18 + TypeScript + Vite
* **Styling:** Tailwind CSS + Custom Aerospace Design System (`:root` CSS variables, glowing borders, custom scrollbars)
* **Typography:** `Space Grotesk` (Headings), `Inter` (Body & UI), `JetBrains Mono` (Telemetry & Coordinates)
* **3D Kinematics:** Three.js + `satellite.js` (SGP4/SDP4 General Perturbations)
* **Data Visualizations:** Recharts (Radar, Area, Bar, Pie, and Line charts wrapped in ResponsiveContainer)
* **Icons:** `lucide-react`
* **SEO & Metadata:** Semantic HTML5, Open Graph, Twitter Cards, JSON-LD Structured Data, `robots.txt`, and `sitemap.xml`.

---

## 💻 Quick Start & Running Locally

```bash
# Navigate to project folder
cd "c:\Users\vaibh\OneDrive\Desktop\Hackvibe\Astra"

# Install dependencies (already installed)
npm install

# Start development server
npm run dev

# Build production bundle
npm run build

# Preview production build
npm run preview
```

---

## 📜 Design Tokens

```css
:root {
  --bg-space-black: #030812;
  --bg-deep-navy: #071426;
  --bg-surface-elevated: #0C1E38;
  --border-subtle: rgba(137, 151, 170, 0.18);
  --border-active: rgba(0, 217, 255, 0.45);
  
  --accent-cyan: #00D9FF;
  --accent-satellite-blue: #287BFF;
  --accent-info-blue: #38BDF8;
  
  --text-primary: #F5F8FF;
  --text-muted: #8997AA;
  
  --status-success: #22C55E;
  --status-warning: #F59E0B;
  --status-danger: #EF4444;
}
```

---
*Developed by TEAM ROCKET for Astra 2026.*
