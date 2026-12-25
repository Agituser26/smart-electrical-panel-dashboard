import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier
from torch.utils.data import DataLoader, TensorDataset

# 1. Generate 15,000-Row 3-Sensor Time-Series Dataset with Real Thermal Inertia
np.random.seed(42)
n_rows = 15000
timestamps = pd.date_range(start="2026-01-01 00:00:00", periods=n_rows, freq="1min")

hour = np.asarray(timestamps.hour + timestamps.minute / 60.0, dtype=float)
is_weekend = np.asarray(timestamps.dayofweek >= 5, dtype=bool)
daily_profile = np.clip(0.55 + 0.45 * np.sin((hour - 8.0) * np.pi / 12.0), 0.25, 1.15)
load_factor = np.where(is_weekend, daily_profile * 0.72, daily_profile)

voltage_v = 230.0 + np.random.normal(0, 2.2, n_rows) - 3.5 * (load_factor - 0.6)
current_a = np.clip(2.0 + 11.5 * load_factor + np.random.normal(0, 0.45, n_rows), 0.1, 25.0)
frequency_hz = 50.0 + np.random.normal(0, 0.04, n_rows)
power_factor = np.clip(0.94 - 0.06 * (1.0 - load_factor) + np.random.normal(0, 0.015, n_rows), 0.65, 0.995)

enclosure_temp_c = 28.0 + 4.5 * np.sin((hour - 9.0) * np.pi / 12.0) + np.random.normal(0, 0.4, n_rows)
humidity_pct = np.clip(58.0 - 10.0 * np.sin((hour - 9.0) * np.pi / 12.0) + np.random.normal(0, 1.5, n_rows), 30.0, 92.0)
pressure_hpa = 1011.0 + 2.5 * np.sin(np.arange(n_rows) * 2.0 * np.pi / 1440.0) + np.random.normal(0, 0.3, n_rows)

fault_label = np.array(["Normal"] * n_rows, dtype=object)

# Inject fault events across Train (0..10500), Val (10500..12750), and Test (12750..15000)
fault_windows = [
    (1500, 1650, "Overload"), (10800, 10900, "Overload"), (13000, 13120, "Overload"),
    (3200, 3350, "Undervoltage"), (11200, 11300, "Undervoltage"), (13400, 13520, "Undervoltage"),
    (5000, 5350, "Overheating"), (11600, 11820, "Overheating"), (13800, 14080, "Overheating"),
    (7000, 7250, "High_Humidity"), (12100, 12250, "High_Humidity"), (14200, 14380, "High_Humidity"),
]

for s, e, kind in fault_windows:
    fault_label[s:e] = kind
    if kind == "Overload":
        current_a[s:e] = np.random.uniform(16.5, 21.5, e - s)
        voltage_v[s:e] -= 6.5
    elif kind == "Undervoltage":
        voltage_v[s:e] = np.random.uniform(182.0, 198.0, e - s)
        current_a[s:e] *= 1.15
    elif kind == "High_Humidity":
        humidity_pct[s:e] = np.random.uniform(83.0, 91.5, e - s)

# Breaker Trip events (Pre-trip overload -> Trip)
for s, trip_s, e in [(9000, 9070, 9105), (12500, 12540, 12565), (14600, 14640, 14675)]:
    current_a[s:trip_s] = np.random.uniform(19.5, 24.0, trip_s - s)
    fault_label[s:trip_s] = "Overload"
    current_a[trip_s:e] = 0.0
    power_factor[trip_s:e] = 0.0
    fault_label[trip_s:e] = "Breaker_Trip"

# Simulate DS18B20 Hotspot Temperature with Physical First-Order Thermal Lag
hotspot_temp_c = np.zeros(n_rows, dtype=float)
hotspot_temp_c[0] = enclosure_temp_c[0] + 4.0
for t in range(1, n_rows):
    heating_coeff = 0.085 if fault_label[t] != "Overheating" else 0.28
    target_temp = enclosure_temp_c[t] + heating_coeff * (current_a[t] ** 1.45)
    hotspot_temp_c[t] = hotspot_temp_c[t - 1] + 0.07 * (target_temp - hotspot_temp_c[t - 1]) + np.random.normal(0, 0.15)

power_kw = (voltage_v * current_a * power_factor) / 1000.0
energy_kwh = 1250.0 + np.cumsum(power_kw / 60.0)

data = pd.DataFrame({
    "timestamp": timestamps,
    "voltage_v": voltage_v,
    "current_a": current_a,
    "power_kw": power_kw,
    "frequency_hz": frequency_hz,
    "power_factor": power_factor,
    "energy_kwh": energy_kwh,
    "hotspot_temp_c": hotspot_temp_c,
    "enclosure_temp_c": enclosure_temp_c,
    "humidity_pct": humidity_pct,
    "pressure_hpa": pressure_hpa,
    "condition_label": fault_label
})
data.to_csv("smart_panel_lstm_dataset.csv", index=False)

# 2. Engineer Features (Exact Match with server/predict_api.py)
data["thermal_rise_c"] = data["hotspot_temp_c"] - data["enclosure_temp_c"]
data["hotspot_rate"] = data["hotspot_temp_c"].diff().fillna(0.0)
data["current_rate"] = data["current_a"].diff().fillna(0.0)
data["apparent_power_va"] = data["voltage_v"] * data["current_a"]
data["volt_dev"] = np.abs(data["voltage_v"] - 230.0)
data["freq_dev"] = np.abs(data["frequency_hz"] - 50.0)

