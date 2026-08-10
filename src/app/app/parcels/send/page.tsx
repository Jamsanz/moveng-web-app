"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { NIGERIAN_STATES } from "@/lib/constants";
import type { Trip } from "@/types";
import {
  ArrowLeft, ArrowRight, MapPin, Calendar, Search,
  Package, Bus, Star, Clock, Loader2, ArrowDown,
} from "lucide-react";

export default function SendParcelPage() {
  const router = useRouter();
  const [originState, setOriginState] = useState("");
  const [destinationState, setDestinationState] = useState("");
  const [date, setDate] = useState("");
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  const filteredOriginStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(originSearch.toLowerCase())
  );
  const filteredDestStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(destSearch.toLowerCase())
  );

  // Search for trips that support parcels
  const { data: tripsData, isLoading: tripsLoading, refetch } = useQuery({
    queryKey: ["parcel-trips", originState, destinationState, date],
    queryFn: () =>
      api.get<Trip[]>("/trips/search", {
        originState,
        destinationState,
        date,
        supportsParcel: true,
      }),
    enabled: false, // Only fetch on search
  });

  const trips = tripsData?.data || [];

  const handleSearch = () => {
    if (!originState || !destinationState || !date) return;
    refetch();
  };

  const handleSelectTrip = (trip: Trip) => {
    setSelectedTrip(trip);
    // Store in session and navigate to details
    sessionStorage.setItem("parcel_trip", JSON.stringify(trip));
    router.push("/app/parcels/send/details");
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-500" />
            Send a Parcel
          </h1>
          <p className="text-sm text-muted-foreground">Step 1: Select a trip for your parcel</p>
        </div>
      </div>

      {/* Search form */}
      <Card className="p-6">
        <div className="space-y-4">
          {/* Origin */}
          <div className="relative">
            <Label className="text-xs text-muted-foreground mb-1.5 block">From</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
              <Input
                placeholder="Select origin state"
                value={originSearch || originState}
                onChange={(e) => {
                  setOriginSearch(e.target.value);
                  setOriginState("");
                  setShowOriginDropdown(true);
                }}
                onFocus={() => setShowOriginDropdown(true)}
                onBlur={() => setTimeout(() => setShowOriginDropdown(false), 200)}
                className="pl-10 h-12"
              />
              {showOriginDropdown && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filteredOriginStates.map((state) => (
                    <button
                      key={state}
                      onMouseDown={() => {
                        setOriginState(state);
                        setOriginSearch("");
                        setShowOriginDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors cursor-pointer"
                    >
                      {state}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Swap */}
          <div className="flex justify-center -my-1">
            <button
              onClick={() => {
                const temp = originState;
                setOriginState(destinationState);
                setDestinationState(temp);
              }}
              className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center hover:bg-orange-500/20 transition-colors cursor-pointer"
            >
              <ArrowDown className="w-4 h-4 text-orange-500" />
            </button>
          </div>

          {/* Destination */}
          <div className="relative">
            <Label className="text-xs text-muted-foreground mb-1.5 block">To</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
              <Input
                placeholder="Select destination state"
                value={destSearch || destinationState}
                onChange={(e) => {
                  setDestSearch(e.target.value);
                  setDestinationState("");
                  setShowDestDropdown(true);
                }}
                onFocus={() => setShowDestDropdown(true)}
                onBlur={() => setTimeout(() => setShowDestDropdown(false), 200)}
                className="pl-10 h-12"
              />
              {showDestDropdown && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filteredDestStates.map((state) => (
                    <button
                      key={state}
                      onMouseDown={() => {
                        setDestinationState(state);
                        setDestSearch("");
                        setShowDestDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors cursor-pointer"
                    >
                      {state}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Date */}
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Preferred Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="pl-10 h-12"
              />
            </div>
          </div>

          <Button
            onClick={handleSearch}
            size="lg"
            className="w-full h-12 font-semibold cursor-pointer gap-2 bg-orange-500 hover:bg-orange-600"
            disabled={!originState || !destinationState || !date}
          >
            <Search className="w-5 h-5" />
            Find Trips with Parcel Support
          </Button>
        </div>
      </Card>

      {/* Trip results */}
      {tripsLoading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
          <p className="text-sm text-muted-foreground">Searching trips...</p>
        </div>
      ) : trips.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {trips.length} trip{trips.length > 1 ? "s" : ""} with parcel support
          </p>
          {trips.map((trip) => (
            <Card
              key={trip._id}
              className="p-4 hover:border-orange-500/30 hover:shadow-md transition-all cursor-pointer"
              onClick={() => handleSelectTrip(trip)}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500 font-bold text-xs">
                      {(trip.agency?.name ?? "AG").substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{trip.agency?.name ?? "Agency"}</p>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        <span className="text-xs text-muted-foreground">{typeof trip.agency?.rating === "object" ? (trip.agency.rating.average?.toFixed(1) || "N/A") : (typeof trip.agency?.rating === "number" ? trip.agency.rating.toFixed(1) : "N/A")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(trip.departureTime).toLocaleTimeString("en-NG", {
                        hour: "2-digit", minute: "2-digit", hour12: true,
                      })}
                    </span>
                    <span>·</span>
                    <span>{trip.vehicle?.type ?? "Bus"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20 text-xs">
                    Parcel OK
                  </Badge>
                  <ArrowRight className="w-4 h-4 text-muted-foreground mt-2 ml-auto" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : tripsData ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
          <Package className="w-10 h-10 text-muted-foreground" />
          <p className="font-semibold">No parcel-friendly trips found</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            No trips with parcel support available for this route on the selected date.
          </p>
        </div>
      ) : null}
    </div>
  );
}
