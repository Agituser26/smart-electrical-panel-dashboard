# Smart Electrical Panel Monitoring System Using Digital Twin and Machine Learning

An industrial IoT Digital Twin web application for real-time condition monitoring, 3D visualization, historical trend analysis, and machine-learning-based abnormal operating-pattern detection for an electrical distribution panel.

Developed as a Final-Year Engineering Project.

---

## ⚡ Project Architecture & Key Features

1. **3D Interactive Digital Twin**:
   - Built with **Three.js** and WebGL.
   - Procedural representation of an industrial distribution switchboard: Sheet steel enclosure (RAL 7035), hinged inspection door with acrylic window, DIN rails, slotted wire ducts, incomer Molded Case Circuit Breaker (MCCB), copper busbars (R-Y-B-N-PE), branch circuit MCBs, safety contactor, and terminal blocks.
   - Sensor placement highlights: **PZEM-004T** (mains power), **DS18B20** (lug hotspot probe), **MS8607** (enclosure climate PHT), **MPU6050** (door vibration), and **ESP32** IoT gateway.
   - Orbit, pan, zoom controls, camera presets (reset, front orthogonal), door open/close animation, and thermal heat-map color rendering.
   - Interactive raycasting: Clicking any component opens diagnostic telemetry, specifications, and maintenance logs.

2. **Electrical Monitoring (PZEM-004T V4.0)**:
   - AC Voltage ($V$), Line Current ($I$), Active Power ($P$), Cumulative Energy ($kWh$), Grid Frequency ($Hz$), and Displacement Power Factor ($PF$).
   - Dynamic AC Power Triangle vector decomposition ($S = V \cdot I$, $Q = \sqrt{S^2 - P^2}$).

3. **Thermal & Enclosure Climate (DS18B20 + MS8607 + MPU6050)**:
   - Contact hotspot temperature vs enclosure ambient temperature ($\Delta T$ thermal rise calculation).
   - Real-time Magnus-Tetens dew point calculation to prevent condensation tracking and dielectric breakdown.
   - Auxiliary cabinet vibration RMS tracking ($g$) via MPU6050.

4. **Machine Learning Anomaly Detection (LSTM)**:
   - Evaluates sliding temporal window tensors `[15 timesteps, 5 features]` (`V, I, P, T, PF`).
   - Clean, decoupled API client ready to connect to a Python Flask endpoint (`POST /predict`).
   - Clearly flags unauthenticated states as *"Demo mode: model not connected"* without fabricating fake confidence metrics.

5. **Simulated Physics Engine & Demo Scenarios**:
   - Synchronized single-source telemetry with realistic physical laws ($P = V \cdot I \cdot PF$, Joule heating, exponential thermal decay).
   - Reproducible scenarios for academic demonstration:
     - 🟢 *Normal Steady Load*
     - 🟡 *High Inductive Load (Low PF)*
     - 🔴 *Overcurrent Surge (>9.5A)*
     - 🔥 *Busbar Terminal Hotspot (>70°C)*
     - ⚡ *Mains Voltage Sag (<195V)*
     - 〰️ *Harmonic Imbalance & Resonance*

---

## 🛠️ Hardware Wiring & Sensor Interfaces

| Sensor Module | Interface | ESP32 GPIO Pin Connections | Measured Parameters |
| :--- | :--- | :--- | :--- |
| **PZEM-004T V4.0** | TTL UART (Modbus-RTU) | `GPIO16 (RX2)`, `GPIO17 (TX2)`, `5V`, `GND` | AC Voltage, Current, Active Power, Energy, Frequency, Power Factor |
| **DS18B20 Probe** | 1-Wire Digital Bus | `GPIO4` (with 4.7kΩ pull-up resistor to 3.3V), `GND` | Terminal Lug Hotspot Temperature (°C) |
| **MS8607 PHT** | I2C Serial | `GPIO21 (SDA)`, `GPIO22 (SCL)`, `3.3V`, `GND` | Ambient Temperature, %RH Humidity, Barometric Pressure (hPa) |
| **MPU6050 (Optional)**| I2C Serial | `GPIO21 (SDA)`, `GPIO22 (SCL)`, `3.3V`, `GND` | Enclosure Door Vibration Acceleration (g RMS) |

---

## 🚀 Local Development Setup

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- *(Optional)* Python 3.9+ for running the Flask ML prediction API

### 2. Frontend Dashboard Setup
```bash
# Clone the repository
git clone https://github.com/your-username/smart-electrical-panel-digital-twin.git
cd smart-electrical-panel-digital-twin

# Install dependencies
npm install

# Start Vite local development server
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 3. *(Optional)* Run the Python Flask ML Service
```bash
# Navigate to the server folder
cd server

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start Flask server (runs on port 5000)
python app.py
```
In the dashboard Settings page, test the connection to `http://localhost:5000/predict`.

---

## 🚀 GitHub Pages Deployment

The frontend dashboard is deployed to GitHub Pages at:
`https://Agituser26.github.io/smart-electrical-panel-dashboard/`

