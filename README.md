# LinkedIn Contact Scraper

A full-stack web application that searches LinkedIn for professionals at a target company (HR, Talent Acquisition, Project Managers) and exports the results as a formatted Excel (.xlsx) file.

**Stack:** React + Vite · FastAPI · Python · Scrapingdog API · Pandas

---

## Quick Start

### 1. Get a Scrapingdog API Key (Free)
1. Register at https://www.scrapingdog.com/ — no credit card needed
2. You get **1,000 free credits**
3. Copy your API key from the dashboard

### 2. Configure the Backend

```bash
cd backend
# Edit .env and paste your Scrapingdog API key
# Replace: SCRAPINGDOG_API_KEY=your_api_key_here
```

### 3. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 4. Start the Backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API Docs: http://localhost:8000/docs

### 5. Start the Frontend

```bash
cd frontend
npm install   # if not done already
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Features

- 🔍 **Smart Search** — Enter company name + select target roles
- 🎯 **Role Filters** — HR, Talent Acquisition, Project Manager, Recruiter + custom roles
- 📊 **Real-time Progress** — Visual progress bar during scraping
- 🪙 **Credit Tracker** — Live Scrapingdog credit balance in the header
- 📋 **Results Table** — Sortable, filterable table with pagination
- 📥 **Excel Export** — Professionally formatted .xlsx with hyperlinks, colors, metadata sheet
- ⚡ **Credit-Saving Export** — Export already-fetched results without re-calling the API

## API Endpoints

| Method | Endpoint         | Description                          |
|--------|-----------------|--------------------------------------|
| GET    | /health         | Backend + API key status             |
| GET    | /credits        | Scrapingdog credit balance           |
| POST   | /search         | Search profiles (returns JSON)       |
| POST   | /export         | Search + download Excel directly     |
| POST   | /export-results | Export pre-fetched results to Excel  |

## Project Structure

```
link_scrap/
├── backend/
│   ├── main.py         # FastAPI app & routes
│   ├── scraper.py      # Scrapingdog API integration
│   ├── exporter.py     # Excel generation (Pandas + openpyxl)
│   ├── models.py       # Pydantic schemas
│   ├── config.py       # Settings (loads .env)
│   ├── .env            # ← Put your API key here
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── SearchForm.jsx
        │   ├── ResultsTable.jsx
        │   ├── ProgressBar.jsx
        │   └── CreditTracker.jsx
        └── api/client.js
```

## Legal & Compliance

- Only publicly available LinkedIn data is accessed
- No LinkedIn account or credentials required
- GDPR & CCPA compliant — data processed in real-time, not stored permanently
- Scrapingdog API handles all proxy rotation and bot detection compliance
