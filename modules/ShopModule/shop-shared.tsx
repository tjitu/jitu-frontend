"use client";

export interface TokenPackage {
  id: string;
  name: string;
  tokenAmount: number;
  price: number;
  originalPrice?: number;
  badgeText?: string;
  badgeStyle?: string;
  campaignName?: string;
}

export const shopPackageCache: { value: TokenPackage[] | null } = {
  value: null,
};

export interface EWalletPaymentResponse {
  transactionId: string;
  orderId: string;
  amount: number;
  tokenAmount: number;
  status: string;
  paymentMethod: string;
  qrCodeUrl?: string;
  qrCode?: string;
  deeplinkUrl?: string;
  expiryTime?: string;
  packageName: string;
  snapToken?: string;
  clientKey?: string;
  redirectUrl?: string;
}

export interface PendingPayment {
  id: string;
  orderId: string;
  amount: number;
  tokenAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  expiresAt: string;
  isExpired: boolean;
  packageName?: string;
  tokenPackage?: {
    id: string;
    name: string;
    tokenAmount: number;
    price: number;
  };
  snapToken?: string;
  clientKey?: string;
  metadata?: {
    qr_code_url?: string;
    qr_string?: string;
    deeplink_url?: string;
    redirect_url?: string;
    snap_token?: string;
    midtrans_transaction_id?: string;
    package_name?: string;
  };
}