FEATURE_COLS = [
    "voltage_v", "current_a", "power_kw", "frequency_hz", "power_factor",
    "energy_kwh", "hotspot_temp_c", "enclosure_temp_c", "humidity_pct",
    "pressure_hpa", "thermal_rise_c", "hotspot_rate", "current_rate",
    "apparent_power_va", "volt_dev", "freq_dev"
]

le = LabelEncoder()
labels = le.fit_transform(data["condition_label"])
num_classes = len(le.classes_)

# 3. Chronological Split (70% Train, 15% Val, 15% Test)
train_end, val_end = int(n_rows * 0.70), int(n_rows * 0.85)
scaler = StandardScaler()
X_train_s = scaler.fit_transform(data[FEATURE_COLS].iloc[:train_end])
X_val_s = scaler.transform(data[FEATURE_COLS].iloc[train_end:val_end])
X_test_s = scaler.transform(data[FEATURE_COLS].iloc[val_end:])

SEQ_LEN = 15

def create_sequences(X, y, seq_len):
    xs, ys = [], []
    for i in range(seq_len - 1, len(X)):
        xs.append(X[i - seq_len + 1 : i + 1])
        ys.append(y[i])
    return np.array(xs, dtype=np.float32), np.array(ys, dtype=np.int64)

X_train, y_train = create_sequences(X_train_s, labels[:train_end], SEQ_LEN)
X_val, y_val = create_sequences(X_val_s, labels[train_end:val_end], SEQ_LEN)
X_test, y_test = create_sequences(X_test_s, labels[val_end:], SEQ_LEN)

# 4. Bidirectional LSTM Model (Matches server/predict_api.py)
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

torch.manual_seed(42)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = PanelLSTM(len(FEATURE_COLS), num_classes).to(device)

criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=0.0015, weight_decay=1e-4)

train_loader = DataLoader(TensorDataset(torch.tensor(X_train), torch.tensor(y_train)), batch_size=64, shuffle=True)
val_loader = DataLoader(TensorDataset(torch.tensor(X_val), torch.tensor(y_val)), batch_size=64, shuffle=False)

best_val_loss = float("inf")
train_losses, val_losses = [], []

for epoch in range(1, 31):
    model.train()
    t_loss = 0.0
    for bx, by in train_loader:
        bx, by = bx.to(device), by.to(device)
        optimizer.zero_grad()
        loss = criterion(model(bx), by)
        loss.backward()
        optimizer.step()
        t_loss += loss.item() * len(bx)
    t_loss /= len(X_train)

    model.eval()
    v_loss = 0.0
    with torch.no_grad():
        for bx, by in val_loader:
            bx, by = bx.to(device), by.to(device)
            v_loss += criterion(model(bx), by).item() * len(bx)
    v_loss /= len(X_val)
    train_losses.append(t_loss)
    val_losses.append(v_loss)

    if v_loss < best_val_loss:
        best_val_loss = v_loss
        torch.save(model.state_dict(), "lstm_panel_model.pt")

model.load_state_dict(torch.load("lstm_panel_model.pt"))
model.eval()
with torch.no_grad():
    lstm_preds = model(torch.tensor(X_test).to(device)).argmax(dim=1).cpu().numpy()

dt = DecisionTreeClassifier(max_depth=5, random_state=42)
dt.fit(X_train[:, -1, :], y_train)
dt_preds = dt.predict(X_test[:, -1, :])

print("\n=== FINAL MODEL COMPARISON (TEST SET) ===")
for name, preds in [("LSTM (Proposed)", lstm_preds), ("Decision Tree (Baseline)", dt_preds)]:
    acc = accuracy_score(y_test, preds)
    prec = precision_score(y_test, preds, average="macro", zero_division=0)
    rec = recall_score(y_test, preds, average="macro", zero_division=0)
    f1 = f1_score(y_test, preds, average="macro", zero_division=0)
    print(f"{name:25s} | Acc: {acc:.4f} | Prec: {prec:.4f} | Rec: {rec:.4f} | F1: {f1:.4f}")

print("\nLSTM Detailed Classification Report:\n", classification_report(y_test, lstm_preds, target_names=le.classes_, zero_division=0))

joblib.dump({"scaler": scaler, "label_encoder": le, "features": FEATURE_COLS, "seq_len": SEQ_LEN}, "panel_ml_artifacts.joblib")

fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
axes[0].plot(train_losses, label="Train Loss")
axes[0].plot(val_losses, label="Val Loss")
axes[0].set_title("LSTM Training & Validation Loss")
axes[0].legend()
cm = confusion_matrix(y_test, lstm_preds)
im = axes[1].imshow(cm, cmap="Blues")
axes[1].set_title("LSTM Confusion Matrix")
axes[1].set_xticks(range(num_classes))
axes[1].set_yticks(range(num_classes))
axes[1].set_xticklabels(le.classes_, rotation=30, ha="right")
axes[1].set_yticklabels(le.classes_)
plt.colorbar(im, ax=axes[1])
plt.tight_layout()
plt.savefig("evaluation_comparison.png", dpi=150)
print("Saved: smart_panel_lstm_dataset.csv, lstm_panel_model.pt, panel_ml_artifacts.joblib, evaluation_comparison.png")