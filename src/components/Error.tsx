import { motion } from 'motion/react';
import { AlertTriangle, RefreshCw, Globe } from 'lucide-react';

interface ErrorProps {
  message: string | null;
  onRetry: () => void;
  onResetToDefault: () => void;
}

export default function Error({ message, onRetry, onResetToDefault }: ErrorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-md mx-auto my-12 bg-white/70 backdrop-blur-xl border border-slate-200 p-8 rounded-3xl shadow-2xl text-center text-slate-800"
      id="skycast-error"
    >
      <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-red-500/15 text-red-500 mb-6">
        <AlertTriangle className="w-8 h-8" />
      </div>

      <h3 className="text-2xl font-semibold mb-3 tracking-tight">Weather Retrival Fault</h3>
      <p className="text-slate-600 font-normal mb-6 leading-relaxed">
        {message || 'An unexpected error occurred while gathering localized weather metrics.'}
      </p>

      {/* Helpful context for users regarding the OpenWeather API key */}
      <div className="bg-slate-500/10 rounded-2xl p-4 text-left text-xs text-slate-500 mb-8 border border-slate-200/50 space-y-2 leading-relaxed">
        <p className="font-semibold text-slate-600">How to solve:</p>
        <ul className="list-disc pl-4 space-y-1">
          <li>Check spelling of the city (e.g. "New York", "London").</li>
          <li>Ensure internet connection is active.</li>
          <li>For real-time queries, check that your OpenWeather API key is set in <code className="bg-slate-100 px-1 py-0.5 rounded">.env</code>.</li>
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={onRetry}
          className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 px-5 py-3 rounded-2xl font-medium transition duration-200 shadow-sm"
        >
          <RefreshCw className="w-4 h-4 animate-spin-hover" />
          Retry Connection
        </button>
        <button
          onClick={onResetToDefault}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-5 py-3 rounded-2xl font-medium transition duration-200 shadow-md shadow-blue-500/20"
        >
          <Globe className="w-4 h-4" />
          Default City
        </button>
      </div>
    </motion.div>
  );
}
