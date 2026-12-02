"use client";
import { BACKEND_URL } from "@/lib/api";
import { toast } from "sonner";
import type { useShopPayments } from "./useShopPayments";
import type { useShopState } from "./useShopState";

export function useShopCheckout(
  context: ReturnType<typeof useShopState> & ReturnType<typeof useShopPayments>,
) {
  const {
    setIsModalOpened,
    setShowOuterSnapClose,
    setSelectedPkg,
    setIsModalLoading,
    setTransactionId,
    setShowContact,
    paymentData,
    setPaymentData,
    setPaymentStatus,
    pendingPayment,
    setShowPendingDialog,
    setIsCheckingStatus,
    pendingPackageName,
    setVoucherInput,
    setValidatingVoucher,
    setAppliedVoucher,
  } = context;

  const handleContinuePendingPayment = () => {
    if (!pendingPayment) {
      toast.error("Data transaksi tidak lengkap.");
      return;
    }

    const meta = pendingPayment.metadata || {};
    setShowOuterSnapClose(false);
    setPaymentData({
      transactionId: pendingPayment.id,
      orderId: pendingPayment.orderId,
      amount: pendingPayment.amount,
      tokenAmount: pendingPayment.tokenAmount,
      status: pendingPayment.status,
      paymentMethod: pendingPayment.paymentMethod,
      qrCodeUrl: meta.qr_code_url,
      qrCode: meta.qr_string,
      deeplinkUrl: meta.deeplink_url,
      snapToken: pendingPayment.snapToken || meta.snap_token,
      clientKey: pendingPayment.clientKey,
      redirectUrl: meta.redirect_url,
      expiryTime: pendingPayment.expiresAt,
      packageName: pendingPackageName,
    });

    setTransactionId(pendingPayment.id);
    setShowPendingDialog(false);
    setIsModalOpened(true);
  };

  const handlePaymentModalOpenChange = (state: boolean) => {
    setIsModalOpened(state);
    if (!state) {
      setIsModalLoading(false);
      setTransactionId(null);
      setSelectedPkg(null);
      setShowContact(false);
      setPaymentData(null);
      setPaymentStatus("pending");
      setShowOuterSnapClose(false);
      setVoucherInput("");
      setAppliedVoucher(null);
      setValidatingVoucher(false);
    }
  };

  const handleManualCheck = async () => {
    if (!paymentData?.orderId) return;

    setIsCheckingStatus(true);

    try {
      const res = await fetch(
        `${BACKEND_URL}/shop/midtrans/check-status/${paymentData.orderId}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!res.ok) {
        const error = await res.json();
        throw new Error(
          (error instanceof Error ? error.message : "") ||
            "Gagal memeriksa status.",
        );
      }

      const data = await res.json();

      if (data.status === "PENDING") {
        toast.warning("Pembayaran belum masuk. Coba cek beberapa saat lagi.");
      } else if (data.status === "CONFIRMED") {
        // Handled by poller
      } else {
        toast.error("Waktu bayar habis. Buat kode QRIS baru untuk lanjut.");
      }
    } catch (e: unknown) {
      toast.error(
        (e instanceof Error ? e.message : "") ||
          "Gagal memeriksa status pembayaran.",
      );
    } finally {
      setIsCheckingStatus(false);
    }
  };
  return {
    handleContinuePendingPayment,
    handlePaymentModalOpenChange,
    handleManualCheck,
  };
}
