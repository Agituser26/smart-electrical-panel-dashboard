from collections import deque
import joblib
import numpy as np
import torch
import torch.nn as nn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load saved scaler, label encoder, and feature list
artifacts = joblib.load("panel_ml_artifacts.joblib")
scaler = artifacts["scaler"]
le = artifacts["label_encoder"]
FEATURE_COLS = artifacts["features"]
SEQ_LEN = artifacts["seq_len"]

class PanelLSTM(nn.Module):
    def __init__(self, num_features, num_classes):
        super().__init__()
        self.lstm1 = nn.LSTM(num_features, 64, batch_first=True, bidirectional=True)
        self.bn1 = nn.BatchNorm1d(128)
        self.dropout1 = nn.Dropout(0.2)
        self.lstm2 = nn.LSTM(128, 64, batch_first=True)
        self.dropout2 = nn.Dropout(0.2)
        self.fc1 = nn.Linear(64 + num_features, 64)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(64, num_classes)

    def forward(self, x):
        latest = x[:, -1, :]
        out, _ = self.lstm1(x)
        out = self.bn1(out.transpose(1, 2)).transpose(1, 2)
        out = self.dropout1(out)
        out, _ = self.lstm2(out)
        out = self.dropout2(out[:, -1, :])
        fused = torch.cat([out, latest], dim=1)
        return self.fc2(self.relu(self.fc1(fused)))

model = PanelLSTM(len(FEATURE_COLS), len(le.classes_))
model.load_state_dict(torch.load("lstm_panel_model.pt", map_location="cpu"))
model.eval()

app = FastAPI(title="Smart Panel LSTM Inference API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

history_buffer = deque(maxlen=SEQ_LEN)
prev_hotspot = None
prev_current = None

class TelemetryInput(BaseModel):
    voltage_v: float = 230.0
    current_a: float = 6.2
    power_kw: float = 1.31
    frequency_hz: float = 50.0
    power_factor: float = 0.92
    energy_kwh: float = 1284.5
    hotspot_temp_c: float = 43.0
    enclosure_temp_c: float = 31.0
    humidity_pct: float = 49.0
    pressure_hpa: float = 1013.25

@app.post("/predict")
def predict(data: TelemetryInput):
    global prev_hotspot, prev_current

    thermal_rise_c = data.hotspot_temp_c - data.enclosure_temp_c
    hotspot_rate = 0.0 if prev_hotspot is None else (data.hotspot_temp_c - prev_hotspot)
    current_rate = 0.0 if prev_current is None else (data.current_a - prev_current)
    prev_hotspot = data.hotspot_temp_c
    prev_current = data.current_a

    apparent_power_va = data.voltage_v * data.current_a
    volt_dev = abs(data.voltage_v - 230.0)
    freq_dev = abs(data.frequency_hz - 50.0)

    row = np.array([[
        data.voltage_v, data.current_a, data.power_kw, data.frequency_hz,
        data.power_factor, data.energy_kwh, data.hotspot_temp_c,
        data.enclosure_temp_c, data.humidity_pct, data.pressure_hpa,
        thermal_rise_c, hotspot_rate, current_rate, apparent_power_va,
        volt_dev, freq_dev
    ]], dtype=np.float32)

    scaled_row = scaler.transform(row)[0]
    while len(history_buffer) < SEQ_LEN:
        history_buffer.append(scaled_row)
    history_buffer.append(scaled_row)

    seq_tensor = torch.tensor(np.array([list(history_buffer)], dtype=np.float32))
    with torch.no_grad():
        probs = torch.softmax(model(seq_tensor), dim=1).numpy()[0]

    pred_idx = int(np.argmax(probs))
    pred_label = str(le.classes_[pred_idx])
    confidence = round(float(probs[pred_idx]) * 100, 1)

    return {
        "predicted_condition": pred_label,
        "confidence": confidence,
        "probabilities": {str(c): round(float(p) * 100, 1) for c, p in zip(le.classes_, probs)}
    }