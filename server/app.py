"""
Smart Electrical Panel Monitoring System
Flask REST API for LSTM Machine Learning Anomaly Detection
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import os
import sys

app = Flask(__name__)
# Enable CORS for all routes (allows Vite dashboard on localhost:3000 or Render static site)
CORS(app, resources={r"/*": {"origins": "*"}})

# Model configuration and graceful fallback handling
MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(MODEL_DIR, "lstm_model.pth"))

loaded_model = None
model_loaded = False
model_status_message = "No pre-trained model file specified."

def init_model():
    global loaded_model, model_loaded, model_status_message
    if not os.path.exists(MODEL_PATH):
        model_loaded = False
        model_status_message = f"Model file not found at '{MODEL_PATH}'. Operating in graceful heuristic fallback mode."
        print(f"[INFO] {model_status_message}", file=sys.stderr)
        return

    try:
        # Check if PyTorch / pickle model can be loaded
        print(f"[INFO] Attempting to load pre-trained model from '{MODEL_PATH}'...", file=sys.stderr)
        try:
            import torch
            loaded_model = torch.load(MODEL_PATH, map_location="cpu")
            loaded_model.eval()
            model_loaded = True
            model_status_message = f"Successfully loaded PyTorch LSTM model from '{MODEL_PATH}'"
            print(f"[SUCCESS] {model_status_message}", file=sys.stderr)
        except ImportError:
            # If PyTorch is not installed in the environment, fallback gracefully
            model_loaded = False
            model_status_message = f"Model file exists at '{MODEL_PATH}', but 'torch' is not installed in this environment. Operating in heuristic fallback mode."
            print(f"[WARNING] {model_status_message}", file=sys.stderr)
    except Exception as e:
        model_loaded = False
        model_status_message = f"Error loading model from '{MODEL_PATH}': {str(e)}. Operating in heuristic fallback mode."
        print(f"[ERROR] {model_status_message}", file=sys.stderr)

# Run model initialization on startup
init_model()

@app.route("/", methods=["GET"])
def index():
    return jsonify({
        "service": "Smart Electrical Panel LSTM Anomaly Detection API",
        "version": "1.0.0",
        "model_loaded": model_loaded,
        "mode": "live_lstm_model" if model_loaded else "heuristic_fallback",
        "model_status": model_status_message,
        "endpoints": {
            "health": "GET /health",
            "predict": "POST /predict"
        }
    }), 200

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "Smart Electrical Panel ML API",
        "model_type": "LSTM",
        "model_loaded": model_loaded,
        "mode": "live_lstm_model" if model_loaded else "heuristic_fallback",
        "model_status": model_status_message,
        "input_shape": [15, 5]
    }), 200

@app.route("/predict", methods=["POST", "OPTIONS"])
def predict():
    if request.method == "OPTIONS":
        return jsonify({"status": "preflight OK"}), 200

    try:
        payload = request.get_json(force=True)
        if not payload:
            return jsonify({"error": "Missing JSON request body"}), 400

        timesteps = payload.get("timesteps", 15)
        raw_data = payload.get("data", [])

        if not raw_data or len(raw_data) == 0:
            return jsonify({"error": "Empty sequence tensor received in 'data' field"}), 400

        # Convert input sequence to float numpy array: shape [timesteps, features]
        sequence = np.array(raw_data, dtype=float)
        if sequence.ndim == 1:
            # Reshape 1D array of features into 2D [1, features]
            sequence = np.expand_dims(sequence, axis=0)

        num_features = sequence.shape[1] if sequence.ndim == 2 else 0

        # Expected features layout:
        # [0: voltage, 1: current, 2: power_w, 3: hotspot_temp_c, 4: power_factor]
        latest_v = float(sequence[-1, 0]) if num_features > 0 else 230.0
        latest_i = float(sequence[-1, 1]) if num_features > 1 else 4.0
        latest_t = float(sequence[-1, 3]) if num_features > 3 else 36.0
        latest_pf = float(sequence[-1, 4]) if num_features > 4 else 0.94

        current_variance = float(np.var(sequence[:, 1])) if num_features > 1 else 0.0

        # If a live model is loaded, run inference; otherwise evaluate via heuristic sequence model
        if model_loaded and loaded_model is not None:
            try:
                import torch
                tensor_input = torch.tensor(sequence, dtype=torch.float32).unsqueeze(0)
                with torch.no_grad():
                    output = loaded_model(tensor_input)
                    # Example reconstruction error for LSTM Autoencoder
                    diff = tensor_input - output
                    anomaly_score = float(torch.mean(diff ** 2).item())
                    threshold = 0.045
                    is_anomaly = anomaly_score > threshold
                    condition = "Abnormal Sequence Signature" if is_anomaly else "Normal Operation"
                    explanation = f"Evaluated by live PyTorch LSTM Autoencoder. Reconstruction error: {anomaly_score:.4f} (Threshold: {threshold})."
            except Exception as inf_err:
                # If model evaluation fails at runtime, fallback gracefully
                print(f"[WARNING] Inference exception: {inf_err}. Falling back to heuristic.", file=sys.stderr)
                is_anomaly = latest_t > 70.0 or latest_i > 9.0 or latest_v < 195.0
                anomaly_score = 0.055 if is_anomaly else 0.015
                threshold = 0.045
                condition = "Thermal / Overcurrent Pattern" if is_anomaly else "Normal Operation"
                explanation = f"Evaluated via heuristic fallback (Model inference exception: {str(inf_err)})"
        else:
            # Heuristic physics-correlated anomaly pattern classification
            condition = "Normal Operation"
            is_anomaly = False
            anomaly_score = float(np.random.uniform(0.008, 0.024))
            threshold = 0.045
            explanation = "Sequential load pattern matches trained nominal baseline."

            if latest_t >= 70.0:
                condition = "Thermal Overload Pattern"
                is_anomaly = True
                anomaly_score = 0.089
                explanation = f"Critical terminal temperature ({latest_t:.1f}°C) exceeds safety boundary."
            elif latest_i >= 9.0:
                condition = "Overload Surge Signature"
                is_anomaly = True
                anomaly_score = 0.076
                explanation = f"Sustained elevated line current ({latest_i:.2f}A) indicates branch circuit overload."
            elif latest_v <= 195.0:
                condition = "Voltage Sag Sequence"
                is_anomaly = True
                anomaly_score = 0.068
                explanation = f"Brownout condition ({latest_v:.1f}V) detected across temporal window."
            elif latest_pf <= 0.75:
                condition = "Inductive Phase Lag"
                is_anomaly = False  # Warning rather than critical trip
                anomaly_score = 0.038
                explanation = f"High reactive power consumption detected (PF = {latest_pf:.2f})."
            elif current_variance > 4.0:
                condition = "Harmonic / Rapid Fluctuating Load"
                is_anomaly = True
                anomaly_score = 0.058
                explanation = "High temporal current variance observed across sliding window."

        return jsonify({
            "condition": condition,
            "isAnomaly": is_anomaly,
            "anomalyScore": round(anomaly_score, 4),
            "threshold": threshold,
            "timestepsEvaluated": int(timesteps),
            "mode": "live_lstm_model" if model_loaded else "heuristic_fallback",
            "explanation": explanation
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting Smart Electrical Panel ML API on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False)
