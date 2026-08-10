"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Car, ArrowLeft, Plus, Loader2, CheckCircle2, Clock, XCircle,
  MapPin, Calendar, Users, Banknote, ArrowRight, Navigation,
  Shield, Star, Route, CircleDot, Palette, Hash, FileText,
  Check, Phone, RotateCcw, Edit3, Play, Flag,
} from "lucide-react";
import type { Terminal } from "@/lib/union-fee";
import { NIGERIAN_STATES } from "@/lib/constants";
import { CARPOOL_SEAT_TEMPLATES } from "@/lib/carpool-seat-templates";
import type { CarpoolVehicle } from "@/types";

const AMENITY_OPTIONS = [
  { value: "ac", label: "AC" },
  { value: "usb_charging", label: "USB Charging" },
  { value: "reclining_seats", label: "Reclining Seats" },
  { value: "entertainment", label: "Entertainment" },
];

/* ─── Host Dashboard (approved) ────────────────────────────────────── */
function HostDashboard({
  host,
  trips,
  vehicles,
  onNewTrip,
  onRepeatTrip,
  onAddVehicle,
  onTripClick,
}: {
  host: any;
  trips: any[];
  vehicles: CarpoolVehicle[];
  onNewTrip: () => void;
  onRepeatTrip: (trip: any) => void;
  onAddVehicle: () => void;
  onTripClick: (trip: any) => void;
}) {
  const totalPassengers = trips.reduce((sum: number, t: any) => sum + (t.totalSeats - t.availableSeats), 0);
  const nextTrip = trips.find((t: any) => t.status === "scheduled" && new Date(t.departureTime) > new Date());

  const { data: statsRes } = useQuery({
    queryKey: ["carpool-stats"],
    queryFn: () => api.get<any>("/carpool/stats"),
  });
  const stats = statsRes?.data;

  return (
    <>
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 text-center">
          <Route className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-extrabold">{stats?.totalTrips ?? trips.length}</p>
          <p className="text-[10px] text-muted-foreground">Total Trips</p>
        </Card>
        <Card className="p-4 text-center">
          <Users className="w-5 h-5 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-extrabold">{stats?.totalPassengers ?? totalPassengers}</p>
          <p className="text-[10px] text-muted-foreground">Passengers</p>
        </Card>
        <Card className="p-4 text-center">
          <Banknote className="w-5 h-5 text-emerald-500 mx-auto mb-2" />
          <p className="text-2xl font-extrabold">₦{(stats?.totalEarnings ?? 0).toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Earnings</p>
        </Card>
        <Card className="p-4 text-center">
          <Star className="w-5 h-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-extrabold">{stats?.rating?.average?.toFixed(1) ?? host.rating?.average?.toFixed(1) ?? "—"}</p>
          <p className="text-[10px] text-muted-foreground">Rating</p>
        </Card>
      </div>

      {/* Next Trip Preview */}
      {nextTrip && (
        <Card
          className="p-4 border-primary/30 bg-primary/5 cursor-pointer hover:shadow-md transition-all"
          onClick={() => onTripClick(nextTrip)}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">Next Trip</span>
            <ArrowRight className="w-4 h-4 text-primary" />
          </div>
          <p className="font-bold">
            {nextTrip.carpoolRoute?.origin?.city || nextTrip.carpoolRoute?.origin?.state} → {nextTrip.carpoolRoute?.destination?.city || nextTrip.carpoolRoute?.destination?.state}
          </p>
          <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
            <span>📅 {new Date(nextTrip.departureTime).toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric" })}</span>
            <span>🕐 {new Date(nextTrip.departureTime).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: true })}</span>
            <span>👥 {nextTrip.totalSeats - nextTrip.availableSeats}/{nextTrip.totalSeats} booked</span>
          </div>
        </Card>
      )}

      {/* Vehicles */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Car className="w-4 h-4 text-muted-foreground" />
            My Vehicles
          </h3>
          <Button type="button" variant="ghost" size="sm" onClick={onAddVehicle} className="h-7 px-2 text-xs cursor-pointer">
            <Plus className="w-3 h-3" /> Add
          </Button>
        </div>
        <div className="space-y-3">
          {vehicles.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reusable vehicles yet. Add a vehicle before publishing trips.</p>
          ) : (
            vehicles.map((vehicle) => (
              <div key={vehicle._id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{vehicle.make || "—"} {vehicle.model || ""}</p>
                    <p className="font-mono text-xs text-muted-foreground">{vehicle.plateNumber} · {vehicle.totalSeats} seats</p>
                  </div>
                  <Badge variant={vehicle.approvalStatus === "approved" ? "default" : "outline"}>{vehicle.approvalStatus}</Badge>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Trip list header */}
      <TripListWithFilters trips={trips} onNewTrip={onNewTrip} onRepeatTrip={onRepeatTrip} onTripClick={onTripClick} />
    </>
  );
}

const TRIP_FILTERS = [
  { key: "all", label: "All" },
  { key: "scheduled", label: "Upcoming" },
  { key: "active", label: "Active" },
  { key: "arrived", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
] as const;

function TripListWithFilters({ trips, onNewTrip, onRepeatTrip, onTripClick }: { trips: any[]; onNewTrip: () => void; onRepeatTrip: (trip: any) => void; onTripClick: (trip: any) => void }) {
  const [filter, setFilter] = useState<string>("all");

  const filteredTrips = filter === "all"
    ? trips
    : filter === "active"
      ? trips.filter((t: any) => t.status === "boarding" || t.status === "departed")
      : trips.filter((t: any) => t.status === filter);

  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="font-semibold text-lg">My Trips</h2>
        <Button onClick={onNewTrip} className="cursor-pointer gap-1.5">
          <Plus className="w-4 h-4" />
          New Trip
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {TRIP_FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer ${filter === key ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Trip list */}
      {filteredTrips.length === 0 ? (
        <div className="text-center py-12">
          <Route className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="font-semibold">{filter === "all" ? "No trips yet" : "No trips"}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {filter === "all" ? "Publish your first carpool trip to start earning" : `No ${TRIP_FILTERS.find((f) => f.key === filter)?.label?.toLowerCase()} trips`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTrips.map((trip: any) => <CarpoolTripCard key={trip._id} trip={trip} onRepeatTrip={onRepeatTrip} onClick={() => onTripClick(trip)} />)}
        </div>
      )}
    </>
  );
}

const CARD_STATUS: Record<string, { cls: string; label: string }> = {
  scheduled: { cls: "bg-blue-100 text-blue-700", label: "Scheduled" },
  boarding: { cls: "bg-amber-100 text-amber-700", label: "Boarding" },
  departed: { cls: "bg-purple-100 text-purple-700", label: "Departed" },
  arrived: { cls: "bg-emerald-100 text-emerald-700", label: "Completed" },
  cancelled: { cls: "bg-red-100 text-red-700", label: "Cancelled" },
};

function CarpoolTripCard({ trip, onRepeatTrip, onClick }: { trip: any; onRepeatTrip: (trip: any) => void; onClick?: () => void }) {
  const departure = new Date(trip.departureTime);
  const isPast = departure < new Date();
  const booked = trip.totalSeats - trip.availableSeats;
  const statusInfo = CARD_STATUS[trip.status] ?? CARD_STATUS.scheduled;

  return (
    <Card className={`p-4 transition-all cursor-pointer ${isPast ? "opacity-60" : "hover:border-primary/30 hover:shadow-md"}`} onClick={onClick}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          {/* Status + Route */}
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-full ${statusInfo.cls}`}>{statusInfo.label}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <CircleDot className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="font-semibold">{trip.carpoolRoute?.origin?.city || trip.carpoolRoute?.origin?.state}</span>
            <ArrowRight className="w-3 h-3 text-muted-foreground" />
            <span className="font-semibold">{trip.carpoolRoute?.destination?.city || trip.carpoolRoute?.destination?.state}</span>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {departure.toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric" })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {departure.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: true })}
            </span>
            {trip.pickupPoint?.address && (
              <span className="flex items-center gap-1">
                <Navigation className="w-3 h-3" />
                {trip.pickupPoint.address}
              </span>
            )}
          </div>
        </div>

        {/* Price + seats */}
        <div className="text-right shrink-0">
          <p className="text-lg font-extrabold text-primary">₦{trip.price?.amount?.toLocaleString()}</p>
          <Badge variant={trip.availableSeats === 0 ? "destructive" : "default"} className="text-[10px] mt-1">
            {booked}/{trip.totalSeats} booked
          </Badge>
          {trip.status === "arrived" && (
            <Button type="button" variant="outline" size="sm" className="mt-2 h-7 text-xs cursor-pointer" onClick={() => onRepeatTrip(trip)}>
              Repeat
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function SeatPreview({ layout, compact = false }: { layout: (string | null)[][]; compact?: boolean }) {
  const size = compact ? "h-5 w-5 text-[9px]" : "h-7 w-7 text-[10px]";
  const gap = compact ? "gap-0.5" : "gap-1";

  return (
    <div className={`flex flex-col items-center ${gap}`}>
      {layout.map((row, ri) => (
        <div key={ri} className={`flex ${gap}`}>
          {row.map((cell, ci) => {
            if (cell === "D") {
              return (
                <div key={ci} className={`${size} rounded flex items-center justify-center bg-amber-100 text-amber-700 font-bold border border-amber-300 dark:bg-amber-900/30 dark:text-amber-200 dark:border-amber-700`}>
                  D
                </div>
              );
            }
            if (cell) {
              return (
                <div key={ci} className={`${size} rounded flex items-center justify-center bg-primary/10 text-primary font-medium border border-primary/20`}>
                  {cell}
                </div>
              );
            }
            return <div key={ci} className={size} />;
          })}
        </div>
      ))}
    </div>
  );
}

function AmenitiesSelector({ selected, onChange }: { selected: string[]; onChange: (value: string[]) => void }) {
  const toggle = (value: string) => {
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {AMENITY_OPTIONS.map((amenity) => {
        const active = selected.includes(amenity.value);
        return (
          <button
            key={amenity.value}
            type="button"
            onClick={() => toggle(amenity.value)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${active
              ? "border-primary bg-primary/10 text-primary"
              : "border-muted-foreground/20 text-muted-foreground hover:border-primary/40"
              }`}
          >
            {active && <Check className="h-3 w-3" />}
            {amenity.label}
          </button>
        );
      })}
    </div>
  );
}

