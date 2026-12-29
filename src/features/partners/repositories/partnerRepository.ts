import { mockStore } from "@/lib/data/mockStore";
import {
  PartnerOrganization,
  PartnerAssignment,
  PartnerStatus,
  PartnerAssignmentStatus,
  CreatePartnerDTO,
  VerifyPartnerDTO,
  CreatePartnerAssignmentDTO,
} from "@/types/partner";
import { CanonicalPermission, Scope } from "@/types/role";

export interface IPartnerRepository {
  getPartners(): Promise<PartnerOrganization[]>;
  getPartnerById(id: string): Promise<PartnerOrganization | null>;
  createPartner(dto: CreatePartnerDTO): Promise<PartnerOrganization>;
  verifyPartner(dto: VerifyPartnerDTO): Promise<PartnerOrganization>;
  updatePartnerPermissions(partnerId: string, permissions: CanonicalPermission[]): Promise<PartnerOrganization>;
  updatePartnerScopes(partnerId: string, scopes: Scope[]): Promise<PartnerOrganization>;
  setPartnerStatus(partnerId: string, status: PartnerStatus, notes?: string): Promise<PartnerOrganization>;
  getPartnerAssignments(partnerId?: string): Promise<PartnerAssignment[]>;
  createPartnerAssignment(dto: CreatePartnerAssignmentDTO): Promise<PartnerAssignment>;
  updatePartnerAssignmentStatus(assignmentId: string, status: PartnerAssignmentStatus): Promise<PartnerAssignment>;
}

export class MockPartnerRepository implements IPartnerRepository {
  async getPartners(): Promise<PartnerOrganization[]> {
    return mockStore.getPartners();
  }

  async getPartnerById(id: string): Promise<PartnerOrganization | null> {
    return mockStore.getPartnerById(id);
  }

  async createPartner(dto: CreatePartnerDTO): Promise<PartnerOrganization> {
    return mockStore.createPartner(dto);
  }

  async verifyPartner(dto: VerifyPartnerDTO): Promise<PartnerOrganization> {
    return mockStore.verifyPartner(dto);
  }

  async updatePartnerPermissions(partnerId: string, permissions: CanonicalPermission[]): Promise<PartnerOrganization> {
    return mockStore.updatePartnerPermissions(partnerId, permissions);
  }

  async updatePartnerScopes(partnerId: string, scopes: Scope[]): Promise<PartnerOrganization> {
    return mockStore.updatePartnerScopes(partnerId, scopes);
  }

  async setPartnerStatus(partnerId: string, status: PartnerStatus, notes?: string): Promise<PartnerOrganization> {
    return mockStore.setPartnerStatus(partnerId, status, notes);
  }

  async getPartnerAssignments(partnerId?: string): Promise<PartnerAssignment[]> {
    return mockStore.getPartnerAssignments(partnerId);
  }

  async createPartnerAssignment(dto: CreatePartnerAssignmentDTO): Promise<PartnerAssignment> {
    return mockStore.createPartnerAssignment(dto);
  }

  async updatePartnerAssignmentStatus(assignmentId: string, status: PartnerAssignmentStatus): Promise<PartnerAssignment> {
    return mockStore.updatePartnerAssignmentStatus(assignmentId, status);
  }
}

export const partnerRepository = new MockPartnerRepository();
