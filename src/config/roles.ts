import { Role, RoleConfig } from "@/types/role";

export const ROLES: Record<Role, RoleConfig> = {
  guest: {
    id: "guest",
    name: "Guest",
    label: "Pengunjung Publik",
    description: "Pengunjung yang belum login, hanya dapat melihat informasi publik.",
    defaultRoute: "/",
  },
  user: {
    id: "user",
    name: "User",
    label: "Masyarakat / Warga",
    description: "Citizen user yang dapat melapor bencana, donasi, relawan, dan meminta bantuan.",
    defaultRoute: "/app",
  },
  officer: {
    id: "officer",
    name: "NusaCare Officer",
    label: "Petugas Operasional",
    description: "Petugas operasional NusaCare dengan permission dan scope tugas.",
    defaultRoute: "/officer",
  },
  partner: {
    id: "partner",
    name: "Partner",
    label: "Mitra Organisasi",
    description: "Organisasi mitra pelaksana penanganan bencana.",
    defaultRoute: "/partner",
  },
  admin: {
    id: "admin",
    name: "Super Admin",
    label: "Super Administrator",
    description: "Administrator platform dengan kontrol tata kelola dan security nasional.",
    defaultRoute: "/admin",
  },
};
