"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NIGERIAN_STATES, POPULAR_ROUTES } from "@/lib/constants";
import {
  MapPin, Calendar, Users, Search, ArrowRight, ArrowUpDown,
  Bus, Car, QrCode, Package, Star, TrendingUp, CalendarClock,
} from "lucide-react";

export default function AppHomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tripType, setTripType] = useState<"one_way" | "round_trip">("one_way");
  // const [providerType, setProviderType] = useState<"agency" | "carpool">("agency");
  const [originState, setOriginState] = useState("");
  const [destinationState, setDestinationState] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [passengers, setPassengers] = useState(1);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [returnDate, setReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  });

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  })();

  const handleSearch = () => {
    if (!originState || !destinationState || !date) return;
    const params = new URLSearchParams({
      originState,
      destinationState,
      date,
      passengers: passengers.toString(),
      tripType,
      // providerType,
      ...(tripType === "round_trip" ? { returnDate } : {}),
    });
    router.push(`/app/trips/search?${params}`);
  };

  const handleQuickRoute = (origin: string, destination: string) => {
    setOriginState(origin);
    setDestinationState(destination);

    setDate(new Date().toISOString().split("T")[0]);
  };

  const filteredOriginStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(originSearch.toLowerCase())
  );
  const filteredDestStates = NIGERIAN_STATES.filter((s) =>
    s.toLowerCase().includes(destSearch.toLowerCase())
  );

  const quickActions = [
    { icon: Bus, label: "Search Trips", href: "#", color: "text-primary bg-primary/10" },
    { icon: Package, label: "Send Parcel", href: "/app/parcels/send", color: "text-orange-500 bg-orange-500/10" },
    { icon: Car, label: "Carpool Host", href: "/app/carpool", color: "text-emerald-500 bg-emerald-500/10" },
    { icon: QrCode, label: "My Tickets", href: "/app/bookings", color: "text-blue-500 bg-blue-500/10" },
    { icon: Star, label: "BusPadi Miles", href: "/app/loyalty", color: "text-yellow-500 bg-yellow-500/10" },
  ];

  return (
    <div className="space-y-8 pb-20 lg:pb-8">
      {/* Greeting */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">
          {greeting}, {user?.profile.firstName} 👋
        </h1>
        <p className="text-muted-foreground">Where are you headed today?</p>
      </div>

      {/* Search Card */}
      <Card className="p-6 border-border/50 shadow-lg shadow-primary/5">

        {/* Trip type toggle */}
        <div className="flex bg-muted rounded-xl p-1 mb-6">
          {[
            { value: "one_way" as const, label: "One Way" },
            { value: "round_trip" as const, label: "Round Trip" },
          ].map((type) => (
            <button
              key={type.value}
              onClick={() => setTripType(type.value)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${tripType === type.value
                ? "bg-card text-foreground shadow-sm dark:bg-[#334155] dark:text-white"
                : "text-muted-foreground hover:text-foreground"
                }`}
            >
              {type.label}
            </button>
          ))}
        </div>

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
                className="pl-10 h-12"
              />
              {showOriginDropdown && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filteredOriginStates.map((state) => (
                    <button
                      key={state}
                      onClick={() => {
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

          {/* Swap button */}
          <div className="flex justify-center -my-1">
            <button
              onClick={() => {
                const tempState = originState;
                const tempSearch = originSearch;
                setOriginState(destinationState);
                setOriginSearch(destSearch);
                setDestinationState(tempState);
                setDestSearch(tempSearch);
              }}
              className="w-8 h-8 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors cursor-pointer shadow-sm"
            >
              <ArrowUpDown className="w-4 h-4 text-primary-foreground" />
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
                className="pl-10 h-12"
              />
              {showDestDropdown && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-y-auto">
                  {filteredDestStates.map((state) => (
                    <button
                      key={state}
                      onClick={() => {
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

          {/* Date row */}
          <div className={`grid gap-3 ${tripType === "round_trip" ? "grid-cols-2" : "grid-cols-2"}`}>
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                {tripType === "round_trip" ? "Departure" : "Date"}
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="pl-10 h-12 w-auto max-1/2 sm:w-full"
                />
              </div>
            </div>
            {tripType === "round_trip" ? (
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">Return</Label>
                <div className="relative">
                  <CalendarClock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500" />
                  <Input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    min={date || new Date().toISOString().split("T")[0]}
                    className="pl-10 h-12 w-auto max-1/2 sm:w-full"
                  />
                </div>
              </div>
            ) : (
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">Passengers</Label>
                <div className="relative flex items-center justify-between h-12 border border-input rounded-lg bg-background overflow-hidden">
                  <button
                    onClick={() => setPassengers(Math.max(1, passengers - 1))}
                    className="w-10 h-full flex items-center justify-center text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                  >
                    −
                  </button>
                  <div className="flex items-center justify-center gap-1 min-w-0">
                    <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="font-semibold text-sm">{passengers}</span>
                  </div>
                  <button
                    onClick={() => setPassengers(Math.min(10, passengers + 1))}
                    className="w-10 h-full flex items-center justify-center text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* <div className="flex bg-muted rounded-xl p-1 mb-4">
            {[
              { value: "agency" as const, label: "Bus", icon: Bus },
              { value: "carpool" as const, label: "Carpool", icon: Car },
            ].map((type) => (
              <button
                key={type.value}
                onClick={() => setProviderType(type.value)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${providerType === type.value
                  ? "bg-card text-foreground shadow-sm dark:bg-[#334155] dark:text-white"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                <type.icon className={`w-4 h-4 ${providerType === type.value ? "text-primary" : ""}`} />
                {type.label}
              </button>
            ))}
          </div> */}

          {/* Passengers row (shown separately for round trip) */}
          {tripType === "round_trip" && (
            <div>
              <Label className="text-xs text-muted-foreground mb-1.5 block">Passengers</Label>
              <div className="relative flex items-center justify-between h-12 border border-input rounded-lg bg-background overflow-hidden">
                <button
                  onClick={() => setPassengers(Math.max(1, passengers - 1))}
                  className="w-10 h-full flex items-center justify-center text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                >
                  −
                </button>
                <div className="flex items-center justify-center gap-1 min-w-0">
                  <Users className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="font-semibold text-sm">{passengers}</span>
                </div>
                <button
                  onClick={() => setPassengers(Math.min(10, passengers + 1))}
                  className="w-10 h-full flex items-center justify-center text-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Search button */}
          <Button
            onClick={handleSearch}
            size="lg"
            className="w-full h-12 font-semibold text-base gap-2 cursor-pointer"
            disabled={!originState || !destinationState || !date}
          >
            <Search className="w-5 h-5" />
            Search Trips
          </Button>
        </div>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
        {quickActions.map((action) => (
          <a
            key={action.label}
            href={action.href}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card border border-border hover:border-primary/20 hover:shadow-md transition-all"
          >
            <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center`}>
              <action.icon className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-medium text-center">{action.label}</span>
          </a>
        ))}
      </div>

      {/* Popular routes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Popular Routes
          </h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide  px-4 sm:-mx-6 sm:px-6">
          {POPULAR_ROUTES.map((route, i) => (
            <button
              key={i}
              onClick={() => handleQuickRoute(route.origin, route.destination)}
              className="snap-start shrink-0 w-36 sm:w-40 bg-card border border-border rounded-2xl p-4 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer text-left group"
            >
              <span className="text-2xl mb-2 block">{route.icon}</span>
              <p className="text-sm font-bold">{route.origin}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                  {route.destination}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
