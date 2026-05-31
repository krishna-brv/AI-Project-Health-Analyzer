# Backend API Routes

Base URL: `/api`

## System

- `GET /health`

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

## Dashboard

- `GET /dashboard/portfolio-health`
- `GET /dashboard/admin`
- `GET /dashboard/pmo`
- `GET /dashboard/project-manager`
- `GET /dashboard/executive`

## Projects

- `GET /projects`
- `POST /projects`
- `GET /projects/:projectId`
- `PUT /projects/:projectId`
- `DELETE /projects/:projectId`
- `GET /projects/:projectId/dashboard`
- `POST /projects/intake/analyze`

## Project Modules

Each project-owned module follows the same shape:

- `GET /projects/:projectId/:module`
- `POST /projects/:projectId/:module`
- `GET /projects/:projectId/:module/:itemId`
- `PUT /projects/:projectId/:module/:itemId`
- `DELETE /projects/:projectId/:module/:itemId`

Supported modules:

- `milestones`
- `sprints`
- `risks`
- `issues`
- `dependencies`
- `defects`
- `status-reports`

## Project AI

- `POST /projects/:projectId/analyze-health`
- `GET /projects/:projectId/health`
- `GET /projects/:projectId/health-history`
- `POST /projects/:projectId/recommendations`
- `POST /projects/:projectId/executive-summary`
- `POST /projects/:projectId/compare-history`
- `POST /projects/:projectId/chat`
- `POST /projects/:projectId/status-reports/:itemId/analyze`

## Files And Alerts

- `GET /projects/:projectId/files`
- `POST /projects/:projectId/files/upload`
- `DELETE /projects/:projectId/files/:fileId`
- `GET /projects/:projectId/alerts`
- `PUT /projects/:projectId/alerts/:alertId/read`
- `DELETE /projects/:projectId/alerts/:alertId`

## Users

- `GET /users`
- `PUT /users/:userId/role`
