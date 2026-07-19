import { motion } from 'motion/react';
import { Sun } from 'lucide-react';

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center" id="skycast-loader">
      <div className="relative flex items-center justify-center">
        {/* Animated Ripple Circles */}
        <motion.div
          className="absolute w-24 h-24 border border-blue-400/30 rounded-full"
          animate={{ scale: [1, 2], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
        />
        <motion.div
          className="absolute w-24 h-24 border border-indigo-400/20 rounded-full"
          animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 0.5 }}
        />

        {/* Central Spinning Sun Icon */}
        <motion.div
          className="relative bg-gradient-to-tr from-amber-400 to-amber-200 p-5 rounded-full shadow-lg shadow-amber-500/20"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        >
          <Sun className="w-10 h-10 text-white" />
        </motion.div>
      </div>

      <motion.p
        className="mt-8 text-lg font-medium text-slate-700"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        Syncing atmospheric telemetry...
      </motion.p>
      <p className="text-sm text-slate-400 mt-2 font-light">
        Retrieving localized meteorological reports
      </p>
    </div>
  );
}
