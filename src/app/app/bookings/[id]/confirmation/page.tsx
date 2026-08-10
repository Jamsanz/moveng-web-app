"use client";

import { use, useRef, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import html2canvas from "html2canvas-pro";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Booking, Trip, Agency } from "@/types";
import {
  CheckCircle2, QrCode, ArrowRight,
  User, Loader2, Ticket, Download, Share2,
} from "lucide-react";
import Link from "next/link";

export default function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const ticketRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => api.get<Booking>(`/bookings/${id}`),
  });

  const booking = data?.data;

  // Extract trip and agency — backend may populate as trip/tripId or agency/agencyId
  const trip: Trip | undefined =
    (typeof booking?.trip === "object" ? booking.trip : undefined) ??
    (typeof booking?.tripId === "object" ? booking.tripId : undefined);
  const agency: Agency | undefined =
    (typeof trip?.agency === "object" ? trip.agency : undefined) ??
    (typeof booking?.agencyId === "object" ? booking.agencyId : undefined);

  const qrValue = booking?.qrCodeToken || booking?.fallbackCode || booking?.bookingRef || "";

  const captureTicket = useCallback(async (): Promise<Blob | null> => {
    if (!ticketRef.current) return null;
    try {
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
    } catch {
      return null;
    }
  }, []);

  const handleSaveTicket = useCallback(async () => {
    setSaving(true);
    try {
      const blob = await captureTicket();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `MoveNG-Ticket-${booking?.bookingRef || "ticket"}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch { /* ignore */ } finally {
      setSaving(false);
    }
  }, [captureTicket, booking]);

  const handleShareTicket = useCallback(async () => {
    try {
      const blob = await captureTicket();
      if (blob && navigator.share) {
        const file = new File([blob], `MoveNG-Ticket-${booking?.bookingRef || "ticket"}.png`, { type: "image/png" });
        await navigator.share({
          title: `MoveNG Ticket – ${booking?.bookingRef ?? ""}`,
          text: `My MoveNG booking ${booking?.bookingRef ?? ""}`,
          files: [file],
        });
      } else if (blob) {
        // Fallback: download instead
        await handleSaveTicket();
      }
    } catch (e: unknown) {
      const name = e instanceof Error ? e.name : undefined;
      if (name !== "AbortError") {
        await handleSaveTicket();
      }
    }
  }, [captureTicket, booking, handleSaveTicket]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <p className="font-semibold">Booking not found</p>
        <Link href="/app/bookings">
          <Button variant="outline" className="cursor-pointer">View My Bookings</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6 pb-20 lg:pb-8">
      {/* Success header */}
      <div className="text-center space-y-3 pt-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Booking Confirmed! 🎉</h1>
        <p className="text-muted-foreground">
          Your trip has been booked successfully
        </p>
      </div>

      {/* Booking Reference */}
      <div className="bg-primary/10 rounded-2xl p-6 text-center">
        <p className="text-sm text-primary">Booking Reference</p>
        <p className="text-3xl font-bold text-primary tracking-widest mt-1">
          {booking.bookingRef}
        </p>
      </div>

      {/* Ticket Card — capturable area */}
      <div ref={ticketRef}>
        <Card className="overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#00A86B] to-[#34D399] px-6 py-4 flex items-center justify-between text-white">
            <p className="text-lg font-bold">MoveNG</p>
            <p className="text-sm font-medium opacity-90">E-TICKET</p>
          </div>

          <div className="p-6 space-y-5">
            {/* Agency */}
            {agency && (
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Transport Company</p>
                <p className="font-semibold text-sm mt-0.5">{agency.name}</p>
              </div>
            )}

            {/* Route */}
            {trip && (
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">From</p>
                  <p className="text-lg font-bold">
                    {trip.carpoolRoute?.origin?.city || trip.route?.origin?.city || trip.carpoolRoute?.origin?.state || trip.route?.origin?.state}
                  </p>
                  {trip.route?.origin?.terminal && (
                    <p className="text-xs text-muted-foreground truncate">{trip.route.origin.terminal}</p>
                  )}
                </div>
                <div className="text-center pt-3">
                  <div className="w-10 h-px bg-border" />
                  <span className="text-lg text-primary -mt-3 block">→</span>
                </div>
                <div className="flex-1 text-right">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">To</p>
                  <p className="text-lg font-bold">
                    {trip.carpoolRoute?.destination?.city || trip.route?.destination?.city || trip.carpoolRoute?.destination?.state || trip.route?.destination?.state}
                  </p>
                  {trip.route?.destination?.terminal && (
                    <p className="text-xs text-muted-foreground truncate">{trip.route.destination.terminal}</p>
                  )}
                </div>
              </div>
            )}

            {/* Dashed divider */}
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full bg-muted -ml-9" />
              <div className="flex-1 border-b border-dashed border-border" />
              <div className="w-4 h-4 rounded-full bg-muted -mr-9" />
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-3">
              {trip && (
                <>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Date</p>
                    <p className="text-sm font-semibold mt-0.5">
                      {new Date(trip.departureTime).toLocaleDateString("en-NG", {
                        weekday: "short", day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Time</p>
                    <p className="text-sm font-semibold mt-0.5">
                      {new Date(trip.departureTime).toLocaleTimeString("en-NG", {
                        hour: "2-digit", minute: "2-digit", hour12: true,
                      })}
                    </p>
                  </div>
                </>
              )}
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Seat(s)</p>
                <p className="text-sm font-semibold mt-0.5">
                  {booking.passengers.map((p) => p.seatNumber).join(", ")}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Passengers</p>
                <p className="text-sm font-semibold mt-0.5">{booking.passengers.length}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Amount</p>
                <p className="text-sm font-semibold mt-0.5">₦{booking.totalAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Status</p>
                <p className="text-sm font-semibold mt-0.5 text-primary">
                  {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </p>
              </div>
            </div>

            {/* Booking Ref */}
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">Booking Reference</p>
              <p className="text-xl font-bold text-primary tracking-widest mt-0.5">{booking.bookingRef}</p>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center py-2">
              {qrValue ? (
                <QRCodeSVG value={qrValue} size={160} bgColor="#ffffff" fgColor="#111827" />
              ) : (
                <div className="w-40 h-40 bg-muted rounded-xl flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-muted-foreground" />
                </div>
              )}
              {booking.fallbackCode && (
                <p className="text-xs text-muted-foreground mt-2">
                  Fallback code: <span className="font-mono font-semibold">{booking.fallbackCode}</span>
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1 text-center">
                Show this QR code at the terminal for boarding
              </p>
            </div>

            {/* Passenger list */}
            {booking.passengers.length > 0 && (
              <div className="border-t border-border pt-4 space-y-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Passengers</p>
                {booking.passengers.map((p, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span>{p.firstName} {p.lastName}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px]">Seat {p.seatNumber}</Badge>
                  </div>
                ))}
              </div>
            )}

            {/* Price breakdown */}
            {booking.baseAmount && booking.baseAmount !== booking.totalAmount ? (
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Base Price</span>
                  <span>₦{booking.baseAmount.toLocaleString()}</span>
                </div>
                {(booking.loyaltyDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-sm text-primary">
                    <span>Loyalty Discount</span>
                    <span>-₦{booking.loyaltyDiscount!.toLocaleString()}</span>
                  </div>
                )}
                {(booking.affiliateDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-sm text-primary">
                    <span>Affiliate Discount</span>
                    <span>-₦{booking.affiliateDiscount!.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold">
                  <span>Amount Charged</span>
                  <span className="text-primary">₦{booking.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            ) : (
              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Amount Paid</span>
                  <span className="text-xl font-extrabold text-primary">
                    ₦{booking.totalAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Save & Share */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="secondary"
          className="h-11 cursor-pointer gap-2"
          onClick={handleSaveTicket}
          disabled={saving}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Save Ticket
        </Button>
        <Button
          variant="outline"
          className="h-11 cursor-pointer gap-2"
          onClick={handleShareTicket}
        >
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </div>

      {/* Navigation Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/app/bookings">
          <Button variant="outline" className="w-full h-11 cursor-pointer gap-2">
            <Ticket className="w-4 h-4" />
            My Bookings
          </Button>
        </Link>
        <Link href="/app">
          <Button className="w-full h-11 cursor-pointer gap-2">
            Book Another
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
