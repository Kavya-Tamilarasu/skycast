import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, X, History, Mic, MicOff } from 'lucide-react';
import { getCitySuggestions } from '../services/weatherApi';

interface SearchBarProps {
  onSearch: (city: string) => void;
  searchHistory: string[];
  onRemoveHistoryItem: (city: string) => void;
  onClearHistory: () => void;
}

export default function SearchBar({
  onSearch,
  searchHistory,
  onRemoveHistoryItem,
  onClearHistory,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Web Speech API configuration
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        speakText('Listening for city...');
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          const cleaned = transcript.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "").trim();
          setQuery(cleaned);
          speakText(`Searching for ${cleaned}`);
          onSearch(cleaned);
        }
      };

      rec.onerror = (err: any) => {
        console.error('Speech recognition error:', err);
        setIsListening(false);
        speakText('Speech recognition failed. Please try again.');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [onSearch]);

  const handleVoiceSearch = () => {
    if (!recognitionRef.current) {
      alert('Voice recognition is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Fetch suggestions with a slight debounce
  useEffect(() => {
    const fetchSuggestions = async () => {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const data = await getCitySuggestions(trimmedQuery);
        setSuggestions(data);
      } catch (err) {
        console.error('Failed to get suggestions', err);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Close suggestions on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  };

  const handleSuggestionClick = (cityName: string) => {
    setQuery('');
    onSearch(cityName);
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleHistoryClick = (cityName: string) => {
    setQuery('');
    onSearch(cityName);
    setShowDropdown(false);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto z-40" ref={dropdownRef} id="skycast-search-bar">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          {/* Leading Search Icon */}
          <div className="absolute left-4 pointer-events-none">
            <Search className="w-5 h-5 text-sky-500" />
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search city coordinates (e.g. New York, Tokyo, Sydney)..."
            className="w-full pl-12 pr-28 py-3.5 glass-card rounded-2xl text-base focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500/50 transition-all duration-300 shadow-xl shadow-slate-100"
          />

          {/* Input Controls */}
          <div className="absolute right-3 flex items-center gap-1.5">
            {/* Voice Search Trigger Button */}
            <motion.button
              type="button"
              onClick={handleVoiceSearch}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`p-2 rounded-xl transition-all duration-300 flex items-center justify-center cursor-pointer ${
                isListening
                  ? 'bg-red-500/20 text-red-500 border border-red-500/30 animate-pulse ring-2 ring-red-500/20'
                  : 'bg-slate-200/50 border border-slate-200/60 text-slate-500 hover:text-sky-500 hover:bg-slate-200/80'
              }`}
              title={isListening ? 'Listening (Click to stop)' : 'Voice Search (Click to speak)'}
            >
              {isListening ? (
                <Mic className="w-4 h-4 text-red-500" />
              ) : (
                <MicOff className="w-4 h-4" />
              )}
            </motion.button>

            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="p-1 text-slate-400 hover:text-slate-900 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Search Trigger Button */}
            <motion.button
              type="submit"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-tr from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition duration-150 shadow-lg shadow-sky-500/20"
            >
              Analyze
            </motion.button>
          </div>
        </div>
      </form>

      {/* Suggestions and History Dropdown Panel */}
      <AnimatePresence>
        {showDropdown && (query.trim().length >= 2 || searchHistory.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-16 left-0 right-0 glass-card bg-white rounded-3xl shadow-2xl overflow-hidden z-50"
          >
            {/* Live Recommendations */}
            {suggestions.length > 0 && (
              <div className="p-3">
                <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 px-3 py-1.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-sky-500" /> Matches Found
                </p>
                <ul className="space-y-0.5">
                  {suggestions.map((item, idx) => (
                    <li key={`${item.lat}-${item.lon}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => handleSuggestionClick(item.name)}
                        className="w-full text-left px-4 py-2.5 hover:bg-slate-100 rounded-2xl transition duration-150 flex items-center justify-between text-sm text-slate-800"
                      >
                        <span className="font-semibold text-slate-800">
                          {item.name}
                          {item.state ? `, ${item.state}` : ''}
                        </span>
                        <span className="text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                          {item.country}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions Divider */}
            {suggestions.length > 0 && searchHistory.length > 0 && (
              <div className="border-t border-slate-100" />
            )}

            {/* Search History */}
            {searchHistory.length > 0 && (
              <div className="p-3">
                <div className="flex items-center justify-between px-3 py-1.5 mb-1">
                  <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 flex items-center gap-1">
                    <History className="w-3 h-3 text-sky-500" /> Recent Coordinates
                  </p>
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-[10px] text-sky-500 hover:text-sky-600 font-semibold uppercase hover:underline transition"
                  >
                    Clear All
                  </button>
                </div>
                <ul className="space-y-0.5 max-h-52 overflow-y-auto scrollbar-thin">
                  {searchHistory.map((item, idx) => (
                    <li key={`${item}-${idx}`} className="group flex items-center justify-between hover:bg-slate-100 rounded-2xl transition duration-150">
                      <button
                        type="button"
                        onClick={() => handleHistoryClick(item)}
                        className="flex-1 text-left px-4 py-2.5 text-sm font-medium text-slate-800"
                      >
                        {item}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveHistoryItem(item)}
                        className="p-1 mr-3 text-slate-400 hover:text-rose-600 rounded-full hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition duration-150"
                        title="Remove from history"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
