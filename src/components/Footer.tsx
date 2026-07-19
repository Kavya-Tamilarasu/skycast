import { isDemoMode } from '../services/weatherApi';
import { Cloud, Radio } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full mt-16 pb-8 text-center text-xs text-slate-500 font-normal" id="skycast-footer">
      <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
        <div className="flex items-center gap-2">
          <Cloud className="w-4 h-4 text-sky-400 animate-pulse" />
          <span className="font-semibold text-slate-800">SkyCast Weather</span>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-300">|</span>
          <div className="flex items-center gap-1.5 bg-slate-200/50 px-2.5 py-1 rounded-full border border-slate-200/50">
            <Radio className={`w-3.5 h-3.5 ${isDemoMode ? 'text-amber-500 animate-pulse' : 'text-emerald-500 animate-pulse'}`} />
            <span className="font-semibold text-[10px] tracking-wide uppercase text-slate-700">
              {isDemoMode ? 'Sandbox Simulator' : 'Live Satellites'}
            </span>
          </div>
          <span className="text-slate-300">|</span>
          <span>Precision Meteorological Dashboard</span>
        </div>
      </div>
    </footer>
  );
}