### ⚠️ Prerequisite (One-time Repository Setting)
GitHub Pages is disabled by default on new repositories. To enable automated deployment via GitHub Actions:
1. Open your repository on GitHub: [`https://github.com/Agituser26/smart-electrical-panel-dashboard`](https://github.com/Agituser26/smart-electrical-panel-dashboard).
2. Go to **Settings** $\to$ **Pages** (under the "Code and automation" section in the left sidebar).
3. Under **Build and deployment** $\to$ **Source**, change the dropdown from *Deploy from a branch* to **GitHub Actions**.
4. (No branch needs to be selected when using GitHub Actions).

Once enabled, any push to `main` will automatically trigger `.github/workflows/deploy.yml` and publish your Digital Twin dashboard.

### Deployment Workflow
The workflow `.github/workflows/deploy.yml` performs the following automated steps:
1. Checks out repository source code.
2. Sets up Node.js 20 with npm caching.
3. Invokes `actions/configure-pages@v5` with explicit permissions (`contents: read`, `pages: write`, `id-token: write`).
4. Runs `npm ci` and `npm run build` (compiling TypeScript and building Vite with base path `/smart-electrical-panel-dashboard/`).
5. Generates the SPA `404.html` fallback page for subpath routing.
6. Packages and uploads `./dist` via `actions/upload-pages-artifact@v3`.
7. Deploys to GitHub Pages CDN via `actions/deploy-pages@v4`.

### Method 2: Manual Deploy from a Branch (`gh-pages`)
If you prefer deploying via the `gh-pages` branch:
1. Run the deploy script locally:
   ```bash
   npm run deploy
   ```
2. In your GitHub repository:
   - Go to **Settings** $\to$ **Pages**.
   - Under **Build and deployment** $\to$ **Source**, select **Deploy from a branch**.
   - Under **Branch**, select `gh-pages` and folder `/ (root)`, then click **Save**.

---

## ☁️ Deployment on Render

This project is configured for deployment on [Render](https://render.com) as a **Static Site** (for the React Vite frontend) and optionally as a **Web Service** (for the Python Flask ML API).

### Method A: Deploy via Blueprint (`render.yaml`)
1. Push this repository to GitHub.
2. In the Render Dashboard, click **New +** -> **Blueprint**.
3. Select your repository.
4. Render will automatically read `render.yaml` and provision both:
   - `smart-electrical-panel-dashboard` (Vite Static Site)
   - `smart-electrical-panel-ml-api` (Python Web Service)

### Method B: Manual Setup on Render

#### 1. Frontend (Static Site)
- **Service Type**: Static Site
- **Name**: `smart-electrical-panel-dashboard`
- **Branch**: `main`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Redirects / Rewrites**:
  - `/*` -> `/index.html` (Rewrite)
- **Environment Variables**:
  - `VITE_ESP32_API_URL`: `http://192.168.4.1/telemetry` (or your live IP)
  - `VITE_ML_API_URL`: URL of your deployed Flask API (e.g. `https://smart-electrical-panel-ml-api.onrender.com/predict`)

#### 2. Python Flask ML API (Web Service)
- **Service Type**: Web Service
- **Name**: `smart-electrical-panel-ml-api`
- **Root Directory**: `server`
- **Environment**: `Python 3`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn app:app`
- **Environment Variables**:
  - `PORT`: `10000`
  - `PYTHON_VERSION`: `3.11.0` (or `3.12.0`)

---

## ⚙️ Environment Variables Reference

| Variable | Description | Default (Local) | Production Example |
| :--- | :--- | :--- | :--- |
| `VITE_ESP32_API_URL` | Physical ESP32 JSON telemetry endpoint | `http://192.168.4.1/telemetry` | Configured in dashboard Settings |
| `VITE_ML_API_URL` | Flask LSTM inference endpoint (`POST /predict`) | `http://localhost:5000/predict` | `https://panel-ml.onrender.com/predict` |

---

## 🎓 Academic Viva & Demonstration Guide

1. **Initial View**: Show the **Overview Page** demonstrating healthy simulated nominal telemetry (230V, 4.2A, 36.8°C).
2. **3D Digital Twin Interaction**:
   - Orbit around the panel enclosure with the mouse.
   - Click the **Door Toggle** button to open/close the enclosure door.
   - Click the **Thermal Gradient** button to demonstrate visual heat distribution across high-current components.
   - Click the **Incomer MCCB** or **DS18B20** probe to open the component inspection modal.
3. **Scenario Testing**:
   - Use the **Demo Scenario Selector** in the header or Alerts page:
     - Select **🔥 Busbar Thermal Hotspot**: Watch the lug temperature rise asymptotically past 55°C (warning) and 70°C (critical).
     - Observe the 3D model lug mesh dynamically turn amber/red.
     - Observe the generated alert in the **Alerts & Events** page and click **Acknowledge**.
4. **Machine Learning Explanation**:
   - Open the **Machine Learning** tab.
   - Show the sliding window input tensor vector `[15 timesteps x 5 features]`.
   - Explain that until the Flask LSTM backend is running, the dashboard transparently states *"Demo mode: model not connected"* without fabricating model accuracy.
   - Start `python server/app.py`, click **Test Ping**, and show live classification results.
