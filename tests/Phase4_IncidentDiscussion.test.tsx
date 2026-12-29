import { describe, it, expect } from "vitest";
import { getForumRepository } from "@/features/forum/repositories";
import { CreateForumPostDTO, CreateForumCommentDTO } from "@/types/forum";

describe("Phase 4: Incident Discussion Contextual Forum", () => {
  const forumRepo = getForumRepository();
  const testIncidentId = "INC-2026-001";
  const testIncidentTitle = "Banjir Luapan Sungai Citarum";

  it("filters and retrieves discussion posts strictly tied to an incident", async () => {
    const posts = await forumRepo.getPosts({ incidentId: testIncidentId });
    expect(Array.isArray(posts)).toBe(true);

    posts.forEach((p) => {
      expect(p.incidentId).toBe(testIncidentId);
    });
  });

  it("allows users to create an incident-contextual discussion post", async () => {
    const dto: CreateForumPostDTO = {
      title: "Apakah jalur jembatan Dayeuhkolot masih dapat dilewati roda empat?",
      content: "Mohon info rekan-rekan atau relawan yang sedang di lapangan, air di jalan utama sudah surut atau belum?",
      category: "INCIDENT_DISCUSSION",
      incidentId: testIncidentId,
      incidentTitle: testIncidentTitle,
    };

    const author = {
      id: "usr-comm-05",
      name: "Agus Santosa",
    };

    const post = await forumRepo.createPost(dto, author);

    expect(post.incidentId).toBe(testIncidentId);
    expect(post.incidentTitle).toBe(testIncidentTitle);
    expect(post.category).toBe("INCIDENT_DISCUSSION");
    expect(post.authorId).toBe(author.id);

    // CRITICAL: User discussion post DOES NOT become an Official Update automatically
    expect((post as unknown as Record<string, unknown>).isOfficialUpdate).toBeFalsy();
    expect((post as unknown as Record<string, unknown>).isVerifiedFact).toBeFalsy();
  });

  it("allows commenting inside an incident discussion thread", async () => {
    const incidentPosts = await forumRepo.getPosts({ incidentId: testIncidentId });
    const post = incidentPosts[0];

    const commentDto: CreateForumCommentDTO = {
      postId: post.id,
      content: "Pantauan 10 menit lalu mobil belum bisa lewat, hanya truk logistik BPBD dan perahu karet yang melintas.",
    };

    const comment = await forumRepo.createComment(commentDto, {
      id: "usr-relawan-02",
      name: "Dedi Supriyadi",
    });

    expect(comment.postId).toBe(post.id);
    expect(comment.content).toContain("truk logistik BPBD");

    // Community statement does not mutate official incident facts
    expect((comment as unknown as Record<string, unknown>).isOfficialIncidentUpdate).toBeFalsy();
  });

  it("distinguishes incident discussion from official updates list", async () => {
    const incidentPosts = await forumRepo.getPosts({ incidentId: testIncidentId });
    incidentPosts.forEach((post) => {
      // Must remain community discussion and not official incident updates
      expect(post.incidentId).toBe(testIncidentId);
      expect((post as unknown as Record<string, unknown>).isOfficialUpdate).toBeFalsy();
    });
  });
});
