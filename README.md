# MediSwift EHR - Hospital Management System (HMS)

MediSwift is a modular, production-ready, and secure Hospital Information System designed for electronic health record (EHR) registry tracking, physician scheduling, invoice calculating, pharmacy stock controls, and laboratory test workflows.

---

## 🚀 Key Features

- **Decoupled Architecture**: Fully containerized backend (Node + Express + Prisma) and frontend (React 19 + TypeScript + Tailwind + Vite).
- **Stateful Authentication**: Secure JWT session tokens with HTTP-only refresh cookies, automatic interceptor refreshes, and Role-Based Access Control (RBAC).
- **Electronic Health Records**: Full CRUD patient charts with diagnostic history timelines, emergency listings, and allergies alerts.
- **Invoicing & Billing**: Outpatient fee calculators, cash/card/insurance payments posting, and a print-optimized billing layout.
- **Diagnostics Lab**: Test request orders, status tracking, and file uploads (with Multer file checking).
- **Pharmacy Controls**: Current stock counts tracker, batch/expiry audits, and low safety-stock highlights.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Zustand, TanStack Query, React Hook Form, Recharts, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, SQLite (local development dev.db) / MySQL (production schema scripts).
- **Security**: CORS headers, Helmet policies, express-rate-limit bounds, bcryptjs password hashing.
- **Deployment**: Docker, docker-compose, Nginx reverse proxy, PM2.

---

## ⚙️ Local Development Quickstart

Ensure you have **Node.js (v20+)** and **NPM (v10+)** installed.

### 1. Install Workspace Dependencies
From the root project workspace, execute:
```bash
# Installs workspace dependencies + server + client
npm run install:all
```

### 2. Database Sync & Seeding (SQLite Dev database)
The local development environment uses SQLite out-of-the-box. The sync and seed script will populate the database with **50 Patients, 20 Doctors, 100 Appointments, 100 Bills, and 100 Medicines**.
```bash
# Sync prisma models and compile database
npx prisma generate --schema=server/prisma/schema.prisma
npx --prefix server prisma db push --schema=server/prisma/schema.prisma

# Execute seeder script
npx --prefix server prisma db seed
```

### 3. Launch Development Server
```bash
# Spawns both Node API and Vite frontend concurrently
npm run dev
```

- **Frontend client**: `http://localhost:5173`
- **Backend Server API**: `http://localhost:5000`

---

## 🔑 Seeding Credentials (Password: `Password@123`)

For quick developer evaluation, use the shortcuts on the Login Page, or manually input:
- **Admin**: `admin@mediswift.com`
- **Doctor**: `doctor@mediswift.com`
- **Receptionist**: `receptionist@mediswift.com`

---

## 🐳 Docker Production Setup (MySQL + Nginx)

For staging/production environments, a normalized MySQL database and Nginx reverse proxy configurations are provided.
To spawn:
```bash
docker-compose up --build
```
This runs:
- **MySQL DB** on port `3306` (uses persistent volumes).
- **Express Backend** on port `5000` (mapped through proxy).
- **Nginx static server** serving compiled React assets on port `80`.
