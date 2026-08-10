"use client";

import { useState, useEffect, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Trip, Seat, TripSeatStatus } from "@/types";
import {
  ArrowLeft, ArrowRight, Clock, MapPin,
  Loader2, AlertCircle, Lock,
} from "lucide-react";
import Link from "next/link";

// Seat status colors
const seatColors: Record<string, { bg: string; border: string; text: string }> = {
  available: { bg: "bg-primary/10 hover:bg-primary/20", border: "border-primary/30", text: "text-primary" },
  selected: { bg: "bg-primary", border: "border-primary", text: "text-primary-foreground" },
  booked: { bg: "bg-muted", border: "border-border", text: "text-muted-foreground" },
  locked: { bg: "bg-yellow-500/10", border: "border-yellow-500/30", text: "text-yellow-600" },
  unavailable: { bg: "bg-muted/50", border: "border-border/50", text: "text-muted-foreground/50" },
};

export default function SeatSelectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const passengersCount = parseInt(searchParams.get("passengers") || "1");
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  // Fetch trip details
  const { data: tripData, isLoading: tripLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: () => api.get<Trip>(`/trips/${id}`),
  });

  // Fetch seat map
  const { data: seatsData, isLoading: seatsLoading } = useQuery({
    queryKey: ["seats", id],
    queryFn: () => api.get<{ tripId: string; seats: TripSeatStatus[]; availableCount: number; totalCount: number }>(`/trips/${id}/seats`),
  });

  const trip = tripData?.data;
  const seatStatuses = seatsData?.data?.seats || (Array.isArray(seatsData?.data) ? seatsData.data : []);
  const layout = trip?.vehicle?.seatLayout ?? trip?.carpoolVehicle?.seatLayout;

  // Build seat grid from vehicle seatLayout + seat statuses from API
  const seats: Seat[] = (() => {
    if (!layout) {
      // Fallback: use API seats without layout
      return seatStatuses.map((s: TripSeatStatus, i: number) => ({
        number: s.seatNumber || s.number || String(i + 1),
        row: Math.floor(i / 3) + 1,
        column: (i % 3) + 1,
        type: "standard" as const,
        status: (s.status || "available") as Seat["status"],
      }));
    }
    const result: Seat[] = [];
    for (let rowIdx = 0; rowIdx < layout.layout.length; rowIdx++) {
      for (let colIdx = 0; colIdx < layout.layout[rowIdx].length; colIdx++) {
        const cell = layout.layout[rowIdx][colIdx];
        if (cell && cell !== "D" && cell !== null) {
          const apiSeat = seatStatuses.find((s: TripSeatStatus) => (s.seatNumber || s.number) === cell);
          result.push({
            number: cell,
            row: rowIdx + 1,
            column: colIdx + 1,
            type: "standard",
            status: (apiSeat?.status ?? "available") as Seat["status"],
          });
        }
      }
    }
    return result;
  })();

  const handleSeatClick = (seat: Seat) => {
    if (seat.status !== "available") return;

    setSelectedSeats((prev) => {
      if (prev.includes(seat.number)) {
        return prev.filter((s) => s !== seat.number);
      }
      if (prev.length >= passengersCount) {
        // Replace the oldest selection
        return [...prev.slice(1), seat.number];
      }
      return [...prev, seat.number];
    });
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    const tripPrice = trip ? (typeof trip.price === "object" ? trip.price.amount : trip.price) : 0;
    router.push(`/app/trips/${id}/passengers?seats=${selectedSeats.join(",")}&passengers=${selectedSeats.length}&price=${tripPrice}`);
  };

  // Organize seats into rows
  const maxRow = seats.length > 0 ? Math.max(...seats.map((s) => s.row)) : 0;
  const maxCol = seats.length > 0 ? Math.max(...seats.map((s) => s.column)) : (layout?.columns || 0);

  const isLoading = tripLoading || seatsLoading;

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
        <Button variant="outline" onClick={() => router.back()} className="cursor-pointer">Go Back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Select Your Seats</h1>
          <p className="text-sm text-muted-foreground">
            Choose {passengersCount} seat{passengersCount > 1 ? "s" : ""} for your trip
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Seat Map */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-6">
              {[
                { status: "available", label: "Available" },
                { status: "selected", label: "Selected" },
                { status: "booked", label: "Booked" },
                { status: "locked", label: "Reserved" },
              ].map((item) => (
                <div key={item.status} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-md border ${seatColors[item.status].bg} ${seatColors[item.status].border}`} />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Vehicle front indicator */}
            <div className="flex justify-center mb-4">
              <div className="px-4 py-1.5 bg-muted rounded-full text-xs font-medium text-muted-foreground">
                {trip.providerType === "carpool" ? "🚗" : "🚌"} Front of vehicle
              </div>
            </div>

            {/* Seat grid */}
            <div className="flex flex-col items-center gap-2">
              {layout ? (
                layout.layout.map((row, rowIdx) => (
                  <div key={rowIdx} className="flex gap-2 items-center">
                    <span className="w-6 text-center text-xs text-muted-foreground">{rowIdx + 1}</span>
                    {row.map((cell, colIdx) => {
                      if (cell === null) {
                        return <div key={"col"+colIdx} className="w-10 h-10" />;
                      }
                      if (cell === "D") {
                        return (
                          <div key={colIdx} className="w-10 h-10 rounded-lg border-2 border-border bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground">
                            🚗
                          </div>
                        );
                      }
                      const seat = seats.find((s) => s.number === cell);
                      if (!seat) {
                        return <div key={colIdx} className="w-10 h-10" />;
                      }

                      const isSelected = selectedSeats.includes(seat.number);
                      const effectiveStatus = isSelected ? "selected" : seat.status;
                      const colors = seatColors[effectiveStatus] || seatColors.unavailable;
                      const isClickable = seat.status === "available";

                      return (
                        <button
                          key={seat.number}
                          onClick={() => handleSeatClick(seat)}
                          disabled={!isClickable}
                          className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-xs font-semibold transition-all ${colors.bg} ${colors.border} ${colors.text} ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed"}`}
                          title={`Seat ${seat.number} - ${effectiveStatus}`}
                        >
                          {seat.status === "booked" || seat.status === "locked" ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            seat.number
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              ) : (
                Array.from({ length: maxRow }, (_, rowIdx) => {
                  const rowSeats = seats.filter((s) => s.row === rowIdx + 1);
                  return (
                    <div key={rowIdx} className="flex gap-2 items-center">
                      <span className="w-6 text-center text-xs text-muted-foreground">{rowIdx + 1}</span>
                      {Array.from({ length: maxCol }, (_, colIdx) => {
                        const seat = rowSeats.find((s) => s.column === colIdx + 1);
                        if (!seat) {
                          return <div key={colIdx} className="w-10 h-10" />;
                        }

                        const isSelected = selectedSeats.includes(seat.number);
                        const effectiveStatus = isSelected ? "selected" : seat.status;
                        const colors = seatColors[effectiveStatus] || seatColors.unavailable;
                        const isClickable = seat.status === "available";

                        return (
                          <button
                            key={seat.number}
                            onClick={() => handleSeatClick(seat)}
                            disabled={!isClickable}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-xs font-semibold transition-all ${colors.bg} ${colors.border} ${colors.text} ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed"}`}
                            title={`Seat ${seat.number} - ${effectiveStatus}`}
                          >
                            {seat.status === "booked" || seat.status === "locked" ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              seat.number
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Trip summary sidebar */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-semibold mb-4">Trip Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${trip.providerType === "carpool" ? "bg-emerald-500/10 text-emerald-600" : "bg-primary/10 text-primary"}`}>
                  {trip.providerType === "carpool" ? "🚗" : (trip.agency?.name ?? "BU").substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    {trip.providerType === "carpool"
                      ? `${(trip as any).host?.profile?.firstName || "Private"}'s Car`
                      : (trip.agency?.name ?? "Bus")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {trip.providerType === "carpool"
                      ? [trip.carpoolVehicle?.make, trip.carpoolVehicle?.model].filter(Boolean).join(" ") || "Private car"
                      : (trip.vehicle?.type ?? "Bus")}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-3 space-y-2">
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
                    })}{" "}
                    at{" "}
                    {new Date(trip.departureTime).toLocaleTimeString("en-NG", {
                      hour: "2-digit", minute: "2-digit", hour12: true,
                    })}
                  </span>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Price per seat</span>
                  <span className="font-bold text-primary">₦{(typeof trip.price === "object" ? trip.price.amount : trip.price).toLocaleString()}</span>
                </div>
              </div>

              {/* Selected seats */}
              <div className="border-t border-border pt-3">
                <p className="text-sm font-semibold mb-2">
                  Selected ({selectedSeats.length}/{passengersCount})
                </p>
                {selectedSeats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((s) => (
                      <Badge key={s} className="text-xs">Seat {s}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Tap on available seats to select</p>
                )}
              </div>

              {/* Total */}
              <div className="border-t border-border pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-extrabold text-primary">
                    ₦{((typeof trip.price === "object" ? trip.price.amount : trip.price) * selectedSeats.length).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          <Button
            onClick={handleContinue}
            size="lg"
            className="w-full h-12 font-semibold cursor-pointer"
            disabled={selectedSeats.length === 0}
          >
            Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
