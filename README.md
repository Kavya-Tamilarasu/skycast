# 🌤️ SkyCast – AI Powered Premium Weather Dashboard


<p align="center">
  <b>A modern AI-powered weather dashboard built with React, TypeScript, Vite, Express, Google Gemini AI, and OpenWeather API.</b>
</p>

---

## 📖 Overview

SkyCast is a modern weather intelligence platform that combines real-time meteorological data with Artificial Intelligence to provide accurate weather information, environmental insights, and personalized recommendations.

Unlike traditional weather applications, SkyCast not only displays current weather conditions but also analyzes atmospheric data to generate AI-powered weather advice, health precautions, travel suggestions, and outdoor activity recommendations.

The application features a premium glassmorphism interface inspired by Apple Weather, Windows 11 Fluent Design, and modern dashboard aesthetics.
## 🌐 Live Demo

https://skycast-pro.onrender.com
---

# ✨ Features

### 🌍 Real-Time Weather
- Search weather by city name
- Current temperature
- Feels like temperature
- Weather condition
- Humidity
- Wind speed & direction
- Atmospheric pressure
- Visibility
- Cloud coverage
- Sunrise & Sunset timings

---

### ⏰ Hourly Forecast
- 3-hour interval forecast
- Next 24 hours weather
- Smooth horizontal scrolling cards
- Rain probability
- Wind speed
- Dynamic weather icons
- Responsive design

---

### 📅 5-Day Weather Forecast
- Daily weather prediction
- High & Low temperatures
- Weather description
- Rain probability
- Dynamic weather icons
- Correct day calculation based on city timezone

---

### 🌫️ Air Quality Dashboard
Displays detailed atmospheric pollution levels:

- PM2.5
- PM10
- O₃ (Ozone)
- NO₂
- SO₂
- CO

Includes:

- AQI Status
- Health recommendations
- Safety indicators
- Pollution level visualization

---

### 🌞 UV Index
- Current UV Index
- Exposure level
- Outdoor safety guidance
- Skin protection recommendations

---

### 🌅 Solar Information
- Sunrise
- Sunset
- Day duration
- Solar visualization

---

### 🤖 AI Weather Advisor

Powered by **Google Gemini AI**

Generates personalized:

- Clothing suggestions
- Travel recommendations
- Outdoor activity advice
- Hydration reminders
- Heatwave alerts
- Rain precautions
- Health recommendations

If Gemini is unavailable, SkyCast automatically switches to a rule-based advisory system to ensure uninterrupted recommendations.

---

### ❤️ Favorite Cities
- Save favorite locations
- Quick access
- Local storage support

---

### 🔍 Smart Search
- Instant city search
- Fast weather retrieval
- Error handling
- Loading animations

---

### 🎨 Modern UI

Premium interface featuring:

- Glassmorphism design
- Animated weather cards
- Motion animations
- Smooth hover effects
- Responsive layouts
- Mobile-friendly interface
- Beautiful gradients
- Dynamic weather icons

---

# 🛠️ Tech Stack

## Frontend

- React 19
- TypeScript
- Vite 6
- Tailwind CSS v4
- Motion (Framer Motion)
- Lucide React
- Axios
- React Icons
- React Leaflet
- Recharts

---

## Backend

- Express.js
- Node.js
- TypeScript

---

## APIs

- OpenWeather API
- Google Gemini AI API

---

# 📂 Project Structure

```text
SkyCast
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AirQuality.tsx
│   │   ├── Error.tsx
│   │   ├── Favorites.tsx
│   │   ├── Footer.tsx
│   │   ├── Forecast.tsx
│   │   ├── HourlyForecast.tsx
│   │   ├── Loader.tsx
│   │   ├── Navbar.tsx
│   │   ├── SearchBar.tsx
│   │   ├── WeatherCard.tsx
│   │   ├── WeatherDetails.tsx
│   │   └── ...
│   │
│   ├── hooks/
│   │   └── useWeather.ts
│   │
│   ├── services/
│   │   └── weatherApi.ts
│   │
│   ├── utils/
│   │   ├── formatDate.ts
│   │   └── weatherIcons.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── server.ts
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

---

# ⚙️ Environment Variables

Create a `.env` file in the root directory.

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY

APP_URL=http://localhost:3000

VITE_OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY
```

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/Kavya-Tamilarasu/skycast.git
```

Go to project directory

```bash
cd skycast
```

Install dependencies

```bash
npm install
```

---

# ▶️ Run the Project

Start the development server

```bash
npm run dev
```

The application will be available at

```
http://localhost:3000
```

---

# 📦 Build

```bash
npm run build
```

---

# ✅ Type Check

```bash
npm run lint
```

---

# 🌐 APIs Used

### OpenWeather API

Provides:

- Current Weather
- 5 Day Forecast
- Air Pollution
- Geocoding

https://openweathermap.org/api

---

### Google Gemini AI

Provides:

- AI Weather Analysis
- Personalized Recommendations
- Weather Advice

https://ai.google.dev/

---

# 📱 Responsive Design

SkyCast is fully responsive and optimized for:

- Desktop
- Laptop
- Tablet
- Mobile

---

# 🎯 Future Enhancements

- Weather Radar Map
- Weather Alerts
- Multiple Language Support
- Voice Search
- Weather History
- Weather Widgets
- PWA Support
- Offline Mode
- Push Notifications
- Location Sharing
- Weather Comparison
- Severe Weather Tracking
- Monthly Forecast
- Weather News

---

# 📸 Screenshots

## Home Dashboard

![Home](./screenshots/home.png)

---

## Hourly Forecast

![Forecast](./screenshots/forecast.png)

---



## Timeline Dashboard

![Timeline](./screenshots/dailyly.png)
---


# 👨‍💻 Developer

**Kavya T**

- React Developer
- Full Stack Developer
- AI Enthusiast

---

# 📄 License

This project is licensed under the MIT License.

---

# ⭐ Support

If you found this project helpful, please consider giving it a ⭐ on GitHub.
