/**
 * Haven MVP End-to-End Verification Script
 * Validates the full workflow against a running backend instance.
 *
 * Usage: node scripts/test-mvp.js
 */

import "dotenv/config";
import pg from "pg";

const BASE_URL = process.env.BACKEND_URL || "http://localhost:8030";

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }

  return { status: response.status, ok: response.ok, data: json };
}

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`✅ PASSED: ${message}`);
}

async function runE2ETest() {
  console.log(`\n🏥 Starting Haven MVP Verification on ${BASE_URL}...\n`);

  const uniqueId = Date.now();

  // 1. Health Check
  const health = await request("/health");
  assert(health.status === 200, "Health check endpoint reachable");

  // 2. User Signup & Login (Doctor / Hospital Admin)
  const doctorEmail = `dr.smith.${uniqueId}@havenhospital.com`;
  const doctorPassword = "Password@123!";

  const signup = await request("/api/v1/auth/signup", {
    method: "POST",
    body: {
      firstName: "Dr. Sarah",
      lastName: "Smith",
      email: doctorEmail,
      accountType: "ORGANIZATION",
      password: doctorPassword,
    },
  });
  assert(signup.status === 202, "Signup requests email verification");

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to verify the signup flow in this test");
  }
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  let verificationToken;
  try {
    const userBeforeVerification = await pool.query(
      'SELECT "id" FROM "users" WHERE "email" = $1',
      [doctorEmail],
    );
    assert(userBeforeVerification.rowCount === 0, "Signup does not create a user before email verification");

    const pendingSignup = await pool.query(
      'SELECT "verificationToken" FROM "pending_signups" WHERE "email" = $1',
      [doctorEmail],
    );
    verificationToken = pendingSignup.rows[0]?.verificationToken;
  } finally {
    await pool.end();
  }
  assert(Boolean(verificationToken), "Signup stores a pending verification request");

  const verification = await request("/api/v1/auth/verify-email", {
    method: "POST",
    body: { email: doctorEmail, token: verificationToken },
  });
  assert(
    verification.status === 200 && verification.data.data.isEmailVerified,
    "Email verification creates a verified user",
  );

  const login = await request("/api/v1/auth/login", {
    method: "POST",
    body: {
      email: doctorEmail,
      password: doctorPassword,
    },
  });
  assert(login.status === 200 && login.data.data.token, "Doctor logged in and received JWT token");
  const doctorToken = login.data.data.token;
  const doctorUserId = login.data.data.user.id;

  // 3. Create Hospital Workspace
  const hospitalRes = await request("/api/v1/organization/create", {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      name: `St. Jude Haven Hospital ${uniqueId}`,
      email: `contact.${uniqueId}@stjude.com`,
      phone: "08011223344",
      address: "14 Kingsway Road",
      city: "Ikoyi",
      state: "Lagos",
      orgType: "HOSPITAL",
    },
  });
  assert(hospitalRes.status === 201, "Hospital workspace created successfully");
  const hospitalId = hospitalRes.data.data.id;

  // 4. Verify Workspaces
  const workspaces = await request("/api/v1/organization/my-workspaces", {
    headers: { Authorization: `Bearer ${doctorToken}` },
  });
  assert(workspaces.status === 200 && workspaces.data.data.length > 0, "User workspaces retrieved");

  // 5. Onboard a Patient at the Hospital
  const patientEmail = `patient.${uniqueId}@example.com`;
  const onboardPatient = await request(`/api/v1/hospital-patients/${hospitalId}/patients`, {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      firstName: "Chidi",
      lastName: "Nnamdi",
      email: patientEmail,
      phone: "08099887766",
      gender: "MALE",
      dateOfBirth: "1990-05-12",
      hospitalNumber: `HOS-${uniqueId.toString().slice(-4)}`,
    },
  });
  assert(onboardPatient.status === 201, "Patient onboarded with hospital-scoped number");
  const patientId = onboardPatient.data.data.patientId;
  const hospitalNumber = onboardPatient.data.data.hospitalNumber;

  // 6. Create HMO Workspace
  const hmoRes = await request("/api/v1/organization/create", {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      name: `Hygeia Care HMO ${uniqueId}`,
      email: `hmo.${uniqueId}@hygeia.com`,
      phone: "08055667788",
      address: "5 Broad Street",
      city: "Lagos Island",
      state: "Lagos",
      orgType: "HMO",
    },
  });
  assert(hmoRes.status === 201, "HMO workspace created");
  const hmoId = hmoRes.data.data.id;

  // 7. Create Employer Workspace
  const employerRes = await request("/api/v1/organization/create", {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      name: `Acme Industries ${uniqueId}`,
      email: `hr.${uniqueId}@acme.com`,
      phone: "08022334455",
      address: "88 Commercial Ave",
      city: "Yaba",
      state: "Lagos",
      orgType: "EMPLOYER",
    },
  });
  assert(employerRes.status === 201, "Employer workspace created");
  const employerId = employerRes.data.data.id;

  // 8. HMO Creates Plan
  const planRes = await request(`/api/v1/hmo/${hmoId}/plans`, {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      name: "Corporate Gold Health Plan",
      description: "Complete primary, secondary, and surgical care",
    },
  });
  assert(planRes.status === 201, "HMO plan created");
  const planId = planRes.data.data.id;

  // 9. HMO Requests Employer Partnership & Employer Accepts
  const partnerReq = await request(`/api/v1/hmo/${hmoId}/employers/connect`, {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: { employerId },
  });
  assert(partnerReq.status === 201, "Employer-HMO partnership requested");
  const partnershipId = partnerReq.data.data.id;

  const partnerAccept = await request(
    `/api/v1/hmo/${employerId}/partnerships/${partnershipId}/respond`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${doctorToken}` },
      body: { status: "ACTIVE" },
    }
  );
  assert(partnerAccept.status === 200, "Employer accepted HMO partnership");

  // 10. HMO Connects Hospital to Provider Network
  const providerConnect = await request(`/api/v1/hmo/${hmoId}/providers/connect`, {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: { providerId: hospitalId },
  });
  assert(providerConnect.status === 201, "Hospital added to HMO in-network directory");

  // 11. HMO Enrolls Patient
  const hmoNumber = `HMO-TEST-${uniqueId.toString().slice(-6)}`;
  const enrollmentRes = await request(`/api/v1/hmo/${hmoId}/enrollments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      patientId,
      employerHmoId: partnershipId,
      planId,
      hmoNumber,
    },
  });
  assert(enrollmentRes.status === 201, "Patient enrolled under HMO plan");

  // 12. Instant HMO Eligibility Check
  const eligibility = await request("/api/v1/clinical/eligibility-check", {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      hmoNumber,
      providerId: hospitalId,
    },
  });
  assert(
    eligibility.status === 200 && eligibility.data.data.eligible === true,
    "HMO Eligibility check successfully confirmed (status: ELIGIBLE)"
  );

  // 13. Request an Appointment (Existing Appointment Flow)
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const apptRes = await request("/api/v1/patient/request-appointment", {
    method: "POST",
    headers: { Authorization: `Bearer ${doctorToken}` },
    body: {
      hospitalId,
      hmoId,
      scheduledAt: tomorrow.toISOString(),
      type: "REQUEST",
      service: "CONSULTATION",
      userId: doctorUserId,
    },
  });
  assert(apptRes.status === 201, "Appointment created via existing appointment flow");
  const appointmentId = apptRes.data.data.id;

  // 14. Doctor Records Clinical Diagnosis
  const diagRes = await request(`/api/v1/clinical/appointments/${appointmentId}/diagnosis`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${doctorToken}`,
      "x-organization-id": hospitalId.toString(),
    },
    body: {
      diagnosis: "Acute Bronchitis with moderate cough and mild fever.",
    },
  });
  assert(diagRes.status === 201, "Clinical diagnosis recorded for appointment");

  // 15. Doctor Issues Prescription with Secondary Security Verification
  const prescriptFail = await request(`/api/v1/clinical/appointments/${appointmentId}/prescription`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${doctorToken}`,
      "x-organization-id": hospitalId.toString(),
    },
    body: {
      medication: "Azithromycin",
      dosage: "500mg",
      frequency: "Once daily",
      duration: "3 days",
      confirmPassword: "WrongPassword!",
    },
  });
  assert(prescriptFail.status === 401, "Prescription correctly rejected on wrong password verification");

  const prescriptSuccess = await request(
    `/api/v1/clinical/appointments/${appointmentId}/prescription`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${doctorToken}`,
        "x-organization-id": hospitalId.toString(),
      },
      body: {
        medication: "Azithromycin",
        dosage: "500mg",
        frequency: "Once daily",
        duration: "3 days",
        confirmPassword: doctorPassword,
      },
    }
  );
  assert(
    prescriptSuccess.status === 201 && prescriptSuccess.data.data.securityVerified === true,
    "Prescription successfully authenticated and signed by doctor"
  );

  // 16. Clinical Summary
  const summary = await request(`/api/v1/clinical/appointments/${appointmentId}/summary`, {
    headers: {
      Authorization: `Bearer ${doctorToken}`,
      "x-organization-id": hospitalId.toString(),
    },
  });
  assert(
    summary.status === 200 &&
      summary.data.data.diagnosis &&
      summary.data.data.prescription,
    "Appointment clinical summary retrieved with diagnosis and prescription"
  );

  console.log("\n🎉 ALL HAVEN MVP END-TO-END VERIFICATION CHECKS PASSED SUCCESSFULLY!\n");
}

runE2ETest().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
