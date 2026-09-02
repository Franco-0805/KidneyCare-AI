# KidneyCare AI

KidneyCare AI is a full-stack health management prototype that turns medical
reports and meal photos into understandable, longitudinal kidney-health
insights. It combines OCR, large-language-model analysis, computer vision, and
personal health history in one web application.

> **Medical disclaimer:** KidneyCare AI provides educational, AI-assisted
> information. It does not diagnose disease, prescribe treatment, or replace a
> qualified healthcare professional.

## The real-world problem

Kidney-related laboratory reports contain values such as eGFR, creatinine,
uric acid, urine protein, potassium, and phosphorus. Patients often receive
these values as isolated snapshots, with technical language and little help
understanding how results change over time. Dietary decisions add another
layer of difficulty because kidney-friendly choices depend on both the food
and the individual's clinical context.

KidneyCare AI addresses this gap by:

- extracting structured indicators from PDF and image reports;
- accepting English, Simplified Chinese, and bilingual reports while storing
  and displaying normalized English results;
- tracking comparable indicators across multiple reports;
- explaining patterns in cautious, plain language;
- identifying food from a photo and connecting it to kidney-related nutrition;
- answering questions grounded in the user's saved health history.

## Modules

### Authentication and account recovery

- Registration and JWT-based login
- Protected per-user data access
- Time-limited password-reset tokens
- Optional SMTP password-reset email

### Medical Report Analysis

- PDF text extraction with PyPDF
- English and Simplified Chinese OCR for JPG/PNG scans
- AI document validation before analysis
- Structured extraction of indicators, status, meaning, summary, possible
  conditions, follow-up items, and the actual report date
- English output for Chinese and bilingual source reports

### Dashboard

- Real latest-report overview with no invented health score
- Important abnormal indicators and recent food analysis
- Multiple kidney-related trend previews
- AI longitudinal summary based on all saved reports
- Cached summaries that regenerate only when report history changes

### Health Trends

- Historical charts for uric acid, eGFR, creatinine, urea, and other numeric
  indicators
- Actual laboratory date when available, with upload date as a fallback
- Baseline handling when only one report exists
- Latest abnormal-result overview and report history

### Diet & Lifestyle Analysis

- Ultralytics YOLO food detection with a deployable V1 checkpoint
- Confidence-aware rejection of uncertain predictions
- Nutrition and kidney-focused dietary recommendations
- Per-user food-analysis history

### AI Kidney Health Assistant

- Real DeepSeek-powered conversations
- Context from the user's latest medical report and recent food analyses
- Short conversational memory for follow-up questions
- Guardrails against diagnosis, prescribing, and unsupported claims

## Technical highlights

- **Multimodal pipeline:** PDFs, scanned reports, food photos, structured health
  records, and conversational questions are handled in one workflow.
- **Bilingual ingestion, English presentation:** bundled Simplified Chinese OCR
  accepts Chinese scans while the extraction prompt and local normalization
  layer produce consistent English application data.
- **Clinical-data normalization:** aliases such as `Urate`, `Uric Acid (UA)`,
  and `尿酸` map to one canonical indicator. Compatible units are standardized,
  including safe mg/dL-to-µmol/L conversion for uric acid and creatinine.
- **Longitudinal analysis:** trends are derived from normalized historical
  reports rather than duplicated in a separate trends table.
- **Cost-aware AI caching:** longitudinal summaries are cached and reused while
  the underlying report history remains unchanged.
- **Data isolation:** reports, food analyses, and AI context are scoped to the
  authenticated user.
- **Reproducible schema evolution:** Alembic migrations preserve existing data
  while adding report dates, indexes, and summary caching.

## Architecture

