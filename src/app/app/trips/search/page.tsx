"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Trip } from "@/types";
import {
  ArrowLeft, ArrowRight, Clock, MapPin, Users, Star, Bus, Car,
  SortAsc, Loader2, AlertCircle, Wifi, Snowflake, Zap,
  SlidersHorizontal,
} from "lucide-react";

type ProviderFilter = "all" | "agency" | "carpool" | "charter";
type PriceRange = "any" | "under5k" | "5k-10k" | "over10k";

const amenityIcons: Record<string, { icon: typeof Wifi; label: string }> = {
  wifi: { icon: Wifi, label: "WiFi" },
  ac: { icon: Snowflake, label: "A/C" },
  charging: { icon: Zap, label: "Charging" },
  usb_charging: { icon: Zap, label: "USB Charging" },
  reclining_seats: { icon: Users, label: "Reclining Seats" },
};

function TripCard({ trip, passengers, charterSearch = false }: { trip: Trip; passengers: number; charterSearch?: boolean }) {
  const router = useRouter();
  const departureDate = new Date(trip.departureTime);
  const arrivalDate = trip.estimatedArrivalTime ? new Date(trip.estimatedArrivalTime) : trip.arrivalTime ? new Date(trip.arrivalTime) : null;
  const isCarpool = trip.providerType === "carpool";
  const amenities = isCarpool ? (trip.carpoolVehicle?.amenities ?? []) : (trip.vehicle?.amenities ?? []);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: true });

  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric" });

  return (
    <Card
      className="p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer group"
      onClick={() => router.push(`/app/trips/${trip._id}?passengers=${passengers}`)}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Provider info */}
        <div className="flex items-center gap-3 sm:w-48 shrink-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${isCarpool ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"}`}>
            {isCarpool
              ? <Car className="w-5 h-5" />
              : (trip.agency?.name?.substring(0, 2).toUpperCase() || "BU")}
          </div>
          <div>
            <p className="font-semibold text-sm">
              {isCarpool
                ? `${(trip as any).host?.profile?.firstName || "Private"}'s Car`
                : trip.agency?.name}
            </p>
            {isCarpool && trip.carpoolVehicle && (
              <p className="text-[11px] text-muted-foreground">
                {[trip.carpoolVehicle.make, trip.carpoolVehicle.model, trip.carpoolVehicle.color].filter(Boolean).join(" · ")}
              </p>
            )}
            {!isCarpool && (
              <div className="flex items-center gap-1">
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                <span className="text-xs text-muted-foreground">
                  {trip.agency && (typeof trip.agency.rating === "object"
                    ? (trip.agency.rating.average?.toFixed(1) || "N/A")
                    : (typeof trip.agency.rating === "number" ? trip.agency.rating.toFixed(1) : "N/A"))}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Route + Time */}
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="text-center">
              <p className="text-lg font-bold">{formatTime(departureDate)}</p>
              <p className="text-xs text-muted-foreground">{trip.carpoolRoute?.origin?.city ?? trip.route?.origin?.city ?? trip.carpoolRoute?.origin?.state ?? trip.route?.origin?.state}</p>
            </div>
            <div className="flex-1 flex items-center gap-2">
              <div className="h-px flex-1 bg-border" />
              <div className="flex items-center gap-1 px-2 py-1 bg-muted rounded-full">
                {isCarpool
                  ? <Car className="w-3 h-3 text-emerald-600" />
                  : <Bus className="w-3 h-3 text-muted-foreground" />}
                <span className="text-[10px] text-muted-foreground font-medium">
                  {isCarpool ? "Private car" : (trip.vehicle?.type ?? "Bus")}
                </span>
              </div>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold">{arrivalDate ? formatTime(arrivalDate) : "—"}</p>
              <p className="text-xs text-muted-foreground">{trip.carpoolRoute?.destination?.city ?? trip.route?.destination?.city ?? trip.carpoolRoute?.destination?.state ?? trip.route?.destination?.state}</p>
            </div>
          </div>

          {/* Date + amenities */}
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-muted-foreground">
              {formatDate(departureDate)}
            </span>
            <div className="flex gap-1.5">
              {amenities.map((a) => {
                const info = amenityIcons[a.toLowerCase()];
                if (!info) return null;
                return (
                  <div key={a} className="flex items-center gap-0.5 text-muted-foreground" title={info.label}>
                    <info.icon className="w-3 h-3" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Price + Seats */}
        <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
          <p className="text-xl font-extrabold text-primary">
            ₦{(charterSearch && trip.charter
              ? trip.charter.price.amount
              : typeof trip.price === "object" ? trip.price.amount : trip.price
            ).toLocaleString()}
          </p>
          {charterSearch && trip.charter ? (
            <Badge className="text-[10px]">Entire vehicle</Badge>
          ) : (
            <Badge variant={trip.availableSeats > 5 ? "default" : "destructive"} className="text-[10px]">
              {trip.availableSeats} seat{trip.availableSeats !== 1 ? "s" : ""} left
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const originState = searchParams.get("originState") || "";
  const destinationState = searchParams.get("destinationState") || "";
  const date = searchParams.get("date") || "";
  const passengers = parseInt(searchParams.get("passengers") || "1");

  const [sortBy, setSortBy] = useState<"price" | "departureTime" | "rating">("departureTime");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("any");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["trips", originState, destinationState, date, passengers, sortBy, sortOrder, providerFilter, priceRange],
    queryFn: () =>
      api.get<Trip[]>("/trips/search", {
        originState,
        destinationState,
        date,
        passengers,
        ...(providerFilter === "charter"
          ? { charter: true }
          : providerFilter !== "all"
            ? { providerType: providerFilter }
            : {}),
        ...(priceRange === "under5k" ? { maxPrice: 5000 } : priceRange === "5k-10k" ? { minPrice: 5000, maxPrice: 10000 } : priceRange === "over10k" ? { minPrice: 10000 } : {}),
        sort: sortBy,
        order: sortOrder,
      }),
    enabled: !!originState && !!destinationState && !!date,
  });

  const trips = data?.data || [];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            {originState}
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
            {destinationState}
          </h1>
          <p className="text-sm text-muted-foreground">
            {date && new Date(date).toLocaleDateString("en-NG", {
              weekday: "long", month: "long", day: "numeric",
            })} · {passengers} passenger{passengers > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Filter toggle + Sort controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors cursor-pointer ${showFilters ? "bg-primary/10 border-primary/30 text-primary font-medium" : "border-border text-muted-foreground hover:text-foreground"}`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>
          <div className="h-4 w-px bg-border" />
          <span className="text-sm text-muted-foreground">Sort:</span>
          {[
            { value: "departureTime" as const, label: "Earliest" },
            { value: "price" as const, label: "Price" },
            { value: "rating" as const, label: "Rating" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                if (sortBy === opt.value) {
                  setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                } else {
                  setSortBy(opt.value);
                  setSortOrder(opt.value === "rating" ? "desc" : "asc");
                }
              }}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors cursor-pointer ${sortBy === opt.value
                ? "bg-primary/10 border-primary/30 text-primary font-medium"
                : "border-border text-muted-foreground hover:text-foreground"
                }`}
            >
              {opt.label}
              {sortBy === opt.value && (
                <SortAsc className={`inline w-3 h-3 ml-1 ${sortOrder === "desc" ? "rotate-180" : ""}`} />
              )}
            </button>
          ))}
        </div>

        {/* Expanded filter panel */}
        {showFilters && (
          <Card className="p-4 space-y-4">
            {/* Provider type */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</p>
              <div className="flex gap-2 flex-wrap">
                {([{ key: "all", label: "All" }, { key: "agency", label: "Bus 🚌" }, { key: "carpool", label: "Carpool 🚗" }, { key: "charter", label: "Charter 🚐" }] as const).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setProviderFilter(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer ${providerFilter === key ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {/* Price range */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price</p>
              <div className="flex gap-2 flex-wrap">
                {([{ key: "any", label: "Any" }, { key: "under5k", label: "Under ₦5k" }, { key: "5k-10k", label: "₦5k – ₦10k" }, { key: "over10k", label: "₦10k+" }] as const).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setPriceRange(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer ${priceRange === key ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Searching trips...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <AlertCircle className="w-10 h-10 text-destructive" />
          <p className="font-semibold">Failed to load trips</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            Please check your connection and try again.
          </p>
          <Button variant="outline" onClick={() => router.refresh()} className="cursor-pointer">
            Retry
          </Button>
        </div>
      ) : trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          {providerFilter === "carpool" ? <Car className="w-10 h-10 text-muted-foreground" /> : <Bus className="w-10 h-10 text-muted-foreground" />}
          <p className="font-semibold">No {providerFilter === "carpool" ? "carpool " : ""}trips found</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            {providerFilter === "charter"
              ? "No charter-ready trips for this route yet. Publish a request and let hosts come to you."
              : "No trips available for this route on the selected date. Try a different date or route."}
          </p>
          {providerFilter === "charter" && (
            <Button onClick={() => router.push("/app/charters")} className="cursor-pointer">
              Request a Charter
            </Button>
          )}
          <Button variant="outline" onClick={() => router.push("/app")} className="cursor-pointer">
            Search Again
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {trips.length} trip{trips.length > 1 ? "s" : ""} found
          </p>
          {trips.map((trip) => (
            <TripCard key={trip._id} trip={trip} passengers={passengers} charterSearch={providerFilter === "charter"} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
