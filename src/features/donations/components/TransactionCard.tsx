"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { DonationTransaction } from "@/types/donations";
import { CreditCard, QrCode, Building, ExternalLink } from "lucide-react";

interface TransactionCardProps {
  transaction: DonationTransaction;
  onRetryPayment?: (tx: DonationTransaction) => void;
}

export function TransactionCard({
  transaction,
  onRetryPayment,
}: TransactionCardProps) {
  const [showDetail, setShowDetail] = useState(false);

  const getMethodIcon = (method: string) => {
    switch (method) {
      case "QRIS":
        return <QrCode className="h-3.5 w-3.5 text-nc-pink-500" />;
      case "VIRTUAL_ACCOUNT":
        return <CreditCard className="h-3.5 w-3.5 text-nc-blue-500" />;
      default:
        return <Building className="h-3.5 w-3.5 text-nc-gray" />;
    }
  };

  return (
    <>
      <Card
        className="p-3.5 border border-nc-border hover:border-nc-pink-200 transition-all text-left space-y-2 cursor-pointer"
        onClick={() => setShowDetail(true)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <span className="font-mono text-[10px] text-nc-gray font-bold">
              {transaction.id}
            </span>
            <h4 className="font-bold text-nc-navy text-xs line-clamp-1">
              {transaction.campaignTitle || "Kampanye Bencana"}
            </h4>
          </div>
          <StatusBadge status={transaction.status} />
        </div>

        <div className="flex items-baseline justify-between pt-1">
          <div>
            <span className="text-[10px] text-nc-gray block">Nominal Donasi</span>
            <span className="font-extrabold text-sm text-nc-navy">
              Rp {transaction.amount.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-nc-gray">
            {getMethodIcon(transaction.paymentMethod)}
            <span className="font-medium">{transaction.paymentMethod}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-nc-border/60 text-[10px] text-nc-gray">
          <span>
            {new Date(transaction.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <span className="text-nc-blue-500 font-semibold hover:underline flex items-center gap-0.5">
            Rincian <ExternalLink className="h-2.5 w-2.5" />
          </span>
        </div>
      </Card>

      {/* Transaction Detail Modal */}
      <Modal
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
        title="Detail Transaksi Donasi"
        size="sm"
      >
        <div className="space-y-4 py-1 text-left text-xs">
          <div className="rounded-xl bg-nc-surface border border-nc-border p-3.5 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-nc-gray">Status Transaksi:</span>
              <StatusBadge status={transaction.status} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-nc-gray">Nomor Referensi:</span>
              <span className="font-mono font-bold text-nc-navy">{transaction.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-nc-gray">Nominal:</span>
              <span className="font-extrabold text-sm text-nc-navy">
                Rp {transaction.amount.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-nc-gray">Metode Pembayaran:</span>
              <span className="font-semibold text-nc-navy">{transaction.paymentMethod}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-nc-gray">Waktu Transaksi:</span>
              <span className="text-nc-navy">
                {new Date(transaction.createdAt).toLocaleString("id-ID")}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 px-1">
            <span className="text-nc-gray block">Program Donasi:</span>
            <p className="font-bold text-nc-navy">{transaction.campaignTitle}</p>
            {transaction.incidentTitle && (
              <Badge variant="neutral" size="sm" className="text-[10px]">
                Kasus: {transaction.incidentTitle}
              </Badge>
            )}
          </div>

          {transaction.notes && (
            <div className="rounded-lg bg-nc-lavender/30 border border-nc-border p-3">
              <span className="font-semibold text-nc-navy block mb-0.5">Pesan / Doa:</span>
              <p className="italic text-nc-gray">{transaction.notes}</p>
            </div>
          )}

          {transaction.status === "PENDING" && onRetryPayment && (
            <div className="pt-2">
              <Button
                variant="primary"
                fullWidth
                onClick={() => {
                  setShowDetail(false);
                  onRetryPayment(transaction);
                }}
                className="font-bold"
              >
                Lanjutkan Pembayaran
              </Button>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
