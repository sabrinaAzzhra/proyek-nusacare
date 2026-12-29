"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAdministration } from "@/features/administration/hooks/useAdministration";
import { MasterDataCategory, MasterDataItem } from "@/types/administration";
import { Database, Plus, Edit, Search, ShieldCheck, Palette } from "lucide-react";

const CATEGORIES: { id: MasterDataCategory; label: string; desc: string }[] = [
  { id: "DISASTER_TYPE", label: "Tipe Bencana", desc: "Klasifikasi bencana alam dan non-alam resmi" },
  { id: "IMPACT_TYPE", label: "Jenis Dampak", desc: "Kategori kerusakan infrastruktur dan dampak korban" },
  { id: "AID_CATEGORY", label: "Kategori Bantuan", desc: "Klasifikasi kebutuhan logistik dan perlengkapan" },
  { id: "VOLUNTEER_SKILL", label: "Keahlian Relawan", desc: "Kompetensi teknis posko dan penanganan darurat" },
  { id: "REGION", label: "Wilayah / Provinsi", desc: "Daftar wilayah yurisdiksi tanggap bencana" },
  { id: "CAMPAIGN_CATEGORY", label: "Kategori Penggalangan", desc: "Bidang pengalokasian dana kemanusiaan" },
];

export default function AdminMasterDataPage() {
  const {
    masterData,
    addMasterDataItem,
    updateMasterDataItem,
    toggleMasterDataItemActive,
    isLoading,
  } = useAdministration();

  const [activeCategory, setActiveCategory] = useState<MasterDataCategory>("DISASTER_TYPE");
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterDataItem | null>(null);

  // Form states
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categoryItems = masterData.filter((m) => m.category === activeCategory);
  const filteredItems = categoryItems.filter((m) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setCode("");
    setName("");
    setDescription("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MasterDataItem) => {
    setEditingItem(item);
    setCode(item.code);
    setName(item.name);
    setDescription(item.description);
    setIsModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await updateMasterDataItem(editingItem.id, {
          name,
          code,
          description,
        });
      } else {
        await addMasterDataItem({
          category: activeCategory,
          code,
          name,
          description,
          isActive: true,
        });
      }
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (item: MasterDataItem) => {
    await toggleMasterDataItemActive(item.id);
  };

  return (
    <DashboardShell breadcrumbs={[{ label: "Super Admin", href: "/admin" }, { label: "Master Data" }]}>
      <div className="space-y-6 text-left pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Database className="h-6 w-6 text-nc-blue-500" />
              <h1 className="text-2xl font-bold tracking-tight text-nc-navy sm:text-3xl">
                Tata Kelola Data Induk (Master Data)
              </h1>
            </div>
            <p className="mt-1 text-sm text-nc-gray">
              Pusat referensi data platform: klasifikasi bencana, formasi relawan, kategori bantuan, dan wilayah administratif.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/design-system">
              <Button variant="outline" size="sm" className="text-xs gap-1.5">
                <Palette className="h-4 w-4 text-nc-pink-500" />
                Eksplorasi Design System
              </Button>
            </Link>
            <Button onClick={handleOpenAddModal} variant="primary" size="sm" className="text-xs">
              <Plus className="h-4 w-4 mr-1" /> Tambah Entri Data
            </Button>
          </div>
        </div>

        {/* Master Data Stability Invariant Banner */}
        <div className="bg-slate-50 border border-nc-border rounded-xl p-4 text-xs text-nc-navy flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-nc-blue-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Prinsip Stabilitas Riwayat (Historical Record Stability)</p>
            <p className="text-nc-gray mt-0.5">
              Penonaktifan data master (misal: tipe bencana) <strong>tidak pernah menghapus atau merusak</strong> catatan historis kasus insiden masa lalu. Data lama tetap sah dan terbaca, sedangkan pilihan pada formulir baru hanya menampilkan entri yang berstatus aktif.
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap border-b border-nc-border gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-bold transition-colors border-b-2 -mb-[2px] ${
                activeCategory === cat.id
                  ? "border-nc-blue-500 text-nc-blue-500 bg-blue-50/30"
                  : "border-transparent text-nc-gray hover:text-nc-navy"
              }`}
            >
              {cat.label} ({masterData.filter((m) => m.category === cat.id).length})
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex justify-between items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-nc-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari entri data..."
              className="pl-9 pr-3 py-1.5 text-xs border border-nc-border rounded-lg bg-white text-nc-navy focus:outline-nc-blue-500 w-64"
            />
          </div>
          <Badge variant="blue" size="sm">
            {filteredItems.length} Entri Terdaftar
          </Badge>
        </div>

        {/* Master Data Table */}
        <Card className="border border-nc-border shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-nc-navy">
              <thead className="bg-slate-50 border-b border-nc-border text-nc-gray font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Nama Entri Data</th>
                  <th className="py-3 px-4">Kode Baku</th>
                  <th className="py-3 px-4">Keterangan / Deskripsi</th>
                  <th className="py-3 px-4">Status Penggunaan</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nc-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-nc-gray">
                      Memuat data master...
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-nc-gray">
                      Tidak ada entri data dalam kategori ini.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-nc-navy">
                        <p>{item.name}</p>
                        <span className="font-mono text-[10px] text-nc-gray">{item.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <code className="text-nc-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-mono text-[11px]">
                          {item.code}
                        </code>
                      </td>
                      <td className="py-3 px-4 text-nc-gray max-w-sm truncate">
                        {item.description}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={item.isActive ? "green" : "default"} size="sm">
                          {item.isActive ? "AKTIF" : "NONAKTIF"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenEditModal(item)}
                            className="text-xs"
                          >
                            <Edit className="h-3.5 w-3.5 mr-1" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant={item.isActive ? "outline" : "primary"}
                            onClick={() => handleToggle(item)}
                            className={`text-xs ${
                              item.isActive ? "text-amber-600 border-amber-200" : "text-green-600 border-green-200"
                            }`}
                          >
                            {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Add / Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <Card className="w-full max-w-md bg-white border border-nc-border shadow-xl">
              <CardHeader className="pb-3 border-b border-nc-border">
                <CardTitle className="text-base font-bold text-nc-navy">
                  {editingItem ? "Edit Entri Master Data" : "Tambah Entri Master Data Baru"}
                </CardTitle>
              </CardHeader>
              <form onSubmit={handleSaveItem} className="p-4 space-y-3.5 text-xs text-nc-navy">
                <div>
                  <label className="block font-bold mb-1">Nama Data Induk *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Contoh: Gelombang Pasang..."
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Kode Baku Sistem *</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    required
                    placeholder="Contoh: GELOMBANG_PASANG..."
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy font-mono focus:outline-nc-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold mb-1">Deskripsi / Definisi Teknis</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    placeholder="Penjelasan kriteria operasional..."
                    className="w-full border border-nc-border rounded-lg p-2 bg-white text-nc-navy focus:outline-nc-blue-500"
                  />
                </div>

                <div className="pt-2 border-t border-nc-border flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsModalOpen(false)}
                    className="text-xs"
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={isSubmitting}
                    className="text-xs"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Data"}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
