# Hospital Management System (HMS) - Comprehensive Architecture & System Design

**Version:** 1.0  
**Framework:** Laravel 13 / Inertia.js v3 / React 19 / TypeScript / Tailwind CSS v4  
**Date:** October 2026  

---

## 1. Executive Summary & Purpose

The **Hospital Management System (HMS)** is an enterprise healthcare management application engineered to digitalize and automate the day-to-day clinical, pharmaceutical, diagnostic, administrative, and financial operations of a clinic or multi-department hospital.

The application unifies multi-department workflows into a cohesive, real-time ecosystem:
- **Patient Intake & Registration**: Reception-managed registration, queue assignment, demographic and allergy profiling, visit creation, and initial consultation invoicing.
- **Outpatient Clinical Workflow**: Doctor consultation portal, clinical notes, vital signs capture, ICD/diagnostic impressions, electronic prescriptions, and diagnostic lab test orders.
- **Pharmacy & Pharmaceutical Supply Chain**: Drug catalog management with therapeutic families and dosage metadata, procurement & supplier purchase tracking, prescription fulfillment with automated inventory deduction, and direct over-the-counter (OTC) retail transactions.
- **Laboratory Information System (LIS)**: Medical lab order processing, sample collection lifecycle, test result entry with technician sign-off, and automated settlement dispatch to reception.
- **Financial Accounting & Billing**: Unified multi-service billing (consultation fees, pharmacy items, laboratory tests), partial/complete payment workflows, cashier audit verification ("Payment Checks"), auto-generated thermal/PDF receipts, operating expense tracking, and periodic financial auditing reports.
- **Dual Localization (i18n)**: Native bilingual support for English (`en`) and Dari/Persian (`prs`) with full RTL/LTR bidirectional UI adaptability.
- **Security & Modern Identity**: Multi-factor authentication (2FA/TOTP), FIDO2 Passkeys (WebAuthn), and granular role-based access control (RBAC).

---

## 2. System Architecture & Technology Stack

The platform is designed around a modern monolithic **SPA (Single-Page Application)** architecture powered by **Inertia.js v3**, bridging a robust **Laravel 13** backend with a high-performance **React 19** frontend without the latency and state synchronization overhead of a decoupled REST/GraphQL API.

```
+-------------------------------------------------------------------------------+
|                                CLIENT LAYER                                   |
|  React 19 + TypeScript | Tailwind CSS v4 | Radix UI | Recharts | Lucide / Tabler |
|  Inertia.js v3 Client SPA (Real-time reactivity, Forms, Visits, Modals)       |
|  Bilingual i18n Context (English 'en' & Dari/Persian 'prs' with RTL support)  |
+-------------------------------------------------------------------------------+
                                      │
                         Inertia HTTP Protocol / XHR
                                      │
+─────────────────────────────────────▼─────────────────────────────────────────+
|                           APPLICATION SERVER (PHP 8.4)                        |
|                                                                               |
|  [ HTTP Kernel & Routing Engine ]                                             |
|  • Laravel 13 Kernel, Fortify Authentication & Route Middleware              |
|  • EnsureUserHasRole (`role:admin,receptionist,doctor,...`)                   |
|  • HandleInertiaRequests (Shared counters: waiting patients, pending Rx)      |
|                                                                               |
|  [ Controller Layer ]                                                         |
|  • ReceptionDashboardController, DoctorDashboardController                   |
|  • PharmacyDashboardController, LaboratoryDashboardController                |
|  • PatientController, VisitController, PrescriptionController                |
|  • LabTestController, InvoiceController, FinanceController, ExpenseController |
|  • Api\MedicineSearchController, Api\NotificationController                  |
|                                                                               |
|  [ Domain Services, Form Requests & Notifications ]                           |
|  • StorePatientRequest, StorePrescriptionRequest, StoreLabTestRequest        |
|  • NewVisitNotification, NewPrescriptionNotification, NewLabOrderNotification |
|  • PDF Engine: Spatie Laravel PDF (Browsershot / Puppeteer) & DomPDF          |
|                                                                               |
|  [ Eloquent ORM & Relational Layer ]                                          |
|  • Enums (UserRole, DoctorSpecialty, DoctorShift, ExpenseCategory, etc.)      |
|  • Relational Models (User, Patient, Visit, Prescription, LabTest, Invoice)   |
|  • Polymorphic MorphOne/MorphMany Invoicing Structures                       |
+───────────────────────────────────────────────────────────────────────────────+
                                      │
                             PDO Database Queries
                                      │
+─────────────────────────────────────▼─────────────────────────────────────────+
|                             PERSISTENCE & STORAGE                             |
|  • Relational Database (MySQL 8+ / PostgreSQL / SQLite 3)                     |
|  • File Storage: Laravel Public Disk (PDF Invoices, Reports, Receipts)        |
|  • Cache & Session: Database / Redis / File-backed Cache & Job Queues        |
+-------------------------------------------------------------------------------+
```

