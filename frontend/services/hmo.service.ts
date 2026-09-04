import { apiClient } from "@/lib/axios";
import {
  HMOPlanItem,
  EmployerHMOPartnership,
  HMOProviderItem,
  HMOEnrollmentItem,
} from "@/types";

export interface CreateHmoPlanInput {
  name: string;
  description?: string;
}

export interface EnrollPatientInput {
  patientId: number;
  employerHmoId: number;
  planId: number;
  hmoNumber?: string;
}

export const hmoService = {
  // Plans
  async createPlan(hmoId: number, data: CreateHmoPlanInput): Promise<HMOPlanItem> {
    const res = await apiClient.post(`/hmo/${hmoId}/plans`, data);
    return res.data.data;
  },

  async listPlans(hmoId: number): Promise<HMOPlanItem[]> {
    const res = await apiClient.get(`/hmo/${hmoId}/plans`);
    return res.data.data || [];
  },

  // Partnerships
  async requestEmployerPartnership(hmoId: number, employerId: number): Promise<any> {
    const res = await apiClient.post(`/hmo/${hmoId}/employers/connect`, { employerId });
    return res.data.data;
  },

  async respondPartnership(employerId: number, partnershipId: number, status: "ACTIVE" | "REJECTED"): Promise<any> {
    const res = await apiClient.post(`/hmo/${employerId}/partnerships/${partnershipId}/respond`, { status });
    return res.data.data;
  },

  async listPartnerships(orgId: number): Promise<EmployerHMOPartnership[]> {
    const res = await apiClient.get(`/hmo/${orgId}/partnerships`);
    return res.data.data || [];
  },

  // Provider Network
  async connectProvider(hmoId: number, providerId: number): Promise<any> {
    const res = await apiClient.post(`/hmo/${hmoId}/providers/connect`, { providerId });
    return res.data.data;
  },

  async listProviders(hmoId: number): Promise<HMOProviderItem[]> {
    const res = await apiClient.get(`/hmo/${hmoId}/providers`);
    return res.data.data || [];
  },

  // Enrollments
  async enrollPatient(hmoId: number, data: EnrollPatientInput): Promise<any> {
    const res = await apiClient.post(`/hmo/${hmoId}/enrollments`, data);
    return res.data.data;
  },

  async listEnrollments(hmoId: number, search?: string): Promise<HMOEnrollmentItem[]> {
    const params = search ? { search } : {};
    const res = await apiClient.get(`/hmo/${hmoId}/enrollments`, { params });
    return res.data.data || [];
  },
};
