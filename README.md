# Smart Student Performance & Prediction System

A full-stack web application for managing student academic data and predicting performance using Machine Learning. Built for CS619 Final Year Project (Virtual University of Pakistan).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | NestJS + TypeORM |
| Frontend | Next.js 15 + Tailwind CSS |
| Database | MySQL 8.x |
| ML Service | Python Flask + scikit-learn (Random Forest) |

## Features (SRS Compliant)

- **Authentication** — Registration, login, email verification, password reset, account lock after 5 failed attempts, auth audit logs
- **Student Management** — CRUD, soft delete, search/filter/sort, CSV bulk import
- **Marks Management** — Quiz, assignment, midterm, final marks with batch entry and audit trail
- **Attendance** — Daily recording, weekly/monthly summaries, auto percentage, <75% warning
- **Grade Calculation** — Auto-calculated letter grades (A–F) with configurable thresholds
- **ML Predictions** — Random Forest model, risk classification (Low/Medium/High), bulk predictions
- **Analytics & Reports** — Prediction history, trend charts, CSV/PDF export

## Project Structure

```
smart-student/
├── backend/          # NestJS REST API (port 3001)
├── frontend/         # Next.js web app (port 3000)
├── ml-service/       # Python ML microservice (port 5000)
└── sample-students.csv
```

## Prerequisites

- Node.js 18+
- Python 3.10+
- MySQL 8.x

## Database Setup

Create the database:

```sql
CREATE DATABASE smart_student CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Backend `.env` (already configured):

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smart_student
DB_USERNAME=root
DB_PASSWORD=test
```

## Installation & Running

### 1. Backend

```bash
cd backend
npm install
npm run seed        # Seed demo users and sample data
npm run start:dev   # http://localhost:3001/api
```

### 2. ML Service

```bash
cd ml-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py       # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev         # http://localhost:3000
```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Administrator | admin@smartstudent.edu | Admin@123 |
| Teacher | teacher@smartstudent.edu | Teacher@123 |

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | `POST /api/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password` |
| Students | `GET/POST /api/students`, `PUT/DELETE /api/students/:id`, `POST /api/students/import/csv` |
| Marks | `POST /api/marks`, `/marks/batch`, `GET /api/marks/student/:id` |
| Attendance | `POST /api/attendance`, `/attendance/batch`, `GET /api/attendance/student/:id/summary` |
| Grades | `GET /api/grades/student/:id`, `/grades/config` |
| Predictions | `POST /api/predictions/student/:id`, `/bulk`, `/train`, `GET /history`, `/analytics` |
| Reports | `GET /api/reports/attendance/csv`, `/predictions/csv`, `/grades` |

## ML Model

The Python service trains a **Random Forest Classifier** using:
- Attendance percentage
- Quiz average
- Assignment average
- Midterm score

Risk levels:
- **Low** — Expected ≥70%
- **Medium** — 50–69%
- **High** — <50%

Train the model from the Predictions page (Administrator) or via `POST /api/predictions/train`.

## License

Academic project — Virtual University of Pakistan CS619_13297
