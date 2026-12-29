import { ScopeType } from "@/types/role";

export interface ScopeDefinition {
  type: ScopeType;
  label: string;
  description: string;
}

export const SCOPE_DEFINITIONS: Record<ScopeType, ScopeDefinition> = {
  national: {
    type: "national",
    label: "Nasional",
    description: "Cakupan akses seluruh wilayah Indonesia.",
  },
  province: {
    type: "province",
    label: "Provinsi",
    description: "Cakupan akses terbatas pada provinsi tertentu.",
  },
  regency: {
    type: "regency",
    label: "Kabupaten / Kota",
    description: "Cakupan akses terbatas pada kabupaten/kota tertentu.",
  },
  incident: {
    type: "incident",
    label: "Spesifik Insiden",
    description: "Cakupan akses hanya pada nomor insiden bencana tertentu.",
  },
  campaign: {
    type: "campaign",
    label: "Spesifik Program / Campaign",
    description: "Cakupan akses terbatas pada program donasi/relawan tertentu.",
  },
  assignment: {
    type: "assignment",
    label: "Spesifik Tugas Lapangan",
    description: "Cakupan akses terbatas pada penugasan langsung.",
  },
};
