import { query } from "@/lib/db/mysql";
import { hashPassword } from "@/lib/auth/password";
import { insertRowIgnoreSafe, updateRowSafe } from "./rowHelpers";

async function tableCount(tableName: string): Promise<number> {
  try {
    const rows = await query<{ cnt: number }[]>(`SELECT COUNT(*) AS cnt FROM \`${tableName}\``);
    return Number(rows[0]?.cnt ?? 0);
  } catch {
    return 0;
  }
}

export async function seedUserRoleDefaults(): Promise<void> {
  const demoPass = hashPassword("Password123!");
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000);
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400 * 1000);

  // 1. Ensure baseline demo users have rich citizen/volunteer profile defaults
  await insertRowIgnoreSafe("users", {
    id: "user-1",
    name: "Sabrina Azzahra",
    email: "user@nusacare.id",
    phone: "081234567890",
    password_hash: demoPass,
    role: "user",
    status: "ACTIVE",
    is_active: 1,
    location: "Kabupaten Bandung, Jawa Barat",
    profile_area: "Jawa Barat",
    bio: "Warga aktif dan relawan logistik NusaCare Bandung Raya.",
    volunteer_skills: JSON.stringify(["P3K & Medis Dasar", "Distribusi Logistik", "Dapur Umum"]),
    volunteer_availability: "Akhir Pekan & Siaga Darurat",
    volunteer_experience: "2 tahun relawan tanggap darurat banjir Citarum & gempa Jawa Barat.",
    volunteer_preferred_tasks: JSON.stringify(["Distribusi Logistik", "Medis & P3K"]),
    emergency_contact_name: "Ahmad Fauzan (Keluarga)",
    emergency_contact_phone: "081298760011",
    joined_at: "2026-01-15 08:00:00",
  });

  await updateRowSafe("users", "id", "user-1", {
    location: "Kabupaten Bandung, Jawa Barat",
    profile_area: "Jawa Barat",
    volunteer_skills: JSON.stringify(["P3K & Medis Dasar", "Distribusi Logistik", "Dapur Umum"]),
    volunteer_availability: "Akhir Pekan & Siaga Darurat",
    volunteer_experience: "2 tahun relawan tanggap darurat banjir Citarum & gempa Jawa Barat.",
  });

  await insertRowIgnoreSafe("users", {
    id: "officer-1",
    name: "Rian Hidayat (Petugas BPBD)",
    email: "officer@nusacare.id",
    phone: "081399887766",
    password_hash: demoPass,
    role: "officer",
    status: "ACTIVE",
    is_active: 1,
    joined_at: "2026-01-10 09:00:00",
  });

  await insertRowIgnoreSafe("users", {
    id: "partner-1",
    name: "Palang Merah Indonesia Mitra",
    email: "partner@nusacare.id",
    phone: "081288776655",
    password_hash: demoPass,
    role: "partner",
    status: "ACTIVE",
    is_active: 1,
    joined_at: "2026-01-12 10:00:00",
  });

  await insertRowIgnoreSafe("users", {
    id: "admin-1",
    name: "Super Admin Platform",
    email: "admin@nusacare.id",
    phone: "081122334455",
    password_hash: demoPass,
    role: "admin",
    status: "ACTIVE",
    is_active: 1,
    joined_at: "2026-01-01 00:00:00",
  });

  // 2. Ensure core incidents have full citizen metadata
  const incidents = [
    {
      id: "inc-1",
      code: "INC-2026-001",
      title: "Banjir Luapan Sungai Citarum Baleendah",
      disaster_type: "Banjir",
      severity: "HIGH",
      priority: "High",
      status: "ACTIVE_RESPONSE",
      location_name: "Baleendah, Kabupaten Bandung, Jawa Barat",
      province: "Jawa Barat",
      regency: "Kabupaten Bandung",
      latitude: -7.0125,
      longitude: 107.6256,
      affected_people: 1250,
      occurred_at: hoursAgo(12),
      assessment_status: "COMPLETED",
      verified_level: "TINGGI",
      responsible_officer_name: "Rian Hidayat, S.T.",
      responsible_officer_email: "officer@nusacare.id",
      description:
        "Luapan Sungai Citarum merendam 4 desa di Kecamatan Baleendah dengan ketinggian air 80-150 cm. Posko utama dan dapur umum beroperasi di Gor Baleendah.",
      impacts: JSON.stringify([
        "Rumah rusak",
        "Jalan rusak",
        "Listrik terganggu",
        "Fasilitas umum rusak",
      ]),
      timeline_json: JSON.stringify([
        {
          id: "tl-1",
          timestamp: hoursAgo(12).toISOString(),
          title: "Kejadian Diverifikasi BPBD",
          description: "Laporan warga tervalidasi tim TRC BPBD Kabupaten Bandung.",
          actor: "Rian Hidayat (Officer)",
          status: "VERIFIED",
        },
        {
          id: "tl-2",
          timestamp: hoursAgo(8).toISOString(),
          title: "Respon Darurat Aktif",
          description: "Perahu karet evakuasi & dapur umum dibuka di Posko Gor Baleendah.",
          actor: "BPBD Kab. Bandung",
          status: "ACTIVE_RESPONSE",
        },
      ]),
    },
    {
      id: "inc-2",
      code: "INC-2026-002",
      title: "Longsor Tebing Cadas Pangeran",
      disaster_type: "Tanah Longsor",
      severity: "CRITICAL",
      priority: "Critical",
      status: "ACTIVE_RESPONSE",
      location_name: "Pamulihan, Kabupaten Sumedang, Jawa Barat",
      province: "Jawa Barat",
      regency: "Kabupaten Sumedang",
      latitude: -6.8584,
      longitude: 107.8926,
      affected_people: 450,
      occurred_at: hoursAgo(6),
      assessment_status: "IN_PROGRESS",
      verified_level: "TINGGI",
      responsible_officer_name: "Rian Hidayat, S.T.",
      responsible_officer_email: "officer@nusacare.id",
      description:
        "Material longsor menutup sebagian jalur arteri Bandung-Sumedang dan mengancam 38 rumah warga di lereng Pamulihan. Evakuasi sementara ke balai desa.",
      impacts: JSON.stringify([
        "Jalan rusak",
        "Rumah hancur",
        "Komunikasi terganggu",
      ]),
      timeline_json: JSON.stringify([
        {
          id: "tl-3",
          timestamp: hoursAgo(6).toISOString(),
          title: "Status Siaga Darurat Ditetapkan",
          description: "Alat berat dikerahkan untuk pembersihan jalur dan evakuasi lereng.",
          actor: "BPBD Kab. Sumedang",
          status: "ACTIVE_RESPONSE",
        },
      ]),
    },
    {
      id: "inc-3",
      code: "INC-2026-003",
      title: "Gempa Bumi Dangkal Garut Selatan",
      disaster_type: "Gempa Bumi",
      severity: "MEDIUM",
      priority: "Medium",
      status: "RECOVERY",
      location_name: "Pameungpeuk, Kabupaten Garut, Jawa Barat",
      province: "Jawa Barat",
      regency: "Kabupaten Garut",
      latitude: -7.6531,
      longitude: 107.7289,
      affected_people: 800,
      occurred_at: hoursAgo(48),
      assessment_status: "COMPLETED",
      verified_level: "WASPADA",
      responsible_officer_name: "Dina Kusuma (Petugas)",
      responsible_officer_email: "officer@nusacare.id",
      description:
        "Gempa dangkal M5.2 menyebabkan keretakan dinding bangunan sekolah dan rumah warga pesisir Pameungpeuk. Masa transisi pemulihan dan distribusi terpal.",
      impacts: JSON.stringify([
        "Rumah rusak",
        "Fasilitas umum rusak",
      ]),
      timeline_json: JSON.stringify([
        {
          id: "tl-4",
          timestamp: hoursAgo(24).toISOString(),
          title: "Transisi Masa Pemulihan",
          description: "Asesmen struktur selesai, bantuan material perbaikan didistribusikan.",
          actor: "BPBD Garut",
          status: "RECOVERY",
        },
      ]),
    },
  ];

  for (const inc of incidents) {
    await insertRowIgnoreSafe("incidents", inc);
    await updateRowSafe("incidents", "id", inc.id, {
      description: inc.description,
      impacts: inc.impacts,
      occurred_at: inc.occurred_at,
      assessment_status: inc.assessment_status,
      priority: inc.priority,
      responsible_officer_name: inc.responsible_officer_name,
      responsible_officer_email: inc.responsible_officer_email,
      verified_level: inc.verified_level,
      timeline_json: inc.timeline_json,
    });
  }

  // 3. Disaster reports
  if ((await tableCount("disaster_reports")) === 0) {
    const reports = [
      {
        id: "rep-user-01",
        reference_number: "REP-2026-001",
        reporter_id: "user-1",
        reporter_name: "Sabrina Azzahra",
        reporter_phone: "081234567890",
        reporter_email: "user@nusacare.id",
        disaster_type: "Banjir",
        title: "Genangan Banjir Blok D Perumahan Andir",
        description:
          "Air mulai naik ke akses jalan perumahan sekitar pukul 05.30 WIB setinggi lutut orang dewasa.",
        address: "Jl. Raya Andir No. 14, Kec. Baleendah, Kab. Bandung",
        province: "Jawa Barat",
        regency: "Kabupaten Bandung",
        severity: "HIGH",
        status: "NEEDS_MORE_INFORMATION",
        victim_count: 35,
        occurred_at: hoursAgo(5),
        impacts: JSON.stringify(["Rumah rusak", "Jalan rusak", "Listrik terganggu"]),
        photos: JSON.stringify([]),
        screening_json: JSON.stringify({
          addressValidation: {
            isRecognized: true,
            standardizedAddress: "Kec. Baleendah, Kab. Bandung, Jawa Barat",
            province: "Jawa Barat",
            regency: "Kabupaten Bandung",
            district: "Baleendah",
          },
          evidenceCompleteness: "PARTIAL",
          potentialDuplicateCount: 0,
          relatedReportCount: 2,
          relatedIncidentCount: 1,
          confidenceScore: 76,
          signalNotes: ["Lokasi cocok dengan koridor rawan banjir Citarum"],
        }),
        timeline_json: JSON.stringify([
          {
            id: "rep-tl-1",
            timestamp: hoursAgo(5).toISOString(),
            title: "Laporan Diterima",
            description: "Laporan warga masuk antrean skrining otomatis.",
            actor: "Sabrina Azzahra",
            status: "SUBMITTED",
          },
          {
            id: "rep-tl-2",
            timestamp: hoursAgo(3).toISOString(),
            title: "Perlu Bukti Tambahan",
            description: "Petugas meminta foto kondisi terkini tinggi air di jalan utama.",
            actor: "Rian Hidayat (Officer)",
            status: "NEEDS_MORE_INFORMATION",
          },
        ]),
      },
      {
        id: "rep-user-02",
        reference_number: "REP-2026-002",
        reporter_id: "user-1",
        reporter_name: "Sabrina Azzahra",
        reporter_phone: "081234567890",
        reporter_email: "user@nusacare.id",
        disaster_type: "Banjir",
        title: "Banjir Luapan Sungai Citarum Sektor Barat",
        description:
          "Air meluap melewati tanggul di RW 06 Baleendah, warga lansia membutuhkan evakuasi perahu karet.",
        address: "RW 06 Kel. Baleendah, Kab. Bandung",
        province: "Jawa Barat",
        regency: "Kabupaten Bandung",
        severity: "CRITICAL",
        status: "VERIFIED",
        victim_count: 120,
        incident_id: "inc-1",
        verified_level: "TINGGI",
        published_to: "ACTIVE_INCIDENT",
        occurred_at: hoursAgo(14),
        impacts: JSON.stringify(["Rumah rusak", "Listrik terganggu", "Fasilitas umum rusak"]),
        photos: JSON.stringify([]),
        screening_json: JSON.stringify({
          addressValidation: {
            isRecognized: true,
            standardizedAddress: "Kel. Baleendah, Kab. Bandung, Jawa Barat",
          },
          evidenceCompleteness: "COMPLETE",
          potentialDuplicateCount: 1,
          relatedReportCount: 3,
          relatedIncidentCount: 1,
          confidenceScore: 94,
          signalNotes: ["Dikonfirmasi oleh 3 laporan warga & petugas lapangan"],
        }),
        timeline_json: JSON.stringify([
          {
            id: "rep-tl-3",
            timestamp: hoursAgo(14).toISOString(),
            title: "Laporan Dikirim",
            description: "Laporan darurat dikirim warga.",
            actor: "Sabrina Azzahra",
            status: "SUBMITTED",
          },
          {
            id: "rep-tl-4",
            timestamp: hoursAgo(12).toISOString(),
            title: "Terverifikasi & Dipublikasikan",
            description: "Terhubung ke Insiden Banjir Luapan Sungai Citarum Baleendah.",
            actor: "Rian Hidayat (Officer)",
            status: "VERIFIED",
          },
        ]),
      },
    ];
    for (const rep of reports) {
      await insertRowIgnoreSafe("disaster_reports", rep);
    }
  }

  // 4. Official incident updates
  if ((await tableCount("official_updates")) === 0) {
    const updates = [
      {
        id: "upd-01",
        incident_id: "inc-1",
        title: "Pembukaan Posko & Dapur Umum Gor Baleendah",
        content:
          "Posko utama telah dibuka dengan kapasitas 600 pengungsi. Distribusi makanan siap saji berlangsung 3 kali sehari dan pos kesehatan beroperasi 24 jam.",
        status: "PUBLISHED",
        author_id: "officer-1",
        author_name: "Rian Hidayat, S.T.",
        author_role: "Komandan Posko BPBD",
        published_at: hoursAgo(4),
      },
      {
        id: "upd-02",
        incident_id: "inc-2",
        title: "Penutupan Sementara Jalur Cadas Pangeran Kilometer 4",
        content:
          "Proses pembersihan material longsor sedang berjalan menggunakan 2 ekskavator. Kendaraan dialihkan melalui jalur tol Cisumdawu untuk keselamatan.",
        status: "PUBLISHED",
        author_id: "officer-1",
        author_name: "Rian Hidayat, S.T.",
        author_role: "Petugas Lapangan",
        published_at: hoursAgo(2),
      },
      {
        id: "upd-03",
        incident_id: "inc-3",
        title: "Distribusi Terpal & Pemeriksaan Bangunan Sekolah Garut Selatan",
        content:
          "Sebanyak 180 terpal keluarga telah disalurkan. Tim teknis Dinas PUPR memeriksa 12 ruang kelas terdampak retakan.",
        status: "PUBLISHED",
        author_id: "officer-1",
        author_name: "Dina Kusuma",
        author_role: "Koordinator Pemulihan",
        published_at: hoursAgo(10),
      },
    ];
    for (const u of updates) {
      await insertRowIgnoreSafe("official_updates", u);
    }
  }

  // 5. Emergency alerts (ensure at least one active BMKG + internal alert if empty)
  if ((await tableCount("emergency_alerts")) === 0) {
    await insertRowIgnoreSafe("emergency_alerts", {
      id: "alert-seed-01",
      incident_id: "inc-1",
      title: "Peringatan Dini Siaga Banjir Bandung Selatan",
      message:
        "Curah hujan intensitas tinggi berpotensi meningkatkan debit Sungai Citarum. Warga bantaran sungai diimbau bersiaga dan menuju titik evakuasi Gor Baleendah bila air naik.",
      target_area: "Baleendah, Dayeuhkolot, Bojongsoang - Kab. Bandung",
      urgency: "HIGH",
      status: "SENT",
      author_id: "officer-1",
      author_name: "BMKG & BPBD Jawa Barat",
      source: "BMKG",
      alert_level: "SIAGA",
      action_label: "Lihat Instruksi Evakuasi",
      action_url: "/app/evacuation?alertId=alert-seed-01",
      seen_count: 142,
      sent_at: hoursAgo(3),
    });
  }

  // 6. Donation campaigns & transactions
  const campaigns = [
    {
      id: "camp-01",
      incident_id: "inc-1",
      incident_title: "Banjir Luapan Sungai Citarum Baleendah",
      title: "Darurat Pangan, Air Bersih & Selimut Banjir Baleendah",
      description:
        "Penggalangan dana resmi untuk penyediaan paket sembako darurat, air minum kemasan, hygiene kit, serta operasional perahu evakuasi warga terdampak banjir Citarum.",
      target_amount: 150000000,
      collected_amount: 92500000,
      donor_count: 214,
      status: "ACTIVE",
      category: "LOGISTIK",
      organizer: "NusaCare Peduli & BPBD Kab. Bandung",
      purpose: "Pemenuhan logistik pengungsi dan air bersih selama 14 hari tanggap darurat.",
      beneficiary_description: "1.250 warga terdampak di Kecamatan Baleendah & Dayeuhkolot.",
      start_date: hoursAgo(12),
      end_date: daysFromNow(21),
      transparency_summary:
        "Dana disalurkan langsung melalui rekening posko terverifikasi dengan laporan belanja mingguan.",
    },
    {
      id: "camp-02",
      incident_id: "inc-2",
      incident_title: "Longsor Tebing Cadas Pangeran",
      title: "Dukungan Medis, Tenda & Alat Kebersihan Longsor Sumedang",
      description:
        "Bantuan cepat untuk pengungsi lereng Pamulihan, paket medis P3K, lampu darurat, serta logistik relawan pembuka jalur.",
      target_amount: 100000000,
      collected_amount: 46200000,
      donor_count: 98,
      status: "ACTIVE",
      category: "MEDIS",
      organizer: "PMI Jawa Barat & NusaCare",
      purpose: "Penyediaan tenda keluarga, kit kesehatan, dan operasional tim evakuasi.",
      beneficiary_description: "450 warga terdampak di sekitar Pamulihan, Sumedang.",
      start_date: hoursAgo(6),
      end_date: daysFromNow(30),
      transparency_summary: "Audit penyaluran berkala diverifikasi oleh administrator NusaCare.",
    },
  ];
  for (const camp of campaigns) {
    await insertRowIgnoreSafe("donation_campaigns", camp);
  }

  if ((await tableCount("donation_transactions")) === 0) {
    await insertRowIgnoreSafe("donation_transactions", {
      id: "tx-user-01",
      reference_number: "NC-DON-202601",
      campaign_id: "camp-01",
      campaign_title: "Darurat Pangan, Air Bersih & Selimut Banjir Baleendah",
      incident_id: "inc-1",
      incident_title: "Banjir Luapan Sungai Citarum Baleendah",
      donor_id: "user-1",
      donor_name: "Sabrina Azzahra",
      donor_email: "user@nusacare.id",
      donor_phone: "081234567890",
      is_anonymous: 0,
      amount: 100000,
      fee: 0,
      payment_method: "QRIS",
      status: "PAID",
      prayer_notes: "Semoga warga Baleendah segera pulih dan aman.",
      notes: "Semoga warga Baleendah segera pulih dan aman.",
      paid_at: hoursAgo(7),
    });
  }

  // 7. Volunteers: campaigns, opportunities, applications, assignments
  if ((await tableCount("volunteer_campaigns")) === 0) {
    await insertRowIgnoreSafe("volunteer_campaigns", {
      id: "vcamp-01",
      incident_id: "inc-1",
      incident_title: "Banjir Luapan Sungai Citarum Baleendah",
      title: "Misi Kemanusiaan Tanggap Banjir Bandung Selatan",
      description: "Koordinasi relawan posko logistik, kesehatan dasar, dan dapur umum.",
      location: "Posko Gor Baleendah, Kab. Bandung",
      target_volunteers: 40,
      current_volunteers: 18,
      status: "ACTIVE",
      start_date: now,
      end_date: daysFromNow(14),
    });
  }

  if ((await tableCount("volunteer_opportunities")) === 0) {
    const opportunities = [
      {
        id: "opp-01",
        campaign_id: "vcamp-01",
        incident_id: "inc-1",
        incident_title: "Banjir Luapan Sungai Citarum Baleendah",
        task_title: "Tim Distribusi Logistik & Air Bersih Baleendah",
        task_category: "Distribusi Logistik",
        organization: "BPBD Kabupaten Bandung",
        description:
          "Menyortir dan menyalurkan paket sembako, selimut, dan air minum ke titik pengungsian warga.",
        required_skills: JSON.stringify(["Distribusi Logistik", "P3K & Medis Dasar"]),
        quantity_needed: 15,
        quantity_applied: 11,
        quantity_approved: 8,
        schedule_start_date: daysFromNow(1),
        schedule_end_date: daysFromNow(5),
        location: "Posko Gor Baleendah, Kab. Bandung",
        instructions: "Briefing pukul 07.30 WIB di Posko Utama membawa kartu identitas.",
        safety_guidelines: "Gunakan sepatu bot karet, rompi relawan, dan patuhi arahan komandan posko.",
        status: "OPEN",
      },
      {
        id: "opp-02",
        campaign_id: "vcamp-01",
        incident_id: "inc-1",
        incident_title: "Banjir Luapan Sungai Citarum Baleendah",
        task_title: "Relawan Dapur Umum & Pangan Siap Saji",
        task_category: "Dapur Umum",
        organization: "Tagana Jawa Barat",
        description:
          "Membantu penyiapan dan pengemasan 800 porsi makanan bergizi bagi pengungsi dan lansia.",
        required_skills: JSON.stringify(["Dapur Umum", "Higiene Pangan"]),
        quantity_needed: 12,
        quantity_applied: 7,
        quantity_approved: 6,
        schedule_start_date: daysFromNow(1),
        schedule_end_date: daysFromNow(7),
        location: "Dapur Umum Andir, Baleendah",
        instructions: "Shift pagi dimulai pukul 06.00 WIB atau shift siang pukul 13.00 WIB.",
        safety_guidelines: "Wajib mengenakan masker, celemek dapur, dan sarung tangan higienis.",
        status: "OPEN",
      },
      {
        id: "opp-03",
        campaign_id: "vcamp-01",
        incident_id: "inc-2",
        incident_title: "Longsor Tebing Cadas Pangeran",
        task_title: "Pendamping Medis & P3K Posko Pamulihan",
        task_category: "Medis & P3K",
        organization: "PMI Kabupaten Sumedang",
        description:
          "Pemeriksaan kesehatan ringan, perawatan luka ringan, serta pemantauan kesehatan anak dan lansia di posko.",
        required_skills: JSON.stringify(["P3K & Medis Dasar", "Psikososial"]),
        quantity_needed: 10,
        quantity_applied: 5,
        quantity_approved: 4,
        schedule_start_date: daysFromNow(2),
        schedule_end_date: daysFromNow(10),
        location: "Balai Desa Pamulihan, Sumedang",
        instructions: "Koordinasi langsung dengan tim medis PMI setempat saat tiba di lokasi.",
        safety_guidelines: "Patuhi zona aman lereng dan dilarang mendekati area rawan longsor susulan.",
        status: "OPEN",
      },
    ];
    for (const opp of opportunities) {
      await insertRowIgnoreSafe("volunteer_opportunities", opp);
    }
  }

  if ((await tableCount("volunteer_applications")) === 0) {
    await insertRowIgnoreSafe("volunteer_applications", {
      id: "vapp-01",
      user_id: "user-1",
      user_name: "Sabrina Azzahra",
      user_email: "user@nusacare.id",
      user_phone: "081234567890",
      opportunity_id: "opp-01",
      opportunity_title: "Tim Distribusi Logistik & Air Bersih Baleendah",
      campaign_id: "vcamp-01",
      incident_id: "inc-1",
      incident_title: "Banjir Luapan Sungai Citarum Baleendah",
      profile_snapshot_json: JSON.stringify({
        skills: ["Distribusi Logistik", "P3K & Medis Dasar"],
        experience: "2 tahun relawan kebencanaan Jawa Barat",
        availability: "Akhir Pekan & Siaga Darurat",
        preferredTasks: ["Distribusi Logistik"],
        emergencyContact: "Ahmad Fauzan - 081298760011",
      }),
      motivation: "Ingin membantu warga sekitar Bandung Selatan yang terdampak banjir.",
      status: "APPROVED",
      submitted_at: hoursAgo(10),
    });
  }

  if ((await tableCount("volunteer_assignments")) === 0) {
    await insertRowIgnoreSafe("volunteer_assignments", {
      id: "vasg-01",
      application_id: "vapp-01",
      opportunity_id: "opp-01",
      campaign_id: "vcamp-01",
      incident_id: "inc-1",
      incident_title: "Banjir Luapan Sungai Citarum Baleendah",
      volunteer_id: "user-1",
      volunteer_name: "Sabrina Azzahra",
      volunteer_phone: "081234567890",
      task_title: "Tim Distribusi Logistik & Air Bersih Baleendah",
      location: "Posko Gor Baleendah, Kab. Bandung",
      start_date: daysFromNow(1),
      end_date: daysFromNow(5),
      coordinator_name: "Rian Hidayat, S.T.",
      coordinator_phone: "081399887766",
      team_name: "Regu Logistik Alpha",
      safety_instructions:
        "Selalu bergerak minimal berdua, gunakan sepatu anti-selip, dan lapor check-in saat tiba di Posko Gor Baleendah.",
      status: "ASSIGNED",
      assigned_at: hoursAgo(6),
    });
  }

  // 8. Aid requests & tracking
  if ((await tableCount("aid_requests")) === 0) {
    const aidRows = [
      {
        id: "aid-01",
        incident_id: "inc-1",
        requester_id: "user-1",
        requester_name: "Sabrina Azzahra",
        requester_role: "User",
        title: "Air Bersih & Paket Sanitasi RW 04",
        category: "Air Bersih & Minum",
        quantity: 40,
        unit: "Galon",
        beneficiary_count: 85,
        location_text: "Posko RW 04 Kel. Andir, Baleendah",
        shelter_name: "Balai Warga RW 04 Andir",
        urgency: "HIGH",
        description: "Kebutuhan air minum bersih untuk keluarga dengan anak kecil dan lansia.",
        status: "DELIVERED",
        assigned_source: "Gudang Logistik BPBD Kab. Bandung",
        assigned_courier: "Armada Box Logistik 03 (Pak Hendra)",
        submitted_at: hoursAgo(18),
        verified_at: hoursAgo(15),
        delivered_at: hoursAgo(1),
      },
      {
        id: "aid-02",
        incident_id: "inc-1",
        requester_id: "user-1",
        requester_name: "Sabrina Azzahra",
        requester_role: "User",
        title: "Selimut & Perlengkapan Bayi Pengungsian",
        category: "Perlengkapan Bayi",
        quantity: 25,
        unit: "Paket",
        beneficiary_count: 25,
        location_text: "Mushola Al-Ikhlas, Dayeuhkolot",
        shelter_name: "Posko Mushola Al-Ikhlas",
        urgency: "CRITICAL",
        description: "Popok, susu formula bayi, dan selimut hangat untuk 18 balita terdampak.",
        status: "IN_DELIVERY",
        assigned_source: "PMI Kota Bandung",
        assigned_courier: "Unit Mobil Logistik PMI-02",
        submitted_at: hoursAgo(9),
        verified_at: hoursAgo(6),
      },
    ];
    for (const aid of aidRows) {
      await insertRowIgnoreSafe("aid_requests", aid);
    }

    const trackingRows = [
      {
        id: "trk-01",
        request_id: "aid-01",
        incident_id: "inc-1",
        status: "PREPARING",
        event_label: "Logistik Disiapkan",
        carrier_name: "Gudang BPBD Kab. Bandung",
        current_location: "Soreang, Kab. Bandung",
        actor: "Tim Logistik BPBD",
        note: "40 galon air mineral telah dimuat ke armada pengiriman.",
        event_timestamp: hoursAgo(12),
      },
      {
        id: "trk-02",
        request_id: "aid-01",
        incident_id: "inc-1",
        status: "DELIVERED",
        event_label: "Tiba di Titik Pengiriman",
        carrier_name: "Armada Box Logistik 03",
        driver_phone: "081311223344",
        current_location: "Balai Warga RW 04 Andir, Baleendah",
        actor: "Pak Hendra (Kurir BPBD)",
        note: "Barang diturunkan di posko dan menunggu konfirmasi penerimaan warga.",
        event_timestamp: hoursAgo(1),
      },
      {
        id: "trk-03",
        request_id: "aid-02",
        incident_id: "inc-1",
        status: "IN_TRANSIT",
        event_label: "Dalam Perjalanan ke Lokasi",
        carrier_name: "Unit Mobil Logistik PMI-02",
        driver_phone: "081355667788",
        current_location: "Jl. Terusan Buahbatu menuju Dayeuhkolot",
        actor: "Kurir PMI Bandung",
        note: "Estimasi tiba dalam 35 menit.",
        event_timestamp: hoursAgo(1),
      },
    ];
    for (const trk of trackingRows) {
      await insertRowIgnoreSafe("aid_tracking", trk);
    }
  }

  // 9. Forum posts & comments
  if ((await tableCount("forum_posts")) === 0) {
    const posts = [
      {
        id: "post-01",
        author_id: "officer-1",
        author_name: "Rian Hidayat, S.T.",
        author_role: "officer",
        title: "Panduan Resmi Rute Alternatif & Titik Evakuasi Banjir Baleendah",
        content:
          "Warga di sekitar Jalan Laswi dan Andir dimohon menggunakan jalur Bojongsoang-Ciparay untuk kendaraan tinggi. Titik pengungsian Gor Baleendah siap menampung warga beserta layanan medis gratis.",
        category: "KESIAPSIAGAAN",
        incident_id: "inc-1",
        incident_title: "Banjir Luapan Sungai Citarum Baleendah",
        location_tag: "Baleendah, Bandung",
        upvotes: 28,
        comments_count: 1,
        is_official: 1,
        official_source: "BPBD Kabupaten Bandung",
        status: "PUBLISHED",
      },
      {
        id: "post-02",
        author_id: "user-1",
        author_name: "Sabrina Azzahra",
        author_role: "user",
        title: "Koordinasi Warga RW 04: Kebutuhan Obat Kulit & Selimut Kering",
        content:
          "Alhamdulillah air bersih sudah tiba. Untuk malam ini posko warga RW 04 masih memerlukan salep gatal, minyak kayu putih, dan selimut tambahan bagi lansia.",
        category: "LAPORAN_WARGA",
        incident_id: "inc-1",
        incident_title: "Banjir Luapan Sungai Citarum Baleendah",
        location_tag: "RW 04 Andir, Baleendah",
        upvotes: 14,
        comments_count: 1,
        is_official: 0,
        status: "PUBLISHED",
      },
      {
        id: "post-03",
        author_id: "user-1",
        author_name: "Sabrina Azzahra",
        author_role: "user",
        title: "Checklist Tas Siaga Bencana 72 Jam untuk Keluarga",
        content:
          "Selalu siapkan dokumen penting dalam map kedap air, senter, powerbank penuh, obat pribadi 3 hari, air mineral, dan nomor kontak darurat BPBD.",
        category: "EDUKASI",
        location_tag: "Nasional",
        upvotes: 19,
        comments_count: 0,
        is_official: 0,
        status: "PUBLISHED",
      },
    ];
    for (const post of posts) {
      await insertRowIgnoreSafe("forum_posts", post);
    }

    await insertRowIgnoreSafe("forum_comments", {
      id: "cmt-01",
      post_id: "post-01",
      author_id: "user-1",
      author_name: "Sabrina Azzahra",
      author_role: "user",
      content: "Terima kasih infonya Pak Rian, rute menuju Gor Baleendah lancar untuk sepeda motor.",
      status: "PUBLISHED",
    });

    await insertRowIgnoreSafe("forum_comments", {
      id: "cmt-02",
      post_id: "post-02",
      author_id: "officer-1",
      author_name: "Rian Hidayat, S.T.",
      author_role: "officer",
      content: "Sudah dicatat di logistik kesehatan posko. Tim medis akan mengirim paket P3K sore ini.",
      status: "PUBLISHED",
    });
  }

  // 10. Notifications for user-1
  if ((await tableCount("notifications")) === 0) {
    const notifications = [
      {
        id: "notif-01",
        user_id: "user-1",
        category: "Emergency",
        title: "Peringatan Dini Siaga Banjir Bandung Selatan",
        message: "Debit Sungai Citarum meningkat. Ketuk untuk membuka panduan & rute evakuasi resmi.",
        status: "UNREAD",
        source_type: "alert",
        source_id: "alert-seed-01",
        deep_link: "/app/evacuation?alertId=alert-seed-01",
      },
      {
        id: "notif-02",
        user_id: "user-1",
        category: "Report",
        title: "Laporan Anda Memerlukan Bukti Tambahan",
        message: "Petugas meminta foto kondisi terkini tinggi air untuk laporan REP-2026-001.",
        status: "UNREAD",
        source_type: "report",
        source_id: "rep-user-01",
        deep_link: "/app/reports/rep-user-01",
      },
      {
        id: "notif-03",
        user_id: "user-1",
        category: "Aid",
        title: "Bantuan Air Bersih Telah Tiba di Posko",
        message: "Permohonan aid-01 telah tiba di Balai Warga RW 04. Mohon konfirmasi penerimaan.",
        status: "UNREAD",
        source_type: "aid",
        source_id: "aid-01",
        deep_link: "/app/aid/aid-01",
      },
      {
        id: "notif-04",
        user_id: "user-1",
        category: "Assignment",
        title: "Surat Penugasan Relawan Terbit",
        message: "Anda ditugaskan dalam Regu Logistik Alpha di Posko Gor Baleendah.",
        status: "READ",
        source_type: "volunteer_assignment",
        source_id: "vasg-01",
        deep_link: "/app/volunteer",
      },
      {
        id: "notif-05",
        user_id: "user-1",
        category: "Donation",
        title: "Donasi Rp 100.000 Terverifikasi",
        message: "Terima kasih atas kontribusi Anda pada kampanye Darurat Banjir Baleendah.",
        status: "READ",
        source_type: "donation",
        source_id: "tx-user-01",
        deep_link: "/app/donations/camp-01",
      },
    ];
    for (const notif of notifications) {
      await insertRowIgnoreSafe("notifications", notif);
    }
  }
}