### Detailed Stack Specifications:

| Category | Component / Tool | Version | Description / Role |
| :--- | :--- | :--- | :--- |
| **Backend Framework** | Laravel | 13.x | Core application framework, routing, IOC container, Eloquent ORM |
| **Runtime Language** | PHP | 8.4+ | Typed modern PHP with typed properties, match expressions, promoted properties |
| **Frontend Adapter** | Inertia.js (Laravel & React) | 3.0 | SPA layer eliminating decoupled client-side routing and separate API contracts |
| **UI Framework** | React | 19.x | Component-based view layer |
| **Type Safety** | TypeScript | 5.7+ | End-to-end typing for frontend props, data models, and API interfaces |
| **Type-Safe Routing** | Laravel Wayfinder | 0.1 | Auto-generates TypeScript client functions from Laravel route names & controllers |
| **Styling & Design** | Tailwind CSS | 4.x | Next-generation utility-first CSS engine with Vite plugin integration |
| **UI Primitives** | Radix UI | Latest | Accessible, unstyled UI primitives (Dialogs, Dropdowns, Tooltips, Popovers) |
| **Data Visualization**| Recharts | 3.9+ | Declarative charting for revenue, patient visits, and dispensing volumes |
| **Authentication** | Laravel Fortify & Passkeys | 1.37 / 0.2 | Headless authentication, 2FA TOTP QR codes, WebAuthn passkey registration |
| **Document Generation**| Spatie Laravel PDF & DomPDF | 2.12 / 3.1 | Server-side PDF generation for thermal receipts, prescription sheets, and finance audits |
| **Static Analysis** | Larastan & PHPStan / ESLint | 3.9 / 9.x | Strict static analysis for both PHP backend and TypeScript frontend |
| **Code Style** | Laravel Pint & Prettier | 1.27 / 3.4 | Automated code formatting adhering to Laravel standards |
| **Testing** | PHPUnit | 12.x | Comprehensive feature and unit testing suite |

---

## 3. Role-Based Access Control (RBAC) & Actor Workspaces

The system enforces strict multi-tenant authorization within the hospital through the `App\Enums\UserRole` enum and the `EnsureUserHasRole` middleware.

```mermaid
graph TD
    User([Authenticated User]) --> CheckRole{User Role}
    
    CheckRole -->|admin| AdminDashboard[Full Access to All Modules]
    CheckRole -->|receptionist| ReceptionArea[Reception Dashboard<br/>- Patient Registration<br/>- Visit Queue Management<br/>- Invoicing & Payment Checks<br/>- Expenses & Staff Management]
    CheckRole -->|doctor| DoctorArea[Doctor Dashboard<br/>- Assigned Patient Queue<br/>- Clinical Consultation & Vitals<br/>- Prescriptions & Lab Requests<br/>- Specialty & Shift Profile]
    CheckRole -->|pharmacist| PharmacyArea[Pharmacy Dashboard<br/>- Prescription Dispensing Queue<br/>- Inventory & Reorder Warnings<br/>- Medicine Purchases<br/>- Over-The-Counter Sales]
    CheckRole -->|lab_technician| LabArea[Laboratory Dashboard<br/>- Specimen Intake & Testing<br/>- Results Recording<br/>- Reception Settlement Dispatch]
```

### 1. Receptionist (`receptionist`)
- **Primary View**: `/dashboards/reception`
- **Responsibilities**:
  - Registers new patients and searches existing records by national ID, name, or phone.
  - Initiates visits, assigns doctors, and registers triage vitals/complaints.
  - Issues consultation fee invoices and prints initial payment receipts.
  - Reviews and marks payment status (`pending`, `partial`, `paid`) for pharmacy and lab charges.
  - Performs cashier audits via the **Payment Checks** interface (`invoices.payment-checks`).
  - Records daily operational hospital expenses (`expenses.store`).
  - Manages operational doctor, pharmacist, and lab technician rosters.

