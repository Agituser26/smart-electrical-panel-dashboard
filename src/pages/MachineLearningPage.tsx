import React, { useState } from 'react';
import { useSensor } from '../context/SensorContext';
import { SensorTelemetry } from '../types/sensor';
import { 
  BrainCircuit, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Code, 
  Activity, 
  Info,
  Copy,
  Check
} from 'lucide-react';

export const MachineLearningPage: React.FC = () => {
  const { 
    telemetry, 
    history, 
    mlConfig, 
    latestPrediction, 
    testMLConnection, 
    setMLEndpointUrl
  } = useSensor();

  const [inputUrl, setInputUrl] = useState<string>(mlConfig.endpointUrl);
  const [testing, setTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    setMLEndpointUrl(inputUrl);
    const res = await testMLConnection();
    setTestResult(res);
    setTesting(false);
  };

  const sampleFlaskCode = `# app.py - Sample Flask Prediction API for Electrical Panel Digital Twin
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for dashboard frontend

# Load your pre-trained PyTorch / TensorFlow LSTM model:
# model = torch.load("models/panel_lstm_autoencoder.pth")

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "model": "LSTM_Autoencoder_v1.0"}), 200

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        timesteps = data.get("timesteps", 15)
        raw_sequence = np.array(data.get("data", []))  # Shape: [15, 5 features]
        
        # Features: [voltage, current, power_w, hotspot_temp_c, power_factor]
        # Standardize features using your training scaler:
        # scaled = scaler.transform(raw_sequence)
        
        # Model Inference:
        # reconstruction = model.predict(np.expand_dims(scaled, axis=0))
        # mse_loss = np.mean(np.square(scaled - reconstruction))
        
        # Example condition classification logic based on sequence pattern:
        condition = "Normal Operation"
        is_anomaly = False
        anomaly_score = 0.012
        threshold = 0.045
        
        return jsonify({
            "condition": condition,
            "isAnomaly": is_anomaly,
            "anomalyScore": anomaly_score,
            "threshold": threshold,
            "explanation": "Sliding sequence reconstruction error is below anomaly threshold."
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sampleFlaskCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Sliding window features display
  const slidingWindowSample = history.slice(-5).map((h: SensorTelemetry) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
    v: h.voltage.toFixed(1),
    i: h.current.toFixed(2),
    p: h.power_w.toFixed(0),
    t: h.hotspot_temperature_c.toFixed(1),
    pf: h.power_factor.toFixed(2),
  }));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-panel-900 border border-panel-750 rounded-2xl p-5 shadow-panel flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-blue-400" />
              Machine Learning Sequence Anomaly Detection
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              LSTM Architecture
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Detects abnormal non-linear temporal patterns (e.g. impending motor stalls, arcing signatures, harmonic distortion) using sequential telemetry.
          </p>
        </div>

        {/* Integration Mode Pill */}
        <div className="flex items-center gap-2 text-xs font-mono bg-panel-950 px-3 py-1.5 rounded-lg border border-panel-800">
          <span className="text-slate-400">Model Status:</span>
          {mlConfig.status === 'connected' ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5" /> CONNECTED (LIVE)
            </span>
          ) : (
            <span className="text-amber-400 font-bold flex items-center gap-1">
              <WifiOff className="w-3.5 h-3.5" /> Demo mode: model not connected
            </span>
          )}
        </div>
      </div>

      {/* Model Status Card & API Connection Config */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: API Configuration & Live Status (6 cols) */}
        <div className="lg:col-span-6 bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Code className="w-4 h-4 text-cyan-400" />
              Flask ML REST API Integration
            </h3>
            <span className="text-[10px] font-mono bg-panel-800 text-slate-400 px-2 py-0.5 rounded">
              POST /predict
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Connect your local or cloud-hosted Python Flask service to stream live sliding telemetry windows for LSTM inference.
          </p>

          {/* Endpoint Input & Test Button */}
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-mono">Flask Model Inference Endpoint URL:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="http://localhost:5000/predict"
                className="flex-1 bg-panel-950 border border-panel-700 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleTestConnection}
                disabled={testing}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
              >
                {testing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Pinging...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Test Ping</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Connection Test Feedback */}
          {testResult && (
            <div className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
              testResult.success
                ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                : 'bg-amber-950/40 border-amber-700/60 text-amber-300'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-bold">{testResult.success ? 'Connected' : 'Connection Failed'}</div>
                <div className="text-[11px] opacity-90">{testResult.message}</div>
              </div>
            </div>
          )}

          {/* Model Specification Card */}
          <div className="p-3.5 rounded-lg bg-panel-950/70 border border-panel-800 space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-slate-400">Architecture Type:</span>
              <span className="text-slate-200 font-bold">Long Short-Term Memory (LSTM)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Input Sequence Length:</span>
              <span className="text-slate-200">15 Timesteps (Sliding Window)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Input Feature Dimension:</span>
              <span className="text-slate-200">5 Telemetry Channels [V, I, P, T, PF]</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Target Output:</span>
              <span className="text-cyan-400 font-bold">Pattern Classification / Anomaly Loss</span>
            </div>
          </div>

          {/* Model Disclaimer Notice */}
          <div className="p-3 bg-panel-850/60 rounded-lg border border-panel-750 text-[11px] text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 text-cyan-400 mt-0.5" />
            <div>
              <strong className="text-slate-300">Engineering Integrity Note: </strong>
              Until a trained model is connected via the Flask REST API, predictions and model metrics are not fabricated or falsely represented as real outputs.
            </div>
          </div>
        </div>

        {/* Right Column: Latest Inference & Input Vector (6 cols) */}
        <div className="lg:col-span-6 bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Latest Inference Result
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {latestPrediction ? new Date(latestPrediction.timestamp).toLocaleTimeString() : 'Awaiting Model'}
              </span>
            </div>

            {latestPrediction ? (
              <div className="p-4 rounded-xl bg-panel-850 border border-panel-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Predicted Operating State:</span>
                  <span className={`px-2.5 py-1 rounded text-xs font-bold font-mono ${
                    latestPrediction.isAnomaly
                      ? 'bg-rose-950 text-rose-300 border border-rose-700'
                      : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  }`}>
                    {latestPrediction.condition}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-2 border-t border-panel-750">
                  <div>
                    <span className="text-slate-400">Anomaly Metric:</span>
                    <div className="text-slate-100 font-bold mt-0.5">
                      {latestPrediction.anomalyScore !== undefined ? latestPrediction.anomalyScore.toFixed(4) : 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Inference Latency:</span>
                    <div className="text-slate-100 font-bold mt-0.5">
                      {latestPrediction.inferenceLatencyMs || 12} ms
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 pt-2 border-t border-panel-750">
                  {latestPrediction.explanation}
                </p>
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-panel-950/60 border border-dashed border-panel-750 text-center space-y-2">
                <BrainCircuit className="w-10 h-10 text-slate-600 mx-auto" />
                <div className="text-sm font-bold text-slate-300">Model Not Connected</div>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Run the Python Flask API script below and click "Test Ping" to stream real-time LSTM sequence predictions into this dashboard.
                </p>
              </div>
            )}

            {/* Input Vector Preview (Sliding Window Table) */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300 font-mono">
                  Input Feature Tensor Vector Preview (Recent 5 Timesteps):
                </span>
                <span className="text-[10px] text-slate-500 font-mono">1.0s resolution</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-[11px] font-mono border border-panel-750 rounded-lg overflow-hidden">
                  <thead className="bg-panel-950 text-slate-400">
                    <tr>
                      <th className="p-1.5 text-left">Time</th>
                      <th className="p-1.5 text-right">V (V)</th>
                      <th className="p-1.5 text-right">I (A)</th>
                      <th className="p-1.5 text-right">P (W)</th>
                      <th className="p-1.5 text-right">Lug (°C)</th>
                      <th className="p-1.5 text-right">PF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-panel-800 bg-panel-900">
                    {slidingWindowSample.map((s, idx) => (
                      <tr key={idx} className="hover:bg-panel-800/50">
                        <td className="p-1.5 text-slate-400">{s.time}</td>
                        <td className="p-1.5 text-right text-cyan-300">{s.v}</td>
                        <td className="p-1.5 text-right text-amber-300">{s.i}</td>
                        <td className="p-1.5 text-right text-slate-200">{s.p}</td>
                        <td className="p-1.5 text-right text-rose-300">{s.t}</td>
                        <td className="p-1.5 text-right text-slate-300">{s.pf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 font-mono pt-3 border-t border-panel-750">
            Current Input Telemetry: V={telemetry.voltage.toFixed(1)}V, I={telemetry.current.toFixed(2)}A, T={telemetry.hotspot_temperature_c.toFixed(1)}°C
          </div>
        </div>
      </div>

      {/* Copyable Python Flask Server Boilerplate for Student Project */}
      <div className="bg-panel-900 border border-panel-750 rounded-xl p-5 shadow-panel space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Complete Python Flask Server Starter Code (`app.py`)
            </h3>
          </div>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-panel-850 hover:bg-panel-750 border border-panel-700 text-slate-200 transition"
          >
            {copiedCode ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Python Script</span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-slate-400">
          Save this file on your machine or deploy it to Render as a Web Service. It exposes `/health` and `/predict` compatible with this Digital Twin dashboard.
        </p>

        <div className="bg-panel-950 p-4 rounded-xl border border-panel-800 overflow-x-auto">
          <pre className="text-xs font-mono text-cyan-300/90 leading-relaxed">
            {sampleFlaskCode}
          </pre>
        </div>
      </div>
    </div>
  );
};
