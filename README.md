# Smart Roommate Matching System
### Covenant University — Final Year Project

## Quick Start

### Step 1 — Install Python dependencies
```
cd backend
pip install -r requirements.txt
```

### Step 2 — Start the Flask backend
**Windows:**  double-click `start_backend.bat`
**Mac/Linux:** `./start_backend.sh`

The API starts at: http://localhost:5000

### Step 3 — Start the React frontend (new terminal)
```
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Project Structure
```
roommate_system/
├── data/
│   └── roommate_dataset_final.csv     ← your survey data
├── backend/
│   ├── app.py                         ← Flask API server
│   ├── requirements.txt
│   └── ml/
│       ├── preprocessor.py            ← Step 1: cleaning & encoding
│       ├── eda.py                     ← Step 2: EDA statistics
│       ├── clustering.py              ← Step 3: K-Means
│       └── optimizer.py              ← Step 4: room allocation
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                    ← main app + navigation
│       ├── main.jsx
│       ├── components/
│       │   └── Card.jsx               ← shared UI components
│       └── pages/
│           ├── Dashboard.jsx          ← overview + KPIs
│           ├── EDA.jsx                ← data analysis charts
│           ├── Clustering.jsx         ← K-Means visualisation
│           ├── Allocation.jsx         ← room assignment table
│           └── StudentLookup.jsx      ← per-student view
├── start_backend.sh
└── start_backend.bat
```

## API Endpoints
| Endpoint | Description |
|----------|-------------|
| GET /api/health | Server status |
| GET /api/dashboard/summary | KPIs and overview |
| GET /api/eda | All EDA statistics |
| GET /api/clustering/elbow | Inertia + silhouette scores |
| GET /api/clustering/pca | 2D scatter plot data |
| GET /api/clustering/summary | Per-cluster profiles |
| GET /api/allocation/results | Paginated room assignments |
| GET /api/allocation/metrics | Hostel occupancy stats |
| GET /api/student/<matric> | Individual student lookup |
| GET /api/export/csv | Download assignments as CSV |
