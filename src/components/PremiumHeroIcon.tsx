import { motion } from 'motion/react';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, CloudDrizzle, SunDim, Moon, Sparkles } from 'lucide-react';

interface PremiumHeroIconProps {
  condition: string;
  isNight?: boolean;
  className?: string;
  size?: number;
}

export default function PremiumHeroIcon({ condition, isNight = false, className = '', size = 80 }: PremiumHeroIconProps) {
  const cond = condition.trim().toLowerCase();

  // Animations & Styles for different states
  if (isNight && (cond.includes('clear') || cond.includes('sky'))) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Glowing backdrop */}
        <div className="absolute inset-4 rounded-full bg-indigo-500/10 blur-xl animate-pulse" />
        
        {/* Twinkling stars */}
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-1 -right-1 text-amber-300"
        >
          <Sparkles className="w-5 h-5" />
        </motion.div>
        
        <motion.div
          animate={{ opacity: [1, 0.4, 1], scale: [1, 0.8, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-1 -left-1 text-slate-300"
        >
          <Sparkles className="w-4 h-4" />
        </motion.div>

        {/* Crescent Moon */}
        <motion.div
          animate={{ rotate: [-3, 3, -3], y: [-2, 2, -2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="text-indigo-900 drop-shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10"
        >
          <Moon style={{ width: size, height: size }} className="fill-indigo-900/40" />
        </motion.div>
      </div>
    );
  }

  if (cond.includes('thunderstorm')) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Storm cloud */}
        <motion.div
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-slate-700 drop-shadow-[0_8px_16px_rgba(15,23,42,0.15)] z-10"
        >
          <CloudLightning style={{ width: size, height: size }} className="fill-slate-600/30" />
        </motion.div>

        {/* Electric Bolt Glow */}
        <motion.div
          animate={{
            opacity: [0, 0.05, 0.9, 0, 0.8, 0.1, 0, 0, 0],
            scale: [0.9, 0.95, 1.1, 1, 1.05, 0.9, 0.9, 0.9, 0.9]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute text-yellow-400 pointer-events-none"
        >
          <div className="w-24 h-24 bg-yellow-400/20 rounded-full blur-2xl absolute" />
        </motion.div>
      </div>
    );
  }

  if (cond.includes('rain') || cond.includes('drizzle')) {
    const RainIcon = cond.includes('drizzle') ? CloudDrizzle : CloudRain;
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Glow */}
        <div className="absolute inset-4 rounded-full bg-sky-400/10 blur-xl" />
        
        {/* Cloud with rain */}
        <motion.div
          animate={{ y: [-2, 2, -2] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-sky-600 drop-shadow-[0_6px_12px_rgba(56,189,248,0.2)] z-10"
        >
          <RainIcon style={{ width: size, height: size }} className="fill-sky-100/35" />
        </motion.div>

        {/* Falling droplets */}
        <div className="absolute top-1/2 left-0 right-0 flex justify-around px-4 pointer-events-none">
          {[...Array(4)].map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ y: -5, opacity: 0 }}
              animate={{ y: [0, 24, 24], opacity: [0, 1, 0] }}
              transition={{
                duration: 1.2 + Math.random() * 0.4,
                repeat: Infinity,
                ease: 'linear',
                delay: idx * 0.3
              }}
              className="w-0.5 h-3 bg-sky-400 rounded-full"
            />
          ))}
        </div>
      </div>
    );
  }

  if (cond.includes('snow')) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        <div className="absolute inset-4 rounded-full bg-slate-100/15 blur-xl" />
        
        {/* Cloud */}
        <motion.div
          animate={{ y: [-2, 2, -2] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-slate-400 drop-shadow-[0_6px_12px_rgba(100,116,139,0.1)] z-10"
        >
          <CloudSnow style={{ width: size, height: size }} className="fill-white/40" />
        </motion.div>

        {/* Drifting Snowflakes */}
        <div className="absolute top-1/2 left-0 right-0 flex justify-around px-4 pointer-events-none">
          {[...Array(3)].map((_, idx) => (
            <motion.div
              key={idx}
              initial={{ y: -5, opacity: 0, rotate: 0 }}
              animate={{ y: [0, 20, 20], x: [0, idx % 2 === 0 ? 5 : -5, 0], opacity: [0, 0.8, 0], rotate: [0, 360] }}
              transition={{
                duration: 2 + Math.random() * 1.5,
                repeat: Infinity,
                ease: 'linear',
                delay: idx * 0.5
              }}
              className="w-1.5 h-1.5 bg-white rounded-full border border-sky-200"
            />
          ))}
        </div>
      </div>
    );
  }

  if (cond.includes('mist') || cond.includes('fog') || cond.includes('haze') || cond.includes('smoke')) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Dim sun behind fog */}
        <motion.div
          animate={{ scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-2 text-amber-500/40"
        >
          <SunDim style={{ width: size * 0.8, height: size * 0.8 }} />
        </motion.div>

        {/* Sliding fog lines */}
        <div className="absolute inset-0 flex flex-col justify-center gap-2 px-2 pointer-events-none z-10">
          <motion.div
            animate={{ x: [-15, 15, -15] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-[85%] bg-slate-300/40 blur-[1px] rounded-full mx-auto"
          />
          <motion.div
            animate={{ x: [15, -15, 15] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-[75%] bg-slate-200/50 blur-[1px] rounded-full mx-auto"
          />
          <motion.div
            animate={{ x: [-10, 10, -10] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-[90%] bg-slate-300/30 blur-[1.5px] rounded-full mx-auto"
          />
        </div>
      </div>
    );
  }

  if (cond.includes('clear')) {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
        {/* Radiant golden backdrop */}
        <motion.div
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-amber-400 blur-2xl"
        />

        {/* Slowly rotating sun */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="text-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.5)] z-10"
        >
          <Sun style={{ width: size, height: size }} className="fill-amber-400/20" />
        </motion.div>
      </div>
    );
  }

  // Clouds (default)
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size * 1.5, height: size * 1.5 }}>
      {/* Sun peeking out */}
      <motion.div
        animate={{ y: [-1, 1, -1], rotate: [0, 10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-0 right-1 text-amber-500/80"
      >
        <Sun style={{ width: size * 0.65, height: size * 0.65 }} />
      </motion.div>

      {/* Primary Cloud */}
      <motion.div
        animate={{ x: [-4, 4, -4], y: [-2, 2, -2] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="text-slate-400 drop-shadow-[0_6px_12px_rgba(148,163,184,0.15)] z-10 mt-2"
      >
        <Cloud style={{ width: size, height: size }} className="fill-white/50" />
      </motion.div>
    </div>
  );
}
