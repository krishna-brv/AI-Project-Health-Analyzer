# AI Project Health Status Analyzer

AI Project Health Status Analyzer is a hackathon-ready MERN + Python AI system for early project risk detection. It combines structured delivery data, uploaded status documents, health scoring, RAG-ready historical comparison, and executive summaries into one role-based PMO dashboard.

## Architecture

- `frontend`: React, Vite, Tailwind CSS, React Router, Axios, Recharts, Framer Motion
- `backend`: Node.js, Express, MongoDB, Mongoose, JWT auth, bcrypt, Multer uploads
- `ai-service`: Python FastAPI service with document extraction, weighted scoring, recommendations, summaries, and ChromaDB-backed historical project comparison

Flow:

1. Backend collects project, milestones, sprints, risks, issues, defects, dependencies, reports, and uploads.
2. Backend sends a project snapshot to FastAPI.
3. AI service extracts text, calculates health, detects risk themes, recommends actions, and compares against historical cases.
4. Backend stores `HealthAnalysis` and alerts.
5. Frontend displays PM, PMO, Executive, and Admin views.

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `AI_SERVICE_URL` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The UI runs at `http://localhost:5173` and connects to the backend API configured in `frontend/.env`.

### AI Service

```bash
cd ai-service
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Optional variables: `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `LLM_PROVIDER`, `CHROMA_DB_PATH`.

For local scoring without an external LLM, keep `LLM_PROVIDER=local`. For LLM-enhanced executive wording:

- OpenAI: set `LLM_PROVIDER=openai`, `OPENAI_API_KEY`, and optionally `OPENAI_MODEL`
- Gemini: set `LLM_PROVIDER=gemini`, `GOOGLE_API_KEY`, and optionally `GEMINI_MODEL`

## Seeded Users

Seeded users all use password `Password123!`.

- `admin@projecthealth.local`
- `pm@projecthealth.local`
- `pmo@projecthealth.local`
- `exec@projecthealth.local`

## API Summary

Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`

Projects: `/api/projects`, `/api/projects/:id`, `/api/projects/:id/dashboard`

Delivery modules: milestones, sprints, risks, issues, dependencies, defects, status reports, files, alerts

AI: `/api/projects/:projectId/analyze-health`, `/health`, `/health-history`, `/recommendations`, `/executive-summary`, `/compare-history`

Live intake: `POST /api/projects/intake/analyze` creates a project from a short user-provided profile and status narrative. Optional delivery signals can be included for more accurate scoring.

Dashboards: `/api/dashboard/admin`, `/pmo`, `/project-manager`, `/executive`, `/portfolio-health`

AI service: `/ai/extract-text`, `/ai/analyze-status-report`, `/ai/health-score`, `/ai/recommendations`, `/ai/executive-summary`, `/ai/index-historical-project`, `/ai/compare-history`

## Health Scoring

Weighted model:

- Schedule: 20%
- Scope: 15%
- Cost: 15%
- Quality: 15%
- Resource stability: 10%
- Dependency risk: 10%
- Risk/Issue severity: 10%
- Stakeholder sentiment: 5%

Classification:

- `80-100`: Green
- `60-79`: Amber
- `<60`: Red

## Run Flow

1. Register or login.
2. Open **Analyze Project**.
3. Enter the project name, a short description, and the current status narrative.
4. Optionally expand **Add more delivery signals** to include milestones, sprints, risks, issues, dependencies, defects, and budget details.
5. Submit the intake form.
6. Review the generated Green/Amber/Red status, score, reasons, recommendations, and executive summary.
7. Open the stored project dashboard for charts, reports, alerts, and follow-up analysis.

## Hackathon Pitch

Manual project health reporting is late, subjective, and fragmented. This system turns live delivery signals and unstructured project documents into an explainable health score, early risk warnings, corrective actions, and leadership-ready summaries. It gives PMs operational visibility, PMOs portfolio control, and executives a trusted view of delivery confidence.

## Future Improvements

- Jira, Azure DevOps, GitHub, Slack, and Teams connectors
- Streaming document ingestion and scheduled health analysis
- Fine-tuned industry-specific risk taxonomy
- Explainable trend forecasting for date and cost confidence
- Approval workflow for corrective actions
- Multi-tenant enterprise RBAC and audit logs
