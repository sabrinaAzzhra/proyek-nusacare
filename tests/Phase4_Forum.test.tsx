import { describe, it, expect, beforeEach } from "vitest";
import { getForumRepository } from "@/features/forum/repositories";
import { CreateForumPostDTO, CreateForumCommentDTO } from "@/types/forum";

describe("Phase 4: General Forum Lifecycle & Rules", () => {
  const forumRepo = getForumRepository();

  beforeEach(() => {
    // repository uses mockStore in memory
  });

  it("allows reading public forum posts for all actors including guests", async () => {
    const posts = await forumRepo.getPosts();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts.length).toBeGreaterThan(0);

    // Each post has community identification and proper fields
    const first = posts[0];
    expect(first.id).toBeDefined();
    expect(first.authorName).toBeDefined();
    expect(first.title).toBeDefined();
    expect(first.content).toBeDefined();
    expect(first.status).toBe("PUBLISHED");
  });

  it("authenticated user can create a community forum post", async () => {
    const dto: CreateForumPostDTO = {
      title: "Info Dapur Mandiri RW 04 Baleendah",
      content: "Bagi warga yang membutuhkan makanan siap santap, dapur umum mandiri telah beroperasi di pelataran musholla.",
      category: "COMMUNITY_INITIATIVE",
      tags: ["dapurumum", "makanan", "baleendah"],
    };

    const author = {
      id: "usr-citizen-01",
      name: "Siti Rahma",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80",
    };

    const post = await forumRepo.createPost(dto, author);

    expect(post.id).toContain("POST-");
    expect(post.title).toBe(dto.title);
    expect(post.authorId).toBe(author.id);
    expect(post.authorName).toBe(author.name);
    expect(post.status).toBe("PUBLISHED");
    expect(post.commentsCount).toBe(0);

    // CRITICAL: Forum post MUST NOT be an official update
    expect((post as unknown as Record<string, unknown>).isOfficialUpdate).toBeFalsy();
  });

  it("authenticated user can comment on a forum post", async () => {
    const posts = await forumRepo.getPosts();
    const targetPost = posts[0];

    const commentDto: CreateForumCommentDTO = {
      postId: targetPost.id,
      content: "Terima kasih infonya, relawan kami akan mengantarkan logistik sayur tambahan ke lokasi.",
    };

    const author = {
      id: "usr-volunteer-09",
      name: "Rian Hendrawan",
    };

    const comment = await forumRepo.createComment(commentDto, author);

    expect(comment.id).toBeDefined();
    expect(comment.postId).toBe(targetPost.id);
    expect(comment.authorId).toBe(author.id);
    expect(comment.authorName).toBe(author.name);
    expect(comment.content).toBe(commentDto.content);
    expect(comment.status).toBe("PUBLISHED");

    // Fetch comments for post
    const comments = await forumRepo.getComments(targetPost.id);
    expect(comments.some((c) => c.id === comment.id)).toBe(true);

    // Post comments count incremented
    const updatedPost = await forumRepo.getPostById(targetPost.id);
    expect(updatedPost?.commentsCount).toBeGreaterThanOrEqual(1);
  });

  it("user can report offensive or inappropriate forum post", async () => {
    const posts = await forumRepo.getPosts();
    const targetPost = posts[0];

    const report = await forumRepo.reportContent(
      {
        targetType: "POST",
        targetId: targetPost.id,
        reasonCategory: "MISINFORMATION",
        reasonDetails: "Informasi ketinggian air tidak sesuai dengan pantauan sensor posko induk.",
      },
      {
        id: "usr-warga-02",
        name: "Hendra Wijaya",
      }
    );

    expect(report.id).toBeDefined();
    expect(report.targetType).toBe("POST");
    expect(report.targetId).toBe(targetPost.id);
    expect(report.status).toBe("PENDING_REVIEW");
    expect(report.reporterId).toBe("usr-warga-02");
  });

  it("enforces community labeling distinction from official disaster facts", async () => {
    const posts = await forumRepo.getPosts();
    posts.forEach((p) => {
      // Community posts must have PUBLISHED or MODERATED status, not official verification flags
      expect(["PUBLISHED", "HIDDEN", "REMOVED"]).toContain(p.status);
      expect((p as unknown as Record<string, unknown>).isOfficialDisasterFact).toBeUndefined();
    });
  });
});
