"use client";
import { BACKEND_URL } from "@/lib/api";
import { getCachedDashboardData, getUserStats } from "@/lib/api/DashboardApi";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useTryoutCoinReturn } from "../components/TryoutCoinReturn";
import {
  EWalletPaymentResponse,
  PendingPayment,
  TokenPackage,
  shopPackageCache,
} from "../shop-shared";

export function useShopState() {
  const { returnUrl, onPaymentConfirmed } = useTryoutCoinReturn();

  const initialDashboardStats = getCachedDashboardData()?.stats;

  const [packages, setPackages] = useState<TokenPackage[]>(
    shopPackageCache.value ?? [],
  );

  const [loadingPackages, setLoadingPackages] = useState(
    !shopPackageCache.value,
  );

  const [userBalance, setUserBalance] = useState<number>(
    initialDashboardStats?.tokenBalance ?? 0,
  );

  const [pendingCount, setPendingCount] = useState<number>(0);

  const [isModalOpened, setIsModalOpened] = useState(false);

  const [showOuterSnapClose, setShowOuterSnapClose] = useState(false);

  const [selectedPkg, setSelectedPkg] = useState<TokenPackage | null>(null);

  const [isModalLoading, setIsModalLoading] = useState(false);

  const [transactionId, setTransactionId] = useState<string | null>(null);

  const [showContact, setShowContact] = useState(false);

  const [paymentData, setPaymentData] = useState<EWalletPaymentResponse | null>(
    null,
  );

  const [isMobile, setIsMobile] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState<string>("pending");

  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(
    null,
  );

  const [showPendingDialog, setShowPendingDialog] = useState(false);

  const [cancellingPayment, setCancellingPayment] = useState(false);

  const [checkingPending, setCheckingPending] = useState(false);

  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const pendingPackageName =
    pendingPayment?.tokenPackage?.name ||
    pendingPayment?.packageName ||
    pendingPayment?.metadata?.package_name ||
    "Paket coin";

  const [voucherInput, setVoucherInput] = useState("");

  const [validatingVoucher, setValidatingVoucher] = useState(false);

  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    discountPercent: number;
    discountAmount: number;
    finalPrice: number;
    originalPrice: number;
    description?: string;
    referrerName?: string;
  } | null>(null);

  const handleApplyVoucher = async () => {
    if (!voucherInput.trim() || !selectedPkg) return;
    setValidatingVoucher(true);
    try {
      const res = await fetch("/api/proxy/shop/voucher/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: voucherInput.trim(),
          packageId: selectedPkg.id,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        throw new Error(data.message || "Kode voucher tidak valid.");
      }
      setAppliedVoucher(data);
      toast.success(
        `Voucher ${data.code} berhasil diterapkan! Diskon ${data.discountPercent}%`,
      );
    } catch (err: unknown) {
      toast.error(
        (err instanceof Error ? err.message : "") ||
          "Gagal menerapkan kode voucher.",
      );
    } finally {
      setValidatingVoucher(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput("");
  };

  const router = useRouter();

  const coinPackages = packages.filter(
    (p) => !p.name.toLowerCase().includes("pass"),
  );

  useEffect(() => {
    setIsMobile(
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      ),
    );
  }, []);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const stats = await getUserStats();
        setUserBalance(stats.tokenBalance ?? 0);
      } catch (e) {
        console.error(e);
      }

      try {
        const res = await fetch(`${BACKEND_URL}/shop/pending`, {
          credentials: "include",
        });
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list)) setPendingCount(list.length);
        }
      } catch (e) {
        console.error(e);
      }
    };
    loadSummary();
  }, []);

  useEffect(() => {
    if (!transactionId) return;

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/shop/check/${transactionId}`, {
          method: "POST",
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();
          setPaymentStatus(data.status);

          if (data.status === "CONFIRMED") {
            clearInterval(pollInterval);
            toast.success("Pembayaran berhasil. Coin sudah masuk ke akunmu.");
            setIsModalOpened(false);
            onPaymentConfirmed();
          } else if (
            data.status === "CANCELLED" ||
            data.status === "DECLINED"
          ) {
            clearInterval(pollInterval);
            toast.error("Waktu bayar habis. Buat kode QRIS baru untuk lanjut.");
          }
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      }
    }, 3000);

    const timeout = setTimeout(
      () => clearInterval(pollInterval),
      15 * 60 * 1000,
    );

    return () => {
      clearInterval(pollInterval);
      clearTimeout(timeout);
    };
  }, [transactionId, router, onPaymentConfirmed]);
  return {
    returnUrl,
    onPaymentConfirmed,
    initialDashboardStats,
    packages,
    setPackages,
    loadingPackages,
    setLoadingPackages,
    userBalance,
    setUserBalance,
    pendingCount,
    setPendingCount,
    isModalOpened,
    setIsModalOpened,
    showOuterSnapClose,
    setShowOuterSnapClose,
    selectedPkg,
    setSelectedPkg,
    isModalLoading,
    setIsModalLoading,
    transactionId,
    setTransactionId,
    showContact,
    setShowContact,
    paymentData,
    setPaymentData,
    isMobile,
    setIsMobile,
    paymentStatus,
    setPaymentStatus,
    pendingPayment,
    setPendingPayment,
    showPendingDialog,
    setShowPendingDialog,
    cancellingPayment,
    setCancellingPayment,
    checkingPending,
    setCheckingPending,
    isCheckingStatus,
    setIsCheckingStatus,
    pendingPackageName,
    voucherInput,
    setVoucherInput,
    validatingVoucher,
    setValidatingVoucher,
    appliedVoucher,
    setAppliedVoucher,
    handleApplyVoucher,
    handleRemoveVoucher,
    router,
    coinPackages,
  };
}