```text
React + Vite frontend
        │ REST + JWT
        ▼
FastAPI backend
  ├── Authentication and password reset
  ├── Report OCR → DeepSeek extraction → normalization
  ├── YOLO food detection → nutrition → recommendation
  ├── Longitudinal summary cache
  └── AI Assistant with user-specific context
        │
        ▼
SQLite by default / SQLAlchemy database layer
```

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Chart.js, plain CSS |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy, Alembic |
| AI | DeepSeek through an OpenAI-compatible client |
| OCR | PyPDF, Tesseract, pytesseract, bundled `chi_sim` model |
| Computer vision | Ultralytics YOLO, PyTorch, Pillow |
| Authentication | JWT, pwdlib with Argon2 |
| Database | SQLite by default; configurable with `DATABASE_URL` |

## Repository structure

```text
KidneyCare-AI/
├── backend/
│   ├── app/                  # FastAPI routes, models, auth and services
│   ├── migrations/           # Alembic database migrations
│   ├── tessdata/             # Simplified Chinese OCR language data
│   └── requirements.txt
├── frontend/
│   └── src/                  # React pages, components and app context
├── ml/                       # Training, dataset preparation and inference code
│   └── models/               # Deployable YOLO V1 checkpoint
└── README.md
```

## Local setup

### Prerequisites

- Python 3.11 or newer
- Node.js 20 or newer
- Tesseract OCR
- A DeepSeek API key

Install Tesseract on macOS:

```bash
brew install tesseract
```

On Ubuntu/Debian:

```bash
sudo apt-get update
sudo apt-get install -y tesseract-ocr
```

The Simplified Chinese OCR model used by the application is included in
`backend/tessdata/`.

### 1. Clone the repository

```bash
git clone https://github.com/Franco-0805/KidneyCare-AI.git
cd KidneyCare-AI
```

### 2. Configure and start the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set at least:

```dotenv
DEEPSEEK_API_KEY=your_key
JWT_SECRET_KEY=a_long_random_secret
```

Generate a JWT secret with:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Apply migrations and start FastAPI:

```bash
alembic upgrade head
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: [`http://127.0.0.1:8000/docs`](http://127.0.0.1:8000/docs)

### 3. Configure and start the frontend

Open a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally
[`http://localhost:5173`](http://localhost:5173).

## Production deployment

The frontend and backend can be deployed separately—for example, the frontend
on a static host and FastAPI on a Python application host.

### Backend

1. Install Tesseract and the Python dependencies.
2. Store `DEEPSEEK_API_KEY` and a strong `JWT_SECRET_KEY` as secret environment
   variables.
3. Set `APP_ENV=production`.
4. Set `FRONTEND_URL` to the deployed frontend URL.
5. Set `CORS_ORIGINS` to the exact frontend origin; separate multiple origins
   with commas.
6. Use persistent storage for SQLite, or set `DATABASE_URL` for a managed
   database with the appropriate SQLAlchemy driver.
7. Run `alembic upgrade head` during release.
8. Start the backend:

```bash
uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
```

### Frontend

Set the public backend URL before building:

```dotenv
VITE_API_BASE_URL=https://api.example.com
```

Then build and deploy the generated `frontend/dist/` directory:

```bash
npm ci
npm run build
```

Configure the static host to rewrite SPA routes to `index.html`.

### Production security notes

- Keep `.env`, databases, medical reports, and API keys out of Git.
- Use HTTPS for both frontend and backend.
- Restrict `CORS_ORIGINS`; do not use `*` with authenticated requests.
- Use persistent storage and regular encrypted backups.
- Review applicable health-data privacy requirements before handling real
  patient information.
- Configure SMTP in production; development reset URLs must not be exposed.

## Current limitations

- Food recognition is an early V1 model and may reject or misclassify external
  images; results must be user-verified.
- Nutrition coverage does not yet include every YOLO class.
- Chat history is held in frontend memory and is cleared on refresh.
- AI output can be incorrect and must not be treated as medical diagnosis.
- The prototype has not been certified as a medical device.

## Roadmap

- User correction workflow for food predictions
- Expanded nutrition coverage and improved real-world YOLO generalization
- Persistent AI conversations and streaming responses
- Automated tests, containerized deployment, and production observability
- Configurable clinical reference ranges and additional unit conversions

## License

No open-source license has been selected. Unless a license is added, all rights
are reserved by the repository owner.
