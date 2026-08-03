"use client";

import { Suspense, useState, useEffect, useRef, useCallback, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isAxiosError } from "axios";
import type { Trip, Passenger, Booking, BookingDispatchResponse } from "@/types";
import { estimateUnionFee, getTripOriginForUnionFee } from "@/lib/union-fee";

function loadBookingPassengers(): Passenger[] {
  if (typeof window === "undefined") return [];
  const stored = sessionStorage.getItem("booking_passengers");
  if (!stored) return [];
  try {
    return JSON.parse(stored) as Passenger[];
  } catch {
    return [];
  }
}

function apiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (error.message && !error.message.startsWith("Request failed")) return error.message;
    return fallback;
  }
  if (error instanceof Error && !error.message.startsWith("Request failed")) {
    return error.message;
  }
  return fallback;
}
import {
  ArrowLeft, CreditCard, Wallet, Star, Loader2, CheckCircle2,
  AlertCircle, ArrowRight, MapPin, Clock, Shield, Heart,
} from "lucide-react";

type PaymentMethod = "card" | "wallet";

function PaymentContent({ tripId }: { tripId: string }) {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const isCharter = searchParams.get("mode") === "charter";
  const charterPassengerCount = parseInt(searchParams.get("passengerCount") || "1");
  const seats = isCharter ? [] : searchParams.get("seats")?.split(",") || [];
  const passengersCount = parseInt(searchParams.get("passengers") || "1");
  const totalParam = Number(searchParams.get("total") || "0");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");
  const [affiliateCode, setAffiliateCode] = useState("");
  const [affiliateValid, setAffiliateValid] = useState<boolean | null>(null);
  const [affiliateChecking, setAffiliateChecking] = useState(false);
  const [useLoyalty, setUseLoyalty] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [passengers] = useState<Passenger[]>(loadBookingPassengers);
  const passengersLoaded = true;

  const { data: tripData } = useQuery({
    queryKey: ["trip", tripId],
    queryFn: () => api.get<Trip>(`/trips/${tripId}`),
  });

  const trip = tripData?.data;
  const loyaltyRedemptionAllowed = trip?.agency?.settings?.allowLoyaltyRedemption ?? true;

  // Calculate pricing (matching mobile: 1000 points = ₦500)
  const totalAmount = totalParam || (trip ? (typeof trip.price === "object" ? trip.price.amount : (trip.price as number)) * passengersCount : 0);
  const loyaltyPoints = user?.loyaltyPoints?.balance ?? 0;
  const loyaltyValue = Math.floor(loyaltyPoints / 1000) * 500;
  const [unionFeeNGN, setUnionFeeNGN] = useState(0);
  const [unionFeeLoading, setUnionFeeLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    void (async () => {
      if (!trip) {
        if (isCurrent) {
          setUnionFeeNGN(0);
          setUnionFeeLoading(false);
        }
        return;
      }

      setUnionFeeLoading(true);
      setUnionFeeNGN(0);

      try {
        const fee = await estimateUnionFee(getTripOriginForUnionFee(trip));
        if (isCurrent) setUnionFeeNGN(fee);
      } catch {
        if (isCurrent) setUnionFeeNGN(0);
      } finally {
        if (isCurrent) setUnionFeeLoading(false);
      }
    })();

    return () => {
      isCurrent = false;
    };
  }, [trip]);

  const loyaltyDiscount = useLoyalty && loyaltyRedemptionAllowed ? Math.min(loyaltyValue, totalAmount) : 0;
  const affiliateDiscount = affiliateValid ? Math.round(totalAmount * 0.05) : 0;
  const ticketAfterDiscounts = Math.max(totalAmount - loyaltyDiscount - affiliateDiscount, 0);
  const finalAmount = ticketAfterDiscounts + unionFeeNGN;
  const walletBalance = user?.wallet?.balance || 0;
  const canPayWithWallet = !unionFeeLoading && walletBalance >= finalAmount;

  // Validate affiliate code
  const validateAffiliateCode = async (code: string) => {
    if (!code || code.length < 3) { setAffiliateValid(null); return; }
    setAffiliateChecking(true);
    try {
      const res = await api.get<{ valid: boolean; message: string }>(`/affiliates/validate/${code.trim()}`);
      setAffiliateValid(!!res.data?.valid);
    } catch {
      setAffiliateValid(false);
    } finally {
      setAffiliateChecking(false);
    }
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  // Reset loyalty toggle if agency does not allow redemption
  useEffect(() => {
    if (!loyaltyRedemptionAllowed) setUseLoyalty(false);
  }, [loyaltyRedemptionAllowed]);

  const navigateToConfirmation = useCallback((bookingObj: Booking) => {
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["trip", tripId] });
    sessionStorage.removeItem("booking_passengers");
    sessionStorage.removeItem("booking_seats");
    sessionStorage.removeItem("booking_email");
    refreshUser();
    router.push(`/app/bookings/${bookingObj?._id}/confirmation`);
  }, [queryClient, tripId, refreshUser, router]);

  // Book mutation — matches mobile API body
  const bookMutation = useMutation({
    mutationFn: () =>
      api.post<BookingDispatchResponse>("/bookings", {
        tripId,
        type: "one_way",
        passengers: isCharter
          ? passengers.map(({ seatNumber: _seatNumber, ...p }) => p)
          : passengers,
        ...(isCharter ? { bookingMode: "charter", passengerCount: charterPassengerCount } : {}),
        paymentMethod,
        loyaltyPointsToRedeem: useLoyalty ? Math.min(loyaltyPoints, Math.ceil(totalAmount / 500) * 1000) : 0,
        ...(affiliateValid && affiliateCode ? { affiliateCode } : {}),
        ...(paymentMethod === "card" ? { callbackUrl: `${window.location.origin}/app/bookings` } : {}),
      }),
    onSuccess: async (response) => {
      setErrorMsg("");
      const payload = response.data;

      if (paymentMethod === "wallet") {
        const bookingObj = payload.outbound ?? payload;

        if (!bookingObj) {
          setErrorMsg("Booking could not be confirmed. Please try again.");
          return;
        }
        navigateToConfirmation(bookingObj as Booking);
        return;
      }

      const authorizationUrl = payload.payment?.authorizationUrl;
      const bookingObj = payload.booking ?? payload.outbound;

      if (!authorizationUrl || !bookingObj) {
        setErrorMsg("Could not initialize payment. Please try again.");
        return;
      }

      // Open Paystack in new tab
      window.open(authorizationUrl, "_blank");

      // Poll for booking confirmation (matching mobile polling pattern)
      setVerifyingPayment(true);
      let pollActive = true;
      pollingRef.current = setInterval(async () => {
        if (!pollActive) return;
        try {
          const checkResponse = await api.get<Booking>(`/bookings/${bookingObj._id}`);
          const checkedBooking = checkResponse?.data;
          if (checkedBooking?.status === "confirmed") {
            pollActive = false;
            if (pollingRef.current) clearInterval(pollingRef.current);
            pollingRef.current = null;
            setVerifyingPayment(false);
            navigateToConfirmation(checkedBooking);
          }
        } catch {
          // continue polling
        }
      }, 5000);

      // Stop polling after 5 minutes
      setTimeout(() => {
        if (pollingRef.current) {
          pollActive = false;
          clearInterval(pollingRef.current);
          pollingRef.current = null;
          setVerifyingPayment(false);
          setErrorMsg("Payment verification timed out. Check \"My Bookings\" for updates.");
        }
      }, 300000);
    },
    onError: (error: unknown) => {
      setErrorMsg(apiErrorMessage(error, "Something went wrong. Please try again."));
    },
  });

  const handlePay = () => {
    if (paymentMethod === "wallet" && !canPayWithWallet) return;
    if (passengers.length === 0) {
      setErrorMsg("Passenger details are missing. Please go back and fill them in.");
      return;
    }
    setErrorMsg("");
    bookMutation.mutate();
  };

  const handleCancelVerification = async () => {
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = null;
    // Check one final time if payment actually succeeded
    const payload = bookMutation.data?.data;
    const bookingId = payload?.booking?._id ?? payload?.outbound?._id;
    if (bookingId) {
      try {
        const check = await api.get<Booking>(`/bookings/${bookingId}`);
        if (check?.data?.status === "confirmed") {
          setVerifyingPayment(false);
          navigateToConfirmation(check.data);
          return;
        }
        // Not confirmed — delete the incomplete booking (matching mobile)
        await api.delete(`/bookings/${bookingId}/delete`).catch(() => { });
      } catch { /* ignore */ }
    }
    setVerifyingPayment(false);
    setErrorMsg("Payment was not completed. Your booking has been cancelled.");
  };

  if (!trip) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const tripPrice = typeof trip.price === "object" ? trip.price.amount : (trip.price as number);

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Payment</h1>
          <p className="text-sm text-muted-foreground">Complete your booking</p>
        </div>
      </div>

      {verifyingPayment && (
        <Card className="p-5 border-primary/30 bg-primary/5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <div>
                <p className="font-semibold text-sm">Verifying your payment...</p>
                <p className="text-xs text-muted-foreground">
                  Complete payment in the Paystack tab. This page will update automatically.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancelVerification}
              className="cursor-pointer text-xs text-muted-foreground shrink-0"
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {passengersLoaded && passengers.length === 0 && (
        <Card className="p-5 border-destructive/30 bg-destructive/5">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-semibold text-sm text-destructive">Passenger details missing</p>
              <p className="text-xs text-muted-foreground">
                Go back to enter passenger information before paying.
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Payment method */}
          <Card className="p-5">
            <h3 className="font-semibold mb-4">Payment Method</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentMethod("card")}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${paymentMethod === "card"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/20"
                  }`}
              >
                <CreditCard className={`w-6 h-6 ${paymentMethod === "card" ? "text-primary" : "text-muted-foreground"}`} />
                <div className="text-left">
                  <p className="font-semibold text-sm">Card</p>
                  <p className="text-[10px] text-muted-foreground">Debit/Credit via Paystack</p>
                </div>
              </button>
              <button
                onClick={() => setPaymentMethod("wallet")}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${paymentMethod === "wallet"
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/20"
                  }`}
              >
                <Wallet className={`w-6 h-6 ${paymentMethod === "wallet" ? "text-primary" : "text-muted-foreground"}`} />
                <div className="text-left">
                  <p className="font-semibold text-sm">Wallet</p>
                  <p className={`text-[10px] ${walletBalance < finalAmount ? "text-destructive" : "text-muted-foreground"}`}>
                    Balance: ₦{walletBalance.toLocaleString()}
                  </p>
                </div>
              </button>
            </div>
            {paymentMethod === "wallet" && !canPayWithWallet && (
              <p className="text-sm text-destructive mt-3 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                Insufficient wallet balance
              </p>
            )}
          </Card>

          {/* Loyalty points toggle */}
          {loyaltyPoints > 0 && loyaltyRedemptionAllowed && (
            <button
              onClick={() => setUseLoyalty(!useLoyalty)}
              className={`w-full flex items-center justify-between p-5 rounded-xl border-2 transition-all cursor-pointer ${useLoyalty
                ? "border-yellow-500 bg-yellow-500/5"
                : "border-border hover:border-yellow-500/30"
                }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${useLoyalty ? "bg-yellow-500/20" : "bg-muted"}`}>
                  <Star className={`w-5 h-5 ${useLoyalty ? "text-yellow-500" : "text-muted-foreground"}`} />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm">Use BusPadi Miles</p>
                  <p className="text-xs text-muted-foreground">
                    {loyaltyPoints.toLocaleString()} pts (₦{loyaltyValue.toLocaleString()} value)
                  </p>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${useLoyalty ? "border-yellow-500 bg-yellow-500" : "border-border"}`}>
                {useLoyalty && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
            </button>
          )}

          {/* Affiliate code */}
          <Card className="p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Heart className="w-4 h-4 text-primary" />
              Affiliate Code
              <span className="text-xs text-muted-foreground font-normal">(optional)</span>
            </h3>
            <div className="flex gap-2">
              <Input
                placeholder="Enter code"
                value={affiliateCode}
                onChange={(e) => {
                  setAffiliateCode(e.target.value.toUpperCase());
                  setAffiliateValid(null);
                }}
                className="h-11 uppercase font-mono tracking-widest"
                disabled={affiliateValid === true}
              />
              <Button
                variant="outline"
                onClick={() => validateAffiliateCode(affiliateCode)}
                disabled={!affiliateCode || affiliateChecking || affiliateValid === true}
                className="cursor-pointer"
              >
                {affiliateChecking ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : affiliateValid === true ? (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                ) : (
                  "Apply"
                )}
              </Button>
            </div>
            {affiliateValid === true && (
              <p className="text-sm text-primary mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Code applied! You get 5% off.
              </p>
            )}
            {affiliateValid === false && (
              <p className="text-sm text-destructive mt-2">Invalid or expired code.</p>
            )}
          </Card>
        </div>

        {/* Order summary */}
        <div>
          <Card className="p-5 sticky top-20">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-3">
              {/* Trip info */}
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>{trip.carpoolRoute?.origin?.state ?? trip.route?.origin?.state}</span>
                <ArrowRight className="w-3 h-3 text-muted-foreground" />
                <span>{trip.carpoolRoute?.destination?.state ?? trip.route?.destination?.state}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4 shrink-0" />
                <span>
                  {new Date(trip.departureTime).toLocaleDateString("en-NG", {
                    weekday: "short", month: "short", day: "numeric",
                  })}
                </span>
              </div>

              <div className="border-t border-border pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {isCharter
                      ? "Entire vehicle (charter)"
                      : `${passengersCount} seat${passengersCount > 1 ? "s" : ""} × ₦${tripPrice.toLocaleString()}`}
                  </span>
                  <span>₦{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>
                    {isCharter
                      ? `${charterPassengerCount} traveller${charterPassengerCount > 1 ? "s" : ""}`
                      : `Seats: ${seats.join(", ")}`}
                  </span>
                </div>
                {useLoyalty && loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-sm text-primary">
                    <span>Loyalty discount</span>
                    <span>-₦{loyaltyDiscount.toLocaleString()}</span>
                  </div>
                )}
                {affiliateValid && affiliateDiscount > 0 && (
                  <div className="flex justify-between text-sm text-primary">
                    <span>Affiliate discount (5%)</span>
                    <span>-₦{affiliateDiscount.toLocaleString()}</span>
                  </div>
                )}
                {unionFeeLoading && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Transport union fee</span>
                    <span className="inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Calculating
                    </span>
                  </div>
                )}
                {unionFeeNGN > 0 && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Transport union fee</span>
                    <span>₦{unionFeeNGN.toLocaleString()}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="text-2xl font-extrabold text-primary">
                    {unionFeeLoading ? "Calculating" : `₦${finalAmount.toLocaleString()}`}
                  </span>
                </div>
              </div>
            </div>

            <Button
              onClick={handlePay}
              size="lg"
              className="w-full h-12 font-semibold mt-4 cursor-pointer"
              disabled={
                bookMutation.isPending ||
                verifyingPayment ||
                unionFeeLoading ||
                (paymentMethod === "wallet" && !canPayWithWallet) ||
                passengers.length === 0
              }
            >
              {bookMutation.isPending || verifyingPayment || unionFeeLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {unionFeeLoading ? "Calculating total..." : verifyingPayment ? "Verifying..." : "Processing..."}
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Pay ₦{finalAmount.toLocaleString()}
                </>
              )}
            </Button>

            {(errorMsg || bookMutation.isError) && (
              <p className="text-sm text-destructive mt-3 text-center">
                {errorMsg || "Payment failed. Please try again."}
              </p>
            )}

            <p className="text-[10px] text-muted-foreground text-center mt-3 flex items-center justify-center gap-1">
              <Shield className="w-3 h-3" />
              Secured by Paystack. Your data is encrypted.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <PaymentContent tripId={id} />
    </Suspense>
  );
}
