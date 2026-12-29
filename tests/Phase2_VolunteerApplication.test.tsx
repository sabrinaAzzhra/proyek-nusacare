import { describe, it, expect, beforeEach } from "vitest";
import { mockStore } from "@/lib/data/mockStore";
import { volunteersRepository } from "@/features/volunteers/repositories";

describe("Phase 2 — Volunteer Application Flow & Status Transitions", () => {
  beforeEach(() => {
    mockStore.reset();
  });

  // TEST 11 — VOLUNTEER APPLICATION
  it("allows a citizen to submit a volunteer application which starts in PENDING status", async () => {
    const opportunities = await volunteersRepository.getOpportunities();
    const targetOpp = opportunities.find((o) => o.status === "OPEN");
    expect(targetOpp).toBeDefined();

    const application = await volunteersRepository.createApplication({
      opportunityId: targetOpp!.id,
      userId: "usr-citizen-99",
      userName: "Fajar Nugraha",
      userEmail: "fajar@example.com",
      userPhone: "0812-9988-7766",
      profileSnapshot: {
        skills: ["Logistik", "P3K"],
        experience: "2 tahun relawan bencana daerah",
        availability: "Akhir Pekan",
        preferredTask: "Distribusi Logistik",
      },
      motivation: "Ingin berkontribusi nyata menolong sesama.",
      emergencyContact: {
        name: "Ibu Fajar",
        relation: "Orang Tua",
        phone: "0813-0000-1111",
      },
      safetyConsentAccepted: true,
    });

    expect(application.id).toBeDefined();
    expect(application.opportunityId).toBe(targetOpp!.id);
    expect(application.incidentId).toBe(targetOpp!.incidentId);
    expect(application.status).toBe("PENDING");
    expect(application.submittedAt).toBeDefined();
  });

  // TEST 12 — DUPLICATE APPLICATION
  it("prevents duplicate applications by the same user to the same opportunity", async () => {
    const opp = (await volunteersRepository.getOpportunities())[0];
    expect(opp).toBeDefined();

    const payload = {
      opportunityId: opp.id,
      userId: "usr-citizen-dup",
      userName: "Dewi Lestari",
      userEmail: "dewi@example.com",
      userPhone: "0812-1111-2222",
      profileSnapshot: {
        skills: ["Dapur Umum"],
        experience: "1 tahun",
        availability: "Fleksibel",
        preferredTask: "Dapur Umum",
      },
      motivation: "Membantu masak di posko.",
      emergencyContact: {
        name: "Budi",
        relation: "Suami",
        phone: "0812-3333-4444",
      },
      safetyConsentAccepted: true,
    };

    // First application succeeds
    await volunteersRepository.createApplication(payload);

    // Second application to same opportunity MUST fail
    await expect(volunteersRepository.createApplication(payload)).rejects.toThrow(
      /sudah terdaftar/
    );
  });

  // TEST 13 — APPLICATION APPROVAL
  it("transitions application from PENDING to APPROVED, making volunteer eligible for assignment", async () => {
    const opp = (await volunteersRepository.getOpportunities())[0];
    const app = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-candidate-01",
      userName: "Rian Hidayat",
      userEmail: "rian@example.com",
      userPhone: "0812-7777-8888",
      profileSnapshot: {
        skills: ["Medis & P3K"],
        experience: "Perawat RS",
        availability: "Penuh Waktu",
        preferredTask: "Medis & P3K",
      },
      motivation: "Memberikan pertolongan pertama.",
      emergencyContact: {
        name: "Keluarga",
        relation: "Saudara",
        phone: "0812-9999-0000",
      },
      safetyConsentAccepted: true,
    });

    expect(app.status).toBe("PENDING");

    // Review and APPROVE
    const reviewed = await volunteersRepository.reviewApplication(
      app.id,
      "APPROVED",
      "Kualifikasi medis sangat sesuai kebutuhan posko.",
      "Ahmad Fauzi"
    );

    expect(reviewed.status).toBe("APPROVED");
    expect(reviewed.reviewedAt).toBeDefined();
    expect(reviewed.reviewedBy?.name).toBe("Ahmad Fauzi");
  });

  // TEST 14 — WAITLIST
  it("transitions application to WAITLISTED and ensures it is NOT treated as approved", async () => {
    const opp = (await volunteersRepository.getOpportunities())[0];
    const app = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-candidate-waitlist",
      userName: "Gita Gutawa",
      userEmail: "gita@example.com",
      userPhone: "0812-2233-4455",
      profileSnapshot: {
        skills: ["Dokumentasi"],
        experience: "Pemula",
        availability: "Parsial",
        preferredTask: "Dokumentasi",
      },
      motivation: "Membantu dokumentasi posko.",
      emergencyContact: {
        name: "Wawan",
        relation: "Ayah",
        phone: "0812-1122-3344",
      },
      safetyConsentAccepted: true,
    });

    const reviewed = await volunteersRepository.reviewApplication(
      app.id,
      "WAITLISTED",
      "Kuota dokumentasi sementara penuh, masuk cadangan.",
      "Ahmad Fauzi"
    );

    expect(reviewed.status).toBe("WAITLISTED");
    expect(reviewed.status).not.toBe("APPROVED");
  });

  // TEST 15 — REJECTED
  it("transitions application to REJECTED and ensures it cannot be treated as eligible", async () => {
    const opp = (await volunteersRepository.getOpportunities())[0];
    const app = await volunteersRepository.createApplication({
      opportunityId: opp.id,
      userId: "usr-candidate-rejected",
      userName: "Doni Salman",
      userEmail: "doni@example.com",
      userPhone: "0812-5566-7788",
      profileSnapshot: {
        skills: [],
        experience: "Tidak ada",
        availability: "Tidak pasti",
        preferredTask: "Lainnya",
      },
      motivation: "Coba-coba.",
      emergencyContact: {
        name: "Teman",
        relation: "Teman",
        phone: "0812-4455-6677",
      },
      safetyConsentAccepted: true,
    });

    const reviewed = await volunteersRepository.reviewApplication(
      app.id,
      "REJECTED",
      "Tidak memenuhi syarat keahlian dan komitmen waktu.",
      "Ahmad Fauzi"
    );

    expect(reviewed.status).toBe("REJECTED");
    expect(reviewed.status).not.toBe("APPROVED");
  });
});
