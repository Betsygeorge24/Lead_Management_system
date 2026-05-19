# Mini Lead Management System (Solar Company)

Simple beginner-friendly full-stack app.

## Folder Structure

- `backend/` FastAPI + SQLite
- `frontend/` React + TypeScript + Tailwind CSS

## Backend Setup (Port 8000)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Frontend Setup (Port 5173)

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

## Features Included

- Lead CRUD APIs
- Status-only update API
- Dashboard analytics API
- SQLite auto-init with seed data on first run
- React pages:
  - Dashboard
  - All Leads (filters + table actions)
  - Add New Lead
- Validation on frontend and backend
- Responsive layout with Tailwind

## Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.jpg)

### Leads Table
![Leads_Table](./screenshots/leads-table.jpg)

### Add Lead Form
![Add_lead_form](./screenshots/add-lead-form.jpg)

### Filters
![Filters](./screenshots/filters.jpg)