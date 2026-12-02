"use client";
import { Button } from "@/components/ui/button";
import { BACKEND_URL } from "@/lib/api";
import { Loader2 } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";
import { EWalletPaymentResponse, TokenPackage } from "../shop-shared";

type Props = {
  paymentData: EWalletPaymentResponse | null;
  selectedPkg: TokenPackage | null;
  usesSnapCheckout: boolean;
  qrImageUrl: string | null;
  transactionId: string | null;
  paymentStatus: string;
  isMobile: boolean;
  handleManualCheck: () => Promise<void>;
  isCheckingStatus: boolean;
  cancellingPayment: boolean;
  setCancellingPayment: Dispatch<SetStateAction<boolean>>;
  setIsModalOpened: Dispatch<SetStateAction<boolean>>;
  setTransactionId: Dispatch<SetStateAction<string | null>>;
  setPaymentData: Dispatch<SetStateAction<EWalletPaymentResponse | null>>;
  setPendingCount: Dispatch<SetStateAction<number>>;
};

export function ShopPaymentDetails({
  paymentData,
  selectedPkg,
  usesSnapCheckout,
  qrImageUrl,
  transactionId,
  paymentStatus,
  isMobile,
  handleManualCheck,
  isCheckingStatus,
  cancellingPayment,
  setCancellingPayment,
  setIsModalOpened,
  setTransactionId,
  setPaymentData,
  setPendingCount,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-primary">
          PEMBAYARAN QRIS
        </p>
        <h2 className="text-[20px] font-bold text-text mt-1">
          Scan QRIS untuk bayar
        </h2>
        <div className="font-mono text-2xl font-bold text-text mt-1 tabular-nums">
          Rp
          {(paymentData?.amount ?? selectedPkg?.price ?? 0).toLocaleString(
            "id-ID",
          )}
        </div>
      </div>

      <div
        className={
          usesSnapCheckout
            ? "w-full"
            : "w-full max-w-[280px] p-4 bg-white border border-border rounded-2xl flex items-center justify-center shadow-sm"
        }
      >
        {qrImageUrl ? (
          <img
            src={qrImageUrl}
            alt="Kode QRIS"
            className="w-56 h-56 object-contain rounded-lg"
          />
        ) : (
          <div className="w-56 h-56 flex flex-col items-center justify-center text-text-muted gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="text-xs">Memuat kode QRIS...</span>
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="font-mono text-xs text-text-muted">
          ID transaksi:{" "}
          <span className="text-text font-medium">
            {paymentData?.orderId || transactionId}
          </span>
        </p>
      </div>

      <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-2.5 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 text-blue-800 font-medium">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          {paymentStatus === "PENDING" || paymentStatus === "pending"
            ? "Menunggu pembayaran…"
            : paymentStatus}
        </span>
        <span className="font-mono text-text-muted">
          Batas:{" "}
          {paymentData?.expiryTime
            ? new Date(paymentData.expiryTime).toLocaleTimeString("id-ID")
            : "15 menit"}
        </span>
      </div>

      {isMobile && paymentData?.deeplinkUrl && (
        <Button
          onClick={() => {
            if (paymentData?.deeplinkUrl) {
              window.location.href = paymentData.deeplinkUrl;
            }
          }}
          variant="outline"
          size="sm"
          className="w-full text-xs"
        >
          Buka di aplikasi GoPay
        </Button>
      )}

      <Button
        variant="default"
        className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-semibold rounded-xl text-sm shadow-sm"
        onClick={handleManualCheck}
        disabled={isCheckingStatus}
      >
        {isCheckingStatus ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Memeriksa...
          </>
        ) : (
          "Cek status bayar"
        )}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        className="w-full text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
        disabled={cancellingPayment}
        onClick={async () => {
          if (!transactionId) return;
          setCancellingPayment(true);
          try {
            const res = await fetch(
              `${BACKEND_URL}/shop/cancel/${transactionId}`,
              {
                method: "POST",
                credentials: "include",
              },
            );
            if (!res.ok) {
              const err = await res.json().catch(() => ({}));
              throw new Error(
                (err instanceof Error ? err.message : "") ||
                  "Gagal membatalkan transaksi.",
              );
            }
            toast.success("Transaksi berhasil dibatalkan.");
            setIsModalOpened(false);
            setTransactionId(null);
            setPaymentData(null);
            setPendingCount((prev) => Math.max(0, prev - 1));
          } catch (err: unknown) {
            toast.error(
              (err instanceof Error ? err.message : "") ||
                "Gagal membatalkan transaksi.",
            );
          } finally {
            setCancellingPayment(false);
          }
        }}
      >
        {cancellingPayment ? (
          <>
            <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
            Membatalkan...
          </>
        ) : (
          "Batalkan transaksi ini"
        )}
      </Button>
    </div>
  );
}
