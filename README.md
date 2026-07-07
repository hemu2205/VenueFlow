# VenueFlow — FIFA World Cup 2026™ Smart Stadium Operations Platform

VenueFlow is a high-fidelity, production-ready, GenAI-enabled stadium operations and fan experience platform designed to optimize tournament management during the FIFA World Cup 2026™. The solution leverages Generative AI to improve fan wayfinding, accessibility, carbon-neutral transit guidance, multilingual assistance, and real-time operational decision support.

---

## 🚀 Key Features

*   **🧠 GenAI Multilingual Fan Assistant (AI Concierge)**: Ingests live stadium telemetry (attendance, restroom wait times, gate line congestion, transit delays, and sustainability metrics) and queries the Google Gemini 2.0 Flash API to generate helpful, context-grounded responses in the fan's native language.
*   **💬 Omnipresent Floating AI Assistant Widget**: A floating chat widget in the bottom right corner with a pulsing notification badge, enabling fans and operators to query the AI assistant from any tab or dashboard view.
*   **🎙️ Speech & Voice Accessibility (TTS / STT)**: Employs browser Web Speech APIs for speech recognition (voice typing) and speech synthesis (audio read-aloud) to support visually or motor-impaired fans.
*   **🗺️ Interactive SVG Stadium Map**: Plots real-time crowd density overlays, concession stalls, medical bays, restroom units, and entry gates. Calculates and draws glowing neon routes on the SVG canvas to direct users.
*   **📊 Live Concessions Wait Analytics**: Renders a dynamic bar chart feed in the Operations Command view showing live queue wait times with status-alert color scales (Green, Amber, Orange, Red) ticking on simulated beacon telemetry.
*   **⛑️ GenAI Incident Triage & Dispatcher (Command Copilot)**: Enables venue staff to log incidents. Gemini analyzes incident details to generate a 4-step dispatch checklist, dispatch responder units, and draft geofenced alert broadcasts.
*   **🚨 Emergency Evacuation Protocol**: Operates a one-click evacuation override that forces a pulsing modal overlay, routes mapping layouts to nearest egress exits, and alerts all active fan devices.

---

## 🛠️ Technology Stack

*   **Core Logic**: Vanilla HTML5, CSS3, JavaScript (ES6+ Module layout)
*   **AI Engine**: Google Gemini 2.0 Flash Client-Side API
*   **Real-time DB**: Firebase App Compat Client-Shell
*   **Simulation**: Custom telemetry generator (`crowd-engine.js`)
*   **Build/Dev Tool**: Vite dev server

---

## 📂 Project Structure

```
├── index.html               # PWA layout dashboard (Fan view, Ops Command, modals)
├── styles.css               # Dark-indigo neon theme design system
├── script.js                # UI interaction events, Web Speech I/O, path plotting
├── gemini-api.js            # Gemini 2.0 Flash client-side adapter with mock fallbacks
├── crowd-engine.js          # Core simulation layer producing attendee telemetry
├── firebase-config.js       # Firebase initialization configurations
├── package.json             # Dev server configs, dependencies
└── README.md                # This manual
```

---

## ⚙️ Getting Started & Local Setup

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v16+) installed.

### 2. Installation
Install the project dependencies (Vite):
```bash
npm install
```

### 3. Launch Development Server
Start the local Vite dev server:
```bash
npm run dev
```
Open **[http://localhost:3000/](http://localhost:3000/)** in your browser to interact with the dashboard.

### 4. Build for Production
Compile optimized static production files:
```bash
npm run build
```
Static assets will be generated inside the `/dist` directory, ready to be hosted on Vercel, Netlify, or AWS.

---

## 🧪 Running Automated Engine Tests

We have created an automated test script to verify routing math, node graphs, and telemetry states:
```bash
node test-venueflow.js
```
Expected output:
```
🔍 Running automated unit tests on Venueflow core engines...
✅ CrowdEngine loaded successfully.
🚗 Testing Routing from Gate G to Merchandise:
- Distance: 154m
- ETA: 4 min
- Accessibility: Accessible
✅ Routing engine test PASSED.
- Current North Concourse Density: 57%
✅ Density tracker wave test PASSED.
📊 Live Stadium Context keys: [ ... ]
✅ Stadium live telemetry summary PASSED.
🚀 All automated backend engine tests PASSED successfully.
```

---

## 🔒 Security, Compliance, & Privacy

1.  **PII Management**: The platform persists **zero personal identifiable information (PII)**. All session logs are tracked using anonymous temporary UUIDs.
2.  **API Key Management**: Gemini API Keys are stored locally in the browser's `localStorage` (via the gear icon in the header). They are never transmitted to outside servers other than Google's secure Generative Language endpoint.
3.  **Compliance Standard**: Built inline with **GDPR**, **PIPEDA**, and **WCAG 2.2 AA** touch target rules.
