import { apiClient } from "@/lib/axios";
import { EligibilityResult, ClinicalSummary } from "@/types";

export interface EligibilityCheckInput {
  hmoNumber: string;
  providerId: number;
}

export interface DiagnosisInput {
  diagnosis: string;
}

export interface PrescriptionInput {
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  confirmPassword: string;
}

export const clinicalService = {
  async checkEligibility(data: EligibilityCheckInput): Promise<EligibilityResult> {
    const res = await apiClient.post("/clinical/eligibility-check", data);
    return res.data.data;
  },

  async recordDiagnosis(appointmentId: string, data: DiagnosisInput): Promise<any> {
    const res = await apiClient.post(`/clinical/appointments/${appointmentId}/diagnosis`, data);
    return res.data.data;
  },

  async issuePrescription(appointmentId: string, data: PrescriptionInput): Promise<any> {
    const res = await apiClient.post(`/clinical/appointments/${appointmentId}/prescription`, data);
    return res.data.data;
  },

  async getClinicalSummary(appointmentId: string): Promise<ClinicalSummary> {
    const res = await apiClient.get(`/clinical/appointments/${appointmentId}/summary`);
    return res.data.data;
  },
};