/* ─── Create Trip Form ─────────────────────────────────────────────── */
function CreateTripForm({ vehicles, initialTrip, onSuccess }: { vehicles: CarpoolVehicle[]; initialTrip?: any; onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const [originState, setOriginState] = useState(initialTrip?.carpoolRoute?.origin?.state ?? "");
  const [originCity, setOriginCity] = useState(initialTrip?.carpoolRoute?.origin?.city ?? "");
  const [destinationState, setDestinationState] = useState(initialTrip?.carpoolRoute?.destination?.state ?? "");
  const [destinationCity, setDestinationCity] = useState(initialTrip?.carpoolRoute?.destination?.city ?? "");
  const [departureTime, setDepartureTime] = useState("");
  const [estimatedArrivalTime, setEstimatedArrivalTime] = useState("");
  const [pricePerSeat, setPricePerSeat] = useState(initialTrip?.price?.amount ? String(initialTrip.price.amount) : "");
  const [availableSeats, setAvailableSeats] = useState(initialTrip?.availableSeats ? String(initialTrip.availableSeats) : "3");
  const [pickupAddress, setPickupAddress] = useState(initialTrip?.pickupPoint?.address ?? "");
  const [terminalId, setTerminalId] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState(String(initialTrip?.carpoolVehicleId ?? ""));
  const [showOriginStates, setShowOriginStates] = useState(false);
  const [showDestStates, setShowDestStates] = useState(false);
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");

  const filteredOriginStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(originSearch.toLowerCase())
  );
  const filteredDestStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(destSearch.toLowerCase())
  );

  const { data: terminalsRes } = useQuery({
    queryKey: ["terminals", originState, originCity],
    queryFn: () => api.get<Terminal[]>("/terminals", { state: originState, city: originCity }),
    enabled: !!originState && !!originCity,
  });
  const terminals = Array.isArray(terminalsRes?.data) ? terminalsRes.data : [];
  const approvedVehicles = vehicles.filter((vehicle) => vehicle.approvalStatus === "approved" && vehicle.isActive);
  const selectedVehicle = approvedVehicles.find((vehicle) => vehicle._id === selectedVehicleId) ?? approvedVehicles.find((vehicle) => vehicle.isDefault) ?? approvedVehicles[0];

  const createMutation = useMutation({
    mutationFn: () =>
      api.post("/carpool/trips", {
        originState,
        originCity,
        destinationState,
        destinationCity,
        departureTime: new Date(departureTime).toISOString(),
        estimatedArrivalTime: new Date(estimatedArrivalTime).toISOString(),
        pricePerSeat: Number(pricePerSeat),
        availableSeats: Number(availableSeats),
        carpoolVehicleId: selectedVehicle?._id,
        pickupAddress: pickupAddress || undefined,
        terminalId: terminalId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["carpool-trips"] });
      onSuccess();
    },
  });

  const isValid =
    originState &&
    destinationState &&
    departureTime &&
    estimatedArrivalTime &&
    new Date(estimatedArrivalTime) > new Date(departureTime) &&
    pricePerSeat &&
    selectedVehicle &&
    Number(availableSeats) > 0 &&
    Number(availableSeats) <= selectedVehicle.totalSeats;

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Route className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Publish a Trip</h3>
      </div>

      <Separator />

      {/* Route section */}
      <div className="space-y-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Route</p>
        <div className="grid sm:grid-cols-2 gap-3 mt-2">
          <div className="relative">
            <Label className="flex items-center gap-1"><MapPin className="w-3 h-3 text-primary" /> Origin State</Label>
            <Input
              value={originSearch || originState}
              onChange={(e) => { setOriginSearch(e.target.value); setOriginState(""); setShowOriginStates(true); }}
              onFocus={() => setShowOriginStates(true)}
              placeholder="e.g. FCT"
            />
            {showOriginStates && filteredOriginStates.length > 0 && !originState && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                {filteredOriginStates.map((s) => (
                  <button key={s} type="button" className="w-full text-left px-3 py-2 text-sm hover:bg-muted cursor-pointer" onClick={() => { setOriginState(s); setOriginSearch(""); setShowOriginStates(false); }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <Label>Origin City</Label>
            <Input value={originCity} onChange={(e) => setOriginCity(e.target.value)} placeholder="e.g. Abuja" />
          </div>
          <div className="relative">
            <Label className="flex items-center gap-1"><MapPin className="w-3 h-3 text-red-500" /> Destination State</Label>
            <Input
              value={destSearch || destinationState}
              onChange={(e) => { setDestSearch(e.target.value); setDestinationState(""); setShowDestStates(true); }}
              onFocus={() => setShowDestStates(true)}
              placeholder="e.g. Kaduna"
            />
            {showDestStates && filteredDestStates.length > 0 && !destinationState && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                {filteredDestStates.map((s) => (
                  <button key={s} type="button" className="w-full text-left px-3 py-2 text-sm hover:bg-muted cursor-pointer" onClick={() => { setDestinationState(s); setDestSearch(""); setShowDestStates(false); }}>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <Label>Destination City</Label>
            <Input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} placeholder="e.g. Kaduna" />
          </div>
        </div>
      </div>

      {/* Trip details */}
      <div className="space-y-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Trip Details</p>
        <div className="grid sm:grid-cols-3 gap-3 mt-2">
          <div className="sm:col-span-3">
            <Label className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Departure</Label>
            <Input type="datetime-local" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
          </div>
          <div className="sm:col-span-3">
            <Label className="flex items-center gap-1"><Clock className="w-3 h-3" /> Estimated Arrival</Label>
            <Input type="datetime-local" value={estimatedArrivalTime} onChange={(e) => setEstimatedArrivalTime(e.target.value)} />
            {departureTime && estimatedArrivalTime && new Date(estimatedArrivalTime) <= new Date(departureTime) && (
              <p className="text-xs text-destructive mt-1">Estimated arrival must be after departure.</p>
            )}
          </div>
          <div>
            <Label className="flex items-center gap-1"><Banknote className="w-3 h-3" /> Price / seat (₦)</Label>
            <Input type="number" min="0" value={pricePerSeat} onChange={(e) => setPricePerSeat(e.target.value)} placeholder="5000" />
          </div>
          <div>
            <Label className="flex items-center gap-1"><Users className="w-3 h-3" /> Available Seats</Label>
            <Input type="number" min="1" max={selectedVehicle?.totalSeats ?? 9} value={availableSeats} onChange={(e) => setAvailableSeats(e.target.value)} />
          </div>
          <div>
            <Label className="flex items-center gap-1"><Navigation className="w-3 h-3" /> Pickup Address</Label>
            <Input value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} placeholder="Optional" />
          </div>
        </div>
      </div>

      {/* Vehicle */}
      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vehicle</p>
          <p className="text-xs text-muted-foreground mt-0.5">Choose an approved vehicle. Passengers will select from its saved layout.</p>
        </div>
        {approvedVehicles.length === 0 ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Add and get a vehicle approved before publishing a trip.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {approvedVehicles.map((vehicle) => {
              const isSelected = selectedVehicle?._id === vehicle._id;
              return (
                <button
                  key={vehicle._id}
                  type="button"
                  onClick={() => {
                    setSelectedVehicleId(vehicle._id);
                    setAvailableSeats(String(vehicle.totalSeats));
                  }}
                  className={`relative flex flex-col items-center gap-2 rounded-lg border-2 p-3 text-left transition-all hover:border-primary/50 hover:bg-muted/50 cursor-pointer ${isSelected ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-muted"}`}
                >
                  {isSelected && (
                    <div className="absolute right-2 top-2 rounded-full bg-primary p-0.5">
                      <Check className="h-3 w-3 text-primary-foreground" />
                    </div>
                  )}
                  <SeatPreview layout={vehicle.seatLayout.layout} compact />
                  <div className="w-full text-center">
                    <p className="text-sm font-medium">{vehicle.make || "—"} {vehicle.model || ""}</p>
                    <p className="text-[11px] text-muted-foreground leading-tight">{vehicle.plateNumber} · {vehicle.totalSeats} seats</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
        {selectedVehicle && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">Layout Preview</p>
                <p className="text-xs text-muted-foreground">
                  {selectedVehicle.totalSeats} passenger seats · {selectedVehicle.seatLayout.rows} rows × {selectedVehicle.seatLayout.columns} columns
                </p>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-amber-100 border border-amber-300" /> Driver</span>
                <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded bg-primary/10 border border-primary/20" /> Seat</span>
              </div>
            </div>
            <div className="flex justify-center">
              <SeatPreview layout={selectedVehicle.seatLayout.layout} />
            </div>
          </div>
        )}
      </div>

      {/* Terminal picker */}
      {terminals.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Official Terminal (optional)</p>
          <p className="text-xs text-muted-foreground">Selecting a terminal adds a union fee to passenger checkout.</p>
          <div className="grid gap-2 mt-1">
            {terminals.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => setTerminalId(terminalId === t._id ? "" : t._id)}
                className={`flex items-center justify-between w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${terminalId === t._id
                  ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                  : "border-border hover:border-primary/30"
                  }`}
              >
                <span className="text-sm font-medium">{t.name}</span>
                <Badge variant="outline" className="text-[10px]">₦{t.feeAmount} fee</Badge>
              </button>
            ))}
          </div>
        </div>
      )}

      <Button
        onClick={() => createMutation.mutate()}
        disabled={createMutation.isPending || !isValid}
        size="lg"
        className="cursor-pointer w-full h-12 font-semibold gap-2"
      >
        {createMutation.isPending ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Publishing...</>
        ) : (
          <><Plus className="w-4 h-4" /> Publish Trip</>
        )}
      </Button>
    </Card>
  );
}

/* ─── Onboarding (not applied) ─────────────────────────────────────── */
function HostOnboarding({ host, onApply, isPending }: { host: any; onApply: () => void; isPending: boolean }) {
  return (
    <div className="space-y-6 max-w-lg mx-auto text-center">
      <div className="pt-4 space-y-3">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <Car className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Become a Carpool Host</h1>
        <p className="text-muted-foreground">
          Share your regular interstate trips with verified passengers. Earn money while helping others travel safely.
        </p>
      </div>

      <Card className="p-5 text-left">
        <h3 className="font-semibold mb-4">How it works</h3>
        <div className="space-y-4">
          {[
            { step: "1", icon: FileText, title: "Apply", desc: "Submit your driver&apos;s license and vehicle details" },
            { step: "2", icon: Shield, title: "Get Verified", desc: "We verify your license within 24–48 hours" },
            { step: "3", icon: Route, title: "Publish Trips", desc: "Set your route, date, price and available seats" },
            { step: "4", icon: Banknote, title: "Earn", desc: "Get paid directly when passengers book your seats" },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                {item.step}
              </div>
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {host?.kycStatus === "rejected" && (
        <Card className="p-4 border-destructive/30 bg-destructive/5 text-left">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-destructive">Application Rejected</p>
              <p className="text-xs text-muted-foreground mt-1">
                {host.rejectionReason || "Your previous application was not approved. Please re-apply with correct documents."}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Button
        onClick={onApply}
        disabled={isPending}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer gap-2"
      >
        {isPending ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
        ) : host?.kycStatus === "rejected" ? (
          <><FileText className="w-4 h-4" /> Re-apply</>
        ) : (
          <><Car className="w-4 h-4" /> Get Started</>
        )}
      </Button>
    </div>
  );
}

/* ─── Application Form ─────────────────────────────────────────────── */
function LicenseUploadField({ label, value, onChange }: { label: string; value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.upload<{ url: string }>("/uploads?folder=carpool-licenses", formData);
      onChange(res.data?.url || "");
    } catch {
      onChange("");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-1"><FileText className="w-3 h-3" /> {label}</Label>
      {(preview || value) ? (
        <div className="relative rounded-lg overflow-hidden border h-36 bg-muted">
          <img src={preview || value} alt={label} className="w-full h-full object-cover" />
          {uploading && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-white" />
            </div>
          )}
          {!uploading && (
            <button
              type="button"
              onClick={() => { onChange(""); setPreview(null); }}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center cursor-pointer hover:bg-black/80"
            >
              <XCircle className="w-4 h-4 text-white" />
            </button>
          )}
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center h-36 rounded-lg border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors cursor-pointer bg-muted/30">
          <FileText className="w-8 h-8 text-muted-foreground mb-2" />
          <span className="text-xs text-muted-foreground">Click to upload photo</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
      )}
    </div>
  );
}

function ApplicationForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [licenseFrontUrl, setLicenseFrontUrl] = useState("");
  const [licenseBackUrl, setLicenseBackUrl] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");
  const [templateId, setTemplateId] = useState("sedan_4");
  const [amenities, setAmenities] = useState<string[]>([]);
  const selectedTemplate = CARPOOL_SEAT_TEMPLATES.find((tpl) => tpl.id === templateId) ?? CARPOOL_SEAT_TEMPLATES[1];

  const isValid = licenseFrontUrl && licenseBackUrl && plateNumber;

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Host Application</h2>
          <p className="text-sm text-muted-foreground">Submit your documents to get verified</p>
        </div>
      </div>

      <Card className="p-5 space-y-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver&apos;s License</p>
        <p className="text-xs text-muted-foreground">Upload clear photos of the front and back of your driver&apos;s license.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <LicenseUploadField label="Front of License" value={licenseFrontUrl} onChange={setLicenseFrontUrl} />
          <LicenseUploadField label="Back of License" value={licenseBackUrl} onChange={setLicenseBackUrl} />
        </div>

        <Separator />

        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vehicle Details</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {CARPOOL_SEAT_TEMPLATES.map((tpl) => {
            const isSelected = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateId(tpl.id)}
                className={`relative rounded-lg border-2 p-3 text-center transition-all cursor-pointer ${isSelected ? "border-primary bg-primary/5" : "border-muted hover:border-primary/40"}`}
              >
                {isSelected && <Check className="absolute right-2 top-2 h-3 w-3 text-primary" />}
                <SeatPreview layout={tpl.layout} compact />
                <p className="mt-2 text-xs font-medium">{tpl.label}</p>
              </button>
            );
          })}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label className="flex items-center gap-1"><Hash className="w-3 h-3" /> Plate Number</Label>
            <Input value={plateNumber} onChange={(e) => setPlateNumber(e.target.value.toUpperCase())} placeholder="ABC 123 XY" className="font-mono" />
          </div>
          <div>
            <Label className="flex items-center gap-1"><Users className="w-3 h-3" /> Passenger Seats</Label>
            <Input value={String(selectedTemplate.totalSeats)} disabled />
          </div>
          <div>
            <Label>Make</Label>
            <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="e.g. Toyota" />
          </div>
          <div>
            <Label>Model</Label>
            <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. Camry" />
          </div>
          <div className="sm:col-span-2">
            <Label className="flex items-center gap-1"><Palette className="w-3 h-3" /> Color</Label>
            <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. Black" />
          </div>
        </div>
        <AmenitiesSelector selected={amenities} onChange={setAmenities} />
      </Card>

      <div className="flex items-start gap-2 px-1">
        <Shield className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground">
          By submitting, you confirm you hold a valid driver&apos;s license and accept MoveNG&apos;s carpool host terms and conditions.
        </p>
      </div>

      <Button
        onClick={() =>
          onSubmit({
            licenseFrontUrl,
            licenseBackUrl,
            termsAccepted: true,
            vehicle: {
              type: selectedTemplate.type,
              plateNumber,
              totalSeats: selectedTemplate.totalSeats,
              make,
              model,
              color,
              seatLayout: {
                rows: selectedTemplate.rows,
                columns: selectedTemplate.columns,
                layout: selectedTemplate.layout,
              },
              amenities,
            },
          })
        }
        disabled={isPending || !isValid}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer gap-2"
      >
        {isPending ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
        ) : (
          <><CheckCircle2 className="w-4 h-4" /> Submit Application</>
        )}
      </Button>
    </div>
  );
}

function VehicleForm({ onSubmit, isPending }: { onSubmit: (data: any) => void; isPending: boolean }) {
  const [plateNumber, setPlateNumber] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState("");
  const [templateId, setTemplateId] = useState("sedan_4");
  const [amenities, setAmenities] = useState<string[]>([]);
  const selectedTemplate = CARPOOL_SEAT_TEMPLATES.find((tpl) => tpl.id === templateId) ?? CARPOOL_SEAT_TEMPLATES[1];

  return (
    <Card className="p-5 space-y-4">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vehicle Details</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CARPOOL_SEAT_TEMPLATES.map((tpl) => {
          const isSelected = templateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplateId(tpl.id)}
              className={`relative rounded-lg border-2 p-3 text-center transition-all cursor-pointer ${isSelected ? "border-primary bg-primary/5" : "border-muted hover:border-primary/40"}`}
            >
              {isSelected && <Check className="absolute right-2 top-2 h-3 w-3 text-primary" />}
              <SeatPreview layout={tpl.layout} compact />
              <p className="mt-2 text-xs font-medium">{tpl.label}</p>
            </button>
          );
        })}
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <Label className="flex items-center gap-1"><Hash className="w-3 h-3" /> Plate Number</Label>
          <Input value={plateNumber} onChange={(e) => setPlateNumber(e.target.value.toUpperCase())} placeholder="ABC 123 XY" className="font-mono" />
        </div>
        <div>
          <Label className="flex items-center gap-1"><Users className="w-3 h-3" /> Passenger Seats</Label>
          <Input value={String(selectedTemplate.totalSeats)} disabled />
        </div>
        <div>
          <Label>Make</Label>
          <Input value={make} onChange={(e) => setMake(e.target.value)} placeholder="e.g. Toyota" />
        </div>
        <div>
          <Label>Model</Label>
          <Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. Camry" />
        </div>
        <div className="sm:col-span-2">
          <Label className="flex items-center gap-1"><Palette className="w-3 h-3" /> Color</Label>
          <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="e.g. Black" />
        </div>
      </div>
      <AmenitiesSelector selected={amenities} onChange={setAmenities} />
      <Button
        onClick={() =>
          onSubmit({
            type: selectedTemplate.type,
            plateNumber,
            totalSeats: selectedTemplate.totalSeats,
            make,
            model,
            color,
            seatLayout: {
              rows: selectedTemplate.rows,
              columns: selectedTemplate.columns,
              layout: selectedTemplate.layout,
            },
            amenities,
          })
        }
        disabled={isPending || !plateNumber}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer gap-2"
      >
        {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : <><CheckCircle2 className="w-4 h-4" /> Submit Vehicle</>}
      </Button>
    </Card>
  );
}

