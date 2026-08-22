#!/usr/bin/env python3
"""Generate CS619 Prototype Phase submission document."""

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
import os

OUTPUT_PATH = os.path.join(
    os.path.dirname(__file__),
    '..',
    'docs',
    'CS619_Prototype_Phase_Smart_Student.docx',
)
LOGO_PATH = os.path.join(
    os.path.dirname(__file__),
    '..',
    'frontend',
    'public',
    'logo.png',
)


def set_cell_shading(cell, hex_color='D9E2F3'):
    from docx.oxml.ns import nsdecls
    from docx.oxml import parse_xml

    shading = parse_xml(
        f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>'
    )
    cell._tc.get_or_add_tcPr().append(shading)


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    return h


def add_para(doc, text, bold=False, italic=False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.size = Pt(11)
    return p


def add_bullet(doc, text):
    p = doc.add_paragraph(text, style='List Bullet')
    for run in p.runs:
        run.font.size = Pt(11)
    return p


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        set_cell_shading(hdr[i])
        for p in hdr[i].paragraphs:
            for run in p.runs:
                run.bold = True
                run.font.size = Pt(10)
    for ri, row in enumerate(rows):
        cells = table.rows[ri + 1].cells
        for ci, val in enumerate(row):
            cells[ci].text = str(val)
            for p in cells[ci].paragraphs:
                for run in p.runs:
                    run.font.size = Pt(10)
    doc.add_paragraph()
    return table


def build_cover(doc):
    for _ in range(3):
        doc.add_paragraph()

    if os.path.exists(LOGO_PATH):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run()
        run.add_picture(LOGO_PATH, width=Inches(2.2))

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run('Smart Student Performance & Prediction System')
    run.bold = True
    run.font.size = Pt(22)
    run.font.color.rgb = RGBColor(0x1E, 0x3A, 0x8A)

    doc.add_paragraph()
    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = sub.add_run('Prototype Phase Report')
    run.bold = True
    run.font.size = Pt(16)

    sub2 = doc.add_paragraph()
    sub2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = sub2.add_run('Spring 2026 — CS619 Final Year Project')
    run.font.size = Pt(12)

    doc.add_paragraph()
    for line in [
        'Group Id: CS619_13297_2',
        'Supervisor Name: [Enter Supervisor Name]',
        'Student ID(s): [Enter Student ID(s)]',
        'Virtual University of Pakistan',
        'Version: 1.0',
        'Date: 22/08/2026',
    ]:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(line)
        run.font.size = Pt(12)

    doc.add_page_break()


def build_revision_history(doc):
    add_heading(doc, 'Revision History', 1)
    add_table(
        doc,
        ['Date', 'Version', 'Description', 'Author'],
        [
            ['22/08/2026', '1.0', 'Initial Prototype Phase submission document', '[Student ID]'],
        ],
    )
    doc.add_page_break()


def build_toc_placeholder(doc):
    add_heading(doc, 'Table of Contents', 1)
    sections = [
        '1. Introduction',
        '2. Problem Statement',
        '3. Prototype Objectives',
        '4. System Architecture',
        '5. Technology Stack',
        '6. Implemented Features',
        '7. Database Design',
        '8. Machine Learning Module',
        '9. User Interface Design',
        '10. Installation & Running Instructions',
        '11. Test Cases',
        '12. Conclusion',
    ]
    for s in sections:
        add_para(doc, s)
    doc.add_page_break()


def build_introduction(doc):
    add_heading(doc, '1. Introduction', 1)
    add_para(
        doc,
        'This document presents the Prototype Phase deliverable for the Smart Student '
        'Performance & Prediction System, developed as part of the CS619 Final Year Project '
        'at Virtual University of Pakistan (Group CS619_13297_2).',
    )
    add_para(
        doc,
        'The prototype is a working web-based application that demonstrates how teachers '
        'and administrators manage student academic records and how machine learning is used '
        'to predict student performance. The system integrates a modern web frontend, a REST '
        'API backend, a MySQL database, and a Python Flask machine learning microservice.',
    )
    add_para(
        doc,
        'The purpose of the Prototype Phase is to validate core functionality, user interface '
        'design, database integration, and a simple machine learning prediction workflow before '
        'full implementation in later project phases.',
    )


def build_problem_statement(doc):
    add_heading(doc, '2. Problem Statement', 1)
    add_para(
        doc,
        'Educational institutions need an efficient way to manage student academic data '
        '(marks, attendance, grades) and identify students who may underperform before '
        'final examinations. Manual tracking is time-consuming and reactive rather than '
        'predictive.',
    )
    add_para(
        doc,
        'The Smart Student Performance & Prediction System addresses this by providing:',
    )
    add_bullet(doc, 'Centralized student record management for administrators.')
    add_bullet(doc, 'Marks and attendance entry for teachers.')
    add_bullet(doc, 'Automatic grade calculation based on assessment components.')
    add_bullet(doc, 'Machine learning-based prediction of final academic performance (grade A/B/C/D/F).')
    add_bullet(doc, 'Secure role-based access for administrators and teachers.')


def build_objectives(doc):
    add_heading(doc, '3. Prototype Objectives', 1)
    add_table(
        doc,
        ['Objective', 'Description', 'Status'],
        [
            ['Authentication', 'Registration, login, logout with secure password handling', 'Implemented'],
            ['Admin — Student Management', 'Add and view student records', 'Implemented'],
            ['Teacher — Attendance', 'Record attendance and view attendance percentage', 'Implemented'],
            ['Teacher — Marks Entry', 'Enter quiz, assignment, and midterm marks', 'Implemented'],
            ['Teacher — ML Prediction', 'Predict student performance using trained ML model', 'Implemented'],
            ['Teacher — Grades', 'View calculated grade and percentage', 'Implemented'],
            ['ML Training', 'Train model on 20–50 record dataset using scikit-learn', 'Implemented'],
            ['Database Integration', 'Persistent storage using MySQL', 'Implemented'],
        ],
    )


def build_architecture(doc):
    add_heading(doc, '4. System Architecture', 1)
    add_para(
        doc,
        'The system follows a three-tier architecture with a dedicated machine learning '
        'microservice:',
    )
    add_bullet(doc, 'Presentation Tier: Next.js 15 web application (React + Tailwind CSS) on port 3000.')
    add_bullet(doc, 'Application Tier: NestJS REST API (Node.js + TypeORM) on port 3001.')
    add_bullet(doc, 'ML Tier: Python Flask service with scikit-learn on port 5000.')
    add_bullet(doc, 'Data Tier: MySQL 8.x database (smart_student).')
    add_para(doc, 'Architecture flow:', bold=True)
    add_para(
        doc,
        'User (Browser) → Next.js Frontend → NestJS API → MySQL Database\n'
        'NestJS API → Flask ML Service (for training and prediction)',
    )
    add_para(
        doc,
        'This architecture separates concerns: the web UI handles user interaction, the '
        'NestJS backend manages business logic and data access, and the Flask service '
        'handles all machine learning operations as required by the prototype specification.',
    )


def build_tech_stack(doc):
    add_heading(doc, '5. Technology Stack', 1)
    add_table(
        doc,
        ['Component', 'Technology', 'Purpose'],
        [
            ['Programming Language', 'Python, TypeScript/JavaScript', 'ML service and full-stack application'],
            ['ML Framework', 'Flask', 'REST API for model training and prediction'],
            ['Backend Framework', 'NestJS + TypeORM', 'Business logic and database access'],
            ['Frontend', 'Next.js 15, HTML/CSS (Tailwind CSS)', 'User interface'],
            ['Database', 'MySQL 8.x', 'Persistent data storage'],
            ['ML Libraries', 'scikit-learn, pandas, numpy', 'Model training and data processing'],
            ['Version Control', 'Git / GitHub', 'Source code management'],
            ['IDE', 'VS Code / Cursor', 'Development environment'],
        ],
    )
    add_para(
        doc,
        'Note: The assignment suggests Django/Flask with Bootstrap. This prototype uses '
        'Flask for the ML module (as required) and a modern Next.js frontend with Tailwind CSS '
        'for improved UI/UX. Core ML requirements (Python, Flask, scikit-learn, pandas, numpy) '
        'are fully satisfied.',
        italic=True,
    )


def build_features(doc):
    add_heading(doc, '6. Implemented Features', 1)

    add_heading(doc, '6.1 Registration and Login', 2)
    add_bullet(doc, 'Administrator and Teacher login using email and password.')
    add_bullet(doc, 'User registration with role selection (Teacher / Administrator).')
    add_bullet(doc, 'Secure authentication using bcrypt password hashing and JWT tokens.')
    add_bullet(doc, 'Logout functionality with session invalidation.')
    add_bullet(doc, 'Account lock after 5 failed login attempts (30-minute lockout).')
    add_bullet(doc, 'Demo accounts: admin@smartstudent.edu / Admin@123, teacher@smartstudent.edu / Teacher@123.')

    add_heading(doc, '6.2 Administrator Features', 2)
    add_bullet(doc, 'Add new student records (name, roll number, email, program, contact).')
    add_bullet(doc, 'View, search, filter, and sort student list.')
    add_bullet(doc, 'Bulk import students via CSV file (sample-students.csv).')
    add_bullet(doc, 'Soft delete student records.')
    add_bullet(doc, 'Train ML model from Predictions page.')

    add_heading(doc, '6.3 Teacher Features', 2)
    add_bullet(doc, 'Record daily attendance (Present / Absent / Late) with automatic percentage calculation.')
    add_bullet(doc, 'Enter quiz, assignment, midterm, and final marks for students.')
    add_bullet(doc, 'Batch marks entry for multiple students.')
    add_bullet(doc, 'Predict individual or all students using the ML model.')
    add_bullet(doc, 'View predicted final grade (A/B/C/D/F) and percentage on Predictions page.')
    add_bullet(doc, 'View calculated grades and percentages on Grades page.')

    add_heading(doc, '6.4 Feature Mapping to Prototype Requirements', 2)
    add_table(
        doc,
        ['Prototype Requirement', 'Implementation', 'Screen / API'],
        [
            ['Admin/Teacher login', 'JWT-based auth', '/login'],
            ['Secure logout', 'POST /api/auth/logout', 'Dashboard sidebar'],
            ['Add student', 'Student CRUD', '/students'],
            ['View student list', 'GET /api/students', '/students'],
            ['Enter attendance %', 'Daily attendance → auto %', '/attendance'],
            ['Enter quiz/assignment/midterm marks', 'Marks module', '/marks'],
            ['ML prediction', 'Flask Random Forest', '/predictions'],
            ['View grade & percentage', 'Grade calculation', '/grades'],
        ],
    )


def build_database(doc):
    add_heading(doc, '7. Database Design', 1)
    add_para(doc, 'Database name: smart_student (MySQL 8.x)')
    add_para(doc, 'Main tables:', bold=True)
    add_table(
        doc,
        ['Table', 'Purpose', 'Key Fields'],
        [
            ['users', 'System users (admin, teacher)', 'id, name, email, password, role'],
            ['students', 'Student records', 'id, name, rollNumber, program, email'],
            ['marks', 'Assessment marks', 'studentId, type, score, maxScore, weight'],
            ['attendance', 'Daily attendance', 'studentId, date, status'],
            ['predictions', 'ML prediction results', 'studentId, predictedGrade, predictedPercentage, riskLevel'],
            ['grading_config', 'Grade thresholds', 'grade, minPercentage'],
            ['ml_training_runs', 'Model training history', 'modelVersion, algorithm, accuracy, f1Score'],
            ['auth_logs', 'Authentication audit trail', 'userId, event, ipAddress'],
            ['mark_audits', 'Marks change history', 'markId, oldScore, newScore, reason'],
        ],
    )
    add_para(doc, 'Entity Relationships:', bold=True)
    add_bullet(doc, 'One student has many marks, attendance records, and predictions.')
    add_bullet(doc, 'One user (teacher/admin) creates mark audits and auth logs.')
    add_bullet(doc, 'Grading config defines letter grade thresholds (A≥85%, B≥70%, C≥55%, D≥40%, F<40%).')


def build_ml(doc):
    add_heading(doc, '8. Machine Learning Module', 1)

    add_heading(doc, '8.1 Overview', 2)
    add_para(
        doc,
        'The ML module is implemented as a Python Flask microservice (ml-service/app.py) '
        'using scikit-learn, pandas, and numpy. It exposes REST endpoints for model training '
        'and prediction.',
    )

    add_heading(doc, '8.2 Training Dataset', 2)
    add_para(
        doc,
        'A sample CSV dataset with 50 student records is provided at '
        'ml-service/ml-training-data.csv. Each record contains:',
    )
    add_table(
        doc,
        ['Column', 'Description'],
        [
            ['attendancePercentage', 'Student attendance percentage (0–100)'],
            ['quizAverage', 'Average quiz score percentage'],
            ['assignmentAverage', 'Average assignment score percentage'],
            ['midtermScore', 'Midterm exam score percentage'],
            ['finalScore', 'Actual/target final score (used for training labels)'],
        ],
    )

    add_heading(doc, '8.3 Model Details', 2)
    add_bullet(doc, 'Algorithm: Random Forest Classifier (scikit-learn).')
    add_bullet(doc, 'Alternative: Decision Tree Classifier (configurable).')
    add_bullet(doc, 'Features: Attendance %, Quiz Average, Assignment Average, Midterm Score.')
    add_bullet(doc, 'Output: Predicted final grade — A, B, C, D, or F.')
    add_bullet(doc, 'Preprocessing: StandardScaler normalization, SimpleImputer for missing values.')
    add_bullet(doc, 'Evaluation: Accuracy, Precision, Recall, F1-Score, 5-fold cross-validation.')

    add_heading(doc, '8.4 Prediction Workflow', 2)
    steps = [
        'Teacher selects a student on the Predictions page.',
        'NestJS backend extracts features from marks and attendance in MySQL.',
        'Features are sent to Flask ML service via POST /predict.',
        'Random Forest model returns predictedGrade (A/B/C/D/F), percentage, and confidence.',
        'Result is saved to predictions table and displayed on screen.',
    ]
    for i, step in enumerate(steps, 1):
        add_para(doc, f'{i}. {step}')

    add_heading(doc, '8.5 ML API Endpoints', 2)
    add_table(
        doc,
        ['Endpoint', 'Method', 'Description'],
        [
            ['/health', 'GET', 'Check ML service status'],
            ['/train', 'POST', 'Train model on provided dataset'],
            ['/predict', 'POST', 'Predict grade for one student'],
        ],
    )


def build_ui(doc):
    add_heading(doc, '9. User Interface Design', 1)
    add_para(
        doc,
        'The prototype includes the following main screens. Screenshots should be captured '
        'from the running application and inserted below before final submission.',
    )
    screens = [
        ('Figure 9.1 — Login Page', '/login', 'Email/password login with Smart Student logo. Demo credentials displayed.'),
        ('Figure 9.2 — Dashboard', '/dashboard', 'Overview with navigation sidebar for all modules.'),
        ('Figure 9.3 — Students Management', '/students', 'Administrator view: add, edit, search, and import students.'),
        ('Figure 9.4 — Marks Entry', '/marks', 'Teacher view: enter quiz, assignment, midterm marks.'),
        ('Figure 9.5 — Attendance', '/attendance', 'Record daily attendance with percentage summary.'),
        ('Figure 9.6 — ML Predictions', '/predictions', 'Predicted grade (A/B/C/D/F), percentage, and risk level.'),
        ('Figure 9.7 — Grades', '/grades', 'Calculated letter grades and percentages for all students.'),
    ]
    for title, route, desc in screens:
        add_para(doc, title, bold=True)
        add_para(doc, f'Route: {route}')
        add_para(doc, desc)
        p = doc.add_paragraph('[Insert screenshot here]')
        p.runs[0].italic = True
        p.runs[0].font.color.rgb = RGBColor(0x80, 0x80, 0x80)
        doc.add_paragraph()


def build_installation(doc):
    add_heading(doc, '10. Installation & Running Instructions', 1)

    add_heading(doc, '10.1 Prerequisites', 2)
    add_bullet(doc, 'Node.js 18+')
    add_bullet(doc, 'Python 3.10+')
    add_bullet(doc, 'MySQL 8.x')

    add_heading(doc, '10.2 Database Setup', 2)
    add_para(doc, 'CREATE DATABASE smart_student CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;')

    add_heading(doc, '10.3 Run Backend (NestJS)', 2)
    add_para(doc, 'cd backend\nnpm install\nnpm run seed\nnpm run start:dev\n→ http://localhost:3001/api')

    add_heading(doc, '10.4 Run ML Service (Flask)', 2)
    add_para(doc, 'cd ml-service\npython3 -m venv venv\nsource venv/bin/activate\npip install -r requirements.txt\npython app.py\n→ http://localhost:5000')

    add_heading(doc, '10.5 Run Frontend (Next.js)', 2)
    add_para(doc, 'cd frontend\nnpm install\nnpm run dev\n→ http://localhost:3000')

    add_heading(doc, '10.6 Demo Workflow', 2)
    demo = [
        'Login as teacher@smartstudent.edu / Teacher@123',
        'Go to Attendance → record attendance for students',
        'Go to Marks → enter quiz, assignment, midterm marks',
        'Login as admin@smartstudent.edu → Predictions → Train Model',
        'Click Predict on a student → view predicted grade (A/B/C/D/F)',
        'Go to Grades → view calculated grades and percentages',
    ]
    for i, step in enumerate(demo, 1):
        add_para(doc, f'{i}. {step}')


def build_test_cases(doc):
    add_heading(doc, '11. Test Cases', 1)

    cases = [
        ('TC-01', 'User Login (Valid)', 'User registered and verified',
         '1. Open /login\n2. Enter admin@smartstudent.edu / Admin@123\n3. Click Sign In',
         'User redirected to dashboard; JWT token issued', ''),
        ('TC-02', 'User Login (Invalid Password)', 'User exists',
         '1. Enter valid email, wrong password\n2. Click Sign In',
         'Error message displayed; failed attempt logged', ''),
        ('TC-03', 'Account Lockout', 'User exists',
         '1. Enter wrong password 5 times',
         'Account locked for 30 minutes; lock message shown', ''),
        ('TC-04', 'User Registration', 'Email not registered',
         '1. Open /register\n2. Fill form and submit',
         'Success message; verification email sent', ''),
        ('TC-05', 'Add Student (Admin)', 'Logged in as Administrator',
         '1. Go to Students\n2. Add student with name, roll number, program\n3. Save',
         'Student appears in student list', ''),
        ('TC-06', 'View Student List', 'Students exist in database',
         '1. Go to Students page',
         'All students displayed with search/filter options', ''),
        ('TC-07', 'Enter Marks (Teacher)', 'Logged in as Teacher; student exists',
         '1. Go to Marks\n2. Select student\n3. Enter quiz, assignment, midterm scores\n4. Save',
         'Marks saved successfully; audit trail created', ''),
        ('TC-08', 'Record Attendance', 'Logged in as Teacher',
         '1. Go to Attendance\n2. Select date\n3. Mark present/absent/late\n4. Save',
         'Attendance saved; percentage updated', ''),
        ('TC-09', 'ML Model Training', 'ML service running; admin logged in',
         '1. Go to Predictions\n2. Click Train Model',
         'Model trained; accuracy metrics displayed', ''),
        ('TC-10', 'ML Prediction', 'Model trained; student has marks and attendance',
         '1. Go to Predictions\n2. Click Predict for a student',
         'Predicted grade (A/B/C/D/F) and percentage displayed', ''),
        ('TC-11', 'View Grades', 'Students have marks entered',
         '1. Go to Grades page',
         'Letter grade and percentage shown for each student', ''),
        ('TC-12', 'Logout', 'User logged in',
         '1. Click Logout in sidebar',
         'Session cleared; redirected to login page', ''),
    ]

    add_table(
        doc,
        ['ID', 'Test Case', 'Precondition', 'Steps', 'Expected Result', 'Status'],
        cases,
    )


def build_conclusion(doc):
    add_heading(doc, '12. Conclusion', 1)
    add_para(
        doc,
        'The Prototype Phase of the Smart Student Performance & Prediction System successfully '
        'demonstrates all core requirements specified in the CS619 Prototype Phase assignment:',
    )
    add_bullet(doc, 'Secure registration and login for administrators and teachers.')
    add_bullet(doc, 'Student record management by administrators.')
    add_bullet(doc, 'Marks and attendance entry by teachers.')
    add_bullet(doc, 'Machine learning-based prediction of final grades (A/B/C/D/F).')
    add_bullet(doc, 'Grade and percentage viewing.')
    add_bullet(doc, 'MySQL database integration and Flask/scikit-learn ML workflow.')
    add_para(
        doc,
        'Future phases will expand the system with additional SRS features including advanced '
        'analytics, report exports (CSV/PDF), email verification workflows, and deployment '
        'to a production environment.',
    )
    doc.add_paragraph()
    add_para(doc, '— End of Document —', bold=True)


def main():
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    doc = Document()

    style = doc.styles['Normal']
    style.font.name = 'Calibri'
    style.font.size = Pt(11)

    build_cover(doc)
    build_revision_history(doc)
    build_toc_placeholder(doc)
    build_introduction(doc)
    build_problem_statement(doc)
    build_objectives(doc)
    build_architecture(doc)
    build_tech_stack(doc)
    build_features(doc)
    build_database(doc)
    build_ml(doc)
    build_ui(doc)
    build_installation(doc)
    build_test_cases(doc)
    build_conclusion(doc)

    doc.save(OUTPUT_PATH)
    print(f'Document saved to: {os.path.abspath(OUTPUT_PATH)}')


if __name__ == '__main__':
    main()
