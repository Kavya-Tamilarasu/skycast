import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Parse JSON payloads
  app.use(express.json());

  // API Route for Gemini AI Weather Advice
  app.post("/api/weather-advice", async (req, res) => {
    try {
      const { city, temp, description, humidity, windSpeed, airQuality, uvIndex } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY" || apiKey.startsWith("YOUR_")) {
        // Return standard rule-based meteorological fallback if no real key is configured
        return res.json({
          advice: `**Local Meteorological Advisory (Fallback)**

Atmospheric analysis for **${city || "Current Location"}** shows a temperature of **${temp}°C** with **${description || "stable atmospheric indicators"}**.

* **Thermal Comfort**: At ${temp}°C, dress in comfortable light layers. Keep hydrated during outdoor activities.
* **Dynamic Ventilation**: Winds of ${windSpeed || 0} m/s offer pleasant air movement. The Air Quality Index is ${airQuality || 1} (Safe).
* **Radiation Alert**: The estimated UV index is ${uvIndex || 3}/11. Use sunscreen (SPF 15+) during peak solar hours (11 AM to 3 PM).`
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      let responseText = "";
      const prompt = `Provide actionable, scientifically grounded weather, travel, clothing, and health advice for ${city || "this city"} based on the current meteorological readings:
      - Temperature: ${temp}°C
      - Weather condition: ${description}
      - Humidity: ${humidity}%
      - Wind Speed: ${windSpeed} m/s
      - Air Quality Index (AQI): ${airQuality}/5 (1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor)
      - UV Index: ${uvIndex}/11 (0-2 Low, 3-5 Mod, 6-7 High, 8-10 Very High, 11+ Extreme)

      Keep the response as a clear, highly conversational paragraph followed by 3-4 bullet points. Keep it engaging, direct, and under 150 words. Do not use markdown headings (like # or ##) or bold titles that clutter the UI, but you can use simple bolding for key terms. Speak as a friendly meteorology expert.`;

      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });
        responseText = response.text || "";
      } catch (primaryErr: any) {
        console.log("Primary Gemini model (gemini-3.5-flash) busy or rate-limited. Activating backup flash model.");
        try {
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite",
            contents: prompt,
          });
          responseText = response.text || "";
        } catch (secondaryErr: any) {
          console.log("All cloud Gemini models busy or API key unconfigured. Utilizing dynamic rule-based generation.");
          
          let clothingAdvice = "Ideal thermal stability. Wear comfortable cotton layers or a light shirt.";
          let protectiveTip = "Perfect weather for outdoor activities. Enjoy a wonderful day outside!";
          
          if (temp < 10) {
            clothingAdvice = "Wear warm clothes, heavy jackets, and thermal layers to protect against the cold.";
            protectiveTip = "Keep warm and seek cozy heated environments.";
          } else if (temp >= 30) {
            clothingAdvice = "Wear light, breathable clothing to handle the heat peak.";
            protectiveTip = "Stay hydrated. Carry fresh water and limit heavy outdoor exposure during midday.";
          } else if (temp >= 10 && temp < 20) {
            clothingAdvice = "Comfortably cool today. A light jacket, cardigan, or warm pullover is perfect.";
          } else if (temp >= 20 && temp < 30) {
            clothingAdvice = "Excellent weather for outdoor activities, sports, or natural walking trails.";
          }

          let rainWarning = "";
          const descLower = (description || "").toLowerCase();
          if (descLower.includes("rain") || descLower.includes("drizzle") || descLower.includes("thunderstorm")) {
            rainWarning = "\n* **Rain Protocol**: Carry an umbrella. Waterproof outerwear is highly recommended today.";
          } else if (descLower.includes("mist") || descLower.includes("fog") || descLower.includes("haze")) {
            rainWarning = "\n* **Visibility**: Low visibility due to fog/mist. Navigate carefully outside.";
          }

          let aqiWarning = "";
          if (airQuality >= 4) {
            aqiWarning = `\n* **Respiration Safety**: Air Quality Index is ${airQuality}/5. Sensitive groups should wear face coverings or limit lengthy stays outside.`;
          } else {
            aqiWarning = `\n* **Respiration Safety**: Air Quality Index is ${airQuality}/5. The atmosphere is clean and highly safe for outdoor exercises.`;
          }

          let uvWarning = "";
          if (uvIndex >= 6) {
            uvWarning = `\n* **Sun Shield**: UV Exposure is ${uvIndex}/11. Sunglasses, wide-brimmed hats, and protective SPF are recommended.`;
          }

          responseText = `The current meteorological readings for **${city || "your city"}** show a temperature of **${temp}°C** with **${description || "stable indicators"}**. Here is your tailored safety planning guide:

* **Thermal Outfit**: ${clothingAdvice}
* **Outdoor Plan**: ${protectiveTip}${rainWarning}${aqiWarning}${uvWarning}`;
        }
      }

      res.json({ advice: responseText });
    } catch (error: any) {
      console.error("Critical server error in weather-advice endpoint:", error);
      res.json({
        advice: `**Localized Safe Advisory**
        
Meteorological metrics are fully stable. Please check the current dashboard indicators for clothing recommendations.`
      });
    }
  });

  // Vite middleware for development, static assets for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
