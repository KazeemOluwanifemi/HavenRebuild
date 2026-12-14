import { api, setSession, clearSession } from './api';

export type AccountType = 'PATIENT' | 'ORGANIZATION' | 'MEMBER';
export type OrgType = 'EMPLOYER' | 'HMO' | 'HOSPITAL';
export type MemberRole = 'ORG_ADMIN' | 'STAFF' | 'HMO_ADMIN' | 'HMO_OFFICER' | 'PROVIDER_ADMIN' | 'DOCTOR';
export type WorkspaceKind = 'PATIENT' | 'HOSPITAL' | 'HMO' | 'EMPLOYER';

export type AuthUser = {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  accountType?: AccountType;
  emailVerified?: boolean;
};

export type Workspace = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  orgType: OrgType;
  role?: MemberRole;
  memberRole?: MemberRole;
};

type WorkspaceMembership = {
  organizationId: number;
  organizationName: string;
  organizationType: OrgType;
  role: MemberRole;
  status: string;
  details?: Partial<Workspace>;
};

export type Invitation = {
  id: number;
  email: string;
  role: MemberRole;
  status?: string;
  createdAt?: string;
  invitedBy?: string;
};

export type InvitationDetails = {
  email?: string;
  organizationName?: string;
  organizationType?: string;
  role?: MemberRole;
  expiresAt?: string;
};

const ROLE_KIND: Record<MemberRole, WorkspaceKind> = {
  ORG_ADMIN: 'HOSPITAL',
  STAFF: 'HOSPITAL',
  PROVIDER_ADMIN: 'HOSPITAL',
  DOCTOR: 'HOSPITAL',
  HMO_ADMIN: 'HMO',
  HMO_OFFICER: 'HMO',
};

export function workspaceKind(org: Pick<Workspace, 'orgType' | 'role' | 'memberRole'>): WorkspaceKind {
  const role = org.role ?? org.memberRole;
  if (org.orgType === 'HOSPITAL') return 'HOSPITAL';
  if (org.orgType === 'HMO') return 'HMO';
  if (org.orgType === 'EMPLOYER') return 'EMPLOYER';
  return role ? ROLE_KIND[role] : 'HOSPITAL';
}

export function roleLabel(role?: MemberRole | string): string {
  switch (role) {
    case 'ORG_ADMIN': return 'Organization admin';
    case 'STAFF': return 'Staff';
    case 'HMO_ADMIN': return 'HMO admin';
    case 'HMO_OFFICER': return 'HMO officer';
    case 'PROVIDER_ADMIN': return 'Provider admin';
    case 'DOCTOR': return 'Doctor';
    default: return role ? String(role).replace(/_/g, ' ').toLowerCase() : 'Member';
  }
}

export function orgTypeLabel(type?: OrgType | string): string {
  switch (type) {
    case 'HOSPITAL': return 'Hospital';
    case 'HMO': return 'HMO';
    case 'EMPLOYER': return 'Employer';
    default: return type ? String(type) : 'Workspace';
  }
}

// ---------- Auth ----------

export const authService = {
  async signup(input: {
    firstName: string;
    lastName: string;
    email: string;
    accountType: AccountType;
    password: string;
    invitationToken?: string;
  }) {
    return api.post<unknown>('/api/v1/auth/signup', input);
  },
  async login(input: { email: string; password: string }) {
    const data = await api.post<{ token: string; user?: AuthUser; [k: string]: unknown }>(
      '/api/v1/auth/login',
      input
    );
    if (data?.token) setSession(data.token, data.user);
    return data;
  },
  async verifyEmail(input: { token: string; email?: string }) {
    return api.post<unknown>('/api/v1/auth/verify-email', input);
  },
  async resendVerificationEmail(email: string) {
    return api.post<unknown>('/api/v1/auth/resend-verification-email', { email });
  },
  async forgotPassword(input: { email: string }) {
    return api.post<unknown>('/api/v1/auth/forgot-password', input);
  },
  async resetPassword(input: { token: string; password: string }) {
    return api.post<unknown>('/api/v1/auth/reset-password', input);
  },
  async logout() {
    try {
      await api.post('/api/v1/auth/logout');
    } finally {
      clearSession();
    }
  },
};

// ---------- Organization / workspaces ----------

export const orgService = {
  async createWorkspace(input: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    orgType: OrgType;
  }) {
    return api.post<unknown>('/api/v1/organization/create', input);
  },
  async myWorkspaces() {
    const memberships = await api.get<WorkspaceMembership[]>('/api/v1/organization/my-workspaces');
    return memberships
      .filter((membership) => membership.status === 'ACTIVE')
      .map((membership): Workspace => ({
        id: membership.organizationId,
        name: membership.organizationName,
        orgType: membership.organizationType,
        role: membership.role,
        email: membership.details?.email,
        phone: membership.details?.phone,
        address: membership.details?.address,
        city: membership.details?.city,
        state: membership.details?.state,
      }));
  },
  async orgDetails(orgId: number) {
    return api.get<Workspace>(`/api/v1/organization/${orgId}`);
  },
  async members(orgId: number) {
    return api.get<unknown>(`/api/v1/organization/${orgId}/members`);
  },
  async listInvitations(orgId: number) {
    return api.get<unknown>(`/api/v1/organization/${orgId}/invitations`);
  },
  async createInvitation(orgId: number, input: { email: string; role: MemberRole }) {
    return api.post<unknown>(`/api/v1/organization/${orgId}/invitations`, input);
  },
  async revokeInvitation(orgId: number, invitationId: number) {
    return api.post<unknown>(`/api/v1/organization/${orgId}/invitations/${invitationId}/revoke`);
  },
  async verifyInvitation(token: string) {
    return api.get<InvitationDetails>(`/api/v1/organization/invitations/verify/${encodeURIComponent(token)}`);
  },
  async acceptInvitation(token: string) {
    return api.post<unknown>('/api/v1/organization/invitations/accept', { token });
  },
};

