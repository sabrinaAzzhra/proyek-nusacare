import { ISmartEngineRepository } from "./smartEngine.repository";
import { SmartEngineMockRepository } from "./smartEngine.mock.repository";

export * from "./smartEngine.repository";
export * from "./smartEngine.mock.repository";

export const smartEngineRepository: ISmartEngineRepository = new SmartEngineMockRepository();
export function getSmartEngineRepository(): ISmartEngineRepository {
  return smartEngineRepository;
}
