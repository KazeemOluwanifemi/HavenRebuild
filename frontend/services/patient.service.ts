import { apiClient } from "@/lib/axios";
import { User, PatientProfile, PatientPrescriptionItem, HospitalPatientItem } from "@/types";

export interface RequestAppointmentInput {
  hospitalId: number;
  hmoId: number;
  scheduledAt: string;
  type: "REQUEST" | "CANCEL" | "RESCHEDULE";
  service: "CONSULTATION" | "IMMUNIZATION" | "MEDICATION";
  userId: number;
}

export interface OnboardPatientInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  hospitalNumber?: string;
}

export const patientService = {
  async getMyProfile(): Promise<{ user: User; patientProfile: PatientProfile | null }> {
    const res = await apiClient.get("/patient/me");
    return res.data.data;
  },

  async getMyPrescriptions(): Promise<PatientPrescriptionItem[]> {
    const res = await apiClient.get("/patient/prescriptions");
    return res.data.data || [];
  },

  async requestAppointment(data: RequestAppointmentInput): Promise<any> {
    const res = await apiClient.post("/patient/request-appointment", data);
    return res.data.data;
  },

  async cancelAppointment(data: RequestAppointmentInput): Promise<any> {
    const res = await apiClient.put("/patient/cancel-appointment", data);
    return res.data.data;
  },

  async rescheduleAppointment(data: RequestAppointmentInput): Promise<any> {
    const res = await apiClient.put("/patient/reschedule-appointment", data);
    return res.data.data;
  },

  // Hospital-scoped patient management
  async onboardHospitalPatient(hospitalId: number, data: OnboardPatientInput): Promise<any> {
    const res = await apiClient.post(`/hospital-patients/${hospitalId}/patients`, data);
    return res.data.data;
  },

  async listHospitalPatients(hospitalId: number, search?: string): Promise<HospitalPatientItem[]> {
    const params = search ? { search } : {};
    const res = await apiClient.get(`/hospital-patients/${hospitalId}/patients`, { params });
    return res.data.data || [];
  },

  // Patient activation & self-service setup
  async verifyPatientActivation(email: string): Promise<{
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    hospitalName: string;
    hospitalNumber: string;
    hospitalCity?: string;
    hospitalState?: string;
    hasAccount: boolean;
  }> {
    const res = await apiClient.get("/patient/activate/verify", {
      params: { email },
    });
    return res.data.data;
  },

  async activatePatientAccount(data: { email: string; password: string }): Promise<{
    user: User;
    token: string;
    patient: any;
  }> {
    const res = await apiClient.post("/patient/activate", data);
    return res.data.data;
  },
};
