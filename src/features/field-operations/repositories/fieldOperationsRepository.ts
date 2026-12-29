import { mockStore } from "@/lib/data/mockStore";
import {
  FieldTask,
  FieldTaskStatus,
  CreateFieldTaskDTO,
  AcceptFieldTaskDTO,
  SubmitFieldTaskDTO,
  ReviewFieldTaskDTO,
} from "@/types/fieldOperations";

export interface IFieldOperationsRepository {
  getFieldTasks(filter?: { incidentId?: string; actorId?: string; status?: FieldTaskStatus }): Promise<FieldTask[]>;
  getFieldTaskById(id: string): Promise<FieldTask | null>;
  createFieldTask(dto: CreateFieldTaskDTO): Promise<FieldTask>;
  acceptFieldTask(dto: AcceptFieldTaskDTO): Promise<FieldTask>;
  submitFieldTaskReport(dto: SubmitFieldTaskDTO): Promise<FieldTask>;
  reviewFieldTask(dto: ReviewFieldTaskDTO): Promise<FieldTask>;
}

export class MockFieldOperationsRepository implements IFieldOperationsRepository {
  async getFieldTasks(filter?: { incidentId?: string; actorId?: string; status?: FieldTaskStatus }): Promise<FieldTask[]> {
    return mockStore.getFieldTasks(filter);
  }

  async getFieldTaskById(id: string): Promise<FieldTask | null> {
    return mockStore.getFieldTaskById(id);
  }

  async createFieldTask(dto: CreateFieldTaskDTO): Promise<FieldTask> {
    return mockStore.createFieldTask(dto);
  }

  async acceptFieldTask(dto: AcceptFieldTaskDTO): Promise<FieldTask> {
    return mockStore.acceptFieldTask(dto);
  }

  async submitFieldTaskReport(dto: SubmitFieldTaskDTO): Promise<FieldTask> {
    return mockStore.submitFieldTaskReport(dto);
  }

  async reviewFieldTask(dto: ReviewFieldTaskDTO): Promise<FieldTask> {
    return mockStore.reviewFieldTask(dto);
  }
}

export const fieldOperationsRepository = new MockFieldOperationsRepository();
