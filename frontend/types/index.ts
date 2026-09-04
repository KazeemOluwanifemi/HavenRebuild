// ==========================================
// CareVia — Core TypeScript Domain Interfaces
// ==========================================

export type AccountType = "PATIENT" | "ORGANIZATION";

export type OrganizationType = "HOSPITAL" | "HMO" | "EMPLOYER";

export type OrganizationRole =
  | "ORG_ADMIN"
  | "STAFF"
  | "HMO_ADMIN"
  | "HMO_OFFICER"
  | "PROVIDER_ADMIN"
  | "DOCTOR";

export type MembershipStatus = "ACTIVE" | "PENDING" | "SUSPENDED";

export type AppointmentRequestType = "REQUEST" | "CANCEL" | "RESCHEDULE";

export type HealthcareService = "CONSULTATION" | "IMMUNIZATION" | "MEDICATION";

export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface User {
  id: number;
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  accountType: AccountType;
  isEmailVerified: boolean;
  isIdentityVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Workspace {
  organizationId: number;
  organizationUuid: string;
  organizationName: string;
  organizationType: OrganizationType;
  role: OrganizationRole;
  status: MembershipStatus;
  joinedAt: string;
  details?: {
    id: number;
    uuid: string;
    name: string;
    type: OrganizationType;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    isActive: boolean;
  };
}

export interface OrganizationMember {
  id: number;
  uuid: string;
  userId: number;
  organizationId: number;
  role: OrganizationRole;
  status: MembershipStatus;
  user: {
    id: number;
    uuid: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt?: string;
}

export interface OrganizationInvitation {
  id: number;
  email: string;
  role: OrganizationRole;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expiresAt: string;
  createdAt: string;
}

export interface PatientProfile {
  id: number;
  uuid: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  dateOfBirth?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | null;
  hospitalPatients?: {
    id?: number;
    hospitalNumber: string;
    hospital: {
      id: number;
      uuid: string;
      name: string;
      email?: string | null;
      phone?: string | null;
      address?: string | null;
      city?: string | null;
      state?: string | null;
    };
  }[];
  enrollments?: {
    id?: number;
    hmoNumber: string;
    status: string;
    plan: {
      id: number;
      name: string;
      description?: string | null;
      hmo: {
        id: number;
        name: string;
        email?: string | null;
        phone?: string | null;
      };
    };
    employerHmo?: {
      employer: {
        id: number;
        name: string;
      };
    };
  }[];
}

export interface PrescriptionRecord {
  id: number;
  uuid: string;
  appointmentId: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  confirmedAt?: string | null;
  securityVerified: boolean;
  createdAt: string;
}

export interface PatientPrescriptionItem {
  appointmentId: string;
  scheduledAt: string;
  hospitalId: number;
  service: HealthcareService;
  diagnosis?: string | null;
  prescription: PrescriptionRecord;
}

export interface HospitalPatientItem {
  id: number;
  uuid: string;
  hospitalId: number;
  patientId: number;
  hospitalNumber: string;
  createdAt: string;
  patient: {
    id: number;
    uuid: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    gender?: string | null;
    dateOfBirth?: string | null;
  };
}

export interface EligibilityResult {
  status: "ELIGIBLE" | "NOT_ELIGIBLE";
  eligible: boolean;
  reason?: string;
  enrollee?: {
    id: number;
    name: string;
    email: string;
    hmoNumber: string;
    employer: string;
  };
  plan?: {
    id: number;
    name: string;
    description?: string | null;
  };
  hmo?: {
    id: number;
    name: string;
  };
}

export interface ClinicalSummary {
  id: string;
  hospitalId: number;
  hmoId: number;
  scheduledAt: string;
  appointmentStatus: AppointmentStatus;
  type: AppointmentRequestType;
  service: HealthcareService;
  userId: number;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  diagnosis?: {
    id: number;
    uuid: string;
    diagnosis: string;
    createdAt: string;
  } | null;
  prescription?: PrescriptionRecord | null;
}

export interface HMOPlanItem {
  id: number;
  uuid: string;
  hmoId: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface EmployerHMOPartnership {
  id: number;
  uuid: string;
  employerId: number;
  hmoId: number;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "TERMINATED" | "REJECTED";
  createdAt: string;
  employer: {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
  };
  hmo: {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
  };
}

export interface HMOProviderItem {
  id: number;
  uuid: string;
  hmoId: number;
  providerId: number;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "TERMINATED";
  createdAt: string;
  provider: {
    id: number;
    name: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
  };
}

export interface HMOEnrollmentItem {
  id: number;
  uuid: string;
  patientId: number;
  employerHmoId: number;
  planId: number;
  hmoNumber: string;
  status: "PENDING" | "ACTIVE" | "SUSPENDED" | "TERMINATED";
  createdAt: string;
  patient: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
  };
  plan: {
    id: number;
    name: string;
  };
  employerHmo: {
    employer: {
      id: number;
      name: string;
    };
  };
}
