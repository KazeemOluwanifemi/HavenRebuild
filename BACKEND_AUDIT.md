# Haven Backend Audit Report
**Generated:** 2026-09-01  
**Base URL:** `http://localhost:8030`

---

## Table of Contents
1. [System Overview](#system-overview)
2. [Authentication Endpoints](#authentication-endpoints)
3. [Organization Management](#organization-management)
4. [HMO Operations](#hmo-operations)
5. [Clinical Management](#clinical-management)
6. [Patient Management](#patient-management)
7. [Patient Portal](#patient-portal)
8. [Health Check](#health-check)

---

## System Overview

### Technology Stack
- **Framework:** Express.js (Node.js)
- **Database:** PostgreSQL
- **Validation:** Zod
- **Authentication:** JWT (Bearer token in Authorization header)
- **Authorization:** Role-Based Access Control (RBAC)

### Base API Path
All endpoints use `/api/v1/` prefix (except `/health`)

### Response Format (Standard)
```json
{
  "success": true,
  "message": "operation description",
  "data": {}
}
```

### Error Response Format
```json
{
  "success": false,
  "statusCode": 500,
  "message": "error description",
  "details": {}
}
```

---

## Authentication Endpoints

**Base Path:** `/api/v1/auth`  
**Authentication:** None (public endpoints)

### 1. User Signup
- **Method:** `POST`
- **Path:** `/signup`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "firstName": "string (min 3 chars)",
  "lastName": "string (min 3 chars)",
  "email": "string (valid email)",
  "accountType": "PATIENT | ORGANIZATION",
  "password": "string (min 8, must contain: uppercase, lowercase, number, special char)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "user created successfully",
  "data": {
    "id": "integer",
    "uuid": "uuid",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "accountType": "PATIENT | ORGANIZATION",
    "isEmailVerified": false,
    "isIdentityVerified": false,
    "isActive": true,
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `422`: Validation error (invalid input data)
- `409`: Email already exists
- `500`: Database error

---

### 2. User Login
- **Method:** `POST`
- **Path:** `/login`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "email": "string (valid email)",
  "password": "string"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "logged in successfully",
  "data": {
    "user": {
      "id": "integer",
      "uuid": "uuid",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "accountType": "PATIENT | ORGANIZATION",
      "isEmailVerified": boolean,
      "isIdentityVerified": boolean,
      "isActive": boolean
    },
    "token": "JWT bearer token"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `401`: Invalid credentials
- `404`: User not found
- `500`: Server error

---

### 3. Verify Email
- **Method:** `POST`
- **Path:** `/verify-email`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "token": "string (min 1 char)",
  "email": "string (optional, valid email)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "email verified successfully",
  "data": {
    "id": "integer",
    "uuid": "uuid",
    "email": "string",
    "isEmailVerified": true,
    "updatedAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `400`: Invalid or expired token
- `404`: User not found

---

### 4. Forgot Password
- **Method:** `POST`
- **Path:** `/forgot-password`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "email": "string (valid email)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "password reset token generated successfully",
  "data": {
    "message": "Reset link sent to email",
    "email": "string"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `404`: Email not found
- `500`: Email sending error

---

### 5. Reset Password
- **Method:** `POST`
- **Path:** `/reset-password`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "token": "string (min 1 char)",
  "password": "string (min 8, must contain: uppercase, lowercase, number, special char)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Password updated successfully"
}
```

**Error Cases:**
- `422`: Validation error
- `400`: Invalid or expired token
- `500`: Server error

---

### 6. Logout
- **Method:** `POST`
- **Path:** `/logout`
- **Authentication:** ✅ JWT Required

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response (200):**
```json
{
  "success": true,
  "message": "logged out successfully"
}
```

---

## Organization Management

**Base Path:** `/api/v1/organization`

### 1. Create Organization
- **Method:** `POST`
- **Path:** `/create`
- **Authentication:** ✅ JWT Required
- **Authorization:** Any authenticated user

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Payload:**
```json
{
  "name": "string (min 3 chars)",
  "email": "string (valid email)",
  "phone": "string (11-digit format: 080XXXXXXXX)",
  "address": "string (min 3 chars)",
  "city": "string (min 3 chars)",
  "state": "string (min 3 chars)",
  "orgType": "EMPLOYER | HMO | HOSPITAL"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "organization created successfully",
  "data": {
    "id": "integer",
    "uuid": "uuid",
    "name": "string",
    "email": "string",
    "phone": "string",
    "address": "string",
    "city": "string",
    "state": "string",
    "type": "EMPLOYER | HMO | HOSPITAL",
    "createdAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `400`: Invalid organization type
- `409`: Email already registered

---

### 2. Get User Workspaces
- **Method:** `GET`
- **Path:** `/my-workspaces`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "uuid": "uuid",
      "name": "string",
      "email": "string",
      "type": "EMPLOYER | HMO | HOSPITAL",
      "phone": "string",
      "address": "string",
      "city": "string",
      "state": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 3. Get Organization Details
- **Method:** `GET`
- **Path:** `/:orgId`
- **Authentication:** ✅ JWT Required
- **Authorization:** User must be member of organization

**Path Parameters:**
```
orgId: integer (organization ID)
```

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
x-organization-id: <ORG_ID> (via RBAC middleware)
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "integer",
    "uuid": "uuid",
    "name": "string",
    "email": "string",
    "phone": "string",
    "address": "string",
    "city": "string",
    "state": "string",
    "type": "EMPLOYER | HMO | HOSPITAL",
    "createdAt": "ISO 8601 datetime"
  }
}
```

---

### 4. Get Organization Members
- **Method:** `GET`
- **Path:** `/:orgId/members`
- **Authentication:** ✅ JWT Required
- **Authorization:** User must be member of organization

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "userId": "integer",
      "organizationId": "integer",
      "role": "ORG_ADMIN | STAFF | HMO_ADMIN | HMO_OFFICER | PROVIDER_ADMIN | DOCTOR",
      "status": "PENDING | ACTIVE | REJECTED",
      "user": {
        "id": "integer",
        "firstName": "string",
        "lastName": "string",
        "email": "string"
      }
    }
  ]
}
```

---

### 5. Invite Staff
- **Method:** `POST`
- **Path:** `/:orgId/invitations`
- **Authentication:** ✅ JWT Required
- **Authorization:** Organization Admin Only

**Request Payload:**
```json
{
  "email": "string (valid email)",
  "role": "ORG_ADMIN | STAFF | HMO_ADMIN | HMO_OFFICER | PROVIDER_ADMIN | DOCTOR"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Staff invitation sent successfully",
  "data": {
    "id": "integer",
    "organizationId": "integer",
    "email": "string",
    "role": "string",
    "token": "string (unique token)",
    "status": "PENDING",
    "createdAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `403`: Insufficient permissions
- `409`: User already invited

---

### 6. Accept Invitation
- **Method:** `POST`
- **Path:** `/invitations/accept`
- **Authentication:** ✅ JWT Required

**Request Payload:**
```json
{
  "token": "string (invitation token)"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Invitation accepted successfully. You have joined the workspace.",
  "data": {
    "id": "integer",
    "userId": "integer",
    "organizationId": "integer",
    "role": "string",
    "status": "ACTIVE"
  }
}
```

---

### 7. List Organization Invitations
- **Method:** `GET`
- **Path:** `/:orgId/invitations`
- **Authentication:** ✅ JWT Required
- **Authorization:** Organization Admin Only

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "organizationId": "integer",
      "email": "string",
      "role": "string",
      "status": "PENDING | ACTIVE | REJECTED",
      "createdAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 8. Revoke Invitation
- **Method:** `DELETE`
- **Path:** `/:orgId/invitations/:invitationId`
- **Authentication:** ✅ JWT Required
- **Authorization:** Organization Admin Only

**Path Parameters:**
```
orgId: integer
invitationId: integer
```

**Response (200):**
```json
{
  "success": true,
  "message": "Invitation revoked successfully"
}
```

**Error Cases:**
- `400`: Invalid invitation ID
- `403`: Insufficient permissions
- `404`: Invitation not found

---

## HMO Operations

**Base Path:** `/api/v1/hmo`

### 1. Create HMO Plan
- **Method:** `POST`
- **Path:** `/:hmoId/plans`
- **Authentication:** ✅ JWT Required
- **Authorization:** HMO_ADMIN or ORG_ADMIN

**Request Payload:**
```json
{
  "name": "string (min 2 chars)",
  "description": "string (optional)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "HMO plan created successfully",
  "data": {
    "id": "integer",
    "hmoId": "integer",
    "name": "string",
    "description": "string",
    "createdAt": "ISO 8601 datetime"
  }
}
```

---

### 2. List HMO Plans
- **Method:** `GET`
- **Path:** `/:hmoId/plans`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "hmoId": "integer",
      "name": "string",
      "description": "string",
      "createdAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 3. Request Employer Partnership
- **Method:** `POST`
- **Path:** `/:hmoId/employers/connect`
- **Authentication:** ✅ JWT Required
- **Authorization:** HMO_ADMIN or ORG_ADMIN (HMO)

**Request Payload:**
```json
{
  "employerId": "integer (employer organization ID)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Partnership request submitted to employer",
  "data": {
    "id": "integer",
    "hmoId": "integer",
    "employerId": "integer",
    "status": "PENDING",
    "createdAt": "ISO 8601 datetime"
  }
}
```

---

### 4. Respond to Partnership Request
- **Method:** `POST`
- **Path:** `/:employerId/partnerships/:partnershipId/respond`
- **Authentication:** ✅ JWT Required
- **Authorization:** ORG_ADMIN or STAFF (Employer)

**Path Parameters:**
```
employerId: integer
partnershipId: integer
```

**Request Payload:**
```json
{
  "status": "ACTIVE | REJECTED"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Partnership request [status] successfully",
  "data": {
    "id": "integer",
    "hmoId": "integer",
    "employerId": "integer",
    "status": "ACTIVE | REJECTED",
    "updatedAt": "ISO 8601 datetime"
  }
}
```

---

### 5. List Partnerships
- **Method:** `GET`
- **Path:** `/:orgId/partnerships`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "hmoId": "integer",
      "employerId": "integer",
      "status": "PENDING | ACTIVE | REJECTED",
      "createdAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 6. Connect Hospital to Provider Network
- **Method:** `POST`
- **Path:** `/:hmoId/providers/connect`
- **Authentication:** ✅ JWT Required
- **Authorization:** HMO_ADMIN or ORG_ADMIN (HMO)

**Request Payload:**
```json
{
  "providerId": "integer (hospital organization ID)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Hospital connected to HMO provider network",
  "data": {
    "id": "integer",
    "hmoId": "integer",
    "providerId": "integer",
    "connectedAt": "ISO 8601 datetime"
  }
}
```

---

### 7. List HMO Providers
- **Method:** `GET`
- **Path:** `/:hmoId/providers`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "hmoId": "integer",
      "providerId": "integer",
      "provider": {
        "id": "integer",
        "name": "string",
        "type": "HOSPITAL",
        "email": "string",
        "phone": "string",
        "address": "string"
      },
      "connectedAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 8. Enroll Patient in HMO
- **Method:** `POST`
- **Path:** `/:hmoId/enrollments`
- **Authentication:** ✅ JWT Required
- **Authorization:** HMO_ADMIN, HMO_OFFICER, or ORG_ADMIN

**Request Payload:**
```json
{
  "patientId": "integer (patient ID)",
  "employerHmoId": "integer (employer-HMO partnership ID)",
  "planId": "integer (HMO plan ID)",
  "hmoNumber": "string (optional, min 3 chars)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Enrollee registered successfully",
  "data": {
    "id": "integer",
    "patientId": "integer",
    "hmoId": "integer",
    "planId": "integer",
    "hmoNumber": "string",
    "status": "ACTIVE",
    "enrollmentDate": "ISO 8601 datetime"
  }
}
```

---

### 9. List HMO Enrollments
- **Method:** `GET`
- **Path:** `/:hmoId/enrollments?search=<query>`
- **Authentication:** ✅ JWT Required
- **Authorization:** HMO_ADMIN, HMO_OFFICER, or ORG_ADMIN

**Query Parameters:**
```
search: string (optional, search by name/HMO number)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "patientId": "integer",
      "hmoId": "integer",
      "planId": "integer",
      "hmoNumber": "string",
      "status": "ACTIVE | INACTIVE",
      "patient": {
        "id": "integer",
        "firstName": "string",
        "lastName": "string",
        "email": "string"
      },
      "enrollmentDate": "ISO 8601 datetime"
    }
  ]
}
```

---

## Clinical Management

**Base Path:** `/api/v1/clinical`

### 1. Check HMO Eligibility
- **Method:** `POST`
- **Path:** `/eligibility-check`
- **Authentication:** ✅ JWT Required

**Request Payload:**
```json
{
  "hmoNumber": "string (min 1 char)",
  "providerId": "integer (hospital ID)"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "eligible": true,
    "hmoNumber": "string",
    "patientName": "string",
    "planName": "string",
    "provider": "string",
    "status": "ACTIVE | INACTIVE | EXPIRED"
  }
}
```

**Error Cases:**
- `404`: HMO enrollment not found
- `400`: Patient is not eligible

---

### 2. Record Diagnosis
- **Method:** `POST`
- **Path:** `/appointments/:appointmentId/diagnosis`
- **Authentication:** ✅ JWT Required
- **Authorization:** DOCTOR or PROVIDER_ADMIN
- **Organization Check:** x-organization-id header required

**Path Parameters:**
```
appointmentId: integer
```

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
x-organization-id: <ORG_ID>
```

**Request Payload:**
```json
{
  "diagnosis": "string (min 3 chars, detailed diagnosis)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Diagnosis recorded successfully",
  "data": {
    "id": "integer",
    "appointmentId": "integer",
    "diagnosis": "string",
    "recordedBy": "integer (doctor user ID)",
    "recordedAt": "ISO 8601 datetime"
  }
}
```

---

### 3. Issue Prescription with Security Verification
- **Method:** `POST`
- **Path:** `/appointments/:appointmentId/prescription`
- **Authentication:** ✅ JWT Required
- **Authorization:** DOCTOR or PROVIDER_ADMIN
- **Organization Check:** x-organization-id header required

**Path Parameters:**
```
appointmentId: integer
```

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
x-organization-id: <ORG_ID>
```

**Request Payload:**
```json
{
  "medication": "string (min 2 chars)",
  "dosage": "string (min 1 char, e.g. '500mg')",
  "frequency": "string (min 1 char, e.g. 'Twice daily')",
  "duration": "string (min 1 char, e.g. '5 days')",
  "confirmPassword": "string (doctor password for secondary verification)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Prescription securely signed and issued",
  "data": {
    "id": "integer",
    "appointmentId": "integer",
    "medication": "string",
    "dosage": "string",
    "frequency": "string",
    "duration": "string",
    "issuedBy": "integer (doctor user ID)",
    "securityVerified": true,
    "issuedAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `401`: Wrong password verification
- `403`: User is not a doctor/authorized prescriber
- `404`: Appointment not found

---

### 4. Get Clinical Summary
- **Method:** `GET`
- **Path:** `/appointments/:appointmentId/summary`
- **Authentication:** ✅ JWT Required
- **Authorization:** DOCTOR, PROVIDER_ADMIN, or STAFF
- **Organization Check:** x-organization-id header required

**Path Parameters:**
```
appointmentId: integer
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "integer",
    "appointmentId": "integer",
    "patientName": "string",
    "hospitalName": "string",
    "hmoNumber": "string",
    "diagnosis": {
      "id": "integer",
      "diagnosis": "string",
      "recordedAt": "ISO 8601 datetime",
      "recordedBy": "string (doctor name)"
    },
    "prescription": {
      "id": "integer",
      "medication": "string",
      "dosage": "string",
      "frequency": "string",
      "duration": "string",
      "issuedAt": "ISO 8601 datetime",
      "issuedBy": "string (doctor name)"
    }
  }
}
```

---

## Patient Management

**Base Path:** `/api/v1/hospital-patients`

### 1. Onboard Patient to Hospital
- **Method:** `POST`
- **Path:** `/:hospitalId/patients`
- **Authentication:** ✅ JWT Required
- **Authorization:** PROVIDER_ADMIN, DOCTOR, STAFF, or ORG_ADMIN

**Path Parameters:**
```
hospitalId: integer (hospital organization ID)
```

**Request Payload:**
```json
{
  "firstName": "string (min 2 chars)",
  "lastName": "string (min 2 chars)",
  "email": "string (valid email)",
  "phone": "string (optional)",
  "dateOfBirth": "ISO 8601 date (optional)",
  "gender": "MALE | FEMALE | OTHER (optional)",
  "hospitalNumber": "string (optional, min 1 char)"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Patient onboarded successfully and registration email dispatched",
  "data": {
    "patientId": "integer",
    "hospitalNumber": "string (generated if not provided)",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "hospitalId": "integer",
    "registrationDate": "ISO 8601 datetime"
  }
}
```

---

### 2. List Hospital Patients
- **Method:** `GET`
- **Path:** `/:hospitalId/patients?search=<query>`
- **Authentication:** ✅ JWT Required
- **Authorization:** PROVIDER_ADMIN, DOCTOR, STAFF, or ORG_ADMIN

**Path Parameters:**
```
hospitalId: integer
```

**Query Parameters:**
```
search: string (optional, search by name/email/hospital number)
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "gender": "MALE | FEMALE | OTHER",
      "dateOfBirth": "ISO 8601 date",
      "hospitalNumber": "string",
      "registrationDate": "ISO 8601 datetime"
    }
  ]
}
```

---

## Patient Portal

**Base Path:** `/api/v1/patient`

### 1. Get Patient Profile
- **Method:** `GET`
- **Path:** `/me`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "integer",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "isEmailVerified": boolean,
    "registrations": [
      {
        "hospitalId": "integer",
        "hospitalName": "string",
        "hospitalNumber": "string",
        "registrationDate": "ISO 8601 datetime"
      }
    ],
    "enrollments": [
      {
        "hmoId": "integer",
        "hmoName": "string",
        "hmoNumber": "string",
        "planName": "string",
        "status": "ACTIVE | INACTIVE",
        "enrollmentDate": "ISO 8601 datetime"
      }
    ]
  }
}
```

---

### 2. Get Patient Prescriptions
- **Method:** `GET`
- **Path:** `/prescriptions`
- **Authentication:** ✅ JWT Required

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "integer",
      "appointmentId": "integer",
      "medication": "string",
      "dosage": "string",
      "frequency": "string",
      "duration": "string",
      "issuedBy": "string (doctor name)",
      "hospital": "string (hospital name)",
      "issuedAt": "ISO 8601 datetime"
    }
  ]
}
```

---

### 3. Request Appointment
- **Method:** `POST`
- **Path:** `/request-appointment`
- **Authentication:** ❌ Public (can be public or JWT)

**Request Payload:**
```json
{
  "hospitalId": "integer",
  "hmoId": "integer",
  "scheduledAt": "ISO 8601 datetime (must be future date)",
  "type": "REQUEST",
  "service": "CONSULTATION | IMMUNIZATION | MEDICATION",
  "userId": "integer"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "appointment request successful",
  "data": {
    "id": "integer",
    "hospitalId": "integer",
    "hmoId": "integer",
    "userId": "integer",
    "scheduledAt": "ISO 8601 datetime",
    "type": "REQUEST",
    "service": "string",
    "status": "PENDING | CONFIRMED | COMPLETED | CANCELLED",
    "createdAt": "ISO 8601 datetime"
  }
}
```

**Error Cases:**
- `422`: Validation error
- `400`: Past appointment date

---

### 4. Cancel Appointment
- **Method:** `PUT`
- **Path:** `/cancel-appointment`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "hospitalId": "integer",
  "hmoId": "integer",
  "type": "CANCEL",
  "service": "CONSULTATION | IMMUNIZATION | MEDICATION",
  "userId": "integer"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "appointment cancel request successful",
  "data": {
    "id": "integer",
    "status": "CANCELLED"
  }
}
```

---

### 5. Reschedule Appointment
- **Method:** `PUT`
- **Path:** `/reschedule-appointment`
- **Authentication:** ❌ Public

**Request Payload:**
```json
{
  "hospitalId": "integer",
  "hmoId": "integer",
  "scheduledAt": "ISO 8601 datetime (must be future date)",
  "type": "RESCHEDULE",
  "service": "CONSULTATION | IMMUNIZATION | MEDICATION",
  "userId": "integer"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "appointment reschedule request successful",
  "data": {
    "id": "integer",
    "scheduledAt": "ISO 8601 datetime (new time)",
    "status": "PENDING"
  }
}
```

---

## Health Check

### Health Check Endpoint
- **Method:** `GET`
- **Path:** `/health`
- **Authentication:** ❌ Public
- **Base Path:** `/` (not under `/api/v1`)

**Response (200):**
```json
{
  "status": "backend running"
}
```

---

## Security & Authorization Summary

### RBAC Roles

| Role | Organization Type | Permissions |
|------|------------------|-------------|
| `ORG_ADMIN` | Any | Full workspace access, invite staff, create plans |
| `STAFF` | Employer/Hospital | Basic staff operations |
| `HMO_ADMIN` | HMO | Manage HMO operations, create plans, partnerships |
| `HMO_OFFICER` | HMO | Enroll patients in HMO |
| `PROVIDER_ADMIN` | Hospital | Manage provider operations, patient onboarding |
| `DOCTOR` | Hospital | Record diagnosis, issue prescriptions |

### Authentication Requirements

- **JWT Bearer Token** in `Authorization` header
- **Format:** `Authorization: Bearer <TOKEN>`
- **Token Expires:** 7 days
- **Cookie:** Also stored as `token` (httpOnly, secure in production)

### Organization Context

- Most endpoints require `x-organization-id` header (automatically injected by RBAC middleware)
- Some endpoints extract organization ID from URL parameter (`:orgId` or `:hmoId`)
- Extracted via `req.organizationId` in controllers

---

## Error Handling

### Standard Error Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Created |
| `400` | Bad request |
| `401` | Unauthorized (auth required / invalid credentials) |
| `403` | Forbidden (insufficient permissions) |
| `404` | Not found |
| `409` | Conflict (duplicate resource) |
| `422` | Validation error |
| `500` | Internal server error |

### Validation Errors

All validation errors return `422` with Zod error details:

```json
{
  "success": false,
  "statusCode": 422,
  "message": "invalid input data",
  "details": {
    "fieldErrors": {
      "firstName": ["first name required"]
    }
  }
}
```

---

## Middleware Applied

### Global Middleware
- `express.json()` - JSON body parser
- `cookieParser()` - Cookie parser
- `errorHandler` - Global error handling

### Route-Level Middleware
- `checkAuth` - Validates JWT token (most protected routes)
- `requireOrgRole(roles)` - Validates user has required role in organization
  - Injects `req.organizationId` and `req.organization` properties

---

## Notes & Observations

### Potential Issues Found

1. **Appointment Endpoints:** The appointment flow uses a polymorphic controller that handles REQUEST, CANCEL, and RESCHEDULE in one endpoint - may benefit from separation
2. **Organization ID Extraction:** Some inconsistency between URL parameters and header-based organization ID
3. **Error Handling:** Some endpoints may not properly validate appointment futures date (RESCHEDULE)
4. **Password Reset:** No validation that new password is different from old password
5. **Patient Registration:** HospitalNumber is optional and auto-generated, but generation logic not documented

### Database Relationships

Key entity relationships:
- **User → Patient** (1:1 optional)
- **User → OrganizationMember** (1:Many)
- **Organization → HMOPlan** (1:Many)
- **Organization → HMOProvider** (1:Many)
- **Patient → HMOEnrollment** (1:Many)
- **Appointment → Diagnosis** (1:1 optional)
- **Appointment → Prescription** (1:1 optional)

---

**End of Report**
