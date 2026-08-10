"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { isAxiosError } from "axios";
import type { Trip, Parcel, ParcelDetailsForm, ParcelDispatchResponse } from "@/types";

function loadParcelTrip(): Trip | null {
  if (typeof window === "undefined") return null;
  const stored = sessionStorage.getItem("parcel_trip");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as Trip;
  } catch {
    return null;
  }
}

function loadParcelDetails(): ParcelDetailsForm | null {
  if (typeof window === "undefined") return null;
  const stored = sessionStorage.getItem("parcel_details");
  if (!stored) return null;
  try {
    return JSON.parse(stored) as ParcelDetailsForm;
  } catch {
    return null;
  }
}

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    return data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
import {
  ArrowLeft, CreditCard, Wallet, Loader2, Shield,
  Package, MapPin, ArrowRight, Clock, CheckCircle2,
  User, Phone, AlertCircle, Copy, Check, Building2,
} from "lucide-react";
import Link from "next/link";

type PaymentMethod = "card" | "wallet" | "pay_at_terminal" | "pay_on_delivery";

export default function ParcelPaymentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();
  const [trip] = useState<Trip | null>(loadParcelTrip);
  const [details] = useState<ParcelDetailsForm | null>(loadParcelDetails);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!trip || !details) router.push("/app/parcels/send");
  }, [trip, details, router]);

  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const walletBalance = user?.wallet?.balance || 0;
  const selectedCategoryOption = details?.selectedCategoryOption ?? null;
  const estimatedPrice = selectedCategoryOption?.price ?? 0;
  const canPayWithWallet = walletBalance >= estimatedPrice;

  const navigateToTracking = useCallback((trackingCode: string) => {
    queryClient.invalidateQueries({ queryKey: ["my-parcels"] });
    sessionStorage.removeItem("parcel_trip");
    sessionStorage.removeItem("parcel_details");
    refreshUser();
    router.push(`/app/parcels/track/${trackingCode}`);
  }, [queryClient, refreshUser, router]);

  const dispatchMutation = useMutation({
    mutationFn: () =>
      api.post<ParcelDispatchResponse>("/parcels", {
        tripId: trip?._id,
        sender: { name: details?.senderName, phone: details?.senderPhone },
        receiver: { name: details?.receiverName, phone: details?.receiverPhone },
        description: details?.description,
        category: details?.category,
        paymentMethod,
        ...(paymentMethod === "card" ? { callbackUrl: `${window.location.origin}/app/parcels` } : {}),
      }),
    onSuccess: async (response) => {
      setErrorMsg("");
      const payload = response.data;
      const parcelData = payload.parcel;
      const trackingCode = parcelData.trackingCode ?? "";

      if (paymentMethod !== "card") {
        navigateToTracking(trackingCode);
        return;
      }

      const authorizationUrl = payload.payment?.authorizationUrl;
      const parcelId = parcelData._id;

      if (!authorizationUrl) {
        setErrorMsg("Could not initialize payment. Please try again.");
        return;
      }

      window.open(authorizationUrl, "_blank");

      // Poll for payment confirmation
      setVerifyingPayment(true);
      let pollActive = true;
      pollingRef.current = setInterval(async () => {
        if (!pollActive) return;
        try {
          const checkResponse = await api.get<Parcel>(`/parcels/${parcelId}`);
          const checked = checkResponse.data;
          if (checked.paymentStatus === "paid") {
            pollActive = false;
            if (pollingRef.current) clearInterval(pollingRef.current);
            pollingRef.current = null;
            setVerifyingPayment(false);
            navigateToTracking(trackingCode);
          }
        } catch {
          // continue polling
        }
      }, 5000);

      // Timeout after 5 minutes
      setTimeout(() => {
        if (pollingRef.current) {
          pollActive = false;
          clearInterval(pollingRef.current);
          pollingRef.current = null;
          setVerifyingPayment(false);
          setErrorMsg("Payment verification timed out. Check \"My Parcels\" for updates.");
        }
      }, 300000);
    },
    onError: (error: unknown) => {
      setErrorMsg(apiErrorMessage(error, "Could not dispatch parcel. Please try again."));
    },
  });

  const handleCancelVerification = async () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = null;
    const payload = dispatchMutation.data?.data;
    const parcelData = payload?.parcel;
    const parcelId = parcelData?._id;
    if (parcelId) {
      try {
        const check = await api.get<Parcel>(`/parcels/${parcelId}`);
        if (check.data.paymentStatus === "paid") {
          setVerifyingPayment(false);
          navigateToTracking(check.data.trackingCode);
          return;
        }
        await api.delete(`/parcels/${parcelId}/delete`).catch(() => { });
      } catch { /* ignore */ }
    }
    setVerifyingPayment(false);
    setErrorMsg("Payment was not completed. Your parcel dispatch has been cancelled.");
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!trip || !details) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-500" />
            Payment
          </h1>
          <p className="text-sm text-muted-foreground">Step 3: Review and pay</p>
        </div>
      </div>

      {/* Verifying payment banner */}
      {verifyingPayment && (
        <Card className="p-5 border-orange-500/30 bg-orange-500/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
              <div>
                <p className="font-semibold text-sm">Verifying your payment...</p>
                <p className="text-xs text-muted-foreground">
                  Complete payment in the Paystack tab. This page will update automatically.
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleCancelVerification} className="cursor-pointer text-xs text-muted-foreground shrink-0">
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {errorMsg && (
        <Card className="p-4 border-destructive/30 bg-destructive/5">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            <p className="text-sm text-destructive">{errorMsg}</p>
          </div>
        </Card>
      )}

      {/* Order Summary */}
      <Card className="p-5">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Package className="w-4 h-4 text-orange-500" />
          Order Summary
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Route</span>
            <span>{trip.route?.origin?.city ?? "—"} → {trip.route?.destination?.city ?? "—"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Category</span>
            <span>{selectedCategoryOption?.label ?? details.category}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Est. Weight</span>
            <span>~{selectedCategoryOption?.estimatedWeightKg ?? 0} kg</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Agency</span>
            <span>{trip.agency?.name ?? "—"}</span>
          </div>
          <div className="h-px bg-border" />
          <div className="flex justify-between items-center">
            <span className="font-bold">Total</span>
            <span className="text-xl font-extrabold text-orange-500">₦{estimatedPrice.toLocaleString()}</span>
          </div>
        </div>
      </Card>

      {/* Payment Methods */}
      <Card className="p-5">
        <h3 className="font-semibold mb-4">Payment Method</h3>
        <div className="space-y-3">
          {([
            {
              key: "card" as PaymentMethod,
              label: "Pay with Card",
              subtitle: "Debit/Credit card via Paystack",
              icon: CreditCard,
              disabled: false,
            },
            {
              key: "wallet" as PaymentMethod,
              label: "Pay with Wallet",
              subtitle: `Balance: ₦${walletBalance.toLocaleString()}`,
              icon: Wallet,
              disabled: walletBalance < estimatedPrice,
            },
            {
              key: "pay_at_terminal" as PaymentMethod,
              label: "Pay at Terminal",
              subtitle: "Pay when you hand over the item",
              icon: Building2,
              disabled: false,
            },
            {
              key: "pay_on_delivery" as PaymentMethod,
              label: "Pay on Delivery",
              subtitle: "Receiver pays when collecting the parcel",
              icon: Package,
              disabled: false,
            },
          ]).map(({ key, label, subtitle, icon: Icon, disabled }) => (
            <button
              key={key}
              onClick={() => !disabled && setPaymentMethod(key)}
              disabled={disabled}
              className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer text-left ${paymentMethod === key
                  ? "border-orange-500 bg-orange-500/5"
                  : "border-border hover:border-orange-500/20"
                } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === key ? "bg-orange-500/10" : "bg-muted"
                  }`}>
                  <Icon className={`w-5 h-5 ${paymentMethod === key ? "text-orange-500" : "text-muted-foreground"}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className={`text-xs ${disabled ? "text-destructive" : "text-muted-foreground"}`}>
                    {disabled ? "Insufficient balance" : subtitle}
                  </p>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === key ? "border-orange-500" : "border-border"
                }`}>
                {paymentMethod === key && <div className="w-3 h-3 rounded-full bg-orange-500" />}
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Pay button */}
      <Button
        onClick={() => {
          setErrorMsg("");
          dispatchMutation.mutate();
        }}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer bg-orange-500 hover:bg-orange-600"
        disabled={
          dispatchMutation.isPending ||
          verifyingPayment ||
          (paymentMethod === "wallet" && !canPayWithWallet)
        }
      >
        {dispatchMutation.isPending || verifyingPayment ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            {verifyingPayment ? "Verifying Payment..." : "Processing..."}
          </>
        ) : paymentMethod === "pay_at_terminal" ? (
          "Confirm Dispatch"
        ) : (
          <>
            <Shield className="w-4 h-4 mr-2" />
            Pay ₦{estimatedPrice.toLocaleString()}
          </>
        )}
      </Button>
    </div>
  );
}
