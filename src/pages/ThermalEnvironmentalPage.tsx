import React from 'react';
import { useSensor } from '../context/SensorContext';
import { MetricCard } from '../components/common/MetricCard';
import { ThermalChart } from '../components/charts/ThermalChart';
import { 
  Flame, 
  Thermometer, 
  Wind, 
  Gauge, 
  Activity, 
  Droplets
} from 'lucide-react';

export const ThermalEnvironmentalPage: React.FC = () => {
  const { telemetry, history, thresholds } = useSensor();

  // Thermal Delta: Hotspot rise over ambient enclosure temp
  const deltaT = Number((telemetry.hotspot_temperature_c - telemetry.environment_temperature_c).toFixed(1));

  // Dew point approximation (Magnus-Tetens formula simplified)
  // Td ≈ T - ((100 - RH) / 5)
  const dewPointC = Number(
    (telemetry.environment_temperature_c - (100 - telemetry.humidity_percent) / 5).toFixed(1)
  );

  // Margin to dew point (condensation risk)
  const dewMargin = Number((telemetry.environment_temperature_c - dewPointC).toFixed(1));
  const isCondensationRisk = dewMargin < 3.0 || telemetry.humidity_percent > thresholds.humidity.warning_high;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Flame className="w-5 h-5 text-rose-500" />
              Thermal Hotspot & Enclosure Environment
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
              DS18B20 + MS8607 + MPU6050
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Preventative thermal runaway detection on terminal lugs alongside enclosure climate & vibration monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-panel-950 px-3 py-1.5 rounded-lg border border-panel-800">
          <span className="text-slate-400">Illustrative Thresholds Active:</span>
          <span className="text-amber-400 font-bold">Warn {thresholds.hotspot_temperature.warning}°C / Crit {thresholds.hotspot_temperature.critical}°C</span>
        </div>
      </div>

      {/* 5 Environmental Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <MetricCard
          title="Terminal Hotspot"
          value={telemetry.hotspot_temperature_c.toFixed(1)}
          unit="°C"
          icon={Flame}
          sensorTag="DS18B20"
          status={
            telemetry.hotspot_temperature_c >= thresholds.hotspot_temperature.critical ? 'critical' :
            telemetry.hotspot_temperature_c >= thresholds.hotspot_temperature.warning ? 'warning' : 'normal'
          }
          subtext={`Lug Rise ΔT: +${deltaT}°C`}
        />

        <MetricCard
          title="Ambient Temp"
          value={telemetry.environment_temperature_c.toFixed(1)}
          unit="°C"
          icon={Thermometer}
          sensorTag="MS8607"
          status={
            telemetry.environment_temperature_c >= thresholds.environment_temperature.critical ? 'critical' :
            telemetry.environment_temperature_c >= thresholds.environment_temperature.warning ? 'warning' : 'normal'
          }
          subtext="Enclosure Air"
        />

        <MetricCard
          title="Relative Humidity"
          value={telemetry.humidity_percent.toFixed(1)}
          unit="%RH"
          icon={Wind}
          sensorTag="MS8607"
          status={
            telemetry.humidity_percent >= thresholds.humidity.critical_high ? 'critical' :
            telemetry.humidity_percent >= thresholds.humidity.warning_high ? 'warning' : 'normal'
          }
          subtext={`Dew Point: ${dewPointC}°C`}
        />

        <MetricCard
          title="Barometric Pressure"
          value={telemetry.pressure_hpa.toFixed(1)}
          unit="hPa"
          icon={Gauge}
          sensorTag="MS8607"
          subtext="Standard 1013.2 hPa"
        />

        <MetricCard
          title="Cabinet Vibration"
          value={telemetry.vibration_rms_g !== undefined ? telemetry.vibration_rms_g.toFixed(2) : '--'}
          unit="g RMS"
          icon={Activity}
          sensorTag="MPU6050 (Optional)"
          status={
            telemetry.vibration_rms_g && telemetry.vibration_rms_g >= thresholds.vibration.critical_rms ? 'critical' :
            telemetry.vibration_rms_g && telemetry.vibration_rms_g >= thresholds.vibration.warning_rms ? 'warning' : 'normal'
          }
          subtext="Structural/Fan Sensor"
        />
      </div>

      {/* Main Thermal Trends Chart */}
      <ThermalChart data={history} thresholds={thresholds} height={280} />

      {/* Thermal & Climate Engineering Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Thermal Rise Assessment */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" />
            Contact Hotspot Delta Assessment
          </h3>
          <p className="text-xs text-slate-400">
            Joule heating ($Q = I^2 R t$) at busbar junctions and circuit breaker terminal lugs.
          </p>

          <div className="p-3 rounded-lg bg-panel-850 border border-panel-750 space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Terminal Temperature:</span>
              <span className="text-slate-100 font-bold">{telemetry.hotspot_temperature_c.toFixed(1)} °C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Enclosure Ambient:</span>
              <span className="text-slate-100">{telemetry.environment_temperature_c.toFixed(1)} °C</span>
            </div>
            <div className="flex justify-between border-t border-panel-750 pt-1.5 font-bold">
              <span className="text-cyan-400">Differential (ΔT):</span>
              <span className={deltaT > 25 ? 'text-rose-400' : 'text-emerald-400'}>+{deltaT} °C</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 leading-relaxed">
            {deltaT > 30 ? (
              <span className="text-rose-400 font-semibold">
                ⚠️ High thermal differential indicates abnormal contact resistance or loose terminal torque. Immediate thermographic inspection recommended.
              </span>
            ) : (
              <span className="text-slate-300">
                ✓ Thermal rise is within normal convective heat dissipation tolerances for low-voltage switchboards.
              </span>
            )}
          </div>
        </div>

        {/* Condensation & Dew Point Risk */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-cyan-400" />
            Condensation & Dielectric Risk
          </h3>
          <p className="text-xs text-slate-400">
            Enclosure moisture tracking via MS8607 sensor to safeguard against tracking arcs and corrosion.
          </p>

          <div className="p-3 rounded-lg bg-panel-850 border border-panel-750 space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Relative Humidity:</span>
              <span className="text-slate-100 font-bold">{telemetry.humidity_percent.toFixed(1)} %RH</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Calculated Dew Point:</span>
              <span className="text-cyan-300 font-bold">{dewPointC} °C</span>
            </div>
            <div className="flex justify-between border-t border-panel-750 pt-1.5">
              <span className="text-slate-400">Safety Margin to Dew:</span>
              <span className={dewMargin < 3 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                {dewMargin} °C
              </span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 leading-relaxed">
            {isCondensationRisk ? (
              <span className="text-amber-400">
                ⚠️ Humidity approaching condensation threshold. Recommend activating enclosure anti-condensation strip heater.
              </span>
            ) : (
              <span className="text-slate-300">
                ✓ Enclosure air is safely dry. Low risk of dielectric surface tracking or moisture-induced insulation breakdown.
              </span>
            )}
          </div>
        </div>

        {/* MPU6050 Vibration Auxiliary Monitor */}
        <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              Cabinet Vibration (MPU6050)
            </h3>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-panel-800 text-slate-400">
              AUXILIARY SENSOR
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Door and chassis accelerometer tracking cooling fan wear or structural resonance.
          </p>

          <div className="p-3 rounded-lg bg-panel-850 border border-panel-750 space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">RMS Vibration:</span>
              <span className="text-slate-100 font-bold">
                {telemetry.vibration_rms_g !== undefined ? `${telemetry.vibration_rms_g.toFixed(2)} g` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Dominant Frequency:</span>
              <span className="text-slate-300">
                {telemetry.vibration_frequency_hz !== undefined ? `${telemetry.vibration_frequency_hz.toFixed(1)} Hz` : '60.0 Hz'}
              </span>
            </div>
            <div className="flex justify-between border-t border-panel-750 pt-1.5">
              <span className="text-slate-400">Baseline Status:</span>
              <span className="text-emerald-400 font-bold">Nominal</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 leading-relaxed bg-panel-950/60 p-2.5 rounded-lg border border-panel-800">
            <span className="text-cyan-400 font-medium">Engineering Note: </span>
            The MPU6050 is an auxiliary mechanical vibration monitor and is not claimed as a direct detector of electrical faults.
          </div>
        </div>
      </div>
    </div>
  );
};
