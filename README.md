# 🌍 Country Explorer
### InternSpark Internship — Project 3

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![REST API](https://img.shields.io/badge/REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)

---

## 📌 Project Overview

An interactive Country Explorer application that fetches real-time data for all ~250 countries from the REST Countries API. Features live search, region filtering, sorting, favourites, and a detailed modal for each country. Demonstrates real-world API integration with professional error handling and loading states.

**Live Demo:** [https://ahtishamali17.github.io/country-explorer](https://ahtishamali17.github.io/country-explorer)
**GitHub Repo:** [https://github.com/ahtishamali17/country-explorer](https://github.com/ahtishamali17/country-explorer)
**API Source:** [https://restcountries.com](https://restcountries.com)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🌐 Live API Data | Fetches real data for ~250 countries on page load |
| 🔍 Live Search | Instant filtering as you type country names |
| 🗺️ Region Filter | Filter by Africa, Americas, Asia, Europe, Oceania |
| 🔃 Sort | By name A-Z/Z-A or population high/low |
| 🃏 Country Cards | Flag, region badge, population, capital, subregion |
| 🔍 Detail Modal | Full info: languages, currencies, borders, timezones |
| ❤️ Favourites | Save favourite countries (persisted to Local Storage) |
| 🔗 Border Navigation | Click a border tag in modal to view that country |
| ⏳ Loading Spinner | Animated spinner while API request is in progress |
| ❌ Error Handling | User-friendly error message + Retry button if fetch fails |
| 📱 Responsive | Fluid grid from 1 column (mobile) to 5 columns (desktop) |
| ⬆️ Back to Top | Smooth scroll after browsing many countries |
| ⌨️ Keyboard | "/" key focuses search, Escape closes modal |

---

## 🗂️ Folder Structure

```
country-explorer/
│
├── index.html      ← App markup with all UI sections
├── style.css       ← Dark theme, responsive grid, animations
├── app.js          ← Fetch API, filtering, rendering (fully commented)
└── README.md       ← This file
```

---

## 🛠️ Technologies Used

- **HTML5** — Semantic structure
- **CSS3** — CSS Grid (`auto-fill` + `minmax`), dark theme, animations
- **Bootstrap Icons** — Icon library
- **Vanilla JavaScript** — Fetch API, async/await, DOM manipulation
- **REST Countries API v3.1** — Free public API for country data
- **Web Storage API** — localStorage for favourites persistence

---

## 🚀 How to Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/country-explorer.git

# 2. Open in VS Code
cd country-explorer
code .

# 3. Right-click index.html → "Open with Live Server"
```

> ⚠️ **Note:** This app requires an internet connection because it fetches live data from the REST Countries API. It will not work offline.

---

## 🔌 API Integration Details

### Endpoint Used
```
GET https://restcountries.com/v3.1/all?fields=name,flags,population,region,subregion,capital,languages,borders,currencies,area,timezones,continents,cca3
```

### Sample Response (one country)
```json
{
  "name": {
    "common": "Pakistan",
    "official": "Islamic Republic of Pakistan",
    "nativeName": { "urd": { "common": "پاکستان" } }
  },
  "cca3": "PAK",
  "capital": ["Islamabad"],
  "region": "Asia",
  "subregion": "Southern Asia",
  "population": 220892340,
  "area": 881912.0,
  "flags": {
    "svg": "https://flagcdn.com/pk.svg",
    "alt": "The flag of Pakistan..."
  },
  "languages": { "urd": "Urdu", "eng": "English" },
  "currencies": { "PKR": { "name": "Pakistani rupee", "symbol": "₨" } },
  "borders": ["AFG", "CHN", "IND", "IRN"],
  "timezones": ["UTC+05:00"]
}
```

---

## 🧠 Fetch API — How It Works

```javascript
// The complete fetch flow:

async function fetchCountries() {
  try {
    // 1. Send HTTP GET request — returns a Promise
    const response = await fetch('https://restcountries.com/v3.1/all');

    // 2. Check HTTP status (200 = OK, 404 = Not Found, 500 = Server Error)
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // 3. Parse JSON body — also returns a Promise
    const data = await response.json();

    // 4. data is now a JavaScript array of ~250 country objects
    allCountries = data;

  } catch (error) {
    // 5. Any failure (network down, 404, JSON error) lands here
    showError(error.message);
  }
}
```

---

## 📊 Filter Pipeline

```
allCountries (250)
    ↓
  Filter by region  (e.g. Asia → ~50)
    ↓
  Filter by search  (e.g. "pak" → Pakistan)
    ↓
  Filter by favs    (if toggle active)
    ↓
  Sort              (name A-Z / pop desc / etc.)
    ↓
  renderCards()     → DOM update
```

---

## 🌐 Deployment — GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit: Country Explorer with REST API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/country-explorer.git
git push -u origin main
# Settings → Pages → main → Save → live in 2-3 minutes
```

---

## 📋 Internship Submission Checklist

- [x] Fetch all countries from REST Countries API
- [x] Display country cards with flag, name, population, capital
- [x] Live search functionality
- [x] Region filter dropdown
- [x] Sort by name and population
- [x] Loading spinner during fetch
- [x] Error state with retry button
- [x] Detail modal with full country info
- [x] Favourites system with Local Storage
- [x] Border country navigation in modal
- [x] Responsive grid layout
- [x] Back to top button
- [x] Keyboard shortcuts
- [x] Deployed on GitHub Pages

---

## 👨‍💻 Author

**Ahtisham Ali**
- GitHub: [@ahtishamali17](https://github.com/ahtishamali17)
- Email: theali0017@email.com

---

*Built with ❤️ as part of InternSpark Web Development Internship*
