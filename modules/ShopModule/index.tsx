"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, XCircle } from "lucide-react";
import PastTransactionList from "../PastTransactionsModule/components/PastTransactionList";
import PendingTransactionList from "../PendingTransactionsModule/components/PendingTransactionList";
import { ShopPaymentDialog } from "./components/ShopPaymentDialog";
import TokenCard from "./components/TokenCard";
import { TryoutCoinReturn } from "./components/TryoutCoinReturn";
import { useShopController } from "./hooks/useShopController";

const ShopModule = () => {
  const model = useShopController();
  const {
    returnUrl,
    loadingPackages,
    pendingCount,
    setPendingCount,
    pendingPayment,
    showPendingDialog,
    setShowPendingDialog,
    cancellingPayment,
    checkingPending,
    pendingPackageName,
    coinPackages,
    handlePurchaseClick,
    handleCancelPayment,
    handleContinuePendingPayment,
  } = model;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <TryoutCoinReturn href={returnUrl} />
      {/* Tabs: Beli | Menunggu (n) | Riwayat */}
      <Tabs defaultValue="buy" className="space-y-6">
        <TabsList>
          <TabsTrigger value="buy">Beli</TabsTrigger>
          <TabsTrigger value="pending" className="flex items-center gap-1.5">
            <span>Menunggu</span>
            {pendingCount > 0 ? (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold leading-none text-white bg-red-600 rounded-full shadow-xs animate-pulse">
                {pendingCount}
              </span>
            ) : (
              <span className="text-xs text-text-muted">(0)</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">Riwayat</TabsTrigger>
        </TabsList>

        <TabsContent value="buy" className="space-y-8">
          {loadingPackages ? (
            <div className="bg-surface border border-border rounded-lg p-12 text-center text-[13px] font-medium text-text-muted">
              Memuat paket coin...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {coinPackages.map((pkg, index) => {
                const basePerToken = 15000;
                const standardPrice = basePerToken * pkg.tokenAmount;
                const originalPrice =
                  pkg.originalPrice ||
                  Math.max(standardPrice, Math.round(pkg.price * 1.2));
                const savings = originalPrice - pkg.price;
                const pricePerToken = Math.round(
                  pkg.price / Math.max(1, pkg.tokenAmount),
                );
                const isBestValue = pkg.tokenAmount === 10;

                const displayTitle =
                  pkg.name.toLowerCase().includes("coin") ||
                  pkg.name.toLowerCase().includes("koin") ||
                  pkg.name.toLowerCase().includes("kuota")
                    ? pkg.name
                        .replace(/kuota/gi, "coin")
                        .replace(/koin/gi, "coin")
                        .replace(/coins/gi, "coin")
                    : `${pkg.tokenAmount} coin`;

                return (
                  <TokenCard
                    key={pkg.id}
                    pkg={{
                      id: Number(pkg.id) || index + 1,
                      title: displayTitle,
                      subtitle: "Skor IRT + pembahasan lengkap",
                      tokenAmount: pkg.tokenAmount,
                      originalPrice,
                      finalPrice: pkg.price,
                      discount:
                        originalPrice > pkg.price
                          ? Math.round(
                              ((originalPrice - pkg.price) / originalPrice) *
                                100,
                            )
                          : 0,
                      savings,
                      pricePerToken: String(pricePerToken),
                      categoryBg: "",
                      popular: false,
                      badge:
                        pkg.badgeText ||
                        (isBestValue ? "Paling hemat" : undefined),
                      badgeStyle: pkg.badgeStyle,
                      campaignName: pkg.campaignName,
                    }}
                    onPressBuy={() => handlePurchaseClick(pkg)}
                  />
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending">
          <PendingTransactionList onCountChange={setPendingCount} />
        </TabsContent>

        <TabsContent value="history">
          <PastTransactionList />
        </TabsContent>
      </Tabs>

      {/* Loading Dialog while checking pending */}
      {checkingPending && (
        <Dialog open={checkingPending} onOpenChange={() => {}}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle className="sr-only">Memeriksa transaksi</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col items-center justify-center py-6">
              <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
              <div className="text-[13px] font-medium text-text-muted">
                Memeriksa transaksi...
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Pending Payment Dialog */}
      <Dialog open={showPendingDialog} onOpenChange={setShowPendingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[20px] font-bold text-text">
              Ada pembayaran yang belum selesai
            </DialogTitle>
            <DialogDescription className="text-[14px] text-text-muted">
              Selesaikan pembayaran sebelumnya sebelum membeli paket lain. Kamu
              juga bisa membatalkan transaksi lama untuk membuat kode baru.
            </DialogDescription>
          </DialogHeader>

          {pendingPayment && (
            <div className="space-y-4">
              <div className="space-y-2.5 p-4 bg-surface-muted border border-border rounded-md text-[13px]">
                <div className="flex justify-between">
                  <span className="text-text-muted">Order ID</span>
                  <span className="font-mono text-text">
                    {pendingPayment.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Paket</span>
                  <span className="font-semibold text-text">
                    {pendingPackageName} ({pendingPayment.tokenAmount} coin)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Total bayar</span>
                  <span className="font-mono font-semibold text-text">
                    Rp{Number(pendingPayment.amount).toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Batas waktu</span>
                  <span className="font-mono text-danger font-medium">
                    {new Date(pendingPayment.expiresAt).toLocaleTimeString(
                      "id-ID",
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  onClick={handleContinuePendingPayment}
                  variant="default"
                  className="w-full"
                >
                  Lanjutkan bayar
                </Button>

                <Button
                  onClick={handleCancelPayment}
                  variant="destructive"
                  className="w-full"
                  disabled={cancellingPayment}
                >
                  {cancellingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Membatalkan...
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 mr-2" />
                      Batalkan transaksi
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => setShowPendingDialog(false)}
                  variant="outline"
                  className="w-full"
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* QRIS Payment Modal */}
      <ShopPaymentDialog {...model} />
    </div>
  );
};

export default ShopModule;
