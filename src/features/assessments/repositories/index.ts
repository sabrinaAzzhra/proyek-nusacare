import { IAssessmentsRepository } from "./assessments.repository";
import { AssessmentsMockRepository } from "./assessments.mock.repository";
import { AssessmentsApiRepository } from "./assessments.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const assessmentsRepository: IAssessmentsRepository = useMock
  ? new AssessmentsMockRepository()
  : new AssessmentsApiRepository();

export const getAssessmentsRepository = (): IAssessmentsRepository => assessmentsRepository;

export * from "./assessments.repository";
export * from "./assessments.mock.repository";
export * from "./assessments.api.repository";