### 2. Doctor (`doctor`)
- **Primary View**: `/dashboards/doctor`
- **Responsibilities**:
  - Monitors the real-time queue of waiting patients assigned to their shift.
  - Conducts consultations: records physical examination notes, diagnosis, and treatment plans.
  - Writes electronic prescriptions containing medicines, dosage, frequency, and instructions.
  - Dispatches prescriptions directly to the pharmacy.
  - Orders diagnostic lab tests with customizable priorities (`normal`, `urgent`).
  - Manages personal profile, consultation fees, specialties, and duty shifts.

### 3. Pharmacist (`pharmacist`)
- **Primary View**: `/dashboards/pharmacy`
- **Responsibilities**:
  - Monitors incoming prescriptions from doctors.
  - Inspects medicine stock levels, batch numbers, and reorder levels.
  - Dispenses prescriptions, triggering real-time stock deductions (`Medicine::decrement('stock_quantity')`).
  - Dispatches unpaid prescriptions to Reception for cashier invoicing.
  - Conducts direct walk-in **Over-the-Counter (OTC)** retail sales.
  - Manages catalog: medicines, therapeutic medicine families, dosages, and stock replenishment purchases.

### 4. Laboratory Technician (`lab_technician`)
- **Primary View**: `/dashboards/laboratory`
- **Responsibilities**:
  - Receives diagnostic orders placed by attending doctors or direct walk-in intake.
  - Updates sample collection status (`sample_collected_at`).
  - Conducts analytical procedures and logs structured test results with clinical remarks.
  - Flags tests as completed and dispatches billing requests to reception with specific testing fees.

### 5. Administrator (`admin`)
- Has unrestricted authorization across all controller actions, routes, finance dashboards, user management, and system configuration.

---

## 4. End-to-End Business Workflows

### 4.1. Patient Journey & Clinical Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient
    actor Reception as Receptionist
    actor Doctor as Doctor
    actor Pharmacy as Pharmacist
    actor Lab as Lab Technician

    Patient->>Reception: Arrival & Registration
    Reception->>Reception: Create Patient & Visit (Assign Doctor)
    Reception->>Reception: Generate Initial Invoice (Consultation Fee)
    Reception-->>Patient: Issue Receipt PDF
    Reception->>Doctor: Visit queued (Notify Doctor)

    Doctor->>Doctor: Review vitals & Examine Patient
    Doctor->>Doctor: Log Diagnosis & Clinical Notes
    
    opt Diagnostic Testing Needed
        Doctor->>Lab: Order Lab Test (Notify Lab Tech)
        Lab->>Lab: Sample Collection -> Run Analysis
        Lab->>Lab: Record Result & Complete Test
        Lab->>Reception: Send Lab Charge to Reception
    end

    opt Medication Needed
        Doctor->>Pharmacy: Create Prescription & Send to Pharmacy
        Pharmacy->>Reception: Send Prescription Invoice to Reception
        Reception->>Patient: Collect Payment
        Reception-->>Pharmacy: Payment Confirmed (Notify Dispenser)
        Pharmacy->>Pharmacy: Dispense Medication (Stock auto-decremented)
    end

    Doctor->>Doctor: Mark Visit Completed
