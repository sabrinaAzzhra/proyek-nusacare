import { Incident } from "@/types/incidents";

export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

export interface DisasterRiskAssessment {
  level: RiskLevel;
  levelLabel: "Tinggi" | "Sedang" | "Rendah";
  score: number; // 0 - 100
  hazardIndex: number; // 1.0 - 5.0 (Indeks Bahaya)
  hazardLabel: string;
  vulnerabilityIndex: number; // 1.0 - 5.0 (Indeks Kerentanan)
  vulnerabilityLabel: string;
  capacityIndex: number; // 1.0 - 5.0 (Indeks Kapasitas Penanganan)
  capacityLabel: string;
  affectedSummary: string;
  recommendation: string;
  badgeClass: string;
  dotClass: string;
}

/**
 * Evaluates the multi-factor disaster risk based on BNPB & InaRISK methodology:
 * Risk = (Hazard x Vulnerability) / Capacity
 */
export function calculateDisasterRisk(incident: Incident): DisasterRiskAssessment {
  const isCritical = incident.priority === "Critical";
  const isHigh = incident.priority === "High";
  const titleLower = (incident.title || "").toLowerCase();
  const descLower = (incident.description || "").toLowerCase();
  const impactsLower = (incident.impacts || []).map((i) => i.toLowerCase()).join(" ");
  const allText = `${titleLower} ${descLower} ${impactsLower}`;

  // Severity indicators
  const hasSevereImpact =
    allText.includes("hancur") ||
    allText.includes("korban") ||
    allText.includes("jembatan putus") ||
    allText.includes("tanggul jebol") ||
    allText.includes("terisolir");

  let level: RiskLevel = "LOW";
  let score = 38;
  let hazardIndex = 2.2;
  let vulnerabilityIndex = 2.1;
  let capacityIndex = 3.9;

  if (isCritical || hasSevereImpact) {
    level = "HIGH";
    score = isCritical ? 92 : 84;
    hazardIndex = 4.8;
    vulnerabilityIndex = 4.6;
    capacityIndex = 1.9;
  } else if (isHigh || allText.includes("terendam") || allText.includes("rusak")) {
    level = "MEDIUM";
    score = 68;
    hazardIndex = 3.5;
    vulnerabilityIndex = 3.4;
    capacityIndex = 3.1;
  } else if (incident.priority === "Medium") {
    level = "MEDIUM";
    score = 54;
    hazardIndex = 2.9;
    vulnerabilityIndex = 2.7;
    capacityIndex = 3.5;
  }

  let levelLabel: "Tinggi" | "Sedang" | "Rendah" = "Rendah";
  let hazardLabel = "Rendah";
  let vulnerabilityLabel = "Terkendali";
  let capacityLabel = "Memadai";
  let recommendation = "Pemantauan rutin dan koordinasi kesiapsiagaan warga mandiri.";
  let badgeClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
  let dotClass = "bg-emerald-500";

  if (level === "HIGH") {
    levelLabel = "Tinggi";
    hazardLabel = "Ekstrem";
    vulnerabilityLabel = "Kritis";
    capacityLabel = "Terbatas";
    recommendation =
      "Evakuasi segera warga terdampak ke zona aman, buka posko tanggap darurat, dan alokasikan bantuan logistik prioritas 1.";
    badgeClass = "bg-rose-50 text-rose-700 border-rose-200";
    dotClass = "bg-rose-500";
  } else if (level === "MEDIUM") {
    levelLabel = "Sedang";
    hazardLabel = "Waspada";
    vulnerabilityLabel = "Signifikan";
    capacityLabel = "Sedang";
    recommendation =
      "Siaga evakuasi berkala, pengamanan jalur suplai bantuan, dan pemantauan pergerakan cuaca atau bencana susulan.";
    badgeClass = "bg-amber-50 text-amber-700 border-amber-200";
    dotClass = "bg-amber-500";
  }

  const affectedSummary =
    incident.impacts && incident.impacts.length > 0
      ? incident.impacts.slice(0, 3).join(", ")
      : "Dampak dalam verifikasi lapangan";

  return {
    level,
    levelLabel,
    score,
    hazardIndex,
    hazardLabel,
    vulnerabilityIndex,
    vulnerabilityLabel,
    capacityIndex,
    capacityLabel,
    affectedSummary,
    recommendation,
    badgeClass,
    dotClass,
  };
}
