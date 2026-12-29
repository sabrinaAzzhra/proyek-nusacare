import { IForumRepository } from "./forum.repository";
import { ForumMockRepository } from "./forum.mock.repository";
import { ForumApiRepository } from "./forum.api.repository";

const useMock = process.env.NODE_ENV === "test";

export const forumRepository: IForumRepository = useMock
  ? new ForumMockRepository()
  : new ForumApiRepository();

export function getForumRepository(): IForumRepository {
  return forumRepository;
}

export * from "./forum.repository";
export * from "./forum.mock.repository";
export * from "./forum.api.repository";
