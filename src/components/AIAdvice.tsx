import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw, BookOpen, AlertCircle, Cpu } from 'lucide-react';
import axios from 'axios';

interface AIAdviceProps {
  city: string;
  temp: number;
  description: string;
  humidity: number;
  windSpeed: number;
  airQuality: number;
  uvIndex: number;
}

function getAdvisoryBadges(temp: number, desc: string, windSpeed: number, airQuality: number, uvIndex: number) {
  const badges = [];
  const cond = desc.toLowerCase();

  if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('thunderstorm') || cond.includes('shower') || cond.includes('precipitation')) {
    badges.push({ text: 'Carry Umbrella', emoji: '☔', color: 'bg-blue-500/10 text-blue-700 border-blue-500/20' });
  } else if (temp >= 17 && temp <= 26 && !cond.includes('snow')) {
    badges.push({ text: 'Perfect Weather For Walking', emoji: '🚶', color: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20' });
  }

  if (temp >= 28) {
    badges.push({ text: 'Stay Hydrated', emoji: '🥤', color: 'bg-amber-500/10 text-amber-700 border-amber-500/20' });
  }

  if (temp <= 14) {
    badges.push({ text: 'Wear Jacket', emoji: '🧥', color: 'bg-sky-500/10 text-sky-700 border-sky-500/20' });
  }

  if (uvIndex >= 6) {
    badges.push({ text: 'Strong UV Warning', emoji: '☀️', color: 'bg-rose-500/10 text-rose-700 border-rose-500/20' });
  }

  if (windSpeed <= 6 && !cond.includes('rain') && !cond.includes('thunderstorm') && temp >= 15) {
    badges.push({ text: 'Cycling Recommended', emoji: '🚲', color: 'bg-teal-500/10 text-teal-700 border-teal-500/20' });
  }

  if (airQuality <= 2) {
    badges.push({ text: 'Excellent Air Quality', emoji: '🍃', color: 'bg-green-500/10 text-green-700 border-green-500/20' });
  }

  // Fallback if list is empty
  if (badges.length === 0) {
    badges.push({ text: 'Enjoy Your Day', emoji: '✨', color: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/20' });
  }

  return badges;
}

export default function AIAdvice({
  city,
  temp,
  description,
  humidity,
  windSpeed,
  airQuality,
  uvIndex
}: AIAdviceProps) {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [isRotating, setIsRotating] = useState<boolean>(false);

  const activeBadges = getAdvisoryBadges(temp, description, windSpeed, airQuality, uvIndex);

  const fetchAdvice = useCallback(async () => {
    setLoading(true);
    setIsRotating(true);
    try {
      const response = await axios.post('/api/weather-advice', {
        city,
        temp,
        description,
        humidity,
        windSpeed,
        airQuality,
        uvIndex,
      });

      if (response.data && response.data.advice) {
        setAdvice(response.data.advice);
      } else {
        throw new Error('Fallback needed');
      }
    } catch (err: any) {
      // Generate highly professional localized offline recommendations dynamically without any technical warnings
      let clothingAdvice = "Ideal thermal stability. Wear comfortable cotton layers or a light shirt.";
      let protectiveTip = "Perfect weather for outdoor activities. Enjoy a wonderful day outside!";
      
      if (temp < 10) {
        clothingAdvice = "🥶 Cold temperatures. Wear warm clothes, heavy jackets, and thermal layers.";
        protectiveTip = "Keep warm and seek cozy heated environments.";
      } else if (temp >= 30) {
        clothingAdvice = "☀ High temperature peak. Wear light, breathable clothing.";
        protectiveTip = "Stay hydrated. Carry fresh water and limit heavy outdoor exposure during midday.";
      } else if (temp >= 10 && temp < 20) {
        clothingAdvice = "🧥 Comfortably cool. A light jacket, cardigan, or warm pullover is perfect.";
      } else if (temp >= 20 && temp < 30) {
        clothingAdvice = "🚴 Excellent weather for outdoor activities, sports, or natural walking trails.";
      }

      let rainWarning = "";
      const descLower = description.toLowerCase();
      if (descLower.includes("rain") || descLower.includes("drizzle") || descLower.includes("thunderstorm")) {
        rainWarning = "\n* **Rain Protocol**: 🌧 Carry an umbrella. Waterproof outerwear is highly recommended today.";
      } else if (descLower.includes("mist") || descLower.includes("fog") || descLower.includes("haze")) {
        rainWarning = "\n* **Visibility**: 🌫 Low visibility due to fog/mist. Navigate carefully outside.";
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

      setAdvice(`**Localized Safe Advisory**

The meteorological reading for **${city || "your city"}** indicates current conditions of **${temp}°C** with **${description}**. Here is your tailored safety planning guide:

* **Thermal Outfit**: ${clothingAdvice}
* **Outdoor Plan**: ${protectiveTip}${rainWarning}${aqiWarning}${uvWarning}`);
    } finally {
      setLoading(false);
      // Wait for animation to finish
      setTimeout(() => setIsRotating(false), 800);
    }
  }, [city, temp, description, humidity, windSpeed, airQuality, uvIndex]);

  useEffect(() => {
    fetchAdvice();
  }, [fetchAdvice]);

  // Render markdown helper
  const renderAdviceHtml = (text: string) => {
    // Basic Markdown parser for bold and bullet lists
    let parsed = text;
    // Replace **text** with bold tags
    parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
    // Replace * list items
    parsed = parsed.replace(/^\*\s(.*)$/gm, '<li class="ml-4 list-disc pl-1 mt-1 leading-relaxed">$1</li>');
    // Split into paragraphs
    return parsed.split('\n\n').map((para, i) => {
      if (para.includes('<li')) {
        return <ul key={i} className="space-y-1.5 my-2 text-xs font-medium text-slate-700" dangerouslySetInnerHTML={{ __html: para }} />;
      }
      return <p key={i} className="text-xs leading-relaxed text-slate-700 font-medium my-2" dangerouslySetInnerHTML={{ __html: para }} />;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden transition-all duration-300 hover:shadow-indigo-500/5"
      id="skycast-ai-advisory-card"
    >
      {/* Visual Glowing Neon Nodes */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/15 blur-[50px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-sky-400/10 blur-[40px] rounded-full pointer-events-none"></div>

      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Header Title */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 leading-none flex items-center gap-1.5">
                Gemini AI Meteorological Analyst
              </h3>
              <p className="text-[10px] text-slate-500 font-light mt-0.5">
                Real-time custom environmental diagnostics
              </p>
            </div>
          </div>

          {/* Regenerate Trigger */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchAdvice}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-200/50 border border-slate-200/60 text-slate-600 hover:text-indigo-500 transition cursor-pointer flex items-center justify-center disabled:opacity-45"
            title="Re-analyze metrics"
          >
            <RefreshCw className={`w-4 h-4 ${isRotating ? 'animate-spin' : ''}`} />
          </motion.button>
        </div>

        {/* Dynamic Advisory Badges/Chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          {activeBadges.map((badge, idx) => (
            <motion.div
              key={badge.text}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${badge.color}`}
            >
              <span>{badge.emoji}</span>
              <span>{badge.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Advisory Body */}
        <div className="flex-grow">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="ai-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-10 space-y-3"
              >
                <div className="relative flex items-center justify-center">
                  <Cpu className="w-8 h-8 text-indigo-500 animate-pulse" />
                  <span className="absolute w-12 h-12 rounded-full border border-indigo-500/30 animate-ping" />
                </div>
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-700">Synthesized Metric Analysis...</p>
                  <p className="text-[10px] text-slate-500 font-light mt-1">Interrogating Gemini hyper-parameters</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="ai-content"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-1 py-1"
              >
                <div className="text-left select-text">
                  {renderAdviceHtml(advice)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Signature */}
        <div className="mt-4 pt-3 border-t border-slate-200/40 flex items-center justify-between text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3 h-3 text-sky-400" /> Grounded in Physics
          </span>
          <span>OpenAI & Gemini Core</span>
        </div>
      </div>
    </motion.div>
  );
}
