#!/usr/bin/env python3
"""Generate CS619 VIVA preparation Word document from project knowledge."""
from docx import Document
from docx.shared import Pt, Inches, RGBColor, Cm, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

NAVY = RGBColor(0x0B, 0x3D, 0x91)
SLATE = RGBColor(0x33, 0x41, 0x55)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

doc = Document()
for section in doc.sections:
    section.top_margin = Inches(0.85)
    section.bottom_margin = Inches(0.85)
    section.left_margin = Inches(0.95)
    section.right_margin = Inches(0.95)

style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(11)
style.font.color.rgb = SLATE
style.paragraph_format.space_after = Pt(6)
style.paragraph_format.line_spacing = 1.15


def set_run(run, size=11, bold=False, color=SLATE, name="Calibri"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.font.color.rgb = color


def shade_cell(cell, fill):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    shd.set(qn("w:val"), "clear")
    tcPr.append(shd)


def heading(text, level=1):
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.color.rgb = NAVY
        run.font.name = "Calibri"
    return p


def para(text, bold=False):
    p = doc.add_paragraph()
    r = p.add_run(text)
    set_run(r, 11, bold=bold)
    p.paragraph_format.space_after = Pt(8)
    return p


def bullet(text):
    p = doc.add_paragraph(text, style="List Bullet")
    for run in p.runs:
        set_run(run, 11)
    return p


def numbered(text):
    p = doc.add_paragraph(text, style="List Number")
    for run in p.runs:
        set_run(run, 11)
    return p


def speak(text):
    p = doc.add_paragraph()
    label = p.add_run("Speak this: ")
    set_run(label, 11, bold=True, color=NAVY)
    body = p.add_run(text)
    set_run(body, 11)
    p.paragraph_format.space_after = Pt(10)
    return p


def code_block(text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.15)
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_run(r, 9.5, name="Consolas", color=RGBColor(0x0F, 0x17, 0x2A))
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "F1F5F9")
    shd.set(qn("w:val"), "clear")
    p.paragraph_format.element.get_or_add_pPr().append(shd)
    return p


