import { apiClient } from "@/lib/axios";
import { Workspace, OrganizationMember, OrganizationInvitation } from "@/types";

export interface CreateOrgInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  orgType: "HOSPITAL" | "HMO" | "EMPLOYER";
}

export interface InviteStaffInput {
  email: string;
  role: string;
}

export const organizationService = {
  async createOrganization(data: CreateOrgInput): Promise<any> {
    const res = await apiClient.post("/organization/create", data);
    return res.data.data;
  },

  async getMyWorkspaces(): Promise<Workspace[]> {
    const res = await apiClient.get("/organization/my-workspaces");
    return res.data.data || [];
  },

  async getOrganizationDetails(orgId: number): Promise<any> {
    const res = await apiClient.get(`/organization/${orgId}`);
    return res.data.data;
  },

  async getOrganizationMembers(orgId: number): Promise<OrganizationMember[]> {
    const res = await apiClient.get(`/organization/${orgId}/members`);
    return res.data.data || [];
  },

  async inviteStaff(orgId: number, data: InviteStaffInput): Promise<OrganizationInvitation> {
    const res = await apiClient.post(`/organization/${orgId}/invitations`, data);
    return res.data.data;
  },

  async listInvitations(orgId: number): Promise<OrganizationInvitation[]> {
    const res = await apiClient.get(`/organization/${orgId}/invitations`);
    return res.data.data || [];
  },

  async revokeInvitation(orgId: number, invitationId: number): Promise<{ message: string }> {
    const res = await apiClient.delete(`/organization/${orgId}/invitations/${invitationId}`);
    return { message: res.data.message };
  },

  async verifyInvitation(token: string): Promise<{
    email: string;
    role: string;
    organizationName: string;
    organizationType: string;
    organizationCity?: string;
    organizationState?: string;
    existingUser: boolean;
    firstName?: string;
    lastName?: string;
  }> {
    const res = await apiClient.get(`/organization/invitations/verify/${token}`);
    return res.data.data;
  },

  async acceptInvitation(data: {
    token: string;
    password?: string;
    firstName?: string;
    lastName?: string;
  }): Promise<{
    user: any;
    token: string;
    organization: { id: number; name: string; type: string };
    role: string;
  }> {
    const res = await apiClient.post("/organization/invitations/accept", data);
    return res.data.data;
  },

  async leaveOrganization(orgId: number): Promise<{ message: string }> {
    const res = await apiClient.post(`/organization/${orgId}/leave`);
    return res.data;
  },
};
