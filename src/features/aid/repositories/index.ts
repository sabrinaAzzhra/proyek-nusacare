import { IAidRepository } from "./aid.repository";
import { AidMockRepository } from "./aid.mock.repository";
import { AidApiRepository } from "./aid.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const aidRepository: IAidRepository = useMock
  ? new AidMockRepository()
  : new AidApiRepository();

export const getAidRepository = (): IAidRepository => aidRepository;

export * from "./aid.repository";
export * from "./aid.mock.repository";
export * from "./aid.api.repository";
