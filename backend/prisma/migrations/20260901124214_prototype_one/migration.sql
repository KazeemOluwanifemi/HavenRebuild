-- CreateEnum
CREATE TYPE "HMOProviderStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "EmployerHMOStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED', 'REJECTED');

-- CreateEnum
CREATE TYPE "HMOEnrollmentStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AppointmentRequestType" AS ENUM ('REQUEST', 'CANCEL', 'RESCHEDULE');

-- CreateEnum
CREATE TYPE "HealthcareService" AS ENUM ('CONSULTATION', 'IMMUNIZATION', 'MEDICATION');

-- CreateEnum
CREATE TYPE "OrganizationType" AS ENUM ('EMPLOYER', 'HMO', 'HOSPITAL');

-- CreateEnum
CREATE TYPE "OrganizationRole" AS ENUM ('ORG_ADMIN', 'STAFF', 'HMO_ADMIN', 'HMO_OFFICER', 'PROVIDER_ADMIN', 'DOCTOR');

-- CreateEnum
CREATE TYPE "MembershipStatus" AS ENUM ('ACTIVE', 'PENDING', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('PATIENT', 'ORGANIZATION');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "accountType" "AccountType" NOT NULL,
    "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
    "isIdentityVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "verificationToken" TEXT,
    "verificationTokenExpiry" TIMESTAMP(3),
    "resetToken" TEXT,
    "resetTokenExpiry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_members" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "userId" INTEGER NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "role" "OrganizationRole" NOT NULL,
    "status" "MembershipStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "type" "OrganizationType" NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isIdentityVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_invitations" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "organizationId" INTEGER NOT NULL,
    "email" TEXT NOT NULL,
    "role" "OrganizationRole" NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organization_invitations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patients" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "userId" INTEGER,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "gender" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hospital_patients" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "hospitalId" INTEGER NOT NULL,
    "patientId" INTEGER NOT NULL,
    "hospitalNumber" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hospital_patients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employer_hmos" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "employerId" INTEGER NOT NULL,
    "hmoId" INTEGER NOT NULL,
    "status" "EmployerHMOStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "employer_hmos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_plans" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "hmoId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hmo_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_enrollments" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "patientId" INTEGER NOT NULL,
    "employerHmoId" INTEGER NOT NULL,
    "planId" INTEGER NOT NULL,
    "hmoNumber" TEXT NOT NULL,
    "status" "HMOEnrollmentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hmo_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hmo_providers" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "hmoId" INTEGER NOT NULL,
    "providerId" INTEGER NOT NULL,
    "status" "HMOProviderStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hmo_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" TEXT NOT NULL,
    "hospitalId" INTEGER NOT NULL,
    "hmoId" INTEGER NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "appointmentStatus" "AppointmentStatus" NOT NULL DEFAULT 'PENDING',
    "type" "AppointmentRequestType" NOT NULL,
    "service" "HealthcareService" NOT NULL,
    "userId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prescriptions" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "medication" TEXT NOT NULL,
    "dosage" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "confirmedAt" TIMESTAMP(3),
    "securityVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagnoses" (
    "id" SERIAL NOT NULL,
    "uuid" UUID NOT NULL,
    "appointmentId" TEXT NOT NULL,
    "diagnosis" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagnoses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_uuid_key" ON "users"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_verificationToken_key" ON "users"("verificationToken");

-- CreateIndex
CREATE UNIQUE INDEX "users_resetToken_key" ON "users"("resetToken");

-- CreateIndex
CREATE UNIQUE INDEX "organization_members_uuid_key" ON "organization_members"("uuid");

-- CreateIndex
CREATE INDEX "organization_members_organizationId_idx" ON "organization_members"("organizationId");

-- CreateIndex
CREATE INDEX "organization_members_userId_idx" ON "organization_members"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "organization_members_userId_organizationId_key" ON "organization_members"("userId", "organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "organizations_uuid_key" ON "organizations"("uuid");

-- CreateIndex
CREATE INDEX "organizations_type_idx" ON "organizations"("type");

-- CreateIndex
CREATE UNIQUE INDEX "organization_invitations_uuid_key" ON "organization_invitations"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "organization_invitations_token_key" ON "organization_invitations"("token");

-- CreateIndex
CREATE INDEX "organization_invitations_email_idx" ON "organization_invitations"("email");

-- CreateIndex
CREATE INDEX "organization_invitations_organizationId_idx" ON "organization_invitations"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "patients_uuid_key" ON "patients"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "patients_userId_key" ON "patients"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "patients_email_key" ON "patients"("email");

-- CreateIndex
CREATE UNIQUE INDEX "hospital_patients_uuid_key" ON "hospital_patients"("uuid");

-- CreateIndex
CREATE INDEX "hospital_patients_hospitalId_idx" ON "hospital_patients"("hospitalId");

-- CreateIndex
CREATE INDEX "hospital_patients_patientId_idx" ON "hospital_patients"("patientId");

-- CreateIndex
CREATE UNIQUE INDEX "hospital_patients_hospitalId_patientId_key" ON "hospital_patients"("hospitalId", "patientId");

-- CreateIndex
CREATE UNIQUE INDEX "hospital_patients_hospitalId_hospitalNumber_key" ON "hospital_patients"("hospitalId", "hospitalNumber");

-- CreateIndex
CREATE UNIQUE INDEX "employer_hmos_uuid_key" ON "employer_hmos"("uuid");

-- CreateIndex
CREATE INDEX "employer_hmos_employerId_idx" ON "employer_hmos"("employerId");

-- CreateIndex
CREATE INDEX "employer_hmos_hmoId_idx" ON "employer_hmos"("hmoId");

-- CreateIndex
CREATE UNIQUE INDEX "employer_hmos_employerId_hmoId_key" ON "employer_hmos"("employerId", "hmoId");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_plans_uuid_key" ON "hmo_plans"("uuid");

-- CreateIndex
CREATE INDEX "hmo_plans_hmoId_idx" ON "hmo_plans"("hmoId");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_enrollments_uuid_key" ON "hmo_enrollments"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_enrollments_hmoNumber_key" ON "hmo_enrollments"("hmoNumber");

-- CreateIndex
CREATE INDEX "hmo_enrollments_patientId_idx" ON "hmo_enrollments"("patientId");

-- CreateIndex
CREATE INDEX "hmo_enrollments_employerHmoId_idx" ON "hmo_enrollments"("employerHmoId");

-- CreateIndex
CREATE INDEX "hmo_enrollments_planId_idx" ON "hmo_enrollments"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_providers_uuid_key" ON "hmo_providers"("uuid");

-- CreateIndex
CREATE INDEX "hmo_providers_hmoId_idx" ON "hmo_providers"("hmoId");

-- CreateIndex
CREATE INDEX "hmo_providers_providerId_idx" ON "hmo_providers"("providerId");

-- CreateIndex
CREATE UNIQUE INDEX "hmo_providers_hmoId_providerId_key" ON "hmo_providers"("hmoId", "providerId");

-- CreateIndex
CREATE INDEX "appointments_userId_idx" ON "appointments"("userId");

-- CreateIndex
CREATE INDEX "appointments_hospitalId_idx" ON "appointments"("hospitalId");

-- CreateIndex
CREATE UNIQUE INDEX "prescriptions_uuid_key" ON "prescriptions"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "prescriptions_appointmentId_key" ON "prescriptions"("appointmentId");

-- CreateIndex
CREATE UNIQUE INDEX "diagnoses_uuid_key" ON "diagnoses"("uuid");

-- CreateIndex
CREATE UNIQUE INDEX "diagnoses_appointmentId_key" ON "diagnoses"("appointmentId");

-- AddForeignKey
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_members" ADD CONSTRAINT "organization_members_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patients" ADD CONSTRAINT "patients_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_patients" ADD CONSTRAINT "hospital_patients_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hospital_patients" ADD CONSTRAINT "hospital_patients_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employer_hmos" ADD CONSTRAINT "employer_hmos_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employer_hmos" ADD CONSTRAINT "employer_hmos_hmoId_fkey" FOREIGN KEY ("hmoId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_plans" ADD CONSTRAINT "hmo_plans_hmoId_fkey" FOREIGN KEY ("hmoId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_enrollments" ADD CONSTRAINT "hmo_enrollments_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_enrollments" ADD CONSTRAINT "hmo_enrollments_employerHmoId_fkey" FOREIGN KEY ("employerHmoId") REFERENCES "employer_hmos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_enrollments" ADD CONSTRAINT "hmo_enrollments_planId_fkey" FOREIGN KEY ("planId") REFERENCES "hmo_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_providers" ADD CONSTRAINT "hmo_providers_hmoId_fkey" FOREIGN KEY ("hmoId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hmo_providers" ADD CONSTRAINT "hmo_providers_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagnoses" ADD CONSTRAINT "diagnoses_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