/* ─── Carpool Trip Detail View ─────────────────────────────────────── */
const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  scheduled: { color: "text-blue-600", bg: "bg-blue-100", label: "Scheduled" },
  boarding: { color: "text-amber-600", bg: "bg-amber-100", label: "Boarding" },
  departed: { color: "text-purple-600", bg: "bg-purple-100", label: "Departed" },
  arrived: { color: "text-emerald-600", bg: "bg-emerald-100", label: "Completed" },
  cancelled: { color: "text-red-600", bg: "bg-red-100", label: "Cancelled" },
};

function CarpoolTripDetailView({ tripId, onBack, onRepeat }: { tripId: string; onBack: () => void; onRepeat: (trip: any) => void }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [editPrice, setEditPrice] = useState("");
  const [editSeats, setEditSeats] = useState("");
  const [editPickup, setEditPickup] = useState("");

  const { data: tripData, isLoading: tripLoading } = useQuery({
    queryKey: ["carpool-trip", tripId],
    queryFn: () => api.get<any>(`/trips/${tripId}`),
  });

  const { data: manifestData, isLoading: manifestLoading } = useQuery({
    queryKey: ["carpool-manifest", tripId],
    queryFn: () => api.get<any>(`/carpool/trips/${tripId}/passengers`),
  });

  const trip = tripData?.data;
  const manifest = manifestData?.data;

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["carpool-trip", tripId] });
    queryClient.invalidateQueries({ queryKey: ["carpool-manifest", tripId] });
    queryClient.invalidateQueries({ queryKey: ["carpool-trips"] });
  };

  const updateMutation = useMutation({
    mutationFn: (payload: any) => api.patch(`/carpool/trips/${tripId}`, payload),
    onSuccess: () => { invalidateAll(); setEditing(false); },
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: string) => api.patch(`/carpool/trips/${tripId}/status`, { status: newStatus }),
    onSuccess: () => invalidateAll(),
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.delete(`/carpool/trips/${tripId}`),
    onSuccess: () => { invalidateAll(); onBack(); },
  });

  if (tripLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <XCircle className="w-10 h-10 text-destructive" />
        <p className="font-semibold">Trip not found</p>
        <Button variant="outline" onClick={onBack} className="cursor-pointer">Go Back</Button>
      </div>
    );
  }

  const departure = new Date(trip.departureTime);
  const booked = (trip.totalSeats ?? 0) - (trip.availableSeats ?? 0);
  const originCity = trip.carpoolRoute?.origin?.city || trip.carpoolRoute?.origin?.state || "";
  const destCity = trip.carpoolRoute?.destination?.city || trip.carpoolRoute?.destination?.state || "";
  const status = STATUS_CONFIG[trip.status] ?? STATUS_CONFIG.scheduled;
  const isScheduled = trip.status === "scheduled";
  const isBoarding = trip.status === "boarding";
  const isDeparted = trip.status === "departed";
  const isCompleted = trip.status === "arrived";
  const passengers = manifest?.passengers ?? [];

  const startEditing = () => {
    setEditPrice(String(trip.price?.amount ?? ""));
    setEditSeats(String(trip.availableSeats ?? ""));
    setEditPickup(trip.pickupPoint?.address ?? "");
    setEditing(true);
  };

  const saveEdit = () => {
    const payload: any = {};
    if (editPrice && Number(editPrice) !== trip.price?.amount) payload.pricePerSeat = Number(editPrice);
    if (editSeats && Number(editSeats) !== trip.availableSeats) payload.availableSeats = Number(editSeats);
    if (editPickup !== (trip.pickupPoint?.address ?? "")) payload.pickupAddress = editPickup;
    if (Object.keys(payload).length === 0) { setEditing(false); return; }
    updateMutation.mutate(payload);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">{originCity} → {destCity}</h1>
          <p className="text-sm text-muted-foreground">
            {departure.toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Status */}
      <div className={`flex items-center justify-center gap-2 py-3 rounded-lg ${status.bg}`}>
        <span className={`text-sm font-semibold ${status.color}`}>{status.label}</span>
      </div>

      {/* Route card */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-lg font-bold">{originCity}</span>
        </div>
        <div className="ml-1.5 border-l-2 border-border pl-5 space-y-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" />
            {departure.toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric" })}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            {departure.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </div>
          {trip.pickupPoint?.address && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5" />
              {trip.pickupPoint.address}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-lg font-bold">{destCity}</span>
        </div>
      </Card>

      {/* Price & Seats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Price / seat</p>
          <p className="text-2xl font-bold text-primary">₦{trip.price?.amount?.toLocaleString()}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">Seats</p>
          <p className="text-2xl font-bold">{booked}<span className="text-base text-muted-foreground">/{trip.totalSeats}</span></p>
          <p className={`text-xs ${trip.availableSeats === 0 ? "text-destructive" : "text-emerald-600"}`}>
            {trip.availableSeats === 0 ? "Full" : `${trip.availableSeats} available`}
          </p>
        </Card>
      </div>

      {/* Vehicle */}
      {trip.carpoolVehicle && (
        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
            <Car className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold">{trip.carpoolVehicle.make} {trip.carpoolVehicle.model}</p>
            <p className="text-sm text-muted-foreground">{trip.carpoolVehicle.plateNumber} · {trip.carpoolVehicle.color}</p>
          </div>
        </Card>
      )}

      {/* Inline Edit */}
      {editing && (
        <Card className="p-5 space-y-4">
          <p className="font-semibold text-sm">Edit Trip</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Price (₦)</Label>
              <Input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} type="number" />
            </div>
            <div>
              <Label>Available seats</Label>
              <Input value={editSeats} onChange={(e) => setEditSeats(e.target.value)} type="number" />
            </div>
          </div>
          <div>
            <Label>Pickup address</Label>
            <Input value={editPickup} onChange={(e) => setEditPickup(e.target.value)} placeholder="e.g. Jabi Motor Park" />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 cursor-pointer" onClick={() => setEditing(false)}>Cancel</Button>
            <Button className="flex-1 cursor-pointer" onClick={saveEdit} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </Card>
      )}

      {/* Passenger Manifest */}
      <div>
        <h3 className="font-bold mb-3">Passengers {passengers.length > 0 && `(${passengers.length})`}</h3>
        {manifestLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : passengers.length === 0 ? (
          <Card className="p-8 text-center">
            <Users className="w-8 h-8 mx-auto text-muted-foreground mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">No passengers yet</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {passengers.map((p: any) => (
              <Card key={p.bookingRef} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                      {p.user?.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{p.user?.name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.bookingRef} · Seat{p.passengers?.length > 1 ? "s" : ""} {p.passengers?.map((pp: any) => pp.seatNumber).join(", ")}
                      </p>
                    </div>
                  </div>
                  <Badge variant={p.scannedAt ? "default" : "outline"} className="text-[10px]">
                    {p.scannedAt ? "Scanned" : p.status === "confirmed" ? "Confirmed" : p.status}
                  </Badge>
                </div>
                {p.user?.phone && (
                  <a href={`tel:${p.user.phone}`} className="flex items-center gap-1 text-xs text-primary mt-2 hover:underline">
                    <Phone className="w-3 h-3" /> {p.user.phone}
                  </a>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      {!editing && (
        <div className="space-y-3">
          {isScheduled && (
            <>
              <Button variant="outline" className="w-full cursor-pointer gap-2" onClick={startEditing}>
                <Edit3 className="w-4 h-4" /> Edit Trip
              </Button>
              <Button className="w-full cursor-pointer gap-2" onClick={() => statusMutation.mutate("boarding")} disabled={statusMutation.isPending}>
                {statusMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Start Boarding
              </Button>
              <Button variant="destructive" className="w-full cursor-pointer gap-2" onClick={() => { if (confirm("Cancel this trip? Passengers will be refunded.")) cancelMutation.mutate(); }} disabled={cancelMutation.isPending}>
                <XCircle className="w-4 h-4" /> Cancel Trip
              </Button>
            </>
          )}
          {isBoarding && (
            <Button className="w-full cursor-pointer gap-2" onClick={() => statusMutation.mutate("departed")} disabled={statusMutation.isPending}>
              {statusMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Car className="w-4 h-4" />}
              Mark as Departed
            </Button>
          )}
          {isDeparted && (
            <Button className="w-full cursor-pointer gap-2" onClick={() => statusMutation.mutate("arrived")} disabled={statusMutation.isPending}>
              {statusMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flag className="w-4 h-4" />}
              Complete Trip
            </Button>
          )}
          {isCompleted && (
            <>
              <Card className="p-5 text-center space-y-1">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                <p className="font-semibold text-emerald-600">Trip Completed</p>
                <p className="text-xs text-muted-foreground">{passengers.length} passenger(s) carried</p>
              </Card>
              <Button variant="outline" className="w-full cursor-pointer gap-2" onClick={() => onRepeat(trip)}>
                <RotateCcw className="w-4 h-4" /> Repeat Trip
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ────────────────────────────────────────────────────── */
export default function CarpoolHostPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [view, setView] = useState<"main" | "apply" | "create" | "vehicle" | "trip-detail">("main");
  const [repeatTrip, setRepeatTrip] = useState<any>(null);
  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  const { data: hostRes, isLoading } = useQuery({
    queryKey: ["carpool-host"],
    queryFn: () => api.get<{ host: any; isHost: boolean }>("/carpool/me"),
  });

  const host = hostRes?.data?.host;
  const isApproved = host?.kycStatus === "approved";
  const isPending = host?.kycStatus === "pending";

  const { data: tripsRes } = useQuery({
    queryKey: ["carpool-trips"],
    queryFn: () => api.get<any[]>("/carpool/trips"),
    enabled: isApproved,
  });

  const trips = Array.isArray(tripsRes?.data) ? tripsRes.data : [];

  const { data: vehiclesRes } = useQuery({
    queryKey: ["carpool-vehicles"],
    queryFn: () => api.get<CarpoolVehicle[]>("/carpool/vehicles"),
    enabled: isApproved,
  });
  const vehicles = Array.isArray(vehiclesRes?.data) ? vehiclesRes.data : [];

  const applyMutation = useMutation({
    mutationFn: (payload: any) => api.post("/carpool/apply", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["carpool-host"] });
      setView("main");
    },
  });

  const vehicleMutation = useMutation({
    mutationFn: (payload: any) => api.post("/carpool/vehicles", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["carpool-vehicles"] });
      setView("main");
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  /* ── Apply form view ── */
  if (view === "apply") {
    return (
      <div className="space-y-6 pb-20 lg:pb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setView("main")} className="rounded-full cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Apply as Host</h1>
        </div>
        <ApplicationForm onSubmit={(data) => applyMutation.mutate(data)} isPending={applyMutation.isPending} />
      </div>
    );
  }

  /* ── Create trip view ── */
  if (view === "create") {
    return (
      <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setView("main")} className="rounded-full cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">New Carpool Trip</h1>
        </div>
        <CreateTripForm vehicles={vehicles} initialTrip={repeatTrip} onSuccess={() => { setRepeatTrip(null); setView("main"); }} />
      </div>
    );
  }

  if (view === "vehicle") {
    return (
      <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setView("main")} className="rounded-full cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Add Vehicle</h1>
        </div>
        <VehicleForm
          onSubmit={(data) => vehicleMutation.mutate({ ...data, isDefault: vehicles.length === 0 })}
          isPending={vehicleMutation.isPending}
        />
      </div>
    );
  }

  /* ── Trip Detail view ── */
  if (view === "trip-detail" && selectedTrip) {
    return (
      <CarpoolTripDetailView
        tripId={selectedTrip._id}
        onBack={() => setView("main")}
        onRepeat={(trip) => { setRepeatTrip(trip); setView("create"); }}
      />
    );
  }

  /* ── Pending state ── */
  if (isPending) {
    return (
      <div className="space-y-6 pb-20 lg:pb-8 max-w-lg mx-auto text-center">
        <div className="pt-8 space-y-3">
          <div className="w-20 h-20 rounded-2xl bg-yellow-500/10 flex items-center justify-center mx-auto">
            <Clock className="w-10 h-10 text-yellow-500" />
          </div>
          <h1 className="text-2xl font-bold">Application Under Review</h1>
          <p className="text-muted-foreground">
            We&apos;re reviewing your driver&apos;s license and vehicle details. You&apos;ll be notified once approved — typically within 24–48 hours.
          </p>
        </div>

        <Card className="p-4 text-left">
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
            <div className="text-muted-foreground">Vehicle</div>
            <div className="font-medium">{host.vehicle?.make} {host.vehicle?.model}</div>
            <div className="text-muted-foreground">Plate</div>
            <div className="font-mono font-bold">{host.vehicle?.plateNumber}</div>
            <div className="text-muted-foreground">Seats</div>
            <div className="font-medium">{host.vehicle?.totalSeats}</div>
          </div>
        </Card>
      </div>
    );
  }

  /* ── Approved: Host Dashboard ── */
  if (isApproved) {
    return (
      <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Car className="w-6 h-6 text-primary" />
            Carpool Dashboard
          </h1>
          <p className="text-muted-foreground">Manage your trips and track performance</p>
        </div>
        <HostDashboard
          host={host}
          trips={trips}
          vehicles={vehicles}
          onNewTrip={() => { setRepeatTrip(null); setView("create"); }}
          onRepeatTrip={(trip) => { setRepeatTrip(trip); setView("create"); }}
          onAddVehicle={() => setView("vehicle")}
          onTripClick={(trip) => { setSelectedTrip(trip); setView("trip-detail"); }}
        />
      </div>
    );
  }

  /* ── Not applied / Rejected: Onboarding ── */
  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <HostOnboarding
        host={host}
        onApply={() => setView("apply")}
        isPending={applyMutation.isPending}
      />
    </div>
  );
}
