import { IVolunteersRepository } from "./volunteers.repository";
import { VolunteersMockRepository } from "./volunteers.mock.repository";
import { VolunteersApiRepository } from "./volunteers.api.repository";

export const volunteersRepository: IVolunteersRepository =
  process.env.NODE_ENV === "test"
    ? new VolunteersMockRepository()
    : new VolunteersApiRepository();

export const volunteerRepository = volunteersRepository;
export const getVolunteersRepository = (): IVolunteersRepository => volunteersRepository;

export * from "./volunteers.repository";
export * from "./volunteers.mock.repository";
export * from "./volunteers.api.repository";
