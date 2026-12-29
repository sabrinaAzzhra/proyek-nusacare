import { IDonationsRepository } from "./donations.repository";
import { DonationsMockRepository } from "./donations.mock.repository";
import { DonationsApiRepository } from "./donations.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const donationsRepository: IDonationsRepository = useMock
  ? new DonationsMockRepository()
  : new DonationsApiRepository();

export const getDonationsRepository = (): IDonationsRepository => donationsRepository;

export * from "./donations.repository";
export * from "./donations.mock.repository";
export * from "./donations.api.repository";