```

### 4.2. Pharmacy & Inventory Workflow
1. **Cataloging**: Medicines are defined with unit pricing, purchase pricing, selling pricing, dosage units, stock alert thresholds (`reorder_level`), and associated `MedicineFamily`.
2. **Purchasing**: Stock is replenished through `MedicinePurchase` records, tracking unit costs and supplier details.
3. **Prescription Dispensing**:
   - Prescription received in queue.
   - Pharmacist reviews item availability.
   - Prescription is sent to reception for invoice generation.
   - Upon payment confirmation at reception, the prescription is dispensed, automatically decrementing medicine stock balances in an atomic database transaction.
4. **Over-The-Counter (OTC) Sales**:
   - For non-prescription walk-in customers.
   - Pharmacist creates a cart (`OverTheCounterSale` + `OverTheCounterSaleItem`).
   - Payment is collected and immediate thermal receipt is generated. Stock is deducted.

### 4.3. Financial Auditing & Accounting Cycle
1. **Invoice Aggregation**: Invoices can include multiple polymorphic items tagged with `InvoiceItemType`:
   - `visit`: Clinical consultation fees.
   - `pharmacy`: Prescriptions and dispensaries.
   - `lab`: Blood tests, imaging, and diagnostic fees.
2. **Payment Checks & Reconciliation**:
   - Receptionists verify payments across transactions.
   - Unverified records are audited via `markAsChecked`, recording `checked_by` and `checked_at`.
3. **Expense Tracking**:
   - Hospital operating expenditures are tracked by categories (`Rent`, `Salaries`, `Utilities`, `Supplies`, `Equipment`, `Maintenance`, `Marketing`, `Transportation`, `Other`).
4. **Periodic Financial Reporting**:
   - Generates consolidated financial reports (Daily, Weekly, Monthly).
   - Computes Total Invoiced, Collected Revenue, Pending Receivables, Operating Expenses, and Net Profit.
   - Exports formatted PDF reports using `Spatie\LaravelPdf\Facades\Pdf`.

---

## 5. Database Schema & Entity Relationships

The data layer is built on a normalized relational schema with foreign key constraints, indexes, and transactional boundaries.

```mermaid
erDiagram
    USERS ||--o{ VISITS : "assigned as doctor"
    USERS ||--o{ PRESCRIPTIONS : "doctor / dispenser"
    USERS ||--o{ LAB_TESTS : "doctor"
    USERS ||--o{ LAB_RESULTS : "technician"
    USERS ||--o{ EXPENSES : "recorded_by"
    USERS ||--o{ INVOICES : "checked_by"

    PATIENTS ||--o{ VISITS : "attends"
    PATIENTS ||--o{ INVOICES : "billed_to"

    VISITS ||--o{ PRESCRIPTIONS : "contains"
    VISITS ||--o{ LAB_TESTS : "orders"
    VISITS ||--o| INVOICES : "generates"

    MEDICINE_FAMILIES ||--o{ MEDICINES : "groups"
    MEDICINES ||--o{ MEDICINE_PURCHASES : "restocked_in"
    MEDICINES ||--o{ PRESCRIPTION_ITEMS : "prescribed_in"
    MEDICINES ||--o{ OTC_SALE_ITEMS : "sold_in"

    PRESCRIPTIONS ||--o{ PRESCRIPTION_ITEMS : "items"
    PRESCRIPTIONS ||--o| INVOICES : "linked_to"

    LAB_TESTS ||--o| LAB_RESULTS : "produces"
    LAB_TESTS ||--o| INVOICES : "linked_to"

    OVER_THE_COUNTER_SALES ||--o{ OTC_SALE_ITEMS : "contains"

    INVOICES ||--o{ INVOICE_ITEMS : "line_items"
```

### Key Relational Models:

- **`User`**: Hospital staff entity. Houses role (`UserRole`), doctor specialty (`DoctorSpecialty`), shift (`DoctorShift`), consultation fee, two-factor auth credentials, and WebAuthn passkeys.
- **`Patient`**: Patient master record with full name, national ID, phone, date of birth, gender, address, and critical allergy history.
- **`Visit`**: Clinical consultation event linking a patient to an attending doctor. Stores visit status (`waiting`, `in-progress`, `completed`), service type (`emergency`, `doctor_visit`, `laboratory`), vital signs JSON payload, complaint, diagnosis, and treatment plan.
- **`Prescription` & `PrescriptionItem`**: Prescription container with status (`pending`, `sent`, `dispensed`), instructions, and itemized medications with quantity, dosage, frequency, and duration.
- **`Medicine` & `MedicineFamily`**: Pharmaceutical inventory master table with stock tracking, reorder alert limits, purchase price, and sale price.
- **`MedicinePurchase`**: Ledger of wholesale inventory restock acquisitions with unit and aggregate totals.
- **`OverTheCounterSale` & `OverTheCounterSaleItem`**: Direct point-of-sale retail transactions for walk-in pharmacy customers.
- **`LabTest` & `LabResult`**: Diagnostic investigation records tracking test name, priority (`normal`, `urgent`), sample collection timestamp, completion timestamp, technician findings, and remarks.
- **`Invoice` & `InvoiceItem`**: Unified financial ledger tracking invoice numbers, billing breakdown, payment status (`pending`, `partial`, `paid`), verification timestamps (`checked_at`), and morphable item links (`billable_type`, `billable_id`).
- **`Expense`**: Facility operating costs categorized by `ExpenseCategory` with spent dates and descriptions.

---

## 6. Frontend Architecture & Design System

### 6.1. Inertia.js v3 + React 19 Integration
The application utilizes Inertia.js v3 to bind Laravel controllers to client-side React views:
- **Zero Client Routing Overhead**: Routes are defined centrally in Laravel (`routes/web.php`) and mapped directly to React pages located in `resources/js/pages/`.
- **Laravel Wayfinder**: Typescript route helpers generated dynamically (`@/routes/*`, `@/actions/*`), preventing hardcoded URLs and preventing broken links at compile time.
- **Global Inertia Props**: Handled via `App\Http\Middleware\HandleInertiaRequests`, supplying authenticated user data, real-time counter badges (`waitingPatientsCount`, `pendingPrescriptionsCount`, `unpaidPaymentsCount`), and sidebar toggle states to every page.

### 6.2. UI Design System & Component Taxonomy
- **Color System & Aesthetics**: Clean, clinical aesthetic with tailored slate/blue-gray neutrals, semantic status badges (Emerald for completed/paid, Amber for waiting/pending, Rose for emergency/urgent/unpaid), and subtle micro-animations.
- **Radix UI Primitives**: Accessible modal dialogs (`@radix-ui/react-dialog`), select menus (`@radix-ui/react-select`), tooltips, dropdowns, and collapsible sidebars.
- **Theme & Appearance**: Supports system, light, and dark modes managed through cookie persistence (`HandleAppearance`).
- **Data Tables & Filters**: Debounced search inputs, pagination links, and status filter bars throughout Patients, Prescriptions, Lab Tests, and Invoices.
- **Live Search**: Integrated autocomplete medicine lookup component (`medicine-search-input.tsx`) communicating with `/api/medicines/search`.

### 6.3. Internationalization (i18n) Engine
- Implemented in `resources/js/i18n/` with complete translations for **English** (`en`) and **Dari / Persian** (`prs`).
- Dynamically toggles document direction (`dir="ltr"` or `dir="rtl"`) and adjusts layout geometry and typography automatically.
- Covers 100% of the UI including form validation messages, clinical labels, financial categories, and navigation structures.

---

## 7. Reporting & Document Generation

The system includes automated document generation workflows for clinical and fiscal records:

| Document | Generation Method | View Template | Use Case |
| :--- | :--- | :--- | :--- |
| **Payment Receipt** | Spatie Laravel PDF / DomPDF | `resources/views/pdfs/receipt.blade.php` | Issued to patient upon invoice payment at reception |
| **OTC Pharmacy Receipt** | Spatie Laravel PDF / DomPDF | `resources/views/pdfs/otc-receipt.blade.php` | Immediate cash receipt for over-the-counter pharmacy purchases |
| **Prescription Sheet** | Spatie Laravel PDF / DomPDF | `resources/views/pdfs/prescription.blade.php` | Formal printable prescription with doctor signature block |
| **Finance Periodic Report**| Spatie Laravel PDF / DomPDF | `resources/views/pdfs/finance-report.blade.php` | Multi-page A4 audit report for daily/weekly/monthly accounting |

Receipts are generated server-side and cached in storage under `storage/app/public/receipts/` or `storage/app/public/reports/`, allowing on-demand downloads and permanent archiving.

---

## 8. Development, Infrastructure & Quality Assurance

### 8.1. Environment & Local Development
- **Local Server**: Designed to run cleanly under Laravel Herd, Laravel Sail (Docker), or PHP's built-in server with Vite.
- **Vite Bundler**: Hot Module Replacement (HMR) powered by `@vitejs/plugin-react` and `@tailwindcss/vite`.
- **Database Engine**: Configurable via `.env` for SQLite (local lightweight testing) or MySQL/PostgreSQL (production deployment).

### 8.2. Quality Gates & CI Pipeline
The repository defines automated scripts in `composer.json` and `package.json` to guarantee production-level code hygiene:
- **`composer lint` / `pint`**: Enforces strict Laravel coding standards and PSR-12 formatting.
- **`composer types:check` / `phpstan`**: Runs Larastan static analysis against all PHP models, controllers, and service actions.
- **`npm run types:check` / `tsc`**: Validates TypeScript typing across all React components and pages.
- **`npm run lint:check` / `eslint`**: Runs ESLint with React Compiler and React Hooks lint rules.
- **`npm run format:check` / `prettier`**: Verifies frontend code formatting.
- **`composer test` / `phpunit`**: Executes the comprehensive PHPUnit test suite covering authentication, role middleware, reception flows, pharmacy transactions, laboratory results, and financial balances.

---

## 9. Project Directory Structure

```
hms-system-v1/
├── app/
│   ├── Enums/                     # Type-safe PHP Enums (UserRole, DoctorSpecialty, etc.)
│   ├── Http/
│   │   ├── Controllers/           # Core domain controllers (Patient, Visit, Invoice, etc.)
│   │   │   ├── Api/               # Asynchronous API endpoints (MedicineSearch, Notifications)
│   │   │   └── Dashboard/         # Role-specific dashboard controllers (Doctor, Pharmacy, etc.)
│   │   ├── Middleware/            # Role verification, appearance, Inertia request sharing
│   │   └── Requests/              # Form request validation classes
│   ├── Models/                    # Eloquent data models with relationships & casts
│   ├── Notifications/             # In-app event notifications for clinical handoffs
│   └── Providers/                 # Application service providers (Fortify, AppServiceProvider)
├── bootstrap/                     # Application bootstrap & middleware pipeline configuration
├── config/                        # Laravel framework & package configuration files
├── database/
│   ├── factories/                 # Eloquent model factories for robust test seeding
│   ├── migrations/                # Database schema migrations
│   └── seeders/                   # Demo & master data seeders (DemoSeeder, MedicineSeeder)
├── resources/
│   ├── css/                       # Global stylesheet tokens & Tailwind CSS v4 setup
│   ├── js/
│   │   ├── actions/ & routes/     # Wayfinder auto-generated typed Laravel route bindings
│   │   ├── components/            # Reusable UI component library (Radix wrappers, cards, search)
│   │   ├── hooks/                 # Custom React hooks (appearance, mobile detection, etc.)
│   │   ├── i18n/                  # Bilingual localization files (English & Dari/Persian)
│   │   ├── layouts/               # Application shell, header, and sidebar layouts
│   │   ├── pages/                 # Inertia React page components (organized by domain module)
│   │   └── types/                 # TypeScript interfaces for models, props, and API payloads
│   └── views/
│       ├── app.blade.php          # Main HTML entry point loading Vite & Inertia assets
│       └── pdfs/                  # Blade templates for PDF invoices, prescriptions, and reports
├── routes/
│   ├── web.php                    # Web routes with role middleware guards
│   ├── console.php                # Artisan commands & scheduled tasks
│   └── settings.php               # User settings, security, and profile routes
├── storage/                       # Generated PDF storage, logs, and application cache
├── tests/
│   ├── Feature/                   # Comprehensive end-to-end integration tests by module
│   └── Unit/                      # Isolated unit tests
├── composer.json                  # PHP dependency manifest and automation scripts
├── package.json                   # Node.js dependency manifest, UI libraries, build scripts
├── tsconfig.json                  # TypeScript compiler settings
└── vite.config.ts                 # Vite bundler configuration with Wayfinder & Tailwind v4
```

---

## 10. Summary & Architectural Highlights

1. **Integrated Multi-Disciplinary Workflows**: Replaces isolated paper records with a unified digital lifecycle connecting Reception, Doctors, Pharmacists, and Lab Technicians with minimal friction.
2. **Strict Financial Integrity**: Every service (consultation, medication, diagnostic test) is linked to an auditable invoice. Double-checking verification records prevent billing leakages.
3. **Automated Inventory Tracking**: Eliminates pharmacy stock discrepancies by automatically deducting quantities during prescription dispensing and tracking wholesale acquisitions.
4. **Resilient Type Safety**: End-to-end typing spanning PHP 8.4 Enums/Classes on the server through Laravel Wayfinder to React 19 / TypeScript interfaces on the client.
5. **Localization-First Design**: Seamless accessibility for both international and Dari/Persian-speaking medical personnel through a bidirectional (LTR/RTL) i18n architecture.
