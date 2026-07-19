import { Shield, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface UVIndexProps {
  lat: number;
  clouds: number;
  currentDt: number;
  sunrise: number;
  sunset: number;
}

// Estimates UV index based on geographic latitude, cloud cover, and solar altitude (noon distance)
function estimateUVIndex(lat: number, clouds: number, currentDt: number, sunrise: number, sunset: number): number {
  if (!currentDt || currentDt < sunrise || currentDt > sunset) {
    return 0; // Night time
  }

  const noon = (sunrise + sunset) / 2;
  const timeFromNoon = Math.abs(currentDt - noon);
  const halfDay = (sunset - sunrise) / 2;

  // Symmetrical curve peaking at solar noon
  const timeFactor = Math.max(0, Math.cos((timeFromNoon / halfDay) * (Math.PI / 2)));

  // Symmetrical latitude baseline (poles = 1, equator = 11)
  const absLat = Math.abs(lat);
  const latFactor = Math.max(1, 12 - (absLat / 8));

  // Cloud attenuation (clouds block up to 75% of UV depending on coverage)
  const cloudFactor = 1 - (clouds / 100) * 0.75;

  const estimated = latFactor * timeFactor * cloudFactor;
  return Math.min(12, Math.max(0, parseFloat(estimated.toFixed(1))));
}

export default function UVIndex({ lat, clouds, currentDt, sunrise, sunset }: UVIndexProps) {
  const uvValue = estimateUVIndex(lat, clouds, currentDt, sunrise, sunset);

  // Determine categories and recommendations
  const getUVCategory = (val: number) => {
    if (val <= 2.9) {
      return {
        level: 'Low',
        color: 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10',
        barColor: 'bg-emerald-500 shadow-emerald-500/50',
        tips: [
          'Safe for all skin types. Minimal sunburn hazard.',
          'No specific protective cover needed unless sensitive.',
          'Comfortable ambient conditions for walking.'
        ]
      };
    }
    if (val <= 5.9) {
      return {
        level: 'Moderate',
        color: 'text-amber-500 border-amber-500/20 bg-amber-500/10',
        barColor: 'bg-amber-500 shadow-amber-500/50',
        tips: [
          'Wear SPF 15+ sunscreen and UV sunglasses.',
          'Bring a sun hat if out for more than 45 mins.',
          'Seek shade around midday hours.'
        ]
      };
    }
    if (val <= 7.9) {
      return {
        level: 'High',
        color: 'text-orange-500 border-orange-500/20 bg-orange-500/10',
        barColor: 'bg-orange-500 shadow-orange-500/50',
        tips: [
          'SPF 30+ sunscreen is essential. Reapply every 2 hours.',
          'Cover up with thin long sleeve garments.',
          'Limit direct exposure between 11 AM and 3 PM.'
        ]
      };
    }
    if (val <= 10.9) {
      return {
        level: 'Very High',
        color: 'text-rose-500 border-rose-500/20 bg-rose-500/10',
        barColor: 'bg-rose-500 shadow-rose-500/50',
        tips: [
          'SPF 50+ sunscreen is strongly recommended.',
          'Avoid direct exposure. Stay under shades.',
          'Be aware of reflective surfaces like sand or concrete.'
        ]
      };
    }
    return {
      level: 'Extreme',
      color: 'text-purple-500 border-purple-500/20 bg-purple-500/10',
      barColor: 'bg-purple-500 shadow-purple-500/50',
      tips: [
        'DANGER: Sunburn can occur in under 10 minutes.',
        'Avoid outdoor exposure entirely if possible.',
        'Broad-brimmed hats, full clothing, and max SPF are mandatory.'
      ]
    };
  };

  const category = getUVCategory(uvValue);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-3xl shadow-2xl flex flex-col justify-between h-full relative overflow-hidden hover:shadow-sky-500/5"
      id="skycast-uv-card"
    >
      <div className="relative z-10 flex flex-col h-full justify-between">
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-sky-500" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 leading-none">
                  Solar UV Exposure
                </h3>
                <p className="text-[10px] text-slate-500 font-normal mt-0.5">
                  Ultraviolet radiation safety diagnostics
                </p>
              </div>
            </div>

            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${category.color}`}>
              {category.level}
            </span>
          </div>

          {/* Main UV Display */}
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-5xl font-extrabold tracking-tight text-slate-900 leading-none">
              {uvValue}
            </span>
            <span className="text-xs text-slate-500 font-medium">out of 11+</span>
          </div>

          {/* Progress slider bar indicator */}
          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden relative mb-5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (uvValue / 11) * 100)}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className={`h-full rounded-full shadow-lg ${category.barColor}`}
            />
          </div>
        </div>

        {/* Safety checklist */}
        <div className="mt-auto space-y-2.5 pt-4 border-t border-slate-200/40">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-sky-400" /> Protective Protocol
          </p>
          <ul className="space-y-1.5">
            {category.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-xs font-medium text-slate-700 leading-relaxed">
                <CheckCircle className="w-4 h-4 text-sky-500 mt-0.5 flex-shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}
