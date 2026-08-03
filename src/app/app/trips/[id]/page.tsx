"use client";

import { use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Trip } from "@/types";
import {
  ArrowLeft, ArrowRight, Clock, MapPin, Users, Star, Bus, Car,
  Loader2, AlertCircle, Wifi, Snowflake, Zap, Shield, RotateCcw,
  XCircle, Navigation,
} from "lucide-react";

const amenityIcons: Record<string, { icon: typeof Wifi; label: string }> = {
  wifi: { icon: Wifi, label: "WiFi" },
  ac: { icon: Snowflake, label: "A/C" },
  charging: { icon: Zap, label: "Charging" },
  usb_charging: { icon: Zap, label: "USB Charging" },
  reclining_seats: { icon: Users, label: "Reclining Seats" },
  entertainment: { icon: Star, label: "Entertainment" },
};

export default function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const passengers = parseInt(searchParams.get("passengers") || "1");

  const { data, isLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: () => api.get<Trip>(`/trips/${id}`),
  });

  const trip = data?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <AlertCircle className="w-10 h-10 text-destructive" />
        <p className="font-semibold">Trip not found</p>
        <Button variant="outline" onClick={() => router.back()} className="cursor-pointer">
          Go Back
        </Button>
      </div>
    );
  }

  const isCarpool = trip.providerType === "carpool";
  const tripRoute = trip.carpoolRoute ?? trip.route;
  const departure = new Date(trip.departureTime);
  const arrival = trip.estimatedArrivalTime ? new Date(trip.estimatedArrivalTime) : null;
  const durationMs = arrival ? arrival.getTime() - departure.getTime() : 0;
  const hasDuration = !!arrival && durationMs > 0;
  const durationHrs = Math.floor(durationMs / 3600000);
  const durationMins = Math.floor((durationMs % 3600000) / 60000);
  const amenities: string[] = isCarpool ? (trip.carpoolVehicle?.amenities ?? []) : (trip.vehicle?.amenities ?? []);
  const seatsLeft = trip.availableSeats ?? 0;
  const hostName = [(trip as any).host?.profile?.firstName, (trip as any).host?.profile?.lastName].filter(Boolean).join(" ");
  const providerName = isCarpool ? (hostName ? `${hostName}'s Car` : "Private Car") : (trip.agency?.name ?? "Agency");
  const vehicleDescription = isCarpool
    ? [trip.carpoolVehicle?.make, trip.carpoolVehicle?.model, trip.carpoolVehicle?.color, trip.carpoolVehicle?.plateNumber].filter(Boolean).join(" · ") || "Private car"
    : `${trip.vehicle?.plateNumber ?? "N/A"} · ${trip.vehicle?.type ?? "Bus"}`;
  const tripPrice = typeof trip.price === "object" ? trip.price.amount : trip.price;

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: true });

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            {tripRoute?.origin?.city ?? tripRoute?.origin?.state}
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
            {tripRoute?.destination?.city ?? tripRoute?.destination?.state}
          </h1>
          <p className="text-sm text-muted-foreground">
            {departure.toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Provider Card */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${isCarpool ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"}`}>
              {isCarpool ? <Car className="w-6 h-6" /> : (trip.agency?.name?.substring(0, 2).toUpperCase() || "BU")}
            </div>
            <div>
              <p className="text-lg font-bold">{providerName}</p>
              {isCarpool && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Car className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-sm text-muted-foreground">
                    {trip.carpoolVehicle?.totalSeats ?? trip.totalSeats} passenger seats
                  </span>
                </div>
              )}
              {!isCarpool && trip.agency?.rating && (
                <div className="flex items-center gap-1 mt-0.5">
                  <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm text-muted-foreground">
                    {typeof trip.agency.rating === "object" ? trip.agency.rating.average?.toFixed(1) : trip.agency.rating} rating
                  </span>
                </div>
              )}
            </div>
          </div>
          <Badge variant={seatsLeft <= 5 ? "destructive" : "default"}>
            {seatsLeft} seat{seatsLeft !== 1 ? "s" : ""} left
          </Badge>
        </div>

        <div className="border-t border-border mt-4 pt-4 space-y-1.5">
          <p className="text-sm text-muted-foreground">{vehicleDescription}</p>
          {isCarpool && trip.pickupPoint?.address && (
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Navigation className="w-3.5 h-3.5" />
              <span>Pickup: {trip.pickupPoint.address}</span>
            </div>
          )}
        </div>
      </Card>

      {/* Journey Timeline */}
      <Card className="p-6">
        <h3 className="font-bold mb-5">Journey Details</h3>
        <div className="flex gap-5">
          {/* Timeline dots */}
          <div className="flex flex-col items-center pt-1">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <div className="w-0.5 flex-1 bg-border my-1" />
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-6">
            <div>
              <p className="text-lg font-bold">{formatTime(departure)}</p>
              <p className="text-sm text-muted-foreground">
                {tripRoute?.origin?.city ?? tripRoute?.origin?.state}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {departure.toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric" })}
              </p>
            </div>

            {hasDuration && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg w-fit">
                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {durationHrs}h {durationMins}m travel time
                </span>
              </div>
            )}

            <div>
              <p className="text-lg font-bold">{arrival ? formatTime(arrival) : "—"}</p>
              <p className="text-sm text-muted-foreground">
                {tripRoute?.destination?.city ?? tripRoute?.destination?.state}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Amenities */}
      {amenities.length > 0 && (
        <Card className="p-6">
          <h3 className="font-bold mb-4">Amenities</h3>
          <div className="flex flex-wrap gap-2">
            {amenities.map((a) => {
              const info = amenityIcons[a.toLowerCase()];
              if (!info) return null;
              return (
                <div
                  key={a}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 rounded-full"
                >
                  <info.icon className="w-3.5 h-3.5 text-primary" />
                  <span className="text-sm font-medium text-primary">{info.label}</span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Agency Policies (bus only) */}
      {!isCarpool && (trip.agency?.settings?.cancellationPolicy || trip.agency?.settings?.rebookingPolicy) && (
        <Card className="p-6">
          <h3 className="font-bold mb-4">Agency Policies</h3>
          <div className="space-y-4">
            {trip.agency!.settings!.cancellationPolicy && (
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Cancellation</p>
                  <p className="text-sm text-muted-foreground">
                    Cancel at least {trip.agency!.settings!.cancellationPolicy.allowedBefore}h before departure for a {trip.agency!.settings!.cancellationPolicy.refundPercent}% refund to your wallet
                  </p>
                </div>
              </div>
            )}
            {trip.agency!.settings!.rebookingPolicy && (
              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Rebooking</p>
                  <p className="text-sm text-muted-foreground">
                    Rebook within {trip.agency!.settings!.rebookingPolicy.allowedWithin}h after departure — {trip.agency!.settings!.rebookingPolicy.feePercent}% fee applies
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Pricing */}
      <Card className="p-6">
        <h3 className="font-bold mb-4">Pricing</h3>
        <div className="flex items-center justify-between mb-3">
          <span className="text-muted-foreground">Price per seat</span>
          <span className="text-2xl font-extrabold text-primary">₦{tripPrice.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span className="text-sm text-amber-700 dark:text-amber-400 font-medium">
            Earn {Math.floor(tripPrice / 100)} BusPadi Miles with this trip
          </span>
        </div>
      </Card>

      {/* CTA */}
      <div className="sticky bottom-4 z-10">
        <Card className="p-4 shadow-lg border-primary/10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-xl font-extrabold text-primary">₦{tripPrice.toLocaleString()}</p>
            </div>
            <Button
              size="lg"
              className="h-12 px-8 font-semibold cursor-pointer"
              disabled={seatsLeft === 0}
              onClick={() => router.push(`/app/trips/${id}/seats?passengers=${passengers}`)}
            >
              Select Seats
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          {trip.charter?.enabled &&
            trip.charter?.status === "available" &&
            trip.status === "scheduled" &&
            trip.availableSeats === trip.totalSeats && (
              <Button
                variant="outline"
                size="lg"
                className="mt-3 w-full h-12 font-semibold cursor-pointer"
                onClick={() =>
                  router.push(
                    `/app/trips/${id}/passengers?mode=charter&charterPrice=${trip.charter!.price.amount}`,
                  )
                }
              >
                Book Entire Vehicle — ₦{trip.charter.price.amount.toLocaleString()}
              </Button>
            )}
        </Card>
      </div>
    </div>
  );
}