// ---------- Patient ----------

export type PatientProfile = {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  hmoNumber?: string;
  [k: string]: unknown;
};

export type Prescription = {
  id?: number;
  medication?: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  createdAt?: string;
  [k: string]: unknown;
};

export const patientService = {
  async me() {
    return api.get<PatientProfile>('/api/v1/patient/me');
  },
  async prescriptions() {
    return api.get<unknown>('/api/v1/patient/prescriptions');
  },
  async requestAppointment(input: {
    hospitalId: number;
    hmoId: number;
    scheduledAt: string;
    type: 'REQUEST' | 'CANCEL' | 'RESCHEDULE';
    service: 'CONSULTATION' | 'IMMUNIZATION' | 'MEDICATION';
    userId: number;
  }) {
    return api.post<unknown>('/api/v1/patient/request-appointment', input);
  },
};

// ---------- Hospital ----------

export type HospitalPatient = {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  hospitalNumber?: string;
};

export type EligibilityResult = {
  eligible?: boolean;
  status?: string;
  message?: string;
  [k: string]: unknown;
};

export type ClinicalSummary = {
  [k: string]: unknown;
};

export const hospitalService = {
  async listPatients(hospitalId: number, search?: string) {
    return api.get<unknown>(`/api/v1/hospital-patients/${hospitalId}/patients`, { query: { search } });
  },
  async onboardPatient(hospitalId: number, input: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    hospitalNumber?: string;
  }) {
    return api.post<unknown>(`/api/v1/hospital-patients/${hospitalId}/patients`, input);
  },
  async eligibilityCheck(hospitalId: number, input: { hmoNumber: string; providerId: number }) {
    return api.post<EligibilityResult>('/api/v1/clinical/eligibility-check', input, { orgId: hospitalId });
  },
  async appointmentSummary(hospitalId: number, appointmentId: number) {
    return api.post<ClinicalSummary>(`/api/v1/clinical/appointments/${appointmentId}/summary`, undefined, { orgId: hospitalId });
  },
  async addDiagnosis(hospitalId: number, appointmentId: number, diagnosis: string) {
    return api.post<unknown>(`/api/v1/clinical/appointments/${appointmentId}/diagnosis`, { diagnosis }, { orgId: hospitalId });
  },
  async addPrescription(hospitalId: number, appointmentId: number, input: {
    medication: string;
    dosage: string;
    frequency: string;
    duration: string;
    confirmPassword: string;
  }) {
    return api.post<unknown>(`/api/v1/clinical/appointments/${appointmentId}/prescription`, input, { orgId: hospitalId });
  },
};

// ---------- HMO ----------

export type Plan = { id: number; name: string; description?: string };
export type Partnership = {
  id: number;
  status?: string;
  hmoId?: number;
  employerId?: number;
  [k: string]: unknown;
};
export type NetworkProvider = { id: number; [k: string]: unknown };
export type Enrollment = {
  id: number;
  patientId?: number;
  planId?: number;
  hmoNumber?: string;
  [k: string]: unknown;
};

export const hmoService = {
  async listPlans(hmoId: number) {
    return api.get<unknown>(`/api/v1/hmo/${hmoId}/plans`);
  },
  async createPlan(hmoId: number, input: { name: string; description?: string }) {
    return api.post<unknown>(`/api/v1/hmo/${hmoId}/plans`, input);
  },
  async listPartnerships(orgId: number) {
    return api.get<unknown>(`/api/v1/hmo/${orgId}/partnerships`);
  },
  async connectEmployer(hmoId: number, employerId: number) {
    return api.post<unknown>(`/api/v1/hmo/${hmoId}/employers/connect`, { employerId });
  },
  async listProviders(hmoId: number) {
    return api.get<unknown>(`/api/v1/hmo/${hmoId}/providers`);
  },
  async connectProvider(hmoId: number, providerId: number) {
    return api.post<unknown>(`/api/v1/hmo/${hmoId}/providers/connect`, { providerId });
  },
  async listEnrollments(hmoId: number, search?: string) {
    return api.get<unknown>(`/api/v1/hmo/${hmoId}/enrollments`, { query: { search } });
  },
  async createEnrollment(hmoId: number, input: {
    patientId: number;
    employerHmoId: number;
    planId: number;
    hmoNumber?: string;
  }) {
    return api.post<unknown>(`/api/v1/hmo/${hmoId}/enrollments`, input);
  },
  async respondPartnership(employerId: number, partnershipId: number, status: 'ACTIVE' | 'REJECTED') {
    return api.post<unknown>(`/api/v1/hmo/${employerId}/partnerships/${partnershipId}/respond`, { status });
  },
};
