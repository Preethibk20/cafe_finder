# Cafe Finder ☕
> **A Premium Google Maps Cafe Discovery App with Latency Caching & API Cost Diagnostics**

Cafe Finder is a high-end, responsive web application built using **Next.js**, **TypeScript**, and **CSS Variables** that interfaces with live **Google Maps** and **Google Places APIs**. 

Designed with a warm retro coffee aesthetic, the application provides coffee lovers, students, and remote workers with a hyper-focused platform to find their ideal workspaces, study hubs, or social spots. 

---

## 🚀 Key Engineering & Architecture Highlights (Resume-Ready)

To elevate this project beyond a standard mapping app, several advanced software engineering design patterns were implemented:

### 1. ⚡ Smart Client-Side API Caching
Google Places and Geocoding APIs charge per request. To minimize network latency and prevent redundant billing, a custom client-side caching layer was built:
* **Hashing Key Cache Map**: Caches Geocoding targets, boundary-based Places searches, and individual Place Details payloads.
* **Session Persistence**: Syncs cached results to `sessionStorage` to maintain fast response states across page refreshes.
* **0ms Latency**: Subsequent identical queries resolve instantly with **0ms latency**, improving user experience and eliminating API overhead.

### 2. 💰 Google API Cost & Traffic Tracker
An interactive **Developer Diagnostics Console** was integrated directly into the navbar toolbar. It acts as an inspector for recruiters and engineering managers, showing:
* **Live Latency Diagnostics**: Measures and compares live network API requests (typically ~450ms) against local caching lookups (0ms).
* **Cloud Cost Estimator**: Tracks requests made to the Geocoding API ($0.005/req), Places TextSearch ($0.032/req), and Places Details API ($0.017/req). Calculates the active cloud bill incurred vs. dollars saved via the caching layer.
* **Cache Inspector**: Displays active cache keys and objects in memory with a manual cache flush control.

### 3. 🎯 Personalized "Vibe Matcher" Engine
Unlike standard keyword searching, Cafe Finder implements a custom recommendation engine:
* **Mood Matching Quiz**: Evaluates the user's focus (Work, Socialize, Read, Pastries), preferred soundscape (Silent, Jazz hum, Active chatter), and stay duration.
* **Match Score Calculation**: Matches selections against tags, ratings, and open status, outputting a dynamic percentage score (e.g. `✨ 98% Match`).
* **Weighted Sorting**: Automatically re-orders search lists in real-time, floating the best-suited cafes to the top of the grid.

### 4. 🔀 Hybrid Local Database Integration
* **Merged Custom Pinnings**: Allows users to register and pin local custom cafes (like pop-up stands or home-roasters) that aren't listed on Google. The app calculates distance coordinates and blends custom entries seamlessly with live Google Places search results.
* **Interactive Reviews**: Allows submitting in-house reviews. These are saved in `localStorage`, merged with Google reviews, and dynamically update the cafe's average stars and rating counts locally in real time.

---

## 🛠️ Technology Stack
* **Framework**: Next.js 16 (App Router)
* **Library**: React 19 (Hooks: `useState`, `useEffect`, `useRef`)
* **Type Safety**: TypeScript
* **Styling**: Vanilla CSS (Variables, Flexbox/Grid, Keyframe Animations, Glassmorphism)
* **External APIs**: Google Maps JavaScript SDK, Google Places Library, Google Geocoding Services

---

## 💻 Getting Started

### 1. Prerequisites
You need a Google Maps API Key with the following APIs enabled in the **Google Cloud Console**:
1. **Maps JavaScript API**
2. **Places API**
3. **Geocoding API**

### 2. Environment Setup
Create a `.env.local` file in the root of the project:
```bash
# Google Maps API Credentials Configuration
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```
*(Alternatively, you can paste your API Key directly in the orange banner inside the app's UI to load it temporarily.)*

### 3. Install & Launch
Run the following commands in your terminal:
```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser to experience the application.
