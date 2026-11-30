# 🏥 Vital Link: Enterprise Electronic Health Record & Bed Management

![CI](https://github.com/davidmuir1999/Vital-Link-Triage-Project/actions/workflows/ci.yml/badge.svg) ![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2d3748)

**Vital Link** is a responsive, full-stack Electronic Health Record (EHR) and hospital bed management application. Built in direct collaboration with practicing NHS doctors and nurses, it is engineered to solve real-world clinical bottlenecks in the patient admission-to-discharge workflow.

> **Note to Recruiters & Reviewers:** This repository is intended as a live portfolio demonstration of enterprise architecture, complex state management, and modern clinical UI/UX.

-----

## 🚀 Live Demo & Access

Experience the full hospital workflow by interacting with the application through different user roles.

**🔗 Live application: [vitallinkapp.com](https://vitallinkapp.com)**

### One-Click Role Switching

No typing required: the login page has an **Explore the demo** card for each role, and once inside, the **role switcher** in the top bar changes staff member in one click. It shows the current step of the patient journey (Triage → Bed Bureau → Ward → Cleaning), and after each key action a prompt offers to switch to the role that picks the patient up next.

Switching is a genuine NextAuth sign-in as the seeded account, so the route guards and every Server Action still enforce RBAC. Try opening `/ops` as Cleaning Staff to see the 403. Demo mode is on by default; set `NEXT_PUBLIC_DEMO_MODE="false"` to hide it.

### Demo Credentials

You can also sign in manually to explore the Role-Based Access Control (RBAC) and role-specific dashboards. All accounts use the same password.

| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Triage Nurse** | `triagenurse@nhs.net` | `password` | Admits patients, logs initial vitals, calculates NEWS2 score. |
| **Site Manager** | `manager@nhs.net` | `password` | Oversees hospital capacity, manages SLA priority queues. |
| **Ward Doctor** | `doctor@nhs.net` | `password` | Reviews clinical notes, updates vitals, processes discharges. |
| **Ward Nurse** | `wardnurse@nhs.net` | `password` | Same ward access as doctors: notes, vitals, discharges. |
| **Cleaning Staff**| `cleaner@nhs.net` | `password` | Receives bed cleaning flags, marks beds as available. |

-----

## ⚡ Core Capabilities & Engineering Features

Vital Link is built to handle the complexities of a live hospital environment, moving beyond simple CRUD operations to incorporate business logic, real-time states, and clinical algorithms.

  * **Full Patient Hospital Flow:** End-to-end state tracking of a patient's lifecycle: Triage Arrival $\rightarrow$ Ward Admission $\rightarrow$ Treatment $\rightarrow$ Discharge $\rightarrow$ Bed Cleaning $\rightarrow$ Bed Available.
  * **Automated Clinical Scoring (NEWS2):** An integrated algorithmic engine that processes raw patient vitals (SpO2, HR, BP, Temp, Consciousness) to calculate real-time National Early Warning Scores, automatically flagging deteriorating patients.
  * **SLA & Risk Priority Engine:** A background sorting algorithm that prioritises the patient queue based on clinical risk factors and hospital business rules to prevent SLA breaches and hospital fines.
  * **"God Mode" Patient Simulator:** A built-in simulation tool designed for testing and demonstrations. It allows users to artificially trigger patient deterioration or treatment success to observe how the UI, priority queues, and clinical scores react in real-time.
  * **Clinical Design System:** IBM Plex type, one accent colour, and status colours reserved for clinical meaning (NEWS2 risk, bed state, breach time) from a single source, so a high-risk patient looks the same on every screen. Responsive from ward workstation to phone, with UK date and NHS-number formatting.
  * **Intuitive Drag-and-Drop Workflow:** Frictionless bed management and patient transfer systems utilising modern drag-and-drop mechanics.
  * **Concurrency & Race Condition Mitigation:** Bed assignment claims the target bed with a single conditional write inside a transaction, so two managers dropping patients onto the same bed cannot both succeed. The UI updates optimistically and rolls back on conflict.
  * **Role-Based Access Control (RBAC):** Enforced at two layers: route-level checks in the Next.js proxy, and a `requireRole` guard on every Server Action, so mutations are rejected server-side even if called directly.

-----

## 🏗️ Architecture & Tech Stack

This project was engineered using a modern, scalable JavaScript/TypeScript ecosystem:

### Frontend

  * **React & Next.js (App Router):** Server Components and Server Actions for optimal performance and secure data fetching.
  * **Tailwind CSS & Shadcn UI:** For a highly cohesive, accessible, and responsive clinical interface.

### Backend & Data

* **PostgreSQL:** The core relational database engine handling robust clinical data storage and complex querying.
* **Supabase:** Hosted Postgres plus Realtime WebSocket subscriptions that push vital-sign changes to the bed board.
* **NextAuth.js:** Credentials-based authentication with JWT sessions carrying the user's clinical role.
* **Prisma ORM:** Type-safe database queries and seamless schema migrations.
* **Zod:** Strict runtime type validation and schema declaration to guarantee clinical data integrity before it ever reaches the database.

### Quality Assurance & DevOps

  * **Playwright:** Comprehensive End-to-End (E2E) testing simulating full patient lifecycles and complex browser interactions.
  * **Jest:** Unit testing for isolated clinical algorithms (like the NEWS2 calculator).
  * **GitHub Actions:** CI runs lint, type-checking, Jest and Playwright on every push and pull request.

-----

## 🛠️ Running Locally

Requires Node.js 20.9+ (CI uses Node 24) and a PostgreSQL database (a free Supabase project works).

```bash
cd vital-link
npm install                      # also runs `prisma generate`
cp .env.example .env             # fill in DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, Supabase keys
npx prisma migrate deploy        # apply the schema
npx prisma db seed               # create demo staff accounts and wards (wipes existing data)
npm run dev                      # http://localhost:3000
```

### Tests

```bash
npm test                         # Jest unit tests (NEWS2 engine, bed sorting)
npm run lint
npx playwright test              # E2E golden path; starts the dev server automatically
PORT=3100 npx playwright test    # use another port if 3000 is taken
```

-----