import { motion } from 'motion/react';
import { Activity, ShieldAlert, Wind } from 'lucide-react';

interface AirQualityProps {
  data: any;
}

/**
 * Maps the standard AQI index (1-5) to human labels and premium descriptions.
 */
function getAqiDetails(aqi: number) {
  switch (aqi) {
    case 1:
      return {
        label: 'Excellent (Good)',
        color: 'text-emerald-600 bg-emerald-500/15 border-emerald-300',
        text: 'Minimal impact. Atmospheric conditions are pristine. Ideal for intense outdoor exercises and natural ventilation.',
        barWidth: 'w-1/5 bg-emerald-500',
      };
    case 2:
      return {
        label: 'Fair (Acceptable)',
        color: 'text-teal-600 bg-teal-500/15 border-teal-300',
        text: 'Satisfactory quality. Minor concerns for hypersensitive individuals. General outdoor events are highly safe.',
        barWidth: 'w-2/5 bg-teal-500',
      };
    case 3:
      return {
        label: 'Moderate',
        color: 'text-amber-600 bg-amber-500/15 border-amber-300',
        text: 'Acceptable but moderate. Sensitive persons may experience slight irritation. Restrict lengthy outdoor stays.',
        barWidth: 'w-3/5 bg-amber-500',
      };
    case 4:
      return {
        label: 'Poor',
        color: 'text-orange-600 bg-orange-500/15 border-orange-300',
        text: 'Elevated particle density. Adverse health effects likely for children and respiratory patients. Stay indoors when possible.',
        barWidth: 'w-4/5 bg-orange-500',
      };
    case 5:
      return {
        label: 'Very Poor',
        color: 'text-rose-600 bg-rose-500/15 border-rose-300',
        text: 'Dangerous levels! Serious respiratory warning. Use air filters indoors, wear particulate respirators if going out.',
        barWidth: 'w-full bg-rose-500',
      };
    default:
      return {
        label: 'Unknown',
        color: 'text-slate-600 bg-slate-500/15 border-slate-300',
        text: 'Awaiting satellite sensor updates.',
        barWidth: 'w-0 bg-slate-500',
      };
  }
}

export default function AirQuality({ data }: AirQualityProps) {
  if (!data || !data.list || data.list.length === 0) {
    return null;
  }

  const { main, components } = data.list[0];
  const aqi = main.aqi || 1;
  const details = getAqiDetails(aqi);

  // Define pollutants in standard microgram/meter^3 units
  const pollutants = [
    { name: 'PM2.5', label: 'Fine Dust', value: components.pm2_5, threshold: 25, desc: 'Ultra-fine respiratory penetrants' },
    { name: 'PM10', label: 'Inhalable Dust', value: components.pm10, threshold: 50, desc: 'Coarse dust particles' },
    { name: 'O3', label: 'Ozone', value: components.o3, threshold: 100, desc: 'Surface-level gas pollutant' },
    { name: 'NO2', label: 'Nitrogen Dioxide', value: components.no2, threshold: 40, desc: 'Traffic & engine combustion gas' },
    { name: 'SO2', label: 'Sulfur Dioxide', value: components.so2, threshold: 80, desc: 'Industrial emissions gas' },
    { name: 'CO', label: 'Carbon Monoxide', value: (components.co / 1000).toFixed(1), threshold: 10, unit: 'mg/m³', desc: 'Incomplete fuel combustion gas' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 sm:p-8 rounded-3xl shadow-2xl relative overflow-hidden hover:shadow-sky-500/5"
      id="skycast-airquality-card"
    >
      {/* Decorative Neon Glow Spot */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-teal-400/10 blur-[80px] rounded-full pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Wind className="w-5 h-5 text-teal-500 animate-pulse" />
            <h3 className="text-lg font-bold tracking-tight text-slate-900">
              Atmospheric Air Quality (AQI)
            </h3>
          </div>
          <div className={`text-xs font-bold px-3 py-1.5 rounded-full border ${details.color} flex items-center gap-1`}>
            <Activity className="w-3.5 h-3.5" />
            {details.label}
          </div>
        </div>

        {/* AQI Spectral Gauge Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">
            <span>Good</span>
            <span>Fair</span>
            <span>Moderate</span>
            <span>Poor</span>
            <span>Hazardous</span>
          </div>
          <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden border border-slate-300/60 relative">
            <div className={`h-full ${details.barWidth} rounded-full transition-all duration-500`} />
          </div>
        </div>

        {/* Advisory Explanatory Text */}
        <p className="text-xs sm:text-sm text-slate-700 font-light mb-8 leading-relaxed">
          {details.text}
        </p>

        {/* Grid of particulate and gas pollutants */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {pollutants.map((item) => {
            const isElevated = Number(item.value) > item.threshold;
            const unit = item.unit || 'µg/m³';

            return (
              <div
                key={item.name}
                className="p-4 glass-card hover:border-slate-300/65 hover:bg-white/50 rounded-2xl flex flex-col justify-between shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold flex items-center gap-1">
                      {item.name}
                      {isElevated && (
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-500" title="Concentration Elevated" />
                      )}
                    </h4>
                    <span className="text-[10px] text-slate-500 font-light block truncate max-w-[100px]" title={item.desc}>
                      {item.label}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isElevated
                      ? 'bg-rose-500/15 text-rose-600 border border-rose-400/30'
                      : 'bg-emerald-500/15 text-emerald-600 border border-emerald-400/30'
                  }`}>
                    {isElevated ? 'Elevated' : 'Safe'}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-1 select-none">
                  <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                    {item.value}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

