"use client";
import { BACKEND_URL } from "@/lib/api";
import { useEffect } from "react";
import { toast } from "sonner";
import { tokenPackages as fallbackTokenPackages } from "../payload";
import {
  EWalletPaymentResponse,
  TokenPackage,
  shopPackageCache,
} from "../shop-shared";
import type { useShopState } from "./useShopState";

export function useShopPayments(context: ReturnType<typeof useShopState>) {
  const {
    onPaymentConfirmed,
    setPackages,
    setLoadingPackages,
    setPendingCount,
    setIsModalOpened,
    setShowOuterSnapClose,
    selectedPkg,
    setSelectedPkg,
    setIsModalLoading,
    setTransactionId,
    setShowContact,
    setPaymentData,
    pendingPayment,
    setPendingPayment,
    setShowPendingDialog,
    setCancellingPayment,
    setCheckingPending,
    appliedVoucher,
  } = context;

  useEffect(() => {
    if (shopPackageCache.value && shopPackageCache.value.length > 0) {
      setLoadingPackages(false);
      return;
    }

    const fetchPackages = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/shop/packages`);
        if (res.ok) {
          const data = await res.json();
          const resolved: TokenPackage[] =
            Array.isArray(data) && data.length > 0
              ? data
              : fallbackTokenPackages.map((p) => ({
                  id: String(p.id),
                  name: p.title,
                  tokenAmount: p.tokenAmount,
                  price: p.finalPrice,
                }));
          shopPackageCache.value = resolved;
          setPackages(resolved);
        } else {
          const fallback = fallbackTokenPackages.map((p) => ({
            id: String(p.id),
            name: p.title,
            tokenAmount: p.tokenAmount,
            price: p.finalPrice,
          }));
          shopPackageCache.value = fallback;
          setPackages(fallback);
        }
      } catch (error) {
        console.error(error);
        const fallback = fallbackTokenPackages.map((p) => ({
          id: String(p.id),
          name: p.title,
          tokenAmount: p.tokenAmount,
          price: p.finalPrice,
        }));
        shopPackageCache.value = fallback;
        setPackages(fallback);
      } finally {
        setLoadingPackages(false);
      }
    };

    fetchPackages();
  }, [setLoadingPackages, setPackages]);

  const checkPendingPayment = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/shop/pending-payment`, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        return data.pending;
      }
    } catch (error) {
      console.error("Failed to check pending payment:", error);
    }
    return null;
  };

  const handlePurchaseClick = async (pkg: TokenPackage) => {
    setSelectedPkg(pkg);
    setCheckingPending(true);

    const pending = await checkPendingPayment();
    setCheckingPending(false);

    if (pending) {
      setPendingPayment(pending);
      setShowPendingDialog(true);
    } else {
      setIsModalOpened(true);
    }
  };

  const handleCreatePayment = async () => {
    setIsModalLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/shop/create/${selectedPkg?.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          voucherCode: appliedVoucher?.code,
        }),
      });

      const responseText = await res.text();
      let data: EWalletPaymentResponse & { message?: string; code?: string };
      try {
        data = JSON.parse(responseText) as EWalletPaymentResponse & {
          message?: string;
          code?: string;
        };
      } catch {
        throw new Error(
          `Server pembayaran mengirim respons tidak valid (HTTP ${res.status}). Coba lagi beberapa saat.`,
        );
      }
      if (!res.ok) {
        if (res.status === 409 && data.code === "PENDING_PAYMENT") {
          setIsModalLoading(false);
          setIsModalOpened(false);
          const pending = await checkPendingPayment();
          if (pending) {
            setPendingPayment(pending);
            setShowPendingDialog(true);
          } else {
            toast.warning(
              data.message ||
                "Selesaikan pembayaran sebelumnya sebelum membeli paket lain.",
            );
          }
          return;
        }
        throw new Error(
          data.message || res.statusText || "Pembayaran gagal dibuat.",
        );
      }

      if (data.status === "CONFIRMED") {
        toast.success("Pembayaran berhasil dan manfaat paket langsung aktif!");
        setIsModalLoading(false);
        setIsModalOpened(false);
        onPaymentConfirmed();
        return;
      }

      setPaymentData(data);
      setShowOuterSnapClose(false);
      setTransactionId(data.transactionId);
      setPendingCount((prev) => prev + 1);
      setIsModalLoading(false);
      setShowContact(false);
    } catch (e: unknown) {
      setIsModalLoading(false);
      toast.error(
        (e instanceof Error ? e.message : "") || "Gagal membuat kode QRIS.",
      );
    }
  };

  const handleCancelPayment = async () => {
    if (!pendingPayment) return;

    setCancellingPayment(true);

    try {
      const response = await fetch(
        `${BACKEND_URL}/shop/cancel/${pendingPayment.id}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Gagal membatalkan transaksi.");
      }

      toast.success("Transaksi dibatalkan.");
      setShowPendingDialog(false);
      setPendingPayment(null);
      setIsModalOpened(true);
    } catch (error: unknown) {
      toast.error(
        (error instanceof Error ? error.message : "") ||
          "Gagal membatalkan transaksi.",
      );
    } finally {
      setCancellingPayment(false);
    }
  };
  return {
    checkPendingPayment,
    handlePurchaseClick,
    handleCreatePayment,
    handleCancelPayment,
  };
}
