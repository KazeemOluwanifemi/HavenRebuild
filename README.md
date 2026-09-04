# CareVia Backend — Healthcare Coordination Platform (MVP)

> **Note**: This repository contains an **MVP backend** for a Nigerian healthcare coordination platform. It is designed specifically to demonstrate and validate the core healthcare coordination workflow between employees/patients, employers, Health Maintenance Organizations (HMOs), and healthcare providers. It is **not** a full enterprise healthcare or insurance system.

---

## 📑 Table of Contents

1. [Project Overview](#1-project-overview)
   - [Core Relationship & Flow](#core-relationship--flow)
   - [MVP Scope vs. Out-of-Scope](#mvp-scope-vs-out-of-scope)
2. [Core Architecture](#2-core-architecture)
   - [Multi-Tenant Architecture](#multi-tenant-architecture)
   - [Tenancy vs. User Authentication](#tenancy-vs-user-authentication)
3. [Authentication and Authorization](#3-authentication-and-authorization)
   - [Authentication Model](#authentication-model)
   - [Role-Based Access Control (RBAC) & Tenant Context](#role-based-access-control-rbac--tenant-context)
4. [Functional Requirements & Domain Modules](#4-functional-requirements--domain-modules)
   - [4.1 User Management & Identity](#41-user-management--identity)
   - [4.2 Organization Management](#42-organization-management)
   - [4.3 Organization Membership & Staff Invitations](#43-organization-membership--staff-invitations)
   - [4.4 Employer Module](#44-employer-module)
   - [4.5 HMO Management Module](#45-hmo-management-module)
   - [4.6 Healthcare Provider Module](#46-healthcare-provider-module)
   - [4.7 Patient Management & Self-Service Portal](#47-patient-management--self-service-portal)
   - [4.8 Appointment Lifecycle Management](#48-appointment-lifecycle-management)
   - [4.9 Instant HMO Eligibility Verification](#49-instant-hmo-eligibility-verification)
5. [Database Architecture & Data Models](#5-database-architecture--data-models)
   - [Identifier Strategy: Internal ID vs. Public UUID](#identifier-strategy-internal-id-vs-public-uuid)
   - [Prisma Schema Models](#prisma-schema-models)
   - [Database Enums](#database-enums)
   - [Database Relationships Summary](#database-relationships-summary)
6. [API Specification & Documentation](#6-api-specification--documentation)
   - [Standard Response Formats](#standard-response-formats)
   - [HTTP Status Codes & Error Handling](#http-status-codes--error-handling)
   - [API Endpoints Summary](#api-endpoints-summary)
   - [Selected Endpoint Examples](#selected-endpoint-examples)
7. [Technology Stack](#7-technology-stack)
8. [Project Structure](#8-project-structure)
9. [Project Setup & Local Development](#9-project-setup--local-development)
   - [Prerequisites](#prerequisites)
   - [Installation](#installation)
   - [Environment Variables](#environment-variables)
   - [Database Migration & Client Generation](#database-migration--client-generation)
   - [Running the Application](#running-the-application)
   - [Running Tests & End-to-End Verification](#running-tests--end-to-end-verification)
10. [Security Considerations](#10-security-considerations)
11. [Multi-Tenancy & Tenant Isolation Mechanics](#11-multi-tenancy--tenant-isolation-mechanics)
12. [Development Roadmap](#12-development-roadmap)
    - [Implemented Foundation](#implemented-foundation)
    - [MVP Next Steps](#mvp-next-steps)
    - [Future Scope](#future-scope)
13. [Development Standards & Guidelines](#13-development-standards--guidelines)

---

# 1. Project Overview

The **CareVia Healthcare Coordination Platform** operates as a middleware coordination layer within the Nigerian healthcare ecosystem. The platform bridges the fragmented communication and verification gap between four key stakeholders:

1. **Patients / Employees**: Individuals seeking healthcare services covered under employer-sponsored health plans or individual policies.
2. **Employers**: Corporate organizations that purchase health insurance coverage for their staff and manage corporate benefits.
3. **HMOs (Health Maintenance Organizations)**: Managed care organizations that structure health plans, maintain provider networks, and underwrite care coverage.
4. **Healthcare Providers (Hospitals & Clinics)**: Licensed medical centers, clinics, and hospitals delivering clinical consultations, diagnoses, and medical treatments.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CareVia COORDINATION LAYER                        │
│                                                                        │
│   ┌──────────────┐      ┌────────────────┐      ┌──────────────────┐   │
│   │  EMPLOYERS   │◄────►│      HMOs      │◄────►│    HOSPITALS/    │   │
│   │ (Corporates) │      │  (Underwrite)  │      │    PROVIDERS     │   │
│   └──────┬───────┘      └───────┬────────┘      └────────┬─────────┘   │
│          │                      │                        │             │
│          └──────────────┐       │       ┌────────────────┘             │
│                         ▼       ▼       ▼                              │
│                     ┌───────────────────────┐                          │
│                     │  PATIENTS / EMPLOYEES │                          │
│                     └───────────────────────┘                          │
└────────────────────────────────────────────────────────────────────────┘
```

![ER Diagram](./docs/images/ERD.png)

> **Important**: The platform itself **does not sell insurance policies**, underwrite clinical risk, or handle financial claims settlement. It serves strictly as a digital coordination, eligibility verification, and record management layer.

---

### Core Relationship & Flow

The real-world lifecycle coordinated by the platform follows this sequence:

```text
Employee / Patient
       │
       ▼
Employer (Corporate Sponsor)
       │
       ▼
HMO Partnership & Plan Assignment
       │
       ▼
HMO Enrollment & Member Identification Number
       │
       ▼
Approved In-Network Healthcare Provider (Hospital)
       │
       ▼
Instant Eligibility Verification
       │
       ▼
Clinical Encounter (Consultation, Diagnosis & Prescription)
```

#### Step-by-Step Coordination Lifecycle:
1. **Employer Onboarding**: An employer creates an organization workspace on the platform.
2. **HMO Partnership**: The employer establishes a digital partnership with an HMO.
3. **Patient & Employee Enrollment**: The HMO creates a health plan and enrolls employees with unique HMO policy identification numbers.
4. **Provider Network Integration**: The HMO adds accredited hospitals and clinics to its approved provider network.
5. **Hospital Patient Registration**: A hospital registers or onboards the patient with a hospital-scoped record.
6. **Service & Appointment Booking**: The patient or hospital schedules a clinical appointment.
7. **Instant HMO Eligibility Verification**: When the patient visits the hospital, the provider checks the patient's HMO number against the platform. The system checks:
   - Does the patient have an **active HMO enrollment**?
   - Is the associated **health plan active**?
   - Is the hospital an **approved in-network provider** for the HMO?
8. **Clinical Care & Secure Prescription**: The doctor records a diagnosis and issues prescriptions authenticated with secondary credential verification.

---

### MVP Scope vs. Out-of-Scope

To maintain high development velocity and technical clarity, the MVP scope is strictly focused on core coordination workflows:

| In-Scope (MVP Core) | Out-of-Scope (Future Scope) |
| :--- | :--- |
| Multi-tenant organization workspaces (`EMPLOYER`, `HMO`, `HOSPITAL`) | Real-time insurance policy purchasing & payment processing |
| Centralized User Authentication & RBAC | Claims adjudication, claims billing & settlement engines |
| Email verification & Password recovery flows | Full National Health Insurance Authority (NHIA) gateway |
| Staff invitation lifecycle with email notifications | Pharmacy marketplace & logistics integrations |
| HMO plan configuration & Employer-HMO partnerships | Laboratory ordering & pathology marketplace |
| Patient onboarding & hospital-scoped medical records | Telemedicine & WebRTC live video consultations |
| Instant HMO eligibility verification engine | AI diagnostic assistants & medical triage algorithms |
| Appointment scheduling & status updates | Complex HL7/FHIR hospital legacy interoperability |
| Clinical diagnosis logging & password-confirmed prescriptions | Advanced corporate billing & multi-tier insurance riders |

---

# 2. Core Architecture

### Multi-Tenant Architecture

The platform uses a single-database, multi-tenant architecture where business entities operate within segregated workspaces represented by the `Organization` model.

The platform supports three distinct organization tenant types:
* **`EMPLOYER`**: Corporate organizations managing staff health benefits.
* **`HMO`**: Health Maintenance Organizations managing health plans, provider networks, and enrollments.
* **`HOSPITAL`** (Provider): Hospitals, medical centers, and specialist clinics providing patient care.

```text
                                PLATFORM
                                   │
                 ┌─────────────────┼─────────────────┐
                 │                 │                 │
                 ▼                 ▼                 ▼
             EMPLOYER             HMO            HOSPITAL
             (Tenant)          (Tenant)          (Tenant)
                 │                 │                 │
                 └─────────┐       │       ┌─────────┘
                           │       │       │
                           ▼       ▼       ▼
                                PATIENT
                           (Platform User)
```

---

### Tenancy vs. User Authentication

A foundational principle of the architecture is:

> **User authentication is completely decoupled from organization tenancy.**

* **Patients** are global, platform-level users. They are *not* tenants and can interact with multiple hospitals and HMOs without belonging to an organization workspace.
* **Staff and Administrators** log in through the centralized user authentication system. Their operational permissions and tenant context are resolved via the `OrganizationMember` relationship.

```text
User (Global Account)
 ├── Patient Record (Optional personal healthcare profile)
 └── OrganizationMember (Workspace Context)
          ├── Organization (Tenant: Employer, HMO, or Hospital)
          ├── Role (e.g., HMO_ADMIN, DOCTOR, ORG_ADMIN)
          └── Membership Status (ACTIVE, PENDING, SUSPENDED)
```

---

# 3. Authentication and Authorization

### Authentication Model

Authentication is handled centrally using JSON Web Tokens (JWT) and secure HTTP cookies or `Authorization: Bearer <token>` headers:

1. **User Login**: Users authenticate using their email and password.
2. **Token Generation**: A signed JWT containing `userId` and `accountType` is issued.
3. **Session Integrity**: The `checkAuth` middleware decodes the JWT and validates that the user account still exists and is active in the database (preventing ghost token usage).

```text
User Submits Credentials
        │
        ▼
Centralized Auth Controller
        │
        ▼
Issue Signed JWT (User ID)
        │
        ▼
checkAuth Middleware Validates Identity
```

---

### Role-Based Access Control (RBAC) & Tenant Context

Tenant isolation is enforced via the `requireOrgRole` middleware. The application **never blindly trusts** role or organization assertions provided by the client:

```text
Incoming Request (/api/v1/hmo/:hmoId/plans)
        │
        ▼
checkAuth (Resolves req.user.userId from JWT)
        │
        ▼
requireOrgRole Middleware
        │
        ├── 1. Extract Target Organization ID (Route Param / Header / Body)
        ├── 2. Query OrganizationMember for (userId + organizationId)
        ├── 3. Validate Membership Status == ACTIVE
        ├── 4. Validate Role matches Allowed Roles (e.g., HMO_ADMIN)
        │
        ▼
Attach req.organization & req.orgMember Context
        │
        ▼
Controller Executes within Verified Tenant Scope
```

#### Supported System Roles (`OrganizationRole`):
* `ORG_ADMIN`: Organization workspace administrator (all tenant types).
* `STAFF`: General workspace staff (e.g., HR coordinator, hospital admin staff).
* `HMO_ADMIN`: High-level HMO administrator with plan creation and partnership rights.
* `HMO_OFFICER`: Operational HMO officer managing patient enrollments and approvals.
* `PROVIDER_ADMIN`: Hospital administrator managing clinic staff and patient registries.
* `DOCTOR`: Licensed physician authorized to conduct appointments, record diagnoses, and issue prescriptions.

---

# 4. Functional Requirements & Domain Modules

## 4.1 User Management & Identity

The user domain manages authentication, credentials, and verification lifecycles:
* **Account Registration**: Supports `PATIENT` and `ORGANIZATION` account types.
* **Email Verification**: Cryptographically generated 6-digit tokens sent via Brevo transactional emails with 15-minute expiration windows.
* **Authentication**: Password hashing using `bcrypt` (10 salt rounds) and JWT session generation.
* **Password Recovery**: Secure, time-limited reset tokens allowing users to reset credentials without administrative intervention.
* **Profile Management**: Viewing and updating user profile data.

---

## 4.2 Organization Management

Organizations act as the core tenant boundary:
* **Creation**: Self-service organization creation with type specification (`EMPLOYER`, `HMO`, `HOSPITAL`).
* **Workspaces**: Endpoint for users to list all organization workspaces they have access to.
* **Details & Metadata**: Storing address, contact information, city, state, and verification status.

---

## 4.3 Organization Membership & Staff Invitations

Organizations manage access via formal invitation and membership lifecycles:
* **Staff Invitations**: Admins send email invitations specifying the recipient's role and target organization.
* **Token Verification**: Public endpoints to inspect invitation validity before account setup.
* **Invitation Acceptance**: Invited staff accept invitations, set their passwords, and are automatically enrolled as `ACTIVE` organization members.
* **Directory & Role Revocation**: Listing workspace members and revoking invitations.

---

## 4.4 Employer Module

* **HMO Partnership Management**: Employers review, accept, or decline partnership requests initiated by HMOs.
* **Employee Health Coordination**: Tracks employee associations with HMOs and active health plans.

---

## 4.5 HMO Management Module

* **Health Plan Creation**: HMO admins define health plans with detailed coverage descriptions.
* **Employer Partnerships**: Requesting and establishing corporate partnerships with employers.
* **Provider Network Management**: Enrolling accredited hospitals into the HMO's approved provider directory.
* **Patient Enrollment**: Assigning unique, searchable HMO policy numbers (`hmoNumber`) linked to specific employer partnerships and health plans.

---

## 4.6 Healthcare Provider Module

* **Hospital Patient Onboarding**: Hospitals register patients under a hospital-scoped medical record number (`hospitalNumber`).
* **Patient Directory**: Hospital staff view and search registered hospital patients.
* **Clinical Records**: Authorized doctors log diagnoses against appointment records.
* **Secondary-Verified Prescriptions**: Doctors issue prescriptions containing medication, dosage, frequency, and duration. **Prescription finalization requires secondary password verification** to prevent unauthorized issuance.

---

## 4.7 Patient Management & Self-Service Portal

* **Patient Account Activation**: Patients onboarded by hospitals or employers activate self-service accounts via email verification tokens.
* **Personal Profile (`/api/v1/patient/me`)**: Patients view their registered biodata, HMO enrollments, and linked hospital records.
* **Prescription History (`/api/v1/patient/prescriptions`)**: Patients view all confirmed prescriptions issued to them across providers.

---

## 4.8 Appointment Lifecycle Management

The appointment engine coordinates patient visits:

```text
Patient
   │
   ▼
Submit Appointment Request (Provider ID, HMO ID, Scheduled Date, Service)
   │
   ▼
Status: PENDING
   │
   ├────────► Provider Reviews Request
   │                 │
   │                 ├── APPROVE (Status: CONFIRMED)
   │                 └── DECLINE (Status: CANCELLED)
   │
   ▼
Clinical Encounter Completed (Status: COMPLETED)
```

Supported Services (`HealthcareService`):
* `CONSULTATION`
* `IMMUNIZATION`
* `MEDICATION`

---

## 4.9 Instant HMO Eligibility Verification

Eligibility verification is a high-performance cross-tenant service that provides real-time verification before medical services are rendered:

```text
Hospital Reception / Doctor submits:
  - HMO Member Number
  - Healthcare Provider ID
        │
        ▼
Verification Engine Checks:
  1. Does the HMO enrollment exist? ──────────────► [FAIL: Patient not found]
  2. Is enrollment status ACTIVE? ────────────────► [FAIL: Enrollment suspended/inactive]
  3. Is the linked HMO plan active? ──────────────► [FAIL: Health plan expired/disabled]
  4. Is the Employer-HMO partnership active? ─────► [FAIL: Employer contract inactive]
  5. Is the Provider in the HMO network (ACTIVE)? ► [FAIL: Hospital not in-network]
        │
        ▼
Returns Verification Result:
  {
    "eligible": true,
    "patient": { "name": "Chidi Nnamdi", "email": "..." },
    "plan": { "name": "Corporate Gold", "hmoName": "Hygeia Care HMO" },
    "provider": { "name": "St. Jude CareVia Hospital" }
  }
```

---

# 5. Database Architecture & Data Models

The backend utilizes **PostgreSQL** managed through **Prisma ORM**.

### Identifier Strategy: Internal ID vs. Public UUID

The database implements a two-tier identification strategy across all primary models:

```text
id (Integer / Serial Autoincrement)
 ├── Internal database primary key
 ├── High-performance foreign key indexes and joins
 └── Never exposed to external clients in production API responses

uuid (UUID v4 / String)
 ├── Universally Unique Public Identifier
 ├── Safe for public exposure in URLs, API responses, and client state
 └── Prevents ID enumeration attacks
```

---

### Prisma Schema Models

```prisma
// 1. Central User Account
model User {
  id                 Int               @id @default(autoincrement())
  uuid               String            @unique @default(uuid()) @db.Uuid
  firstName          String
  lastName           String
  email              String            @unique
  password           String
  accountType        AccountType
  isEmailVerified    Boolean           @default(false)
  isIdentityVerified Boolean           @default(false)
  isActive           Boolean           @default(true)
  verificationToken  String?           @unique
  verificationTokenExpiry DateTime?
  resetToken         String?           @unique
  resetTokenExpiry   DateTime?
  organizationMembers OrganizationMember[]
  appointments       Appointment[]
  patient            Patient?
  createdAt          DateTime          @default(now())
  updatedAt          DateTime          @updatedAt
  @@map("users")
}

// 2. Organization Tenant
model Organization {
  id                 Int               @id @default(autoincrement())
  uuid               String            @unique @default(uuid()) @db.Uuid
  name               String
  type               OrganizationType
  email              String?
  phone              String?
  address            String?
  city               String?
  state              String?
  isActive           Boolean           @default(true)
  isIdentityVerified Boolean           @default(false)
  organizationMembers OrganizationMember[]
  employerHMOsAsEmployer EmployerHMO[]  @relation("EmployerHMO_Employer")
  employerHMOsAsHMO      EmployerHMO[]  @relation("EmployerHMO_HMO")
  hmoPlans           HMOPlan[]         @relation("HMOPlans")
  hmoProvidersAsHMO  HMOProvider[]     @relation("HMOProvider_HMO")
  hmoProvidersAsHospital HMOProvider[] @relation("HMOProvider_Hospital")
  hospitalPatients   HospitalPatient[]
  invitations        OrganizationInvitation[]
  createdAt          DateTime          @default(now())
  updatedAt          DateTime          @updatedAt
  @@map("organizations")
}

// 3. Organization Membership (Tenant Membership & RBAC)
model OrganizationMember {
  id             Int              @id @default(autoincrement())
  uuid           String           @unique @default(uuid()) @db.Uuid
  userId         Int
  organizationId Int
  role           OrganizationRole
  status         MembershipStatus @default(PENDING)
  user           User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization   Organization     @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
  @@unique([userId, organizationId])
  @@map("organization_members")
}

// 4. Staff Invitations
model OrganizationInvitation {
  id             Int              @id @default(autoincrement())
  uuid           String           @unique @default(uuid()) @db.Uuid
  organizationId Int
  email          String
  role           OrganizationRole
  token          String           @unique
  expiresAt      DateTime
  status         InvitationStatus @default(PENDING)
  organization   Organization     @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
  @@map("organization_invitations")
}

// 5. Global Patient Record
model Patient {
  id               Int               @id @default(autoincrement())
  uuid             String            @unique @default(uuid()) @db.Uuid
  userId           Int?              @unique
  firstName        String
  lastName         String
  email            String            @unique
  phone            String?
  dateOfBirth      DateTime?
  gender           String?
  user             User?             @relation(fields: [userId], references: [id], onDelete: SetNull)
  hospitalPatients HospitalPatient[]
  enrollments      HMOEnrollment[]
  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt
  @@map("patients")
}

// 6. Hospital-Scoped Patient Profile
model HospitalPatient {
  id             Int          @id @default(autoincrement())
  uuid           String       @unique @default(uuid()) @db.Uuid
  hospitalId     Int
  patientId      Int
  hospitalNumber String
  hospital       Organization @relation(fields: [hospitalId], references: [id], onDelete: Cascade)
  patient        Patient      @relation(fields: [patientId], references: [id], onDelete: Cascade)
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt
  @@unique([hospitalId, patientId])
  @@unique([hospitalId, hospitalNumber])
  @@map("hospital_patients")
}

// 7. Employer <-> HMO Partnership
model EmployerHMO {
  id          Int               @id @default(autoincrement())
  uuid        String            @unique @default(uuid()) @db.Uuid
  employerId  Int
  hmoId       Int
  status      EmployerHMOStatus @default(PENDING)
  employer    Organization      @relation("EmployerHMO_Employer", fields: [employerId], references: [id], onDelete: Cascade)
  hmo         Organization      @relation("EmployerHMO_HMO", fields: [hmoId], references: [id], onDelete: Cascade)
  enrollments HMOEnrollment[]
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt
  @@unique([employerId, hmoId])
  @@map("employer_hmos")
}

// 8. HMO Health Plan
model HMOPlan {
  id          Int             @id @default(autoincrement())
  uuid        String          @unique @default(uuid()) @db.Uuid
  hmoId       Int
  name        String
  description String?
  isActive    Boolean         @default(true)
  hmo         Organization    @relation("HMOPlans", fields: [hmoId], references: [id], onDelete: Cascade)
  enrollments HMOEnrollment[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
  @@map("hmo_plans")
}

// 9. HMO Patient Enrollment
model HMOEnrollment {
  id            Int                 @id @default(autoincrement())
  uuid          String              @unique @default(uuid()) @db.Uuid
  patientId     Int
  employerHmoId Int
  planId        Int
  hmoNumber     String              @unique
  status        HMOEnrollmentStatus @default(PENDING)
  patient       Patient             @relation(fields: [patientId], references: [id], onDelete: Cascade)
  employerHmo   EmployerHMO         @relation(fields: [employerHmoId], references: [id], onDelete: Cascade)
  plan          HMOPlan             @relation(fields: [planId], references: [id], onDelete: Restrict)
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt
  @@map("hmo_enrollments")
}

// 10. HMO Provider Network
model HMOProvider {
  id         Int               @id @default(autoincrement())
  uuid       String            @unique @default(uuid()) @db.Uuid
  hmoId      Int
  providerId Int
  status     HMOProviderStatus @default(PENDING)
  hmo        Organization      @relation("HMOProvider_HMO", fields: [hmoId], references: [id], onDelete: Cascade)
  provider   Organization      @relation("HMOProvider_Hospital", fields: [providerId], references: [id], onDelete: Cascade)
  createdAt  DateTime          @default(now())
  updatedAt  DateTime          @updatedAt
  @@unique([hmoId, providerId])
  @@map("hmo_providers")
}

// 11. Appointment
model Appointment {
  id                String                 @id @default(uuid())
  hospitalId        Int
  hmoId             Int
  scheduledAt       DateTime
  appointmentStatus AppointmentStatus      @default(PENDING)
  type              AppointmentRequestType
  service           HealthcareService
  userId            Int
  user              User                   @relation(fields: [userId], references: [id], onDelete: Cascade)
  prescription      Prescription?
  diagnosis         Diagnosis?
  createdAt         DateTime               @default(now())
  updatedAt         DateTime               @updatedAt
  @@map("appointments")
}

// 12. Clinical Prescription
model Prescription {
  id               Int         @id @default(autoincrement())
  uuid             String      @unique @default(uuid()) @db.Uuid
  appointmentId    String      @unique
  medication       String
  dosage           String
  frequency        String
  duration         String
  confirmedAt      DateTime?
  securityVerified Boolean     @default(false)
  appointment      Appointment @relation(fields: [appointmentId], references: [id], onDelete: Cascade)
  createdAt        DateTime    @default(now())
  updatedAt        DateTime    @updatedAt
  @@map("prescriptions")
}

// 13. Clinical Diagnosis
model Diagnosis {
  id            Int         @id @default(autoincrement())
  uuid          String      @unique @default(uuid()) @db.Uuid
  appointmentId String      @unique
  diagnosis     String
  appointment   Appointment @relation(fields: [appointmentId], references: [id], onDelete: Cascade)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  @@map("diagnoses")
}
```

---

### Database Enums

| Enum Name | Enum Values | Description |
| :--- | :--- | :--- |
| `AccountType` | `PATIENT`, `ORGANIZATION` | Top-level account category |
| `OrganizationType` | `EMPLOYER`, `HMO`, `HOSPITAL` | Tenant categorization |
| `OrganizationRole` | `ORG_ADMIN`, `STAFF`, `HMO_ADMIN`, `HMO_OFFICER`, `PROVIDER_ADMIN`, `DOCTOR` | RBAC roles within a workspace |
| `MembershipStatus` | `ACTIVE`, `PENDING`, `SUSPENDED` | Status of a user in an organization |
| `InvitationStatus` | `PENDING`, `ACCEPTED`, `EXPIRED`, `REVOKED` | Organization staff invite state |
| `EmployerHMOStatus`| `PENDING`, `ACTIVE`, `SUSPENDED`, `TERMINATED`, `REJECTED` | Employer-HMO contract status |
| `HMOProviderStatus`| `PENDING`, `ACTIVE`, `SUSPENDED`, `TERMINATED` | Hospital network accreditation status |
| `HMOEnrollmentStatus` | `PENDING`, `ACTIVE`, `SUSPENDED`, `TERMINATED` | Patient coverage validity state |
| `AppointmentStatus`| `PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED` | Appointment lifecycle phase |
| `AppointmentRequestType` | `REQUEST`, `CANCEL`, `RESCHEDULE` | Patient appointment action |
| `HealthcareService`| `CONSULTATION`, `IMMUNIZATION`, `MEDICATION` | Clinical service category |

---

# 6. API Specification & Documentation

The backend adheres to RESTful API conventions under the `/api/v1` namespace.

### Standard Response Formats

#### Successful Response (`200 OK`, `201 Created`):
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "key": "value"
  }
}
```

#### Validation Error (`422 Unprocessable Entity`):
```json
{
  "success": false,
  "message": [
    "Invalid email format",
    "Password must be at least 8 characters long"
  ]
}
```

#### Application Error (`400`, `401`, `403`, `404`):
```json
{
  "success": false,
  "message": "Forbidden: You are not an active member of this organization",
  "errors": {
    "code": "MEMBERSHIP_REQUIRED"
  }
}
```

---

### HTTP Status Codes & Error Handling

| Code | Meaning | Description |
| :--- | :--- | :--- |
| `200` | OK | Successful fetch, update, or verification operation |
| `201` | Created | Successful resource creation (signup, org create, appointment, prescription) |
| `400` | Bad Request | Missing required header/parameters or malformed request |
| `401` | Unauthorized | Missing/invalid JWT token, expired session, or secondary auth failure |
| `403` | Forbidden | Authenticated user lacks required organization membership or role |
| `404` | Not Found | Target resource does not exist |
| `422` | Unprocessable Entity | Zod request schema validation failed |
| `500` | Internal Server Error | Unhandled runtime exception caught by global error middleware |

---

### API Endpoints Summary

#### Authentication (`/api/v1/auth`)
* `POST /api/v1/auth/signup` — Register new user account.
* `POST /api/v1/auth/login` — Authenticate and receive JWT.
* `POST /api/v1/auth/verify-email` — Verify email via 6-digit code.
* `POST /api/v1/auth/resend-verification` — Request a fresh email verification code.
* `POST /api/v1/auth/forgot-password` — Initiate password recovery.
* `POST /api/v1/auth/reset-password` — Reset password using recovery token.
* `POST /api/v1/auth/logout` — Clear session cookies.

#### Organization & Memberships (`/api/v1/organization`)
* `POST /api/v1/organization/create` — Create an organization workspace (`checkAuth`).
* `GET  /api/v1/organization/my-workspaces` — List workspaces for the authenticated user (`checkAuth`).
* `GET  /api/v1/organization/:orgId` — Get organization workspace details (`requireOrgRole()`).
* `GET  /api/v1/organization/:orgId/members` — List workspace members directory (`requireOrgRole()`).
* `POST /api/v1/organization/:orgId/leave` — Leave an organization workspace (`requireOrgRole()`).
* `POST /api/v1/organization/:orgId/invitations` — Invite staff member (`requireOrgRole(["ORG_ADMIN", ...])`).
* `GET  /api/v1/organization/:orgId/invitations` — List active invitations (`requireOrgRole(["ORG_ADMIN", ...])`).
* `DELETE /api/v1/organization/:orgId/invitations/:invitationId` — Revoke invitation.
* `GET  /api/v1/organization/invitations/verify/:token` — Public invitation preview.
* `POST /api/v1/organization/invitations/accept` — Public invitation acceptance & password setup.

#### Patient Management & Activation (`/api/v1/hospital-patients`)
* `POST /api/v1/hospital-patients/:hospitalId/patients` — Register patient under hospital.
* `GET  /api/v1/hospital-patients/:hospitalId/patients` — List registered hospital patients.
* `GET  /api/v1/hospital-patients/activate/verify` — Verify patient activation token.
* `POST /api/v1/hospital-patients/activate` — Activate patient self-service account.

#### Patient Portal & Appointments (`/api/v1/patient`)
* `GET  /api/v1/patient/me` — Get patient profile and healthcare relationships (`checkAuth`).
* `GET  /api/v1/patient/prescriptions` — Get patient's prescription history (`checkAuth`).
* `POST /api/v1/patient/request-appointment` — Submit appointment request.
* `PUT  /api/v1/patient/cancel-appointment` — Cancel appointment.
* `PUT  /api/v1/patient/reschedule-appointment` — Reschedule appointment.

#### HMO Operations & Network (`/api/v1/hmo`)
* `POST /api/v1/hmo/:hmoId/plans` — Create HMO health plan (`requireOrgRole(["HMO_ADMIN", "ORG_ADMIN"])`).
* `GET  /api/v1/hmo/:hmoId/plans` — List HMO health plans.
* `POST /api/v1/hmo/:hmoId/employers/connect` — Request Employer-HMO partnership.
* `POST /api/v1/hmo/:employerId/partnerships/:partnershipId/respond` — Employer accepts/declines partnership.
* `GET  /api/v1/hmo/:orgId/partnerships` — List partnerships for organization.
* `POST /api/v1/hmo/:hmoId/providers/connect` — Add provider to HMO network.
* `GET  /api/v1/hmo/:hmoId/providers` — List HMO provider directory.
* `POST /api/v1/hmo/:hmoId/enrollments` — Enroll patient in HMO plan (`requireOrgRole(hmoStaffRoles)`).
* `GET  /api/v1/hmo/:hmoId/enrollments` — List HMO enrollments.

#### Clinical & Eligibility (`/api/v1/clinical`)
* `POST /api/v1/clinical/eligibility-check` — Instant HMO eligibility verification (`checkAuth`).
* `POST /api/v1/clinical/appointments/:appointmentId/diagnosis` — Record clinical diagnosis (`requireOrgRole(["DOCTOR", "PROVIDER_ADMIN"])`).
* `POST /api/v1/clinical/appointments/:appointmentId/prescription` — Issue prescription with password verification (`requireOrgRole(["DOCTOR", "PROVIDER_ADMIN"])`).
* `GET  /api/v1/clinical/appointments/:appointmentId/summary` — Get clinical summary of appointment.

---

### Selected Endpoint Examples

#### 1. User Registration
`POST /api/v1/auth/signup`
```json
// Request Body
{
  "firstName": "Dr. Sarah",
  "lastName": "Smith",
  "email": "dr.sarah@CareViahospital.com",
  "password": "SecurePassword123!",
  "accountType": "ORGANIZATION"
}

// Response (201 Created)
{
  "success": true,
  "message": "User registered successfully. Check email for verification code."
}
```

#### 2. User Login
`POST /api/v1/auth/login`
```json
// Request Body
{
  "email": "dr.sarah@CareViahospital.com",
  "password": "SecurePassword123!"
}

// Response (200 OK)
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "uuid": "4fa85f64-5717-4562-b3fc-2c963f66afa6",
      "firstName": "Dr. Sarah",
      "lastName": "Smith",
      "email": "dr.sarah@CareViahospital.com",
      "accountType": "ORGANIZATION"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 3. Create Organization Workspace
`POST /api/v1/organization/create`
*Headers: `Authorization: Bearer <token>`*
```json
// Request Body
{
  "name": "St. Jude CareVia Hospital",
  "email": "contact@stjude.com",
  "phone": "08011223344",
  "address": "14 Kingsway Road",
  "city": "Ikoyi",
  "state": "Lagos",
  "orgType": "HOSPITAL"
}

// Response (201 Created)
{
  "success": true,
  "message": "Organization created successfully",
  "data": {
    "id": 1,
    "uuid": "8b52f1e2-9d31-41b2-8419-f9c4ad1b7891",
    "name": "St. Jude CareVia Hospital",
    "type": "HOSPITAL",
    "role": "ORG_ADMIN"
  }
}
```

#### 4. Instant HMO Eligibility Check
`POST /api/v1/clinical/eligibility-check`
*Headers: `Authorization: Bearer <token>`*
```json
// Request Body
{
  "hmoNumber": "HMO-TEST-849201",
  "providerId": 1
}

// Response (200 OK - Eligible)
{
  "success": true,
  "message": "Eligibility check complete",
  "data": {
    "eligible": true,
    "patient": {
      "name": "Chidi Nnamdi",
      "email": "patient@example.com"
    },
    "plan": {
      "name": "Corporate Gold Health Plan",
      "hmoName": "Hygeia Care HMO"
    },
    "provider": {
      "name": "St. Jude CareVia Hospital"
    }
  }
}
```

#### 5. Issue Prescription with Secondary Password Verification
`POST /api/v1/clinical/appointments/9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d/prescription`
*Headers: `Authorization: Bearer <token>`, `x-organization-id: 1`*
```json
// Request Body
{
  "medication": "Azithromycin",
  "dosage": "500mg",
  "frequency": "Once daily",
  "duration": "3 days",
  "confirmPassword": "SecurePassword123!"
}

// Response (201 Created)
{
  "success": true,
  "message": "Prescription issued and authenticated successfully",
  "data": {
    "id": 1,
    "uuid": "4c94d21e-128a-4428-b09e-711e51b11e2f",
    "medication": "Azithromycin",
    "dosage": "500mg",
    "securityVerified": true,
    "confirmedAt": "2026-09-04T09:18:00.000Z"
  }
}
```

---

# 7. Technology Stack

| Layer / Purpose | Technology | Version | Description |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js | `>= 18.0.0` | JavaScript runtime (ES Modules mode) |
| **Web Framework** | Express | `^5.2.1` | HTTP routing, middleware, and request dispatching |
| **Database** | PostgreSQL | `>= 14.0` | Relational database engine |
| **ORM** | Prisma ORM | `^7.9.1` | Type-safe database client and schema migration tool |
| **Validation** | Zod | `^4.4.3` | Schema definition and request body/query validation |
| **Authentication** | JSONWebToken | `^9.0.3` | Signed token-based authentication |
| **Password Hashing** | Bcrypt | `^6.0.0` | Cryptographic password hashing and salting |
| **Email Service** | Brevo SDK (`@getbrevo/brevo`) | `^6.0.3` | Transactional email delivery API |
| **Logging** | Pino & Pino-HTTP | `^10.3.1` | Structured, high-performance JSON logger |
| **Parsing & CORS** | Cookie-Parser & CORS | `^1.4.7` / `^2.8.6` | HTTP cookie parsing and Cross-Origin Resource Sharing |
| **Identifier Utility** | UUID | `^14.0.2` | Cryptographically random UUID v4 generation |

---

# 8. Project Structure

The repository follows a clean, layered architectural separation of concerns:

```text
CareViaRebuild/
├── backend/
│   ├── email/                           # Transactional email layer
│   │   ├── brevo.config.js              # Brevo API client initialization
│   │   ├── email.js                     # Email dispatch helper functions
│   │   └── emailTemplates.js            # HTML email templates (Invites, OTPs, Reset)
│   │
│   ├── lib/                             # Core library singletons
│   │   └── prisma.js                    # Prisma client singleton instance
│   │
│   ├── prisma/                          # Database schema & migrations
│   │   └── schema.prisma                # Complete Prisma entity & relation schema
│   │
│   ├── scripts/                         # Automation & validation scripts
│   │   └── test-mvp.js                  # Comprehensive E2E verification test suite
│   │
│   ├── src/                             # Application source code
│   │   ├── controllers/                 # Request handlers & response formatting
│   │   │   ├── appointment.controller.js
│   │   │   ├── auth.controller.js
│   │   │   ├── clinical.controller.js
│   │   │   ├── hmo.controller.js
│   │   │   ├── invitation.controller.js
│   │   │   ├── organization.controller.js
│   │   │   ├── patient-management.controller.js
│   │   │   └── patient-portal.controller.js
│   │   │
│   │   ├── middleware/                  # Express middleware pipeline
│   │   │   ├── auth.middleware.js       # JWT validation & user session check
│   │   │   ├── error.middleware.js      # Centralized error handler (Zod & AppError)
│   │   │   └── rbac.middleware.js       # Tenant context & role enforcement
│   │   │
│   │   ├── routes/                      # REST API route definitions
│   │   │   ├── auth.route.js
│   │   │   ├── clinical.route.js
│   │   │   ├── hmo.route.js
│   │   │   ├── organization.route.js
│   │   │   ├── patient-management.route.js
│   │   │   └── patient.route.js
│   │   │
│   │   ├── schema/                      # Zod validation schemas
│   │   │   ├── appointment_schema.js
│   │   │   ├── auth.schema.js
│   │   │   ├── clinical.schema.js
│   │   │   ├── hmo.schema.js
│   │   │   ├── invitation.schema.js
│   │   │   ├── org.schema.js
│   │   │   └── patient_mgmt.schema.js
│   │   │
│   │   ├── services/                    # Business logic & database operations
│   │   │   ├── appointment.service.js
│   │   │   ├── auth.service.js
│   │   │   ├── clinical.service.js
│   │   │   ├── hmo.service.js
│   │   │   ├── invitation.service.js
│   │   │   ├── organization.service.js
│   │   │   ├── patient-management.service.js
│   │   │   └── patient-portal.service.js
│   │   │
│   │   ├── utils/                       # Shared utility helpers
│   │   │   ├── AppError.js              # Custom HTTP operational error class
│   │   │   └── cookies.js               # Cookie setting/clearing utilities
│   │   │
│   │   └── index.js                     # Express app initialization & server entry point
│   │
│   ├── .env                             # Local environment configuration (gitignored)
│   ├── package.json                     # Project manifest & dependency definitions
│   └── prisma.config.mjs                # Prisma tooling configuration
│
└── README.md                            # Comprehensive technical documentation
```

---

# 9. Project Setup & Local Development

### Prerequisites

Ensure the following tools are installed on your workstation:
* **Node.js**: `v18.0.0` or higher ([Download Node.js](https://nodejs.org/))
* **npm**: `v9.0.0` or higher (bundled with Node.js)
* **PostgreSQL**: `v14.0` or higher ([Download PostgreSQL](https://www.postgresql.org/download/))

---

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/KazeemOluwanifemi/CareViaRebuild.git
   cd CareViaRebuild/backend
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

---

### Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
cp .env.example .env
```

Configure the environment variables:

```env
# Database Connection URL (PostgreSQL)
DATABASE_URL="postgresql://postgres:password@localhost:5432/CareVia_db?schema=public"

# JSON Web Token Secret
JWT_SECRET="your-super-secret-jwt-signing-key-here"

# Brevo (Sendinblue) Transactional Email Service
BREVO_API_KEY="your-brevo-api-key"
BREVO_EMAIL="no-reply@CareViahealth.ng"

# Application Environment & Ports
NODE_ENV="DEVELOPMENT"
PORT=8030
FRONTEND_URL="http://localhost:3000"
```

---

### Database Migration & Client Generation

1. **Apply migrations and update database schema**:
   ```bash
   npx prisma migrate dev --name init
   ```

2. **Generate the Prisma client**:
   ```bash
   npx prisma generate
   ```

3. **(Optional) Inspect data via Prisma Studio**:
   ```bash
   npx prisma studio
   ```

---

### Running the Application

* **Start the development server (with auto-reload)**:
  ```bash
  npm run dev
  ```
  The API will be available at `http://localhost:8030`.

* **Health Check**:
  Visit `http://localhost:8030/health` or run:
  ```bash
  curl http://localhost:8030/health
  # Response: {"status": "backend running"}
  ```

---

### Running Tests & End-to-End Verification

The repository includes a comprehensive, automated end-to-end verification script (`scripts/test-mvp.js`) that exercises all 16 core workflows across authentication, multi-tenant workspace setup, patient onboarding, HMO plan creation, network linking, eligibility checking, and clinical prescriptions.

1. Ensure the server is running in one terminal:
   ```bash
   npm run dev
   ```

2. In a separate terminal, execute the test suite:
   ```bash
   npm test
   # OR
   npm run test:mvp
   ```

---

# 10. Security Considerations

While this repository is scoped as an MVP, several security protections are implemented:

* **Cryptographic Password Hashing**: Passwords are never stored in plaintext. They are salted and hashed using `bcrypt` (10 rounds).
* **Ghost Token Mitigation**: The authentication middleware (`checkAuth`) verifies that the underlying user account is still active in PostgreSQL on every request, preventing access from revoked or deleted users with otherwise valid JWT signatures.
* **Secondary Credential Verification for Prescriptions**: Clinical prescription creation requires the attending doctor to re-verify their credentials (`confirmPassword`) before a prescription record is committed to the database.
* **Tenant Boundary Protection**: The `requireOrgRole` middleware verifies organization membership in the database for each tenant-scoped route. Tenant IDs supplied in headers or params are strictly cross-referenced against the authenticated user's active memberships.
* **Public Identifier Obfuscation**: The system maintains separate internal autoincrement integer IDs for high-performance indexing while exposing random UUID v4 identifiers in public endpoints to avoid ID enumeration vulnerabilities.
* **Strict Input Validation**: All inbound payloads are validated using `Zod` schemas before reaching service layers, mitigating injection and malformed parameter attacks.

> **Disclaimer**: This is an MVP codebase. It does **not** yet claim compliance with full enterprise healthcare standards (such as full HIPAA/NDPR certification, hardware security modules (HSM) for digital signatures, or immutable audit logs).

---

# 11. Multi-Tenancy & Tenant Isolation Mechanics

Tenant isolation is enforced through a strict 4-step pipeline:

```text
1. Authentication Phase
   Request with Bearer Token ──► checkAuth Middleware ──► Decodes req.user.userId

2. Tenant Resolution Phase
   Extracts organizationId from URL parameters (:orgId, :hmoId, :hospitalId)
   OR Request Header ("x-organization-id")

3. Database Membership Lookup
   SELECT * FROM organization_members
   WHERE userId = req.user.userId AND organizationId = extractedOrgId

4. Status & Role Verification
   ├── Is member.status == "ACTIVE"? (If NO ──► 403 Forbidden)
   └── Is member.role in allowedRoles? (If NO ──► 403 Forbidden)
   
5. Request Context Enrichment
   Attaches req.organization, req.orgMember, req.organizationId to the Express request
```

---

# 12. Development Roadmap

### Implemented Foundation (Currently in Repository)
- [x] Centralized User authentication (Signup, Login, Logout).
- [x] Email verification & password reset with Brevo email delivery.
- [x] Multi-tenant Organization workspaces (`EMPLOYER`, `HMO`, `HOSPITAL`).
- [x] Organization membership management and RBAC middleware.
- [x] Staff email invitation and password onboarding workflow.
- [x] Hospital patient onboarding with hospital-scoped medical numbers.
- [x] Patient self-service account activation and profile portal.
- [x] HMO health plan creation and management.
- [x] Employer <-> HMO partnership request and response flow.
- [x] HMO provider network directory enrollment.
- [x] HMO patient enrollment with unique policy identification numbers.
- [x] Instant cross-tenant HMO eligibility verification engine.
- [x] Appointment request, cancellation, and rescheduling engine.
- [x] Clinical diagnosis recording for appointments.
- [x] Doctor prescription issuing with secondary password authentication.
- [x] Comprehensive End-to-End automated test suite (`scripts/test-mvp.js`).

---

### MVP Next Steps (Near-Term)
- [ ] Granular health plan benefit sub-limits (e.g., Optical, Dental, Surgical limits).
- [ ] Provider appointment approval/decline management UI endpoints.
- [ ] Appointment date/time slot collision detection.
- [ ] Patient medical history summary aggregation across multiple hospital visits.
- [ ] Automated email notifications for appointment status changes and prescription issuance.

---

### Future Scope (Post-MVP / Enterprise Expansion)
- [ ] **Claims Processing Engine**: Provider claim submission, HMO adjudication, and pre-authorization codes (PAC).
- [ ] **Billing & Settlement**: Automated payment gateway integrations, premium collection, and capitation payouts.
- [ ] **NHIA Gateway Integration**: Direct interoperability with the National Health Insurance Authority database.
- [ ] **Pharmacy & Lab Marketplace**: Digital prescription routing to community pharmacies and diagnostic laboratories.
- [ ] **Telemedicine Suite**: WebRTC-powered video consultations and in-app chat.
- [ ] **Healthcare Interoperability**: FHIR / HL7 standard export adapters for external Hospital Management Systems (HMS).

---

# 13. Development Standards & Guidelines

To maintain architectural integrity and clean code standards, all contributors must adhere to the following rules:

1. **Layered Separation of Concerns**:
   - **Routes (`src/routes`)**: Define HTTP verbs, URLs, and apply middleware.
   - **Controllers (`src/controllers`)**: Parse requests, execute validation schemas, call services, and return standardized JSON responses.
   - **Services (`src/services`)**: Contain all business logic and database queries using Prisma. Controllers should never make direct Prisma queries.
   - **Schemas (`src/schema`)**: Define declarative validation rules using Zod.

2. **Tenant-Aware Querying**:
   - Always scope database queries by the verified `organizationId` from `req.organizationId`. Never trust unverified client-supplied tenant identifiers.

3. **Consistent Error Handling**:
   - Throw `AppError(message, statusCode, details)` inside service layers for operational errors.
   - All errors are captured automatically by `src/middleware/error.middleware.js`.

4. **Environment Configuration**:
   - Never commit sensitive keys, passwords, or connection strings to version control. Always use `.env` and provide defaults in documentation.

---

<p align="center">
  <b>CareVia Healthcare Coordination Platform — MVP Backend</b><br>
  Built with Node.js, Express, Prisma & PostgreSQL.
</p>