def add_table(headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for run in cell.paragraphs[0].runs:
            run.bold = True
            run.font.color.rgb = WHITE
            run.font.size = Pt(10.5)
            run.font.name = "Calibri"
        shade_cell(cell, "0B3D91")
    for r_i, row in enumerate(rows, start=1):
        for c_i, val in enumerate(row):
            cell = table.rows[r_i].cells[c_i]
            cell.text = str(val)
            for run in cell.paragraphs[0].runs:
                run.font.size = Pt(10.5)
                run.font.name = "Calibri"
                run.font.color.rgb = SLATE
    doc.add_paragraph()
    return table


def qa(q, a):
    p = doc.add_paragraph()
    qr = p.add_run("Q. " + q)
    set_run(qr, 11, bold=True, color=NAVY)
    p.paragraph_format.space_after = Pt(2)
    p2 = doc.add_paragraph()
    ar = p2.add_run("A. " + a)
    set_run(ar, 11)
    p2.paragraph_format.space_after = Pt(10)


# ---------- Cover ----------
t = doc.add_paragraph()
t.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = t.add_run("Smart Student Performance &\nPrediction System")
set_run(r, 22, bold=True, color=NAVY)

s = doc.add_paragraph()
s.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = s.add_run("CS619 VIVA Preparation Guide")
set_run(r, 16, bold=True, color=NAVY)

meta = [
    "Virtual University of Pakistan  ·  CS619 Final Year Project",
    "Group S26PROJECTF9531  ·  Spring 2026",
    "Student: Shaheer  ·  VU ID: BC190204158",
    "Supervisor: Humaira Naeem  ·  humairanaeem@vu.edu.pk",
]
for line in meta:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(line)
    set_run(r, 11)
    p.paragraph_format.space_after = Pt(2)

para(
    "This document is written from the actual source code of the project. "
    "Use it to answer VIVA questions in your own words. Short “Speak this” "
    "lines are the answers you should say first. The paragraphs after them "
    "are extra detail if the examiner asks a follow-up."
)

heading("1. One-minute project introduction", 1)
speak(
    "Sir, my FYP is Smart Student Performance and Prediction System. "
    "It is a web application where a teacher records attendance and marks, "
    "the system calculates the current grade, and a machine-learning model "
    "estimates the final result and risk level before the final paper. "
    "I built the backend in NestJS, the frontend in Next.js, MySQL as the "
    "database, and a Python Flask service for Random Forest prediction."
)
para(
    "Problem: a teacher usually learns that a student is failing when the "
    "final mark is already filed. This system keeps the class record and "
    "estimates the final result from work already done: attendance, quiz "
    "average, assignment average, and midterm."
)
para("Objectives:", bold=True)
bullet("Register teachers and administrators with email verification and secure login.")
bullet("Keep unique student records, with search and CSV import.")
bullet("Record quizzes, assignments, midterms, and finals, with an audit of every mark edit.")
bullet("Record daily attendance and warn below 75 percent.")
bullet("Calculate a letter grade from weights 15, 15, 30, and 40.")
bullet("Train a Random Forest model and predict one student or the whole class.")
bullet("Store the prediction so a later actual mark can be compared with the estimate.")

heading("2. Actors and roles (say this clearly)", 1)
speak(
    "There are two application roles: Teacher and Administrator. "
    "They are accounts inside the software, not extra group members. "
    "I am the sole developer. My supervisor is Humaira Naeem."
)
add_table(
    ["Role", "What they can do"],
    [
        [
            "Teacher",
            "Login, manage students, enter marks and attendance, view grades, run prediction for a student or class, view analytics and reports.",
        ],
        [
            "Administrator",
            "Everything a teacher can do, plus train the ML model and change the letter-grade scale.",
        ],
        [
            "Student (data only)",
            "A student is a record in the database. Students do not log in to this version of the system.",
        ],
        [
            "Supervisor (academic)",
            "Reviews deliverables. Not a login role in the application.",
        ],
    ],
)

heading("3. System architecture", 1)
speak(
    "It is a three-tier architecture. The browser is the presentation layer. "
    "NestJS is the application layer. MySQL is the data layer. "
    "The Python Flask service is a separate microservice called by the backend over HTTP."
)
para("Three processes run together:")
add_table(
    ["Process", "Technology", "Port"],
    [
        ["Frontend", "Next.js 15, React 19, Tailwind CSS", "3000"],
        ["Backend API", "NestJS 10, TypeORM, JWT", "3001  (prefix /api)"],
        ["ML service", "Flask, scikit-learn, pandas, joblib", "5000"],
        ["Database", "MySQL 8, schema smart_student", "3306"],
    ],
)
para("Request flow (example: predict one student):")
numbered("Teacher opens Predictions page in the browser (port 3000).")
numbered("Frontend sends POST /api/predictions/student/:id with a JWT Bearer token.")
numbered("NestJS checks JWT, loads attendance and marks from MySQL, builds features.")
numbered("NestJS POSTs those features to Flask at http://localhost:5000/predict.")
numbered("Flask scales the features, runs Random Forest, returns grade, percentage, risk, confidence.")
numbered("NestJS saves a row in the predictions table and returns it to the UI.")
para(
    "If Flask is down, the backend does not crash. It uses a fallback weighted "
    "formula: attendance 20%, quiz 15%, assignment 15%, midterm 50%."
)

heading("4. Why these technologies (very common VIVA question)", 1)
add_table(
    ["Choice", "Why we used it"],
    [
        [
            "NestJS",
            "TypeScript backend with modules, dependency injection, guards, and DTOs. Good for a REST API with roles.",
        ],
        [
            "TypeORM",
            "Maps TypeScript classes to MySQL tables. synchronize:true creates tables in development. Soft delete is built in.",
        ],
        [
            "MySQL 8",
            "Relational data: students, marks, attendance, unique roll numbers, foreign keys. Suitable for academic records.",
        ],
        [
            "Next.js 15 + React 19",
            "App Router pages for each module, fast UI, TypeScript. Axios talks to the API.",
        ],
        [
            "Tailwind CSS",
            "Utility CSS so screens stay consistent without large custom CSS files.",
        ],
        [
            "JWT + bcrypt",
            "Stateless login token. Passwords stored as hashes, never plain text. bcrypt cost factor 12.",
        ],
        [
            "Flask + scikit-learn",
            "Python is standard for ML. Flask is a small HTTP API. joblib saves the trained model to disk.",
        ],
        [
            "Random Forest",
            "Ensemble of decision trees. Handles mixed numeric features, less overfitting than one tree, gives class probabilities for confidence.",
        ],
        [
            "Git",
            "Source control for the project files.",
        ],
    ],
)

heading("5. How to run (setup you must remember)", 1)
para("Prerequisites: Node.js 18+, Python 3.10+, MySQL 8.")
para("Create database:")
code_block("CREATE DATABASE smart_student CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
para("Backend .env (copy from .env.example):")
code_block(
    "DB_CONNECTION=mysql\n"
    "DB_HOST=127.0.0.1\n"
    "DB_PORT=3306\n"
    "DB_DATABASE=smart_student\n"
    "DB_USERNAME=root\n"
    "DB_PASSWORD=your_mysql_password\n"
    "JWT_SECRET=change-this-secret\n"
    "NODE_ENV=development\n"
    "FRONTEND_URL=http://localhost:3000\n"
    "ML_SERVICE_URL=http://localhost:5000\n"
    "PORT=3001"
)
para("Three terminals:")
code_block(
    "# Terminal 1 — API\n"
    "cd smart-student/backend\n"
    "cp .env.example .env\n"
    "npm install\n"
    "npm run seed\n"
    "npm run start:dev"
)
code_block(
    "# Terminal 2 — ML  (Linux/macOS)\n"
    "cd smart-student/ml-service\n"
    "python3 -m venv venv\n"
    "source venv/bin/activate\n"
    "pip install -r requirements.txt\n"
    "python app.py"
)
code_block(
    "# Terminal 3 — UI\n"
    "cd smart-student/frontend\n"
    "npm install\n"
    "npm run dev"
)
para("Open http://localhost:3000")
add_table(
    ["Demo account", "Email", "Password"],
    [
        ["Administrator", "admin@smartstudent.edu", "Admin@123"],
        ["Teacher", "teacher@smartstudent.edu", "Teacher@123"],
    ],
)
para(
    "Seed also inserts five sample students (Ali Ahmed, Sara Khan, Usman Malik, "
    "Fatima Noor, Hamza Raza) and default grade thresholds. Seeded users are "
    "already email-verified so you can log in immediately."
)
para("Python packages: flask, flask-cors, scikit-learn, pandas, numpy, joblib.")
para(
    "Optional SMTP in .env: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM. "
    "If SMTP is missing, verification and reset emails are only written to the server log. "
    "In development, register and forgot-password also return the token in the JSON so you can still test."
)

heading("6. Database (tables you must name)", 1)
speak(
    "The database is smart_student in MySQL. TypeORM entities become tables. "
    "Main tables are users, students, marks, mark_audits, attendance, "
    "attendance_corrections, grading_config, predictions, ml_training_runs, "
    "auth_logs, and password_reset_tokens."
)
add_table(
    ["Table", "Purpose", "Important fields"],
    [
        ["users", "Login accounts", "email unique, password hash, role enum, emailVerified, failedLoginAttempts, lockedUntil, deletedAt"],
        ["students", "Class records", "rollNumber unique, name, email, contactNumber, program, deletedAt (soft delete)"],
        ["marks", "Assessment scores", "studentId FK, type quiz/assignment/midterm/final, score, maxScore, title, date"],
        ["mark_audits", "Who changed a mark", "markId, userId, oldScore, newScore, reason"],
        ["attendance", "Daily presence", "UNIQUE(studentId, date), status present/absent/late"],
        ["attendance_corrections", "Attendance edits", "oldStatus, newStatus, reason, userId"],
        ["grading_config", "Letter scale", "grade, minPercentage  (A 85, B 70, C 55, D 40, F 0)"],
        ["predictions", "ML output history", "predictedGrade, predictedPercentage, riskLevel, confidence, modelVersion, actualGrade"],
        ["ml_training_runs", "Train history", "algorithm, hyperparameters, accuracy, precision, recall, f1Score"],
        ["auth_logs", "Security audit", "event login/logout/failed_login/account_locked, ipAddress"],
        ["password_reset_tokens", "Forgot password", "token, expiresAt (1 hour), used flag"],
    ],
)
para("Relationships (say “one-to-many”):")
bullet("One student has many marks, attendance rows, and predictions.")
bullet("One user has many auth logs and reset tokens.")
bullet("One mark has many audit rows. One attendance row has many corrections.")
para(
    "Soft delete: students and users have deletedAt. A deleted student is archived, "
    "not physically removed, so history is kept."
)

heading("7. Module-by-module (what the system actually does)", 1)

heading("7.1 Authentication", 2)
bullet("Register: email must be unique. Password hashed with bcrypt (12 rounds). Verification token is 32 random bytes hex.")
bullet("Login blocked until emailVerified is true.")
bullet("Wrong password: failedLoginAttempts increases. At 5 failures, lockedUntil = now + 30 minutes, then counter resets.")
bullet("Success: JWT signed with JWT_SECRET, payload { sub, email, role }, default expiry 24 hours.")
bullet("Forgot password: always returns the same message so emails cannot be guessed. Token valid 1 hour, single use.")
bullet("Logout: writes an auth log. JWT is stateless; the frontend deletes the cookie.")
speak(
    "Passwords are never stored in plain text. We use bcrypt and JWT. "
    "After five failed logins the account is locked for thirty minutes."
)

heading("7.2 Students", 2)
bullet("CRUD with unique roll number.")
bullet("Search by name, roll number, or email. Filter by program. Sort.")
bullet("CSV import (multer + csv-parse). Required columns: name, rollNumber, program.")
bullet("Soft delete archives the student.")

heading("7.3 Marks", 2)
bullet("Types: quiz, assignment, midterm, final.")
bullet("Rule: score cannot exceed maxScore.")
bullet("Batch entry for the class. After save, grade is recalculated.")
bullet("If score changes, mark_audits stores oldScore, newScore, reason, and userId.")

heading("7.4 Attendance", 2)
bullet("One row per student per date (unique constraint). Saving the same date updates the status.")
bullet("Statuses: present, absent, late. Late counts as present for percentage.")
bullet("Percentage = (present + late) / total × 100. Warning flag if below 75% and at least one record exists.")
bullet("Weekly and monthly summaries. Corrections store old/new status and reason.")

heading("7.5 Grades", 2)
speak(
    "Quiz 15 percent, assignment 15, midterm 30, final 40. "
    "If a component has no marks yet, it is dropped and the remaining weights are renormalized. "
    "Letters: A from 85, B from 70, C from 55, D from 40, F below 40. "
    "Only an administrator can change the scale."
)
para(
    "Example: only quiz and midterm entered. Active weights 0.15 + 0.30 = 0.45. "
    "Percentage = quizAverage×(0.15/0.45) + midterm×(0.30/0.45)."
)

heading("7.6 Predictions and ML", 2)
para("Features sent to Python (four numbers, no final paper in the feature set):")
bullet("attendancePercentage")
bullet("quizAverage")
bullet("assignmentAverage")
bullet("midtermScore")
para("Training:")
bullet("Backend collects students who already have a final mark (label).")
bullet("POST /train on Flask. If fewer than 3 rows, Flask generates 100 synthetic samples so the model can still fit.")
bullet("Missing values: SimpleImputer mean. Then StandardScaler.")
bullet("Default algorithm: RandomForestClassifier, n_estimators=100, max_depth=8, random_state=42.")
bullet("Optional: decision_tree with max_depth=5.")
bullet("80/20 train-test split. Metrics: accuracy, weighted precision, recall, F1, 5-fold CV mean.")
bullet("joblib dumps performance_model.pkl and scaler.pkl. Meta JSON stores version and metrics. A row is also saved in ml_training_runs.")
para("Prediction:")
bullet("Features scaled with the saved scaler. predict_proba gives confidence (max class probability).")
bullet("Classes 0–4 map to representative percentages 90, 77, 62, 47, 25 then to letters and risk.")
bullet("Risk: low ≥70%, medium 50–69%, high <50%.")
bullet("Only administrator may call POST /api/predictions/train.")
bullet("Teachers may predict one student or bulk. History, trends, compare-actual, analytics (counts of low/medium/high).")
para("Compare actual: latest prediction is filled with actualGrade and actualPercentage from the grade calculator.")

heading("7.7 Reports and analytics", 2)
bullet("Attendance CSV / JSON for PDF-style data.")
bullet("Predictions CSV with risk filter and date range.")
bullet("Grades report: roll number, name, percentage, letter, attendance %.")
bullet("Analytics page: counts of risk levels (Recharts on the frontend).")

heading("8. Frontend screens", 1)
add_table(
    ["Route", "Screen"],
    [
        ["/login, /register, /forgot-password, /reset-password, /verify-email", "Auth"],
        ["/dashboard", "Overview"],
        ["/students", "Student list, add/edit, CSV import"],
        ["/marks", "Enter and edit assessments"],
        ["/attendance", "Daily register and summaries"],
        ["/grades", "Calculated letters; admin can edit thresholds"],
        ["/predictions", "Train (admin), predict one/bulk, history"],
        ["/analytics", "Risk charts"],
        ["/reports", "CSV / grade reports"],
    ],
)
para(
    "Auth: JWT and user JSON stored in cookies (js-cookie, 1 day). Axios interceptor "
    "adds Authorization: Bearer <token>. DashboardLayout redirects to login if no user."
)

heading("9. Security (examiner likes this list)", 1)
numbered("bcrypt hashing, cost 12.")
numbered("JWT in Authorization header; Passport JWT strategy; token expiry.")
numbered("JwtAuthGuard on all student/marks/attendance/grades/prediction/report routes.")
numbered("RolesGuard: train model and update grading config are administrator only.")
numbered("class-validator ValidationPipe: whitelist, forbid non-whitelisted fields, transform.")
numbered("Unique email and unique roll number.")
numbered("Account lock after 5 failures for 30 minutes.")
numbered("Email must be verified before login.")
numbered("Password reset tokens expire and can be used once.")
numbered("CORS limited to FRONTEND_URL.")
numbered("Forgot-password does not reveal whether an email exists.")
numbered("Mark and attendance edits leave an audit trail.")

heading("10. Business rules (memorize)", 1)
bullet("Roll number unique. User email unique.")
bullet("Mark cannot exceed its maximum.")
bullet("Grade weights 15 / 15 / 30 / 40; empty components drop out.")
bullet("Letters A 85, B 70, C 55, D 40, F below 40. Admin can change.")
bullet("One attendance row per student per date. Below 75% warning.")
bullet("Late counts as present for attendance percentage.")
bullet("Five failed logins lock 30 minutes. Passwords are bcrypt hashes.")
bullet("Risk: low from 70%, medium 50–69%, high below 50%.")
bullet("Only administrator trains the model or edits the grade scale.")

heading("11. SDLC answers (CS619 loves these)", 1)
para("Process model: you can say incremental / iterative — requirements, design, implementation of modules, then testing. Each module (auth, students, marks, attendance, ML) was delivered as a working slice.")
para("Use cases (name 8–10): Register, Login, Verify email, Reset password, Add student, Import CSV, Enter marks, Record attendance, Calculate grade, Train model, Predict student, Predict class, Export report.")
para("Non-functional: security (hashing, JWT, lockout), usability (web UI), maintainability (modules), availability of three services, accuracy of ML (reported after training).")
para("Testing you can mention: seed demo data; login success/fail/lock; unique roll conflict; score > max rejected; attendance unique date; grade formula with missing final; predict with and without Flask; admin-only train returns 403 for teacher.")

heading("12. Limitations and future work (always asked)", 1)
bullet("Students do not have their own login portal.")
bullet("SMTP is optional; without it, email is logged, not sent.")
bullet("JWT logout is client-side; tokens are not stored in a server blacklist.")
bullet("TypeORM synchronize is for development, not a production migration strategy.")
bullet("If training data is tiny, the model uses synthetic data, so accuracy is a demo, not a published research result.")
bullet("No multi-campus / multi-course isolation beyond the program field.")
bullet("Future: student portal, SMS alerts for high risk, more features (GPA history), proper DB migrations, HTTPS deployment, model retraining schedule.")

heading("13. Honest answers if they probe ML quality", 1)
para(
    "Do not claim 99% accuracy. After training, read the metrics JSON (accuracy, precision, recall, F1, CV mean) and quote those numbers from a live run. "
    "Say Random Forest was chosen because attendance and marks are numeric tabular data, the label is a grade band, and an ensemble is more stable than one decision tree. "
    "Features do not include the final exam, because the point is to predict before the final. "
    "random_state=42 makes training repeatable in a demo."
)

heading("14. Guess questions — VU CS619 VIVA", 1)
para(
    "Practice these out loud. First sentence is the answer. Extra sentences are only if they ask more."
)

heading("14.1 Project and scope", 2)
qa(
    "What is your project?",
    "A web system to manage student attendance and marks and to predict final performance and risk using a Random Forest model before the final exam.",
)
qa(
    "Who are the users?",
    "Teacher and Administrator. Students are records, they do not log in. I am the only developer. Supervisor is Humaira Naeem.",
)
qa(
    "What is the problem you solved?",
    "Teachers see failure too late. This system uses current attendance and assessments to estimate the final result and flag high-risk students early.",
)
qa(
    "What is in scope / out of scope?",
    "In scope: auth, students, marks, attendance, grades, ML prediction, reports. Out of scope: student self-service portal, fee system, LMS video lectures, mobile native apps.",
)
qa(
    "Is this a research paper or a software project?",
    "It is a software FYP. ML is a module that supports the product. I implemented training, metrics, and prediction, not a new algorithm.",
)

heading("14.2 Architecture and tools", 2)
qa(
    "Explain your architecture.",
    "Three-tier plus an ML microservice. Browser → NestJS REST API → MySQL. NestJS calls Flask for train/predict. Ports 3000, 3001, 5000.",
)
qa(
    "Why not put ML inside Node.js?",
    "scikit-learn and pandas are strongest in Python. A separate Flask service keeps the API small and lets the model be retrained without restarting NestJS.",
)
qa(
    "Why NestJS not Express?",
    "NestJS gives modules, guards, DTOs, and dependency injection, which match a multi-module academic system.",
)
qa(
    "Why Next.js not plain HTML?",
    "React pages for each module, routing, and a single SPA-style dashboard with TypeScript.",
)
qa(
    "Why MySQL not MongoDB?",
    "Academic data is relational: unique roll numbers, foreign keys from marks and attendance to students, and grade rules. MySQL fits that better than a document store.",
)
qa(
    "What is REST?",
    "The API uses HTTP methods and JSON. Example: POST /api/auth/login, GET /api/students, POST /api/predictions/train. All business routes except auth login/register require JWT.",
)
qa(
    "What is TypeORM synchronize?",
    "On startup TypeORM creates or updates tables from entity classes. Good for development. In production we would use migrations.",
)

heading("14.3 Database", 2)
qa(
    "How many tables?",
    "Eleven main entities: users, students, marks, mark_audits, attendance, attendance_corrections, grading_config, predictions, ml_training_runs, auth_logs, password_reset_tokens.",
)
qa(
    "What is a foreign key here?",
    "marks.studentId and attendance.studentId and predictions.studentId all refer to students.id.",
)
qa(
    "What is soft delete?",
    "deletedAt is set instead of removing the row, so we can archive a student without losing history.",
)
qa(
    "How do you stop two attendance rows on the same day?",
    "Unique constraint on (studentId, date). A second save updates the existing row.",
)

heading("14.4 Security", 2)
qa(
    "How is the password stored?",
    "bcrypt hash with 12 rounds. Plain password is only used at login for bcrypt.compare.",
)
qa(
    "What is JWT?",
    "A signed token after login. The client sends Bearer token. Server verifies signature and expiry and reads user id and role. It is stateless.",
)
qa(
    "How do you implement roles?",
    "JWT contains role. RolesGuard plus @Roles() decorator. Train and grading-config update require administrator.",
)
qa(
    "What happens after five wrong passwords?",
    "Account locked for 30 minutes. Event account_locked is written to auth_logs.",
)
qa(
    "How is email verification done?",
    "On register we store a random token and send a link. Login is refused until emailVerified is true.",
)

heading("14.5 Marks, attendance, grades", 2)
qa(
    "How is the final percentage calculated?",
    "Quiz 15, assignment 15, midterm 30, final 40. Missing components are removed and remaining weights are scaled to 100%.",
)
qa(
    "Why drop empty components?",
    "So we can still show a running grade before the final paper is entered. That running grade is also useful for prediction features.",
)
qa(
    "Can a teacher enter 25 out of 20?",
    "No. Validation rejects score greater than maxScore.",
)
qa(
    "If attendance is 70 percent, what happens?",
    "The summary sets warning true because the threshold is 75 percent.",
)
qa(
    "Does late reduce attendance?",
    "No. Late is counted with present in the percentage.",
)

heading("14.6 Machine learning (they will spend time here)", 2)
qa(
    "Which algorithm and why Random Forest?",
    "Random Forest classifier. It is an ensemble of decision trees, works on tabular numeric features, reduces overfitting compared with one tree, and gives class probabilities for confidence.",
)
qa(
    "What are your features and label?",
    "Features: attendance %, quiz average, assignment average, midterm. Label: grade band from the actual final score (five classes). We do not use the final as a feature because we predict before it.",
)
qa(
    "What is overfitting? How did you reduce it?",
    "Overfitting means the model memorizes training rows and fails on new students. We cap tree depth at 8, use 100 trees, a train-test split, and 5-fold cross-validation.",
)
qa(
    "What is StandardScaler?",
    "It converts each feature to mean 0 and variance 1 so attendance (0–100) and other scores are on a comparable scale for the model.",
)
qa(
    "What metrics did you use?",
    "Accuracy, weighted precision, weighted recall, F1, and mean cross-validation score. I report the numbers from the last training run, not a made-up figure.",
)
qa(
    "What is precision vs recall?",
    "Precision: of students we called high-risk, how many truly were. Recall: of truly high-risk students, how many we caught. F1 is the balance of both.",
)
qa(
    "What if there is not enough training data?",
    "If fewer than three labelled rows, the Python service generates synthetic samples so training still runs for the demo. I would tell the examiner that real accuracy needs a larger real dataset.",
)
qa(
    "What if the ML service is down?",
    "NestJS catches the error and uses a fallback weighted formula: 20% attendance, 15% quiz, 15% assignment, 50% midterm, then maps to letter and risk. modelVersion is fallback-1.0.",
)
qa(
    "Who can train the model?",
    "Only the administrator, via POST /api/predictions/train protected by RolesGuard.",
)
qa(
    "How is the model stored?",
    "joblib pickle files in ml-service/models: performance_model.pkl and scaler.pkl, plus meta.json with version and metrics.",
)
qa(
    "What is confidence?",
    "The highest class probability from predict_proba, a number between 0 and 1.",
)
qa(
    "Difference between prediction and grade calculation?",
    "Grade calculation is a deterministic weighted formula from entered marks. Prediction is a model estimate of the final band using work done so far, saved historically so we can compare later.",
)

heading("14.7 Testing, SDLC, ethics", 2)
qa(
    "Which SDLC model?",
    "Iterative / incremental. Modules were designed and implemented in slices: auth, then students, marks, attendance, grades, then ML and reports.",
)
qa(
    "What is your use-case diagram actors?",
    "Teacher and Administrator. Use cases include login, manage students, enter marks, attendance, calculate grade, train, predict, export reports.",
)
qa(
    "Functional vs non-functional?",
    "Functional: login, CRUD, predict. Non-functional: security, usability of the dashboard, maintainable modules, response of the three services.",
)
qa(
    "How did you test?",
    "Manual testing with seed data: valid/invalid login, lockout, duplicate roll number, invalid mark, attendance warning, prediction with ML up and down, teacher cannot train.",
)
qa(
    "Any privacy concern?",
    "Student marks are academic personal data. Access is behind login and roles. Passwords are hashed. In a live campus we would add HTTPS, backups, and a privacy policy.",
)
qa(
    "What was the hardest part?",
    "Connecting three processes and keeping prediction honest when data is incomplete: feature extraction, renormalized grades, fallback when Flask is down, and admin-only training.",
)
qa(
    "If you had more time?",
    "Student login, scheduled retraining, real email in production, database migrations, automated tests, and deployment with HTTPS.",
)

heading("14.8 Rapid-fire (one-line answers)", 2)
qa("Language of backend?", "TypeScript on Node.js with NestJS.")
qa("Language of ML?", "Python.")
qa("Frontend library?", "React 19 with Next.js 15.")
qa("Styling?", "Tailwind CSS.")
qa("Charts?", "Recharts.")
qa("HTTP client?", "Axios.")
qa("Auth cookie library?", "js-cookie.")
qa("Mail library?", "Nodemailer.")
qa("CSV parse?", "csv-parse in NestJS, multer for the file.")
qa("Password library?", "bcrypt.")
qa("Default JWT expiry?", "24 hours.")
qa("Lock duration?", "30 minutes after 5 failures.")
qa("Reset token life?", "1 hour.")
qa("Attendance warning?", "Below 75%.")
qa("Ports?", "3000 UI, 3001 API, 5000 ML, 3306 MySQL.")
qa("Group ID?", "S26PROJECTF9531.")
qa("Your ID?", "BC190204158, Shaheer.")
qa("Course?", "CS619, Spring 2026, Virtual University of Pakistan.")

heading("15. Demo script for VIVA (practice this flow)", 1)
numbered("Show login as teacher. Show invalid password then correct login.")
numbered("Students page: search, open a student, mention unique roll number and CSV.")
numbered("Marks: enter a quiz; try a score above max and show the error; mention audit on edit.")
numbered("Attendance: mark a day; show summary and 75% warning idea.")
numbered("Grades: show letter and weights 15-15-30-40.")
numbered("Logout, login as admin. Predictions: Train model, then Predict one student, show risk and confidence.")
numbered("Analytics counts. Reports CSV. Mention Flask port 5000 if they ask where the model lives.")

heading("16. Things not to say", 1)
bullet("Do not say “AI automatically knows the student.” Say “a classifier trained on attendance and marks.”")
bullet("Do not invent accuracy. Quote the last training metrics or say it depends on the dataset.")
bullet("Do not say students log in. They do not.")
bullet("Do not say the zip includes node_modules. Examiner installs with npm and pip.")
bullet("Do not claim a team of developers. You are the sole author; Teacher/Admin are system roles.")

heading("17. Tools list (closing slide style)", 1)
para(
    "TypeScript, NestJS 10, TypeORM, Node.js. Next.js 15, React 19, Tailwind CSS. "
    "MySQL 8 database smart_student. Python, Flask, pandas, scikit-learn, joblib. "
    "JWT, bcrypt, Nodemailer. Git. Processes on ports 3000, 3001, and 5000."
)

end = doc.add_paragraph()
end.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = end.add_run(
    "End of VIVA guide — study sections 10, 14, and 15 the most. "
    "Good luck, Shaheer."
)
set_run(r, 11, bold=True, color=NAVY)

out = "/var/www/smart-student/VIVA-Preparation.docx"
doc.save(out)
print("saved", out)
