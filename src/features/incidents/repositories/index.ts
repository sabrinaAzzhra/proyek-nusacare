import { IIncidentsRepository } from "./incidents.repository";
import { IncidentsMockRepository } from "./incidents.mock.repository";
import { IncidentsApiRepository } from "./incidents.api.repository";
import { IOfficialUpdatesRepository } from "./updates.repository";
import { UpdatesMockRepository } from "./updates.mock.repository";
import { UpdatesApiRepository } from "./updates.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const incidentsRepository: IIncidentsRepository = useMock
  ? new IncidentsMockRepository()
  : new IncidentsApiRepository();

export const getIncidentsRepository = (): IIncidentsRepository => incidentsRepository;

export const updatesRepository: IOfficialUpdatesRepository = useMock
  ? new UpdatesMockRepository()
  : new UpdatesApiRepository();

export const getOfficialUpdatesRepository = (): IOfficialUpdatesRepository => updatesRepository;

export * from "./incidents.repository";
export * from "./incidents.mock.repository";
export * from "./incidents.api.repository";
export * from "./updates.repository";
export * from "./updates.mock.repository";
export * from "./updates.api.repository";
