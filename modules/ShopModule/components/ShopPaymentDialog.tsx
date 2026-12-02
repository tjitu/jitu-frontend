"use client";
import SnapQrisEmbed from "@/components/payment/SnapQrisEmbed";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AlertCircleIcon, Loader2 } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { contactInfos } from "../payload";
import { EWalletPaymentResponse, TokenPackage } from "../shop-shared";
import PaymentOptions from "./PaymentOptions";
import { ShopPaymentDetails } from "./ShopPaymentDetails";

type Props = {
  isModalOpened: boolean;
  handlePaymentModalOpenChange: (state: boolean) => void;
  transactionId: string | null;
  isModalLoading: boolean;
  showContact: boolean;
  paymentData: EWalletPaymentResponse | null;
  showOuterSnapClose: boolean;
  selectedPkg: TokenPackage | null;
  appliedVoucher: {
    code: string;
    discountPercent: number;
    discountAmount: number;
    finalPrice: number;
    originalPrice: number;
    description?: string;
    referrerName?: string;
  } | null;
  voucherInput: string;
  validatingVoucher: boolean;
  setVoucherInput: Dispatch<SetStateAction<string>>;
  handleApplyVoucher: () => Promise<void>;
  handleRemoveVoucher: () => void;
  handleCreatePayment: () => Promise<void>;
  setShowOuterSnapClose: Dispatch<SetStateAction<boolean>>;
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
  setShowContact: Dispatch<SetStateAction<boolean>>;
};

export function ShopPaymentDialog({
  isModalOpened,
  handlePaymentModalOpenChange,
  transactionId,
  isModalLoading,
  showContact,
  paymentData,
  showOuterSnapClose,
  selectedPkg,
  appliedVoucher,
  voucherInput,
  validatingVoucher,
  setVoucherInput,
  handleApplyVoucher,
  handleRemoveVoucher,
  handleCreatePayment,
  setShowOuterSnapClose,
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
  setShowContact,
}: Props) {
  return (
    <Dialog
      open={isModalOpened}
      onOpenChange={handlePaymentModalOpenChange}
      modal
    >
      <DialogContent
        className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto"
        showCloseButton={
          !(
            transactionId &&
            !isModalLoading &&
            !showContact &&
            paymentData?.redirectUrl &&
            paymentData?.snapToken &&
            !paymentData?.qrCodeUrl &&
            !paymentData?.qrCode &&
            !showOuterSnapClose
          )
        }
      >
        {!isModalLoading && !transactionId && (
          <PaymentOptions
            tokenAmount={selectedPkg?.tokenAmount ?? 0}
            price={selectedPkg?.price ?? 0}
            voucher={appliedVoucher}
            voucherInput={voucherInput}
            validatingVoucher={validatingVoucher}
            onVoucherInputChange={setVoucherInput}
            onApplyVoucher={handleApplyVoucher}
            onRemoveVoucher={handleRemoveVoucher}
            onPay={handleCreatePayment}
          />
        )}

        {isModalLoading && (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
            <div className="text-[13px] font-medium text-text-muted">
              Membuat kode QRIS...
            </div>
          </div>
        )}

        {!isModalLoading &&
          transactionId &&
          !showContact &&
          (() => {
            const qrImageUrl =
              paymentData?.qrCodeUrl ||
              (paymentData?.qrCode
                ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(paymentData.qrCode)}&size=300x300`
                : null);
            const usesSnapCheckout = Boolean(
              paymentData?.redirectUrl && !qrImageUrl,
            );

            if (usesSnapCheckout && paymentData?.snapToken) {
              return (
                <SnapQrisEmbed
                  token={paymentData.snapToken}
                  clientKey={paymentData.clientKey || ""}
                  paymentId={transactionId}
                  onClose={() => handlePaymentModalOpenChange(false)}
                  onShowClose={() => setShowOuterSnapClose(true)}
                />
              );
            }

            if (qrImageUrl) {
              return (
                <div className="flex justify-center py-2">
                  <img
                    src={qrImageUrl}
                    alt="Kode QRIS pembayaran"
                    className="h-[280px] w-[280px] object-contain"
                  />
                </div>
              );
            }

            return (
              <ShopPaymentDetails
                paymentData={paymentData}
                selectedPkg={selectedPkg}
                usesSnapCheckout={usesSnapCheckout}
                qrImageUrl={qrImageUrl}
                transactionId={transactionId}
                paymentStatus={paymentStatus}
                isMobile={isMobile}
                handleManualCheck={handleManualCheck}
                isCheckingStatus={isCheckingStatus}
                cancellingPayment={cancellingPayment}
                setCancellingPayment={setCancellingPayment}
                setIsModalOpened={setIsModalOpened}
                setTransactionId={setTransactionId}
                setPaymentData={setPaymentData}
                setPendingCount={setPendingCount}
              />
            );
          })()}

        {!isModalLoading && transactionId && showContact && (
          <div className="space-y-4">
            <h2 className="text-[20px] font-bold text-text">
              Pembayaran diproses
            </h2>
            <p className="text-[14px] text-text-body">
              Jika dalam 1x24 jam coin belum masuk, hubungi kontak bantuan:
            </p>
            {contactInfos.map((contact) => (
              <Alert key={contact.name}>
                <AlertCircleIcon className="h-4 w-4 shrink-0" />
                <div>
                  <AlertTitle className="font-semibold">
                    {contact.name}
                  </AlertTitle>
                  <AlertDescription className="text-xs font-mono mt-1">
                    {Object.entries(contact.contacts).map(([method, info]) => (
                      <div key={method}>
                        {method}: {info || "-"}
                      </div>
                    ))}
                  </AlertDescription>
                </div>
              </Alert>
            ))}
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowContact(false)}
            >
              Tampilkan QRIS
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
