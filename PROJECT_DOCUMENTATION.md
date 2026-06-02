# AI Project Health Status Analyzer - Project Documentation

## 1. Project Overview

AI Project Health Status Analyzer is a full-stack project monitoring system that helps project managers, PMO teams, executives, and administrators understand the real health of delivery projects.

The application collects project information such as milestones, sprints, risks, issues, dependencies, defects, status reports, files, budgets, and team details. It then uses health scoring and AI-assisted analysis to classify projects as Green, Amber, or Red.

The main purpose of the project is to detect project risk early, reduce manual status-reporting effort, and give leadership a clear view of delivery confidence.

## 2. What Problem It Solves

In many organizations, project health reporting is manual, late, and subjective. A project may look fine in a weekly report even when risks, delays, blockers, defects, or cost issues are building up.

This system solves that by:

- Capturing structured project delivery signals.
- Reading project status narratives and uploaded reports.
- Calculating an explainable project health score.
- Detecting risks, blockers, and warning patterns.
- Generating recommendations for corrective action.
- Producing executive summaries.
- Showing portfolio-level visibility for PMO and leadership.

## 3. Main Users

The application supports role-based users:

- `admin`: Manages users and has full access.
- `project_manager`: Creates and manages projects, updates delivery data, and runs analysis.
- `pmo`: Views portfolio health and manages project governance data.
- `executive`: Views portfolio and executive-level project insights.
- `team_member`: Views projects where they are part of the team.

## 4. Key Features

### Authentication And Roles

Users can register, log in, update profiles, change passwords, and log out. The backend uses JWT authentication, refresh-token cookies, and role-based authorization.

### Project Management

Users can create and maintain projects with details such as:

- Project name and description
- Methodology
- Owner and team members
- Project dates
- Budget and actual cost
- Project status
- Health score and health status

### Delivery Signal Tracking

Each project can track important delivery modules:

- Milestones
- Sprints
- Risks
- Issues
- Dependencies
- Defects
- Status reports
- Uploaded files
- Alerts

### AI Health Analysis

Project data is converted into a snapshot and sent to the AI service. The AI service calculates a health score and returns:

- Overall score
- Green, Amber, or Red status
- Scoring reasons
- Detected risks
- Recommendations
- Executive summary

If the Python AI service is unavailable, the backend has fallback local scoring so the app can still return a basic health result.

### Project Intake Analysis

The Analyze Project screen allows a user to create a project from a short project description and status narrative. Optional delivery signals can also be added for better accuracy.

After submission, the system creates the project, stores related data, runs health analysis, creates alerts, and displays the results.

### Dashboards

The dashboard shows portfolio and project-level health information, including:

- Active project count
- Average score
- Open risks
- Open issues
- Project health distribution
- Recent alerts
- Project list with health score and status

### Project Coach

The project coach lets users ask questions about a selected project. It uses the latest project snapshot, health history, risks, issues, and status data to provide project guidance.

### Historical Comparison

The AI service includes support for comparing a project against historical project patterns using a vector database. This helps identify similar past projects and likely risk patterns.

## 5. Application Architecture

The project has three main parts:

### Frontend

Location: `frontend`

Technology:

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Recharts
- Lucide icons

Purpose:

- Provides the user interface.
- Handles login and registration.
- Displays dashboards, project lists, project modules, AI results, and user management.
- Sends API requests to the backend.

### Backend

Location: `backend`

Technology:

- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer

Purpose:

- Handles authentication and authorization.
- Stores users, projects, and project artifacts.
- Exposes REST API routes.
- Creates project snapshots.
- Calls the Python AI service.
- Stores AI health analysis results and alerts.

### AI Service

Location: `ai-service`

Technology:

- Python
- FastAPI
- ChromaDB
- Optional OpenAI or Gemini integration

Purpose:

- Extracts text from files.
- Analyzes status reports.
- Calculates project health scores.
- Generates recommendations.
- Generates executive summaries.
- Compares projects with historical cases.

## 6. Data Flow

1. A user logs in through the frontend.
2. The backend verifies credentials and returns an access token.
3. The user creates or selects a project.
4. The user adds project delivery data such as risks, issues, sprints, milestones, reports, and files.
5. The backend builds a full project snapshot.
6. The backend sends the snapshot to the AI service.
7. The AI service returns score, status, reasons, recommendations, and summaries.
8. The backend stores the analysis in MongoDB.
9. The frontend displays the updated project health and dashboard insights.

## 7. Health Scoring Model

The project uses a weighted scoring model:

- Schedule: 20%
- Scope: 15%
- Cost: 15%
- Quality: 15%
- Resource stability: 10%
- Dependency risk: 10%
- Risk and issue severity: 10%
- Stakeholder sentiment: 5%

Health status classification:

- `80-100`: Green
- `60-79`: Amber
- Below `60`: Red

## 8. Main API Areas

Base backend path: `/api`

Important route groups:

- Auth: `/api/auth`
- Users: `/api/users`
- Projects: `/api/projects`
- Dashboard: `/api/dashboard`
- AI project analysis: `/api/projects/:projectId/analyze-health`
- Recommendations: `/api/projects/:projectId/recommendations`
- Executive summary: `/api/projects/:projectId/executive-summary`
- Historical comparison: `/api/projects/:projectId/compare-history`

## 9. MongoDB Collections

The application stores data in MongoDB using Mongoose models. Important collections include:

- `users`
- `projects`
- `milestones`
- `sprints`
- `risks`
- `issues`
- `dependencies`
- `defects`
- `statusreports`
- `healthanalyses`
- `alerts`
- `uploadedfiles`

## 10. Example Admin Login

If the admin user is seeded manually in MongoDB, the login is:

```txt
Email: admin@projecthealth.local
Password: Password123!
```

## 11. Why This Project Is Useful

This project is useful because it gives delivery teams a single place to understand project health. Instead of checking many spreadsheets, reports, meetings, and messages, the team can track delivery signals in one system and run analysis to understand where action is needed.

For a project manager, it helps identify what needs attention.

For a PMO team, it gives portfolio control.

For executives, it gives a high-level view of project confidence and risk.

For administrators, it provides controlled user and role management.

## 12. Current Limitations

Some areas may need improvement before production use:

- Users can currently select roles during registration.
- Some project read routes should have stricter project-level access checks.
- More audit logging would be useful for enterprise use.
- External connectors like Jira, Azure DevOps, GitHub, Slack, and Teams are future improvements.
- Scheduled automated analysis is not yet implemented.

## 13. Simple Explanation

In simple terms, this project is like a smart PMO dashboard.

You enter project information, risks, issues, reports, and delivery updates. The system analyzes that information and tells you whether the project is healthy, risky, or in trouble. It also explains why and suggests what actions should be taken next.
