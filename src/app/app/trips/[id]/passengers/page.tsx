"use client";

import { Suspense, useState, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Trip, Passenger } from "@/types";
import { ArrowLeft, ArrowRight, UserPlus, Loader2 } from "lucide-react";

function PassengerDetailsContent({ tripId }: { tripId: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const isCharter = searchParams.get("mode") === "charter";
  const charterPrice = searchParams.get("charterPrice") || "0";
  const seats = isCharter ? [] : searchParams.get("seats")?.split(",") || [];
  const passengersCount = parseInt(searchParams.get("passengers") || "1");
  const priceParam = searchParams.get("price") || "0";
  const [contactEmail, setContactEmail] = useState(user?.email || "");
  const [groupSize, setGroupSize] = useState("1");

  const [passengers, setPassengers] = useState<Passenger[]>(
    isCharter
      ? [
          {
            firstName: user?.profile.firstName || "",
            lastName: user?.profile.lastName || "",
            phone: user?.phone || "",
            seatNumber: "",
          },
        ]
      : seats.map((seat, i) => ({
          firstName: i === 0 ? (user?.profile.firstName || "") : "",
          lastName: i === 0 ? (user?.profile.lastName || "") : "",
          phone: i === 0 ? (user?.phone || "") : "",
          seatNumber: seat,
        }))
  );

  const { data: tripData } = useQuery({
    queryKey: ["trip", tripId],
    queryFn: () => api.get<Trip>(`/trips/${tripId}`),
  });

  const trip = tripData?.data;

  const updatePassenger = (index: number, field: keyof Passenger, value: string) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  const isValid =
    passengers.every((p) => p.firstName.trim() && p.lastName.trim() && p.phone.trim()) &&
    contactEmail.includes("@") &&
    (!isCharter || Number(groupSize) >= 1);

  const handleContinue = () => {
    if (!isValid) return;
    const total = isCharter ? charterPrice : String(Number(priceParam) * passengers.length);
    sessionStorage.setItem("booking_passengers", JSON.stringify(passengers));
    sessionStorage.setItem("booking_seats", JSON.stringify(seats));
    sessionStorage.setItem("booking_email", contactEmail);
    const charterParams = isCharter ? `&mode=charter&passengerCount=${Number(groupSize) || 1}` : "";
    router.push(`/app/trips/${tripId}/payment?seats=${seats.join(",")}&passengers=${passengersCount}&price=${priceParam}&total=${total}${charterParams}`);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Passenger Details</h1>
          <p className="text-sm text-muted-foreground">
            Enter details for {passengers.length} passenger{passengers.length > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Contact Email */}
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <ArrowRight className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-sm">Contact Information</p>
              <p className="text-xs text-muted-foreground">Booking confirmation sent to this email</p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="h-11"
            />
          </div>
        </Card>

        {passengers.map((passenger, i) => (
          <Card key={i} className="p-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                {i + 1}
              </div>
              <div>
                <p className="font-semibold text-sm">{isCharter ? "Lead Passenger" : `Passenger ${i + 1}`}</p>
                <p className="text-xs text-muted-foreground">{isCharter ? "Entire vehicle" : `Seat ${passenger.seatNumber}`}</p>
              </div>
              {i === 0 && (
                <span className="ml-auto text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                  You
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor={`first-${i}`}>First Name</Label>
                  <Input
                    id={`first-${i}`}
                    placeholder="First name"
                    value={passenger.firstName}
                    onChange={(e) => updatePassenger(i, "firstName", e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`last-${i}`}>Last Name</Label>
                  <Input
                    id={`last-${i}`}
                    placeholder="Last name"
                    value={passenger.lastName}
                    onChange={(e) => updatePassenger(i, "lastName", e.target.value)}
                    className="h-11"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`phone-${i}`}>Phone Number</Label>
                <Input
                  id={`phone-${i}`}
                  type="tel"
                  placeholder="080XXXXXXXX"
                  value={passenger.phone}
                  onChange={(e) => updatePassenger(i, "phone", e.target.value)}
                  className="h-11"
                />
              </div>
              {isCharter && (
                <div className="space-y-2">
                  <Label htmlFor="group-size">How many people are travelling?</Label>
                  <Input
                    id="group-size"
                    type="number"
                    min={1}
                    placeholder="1"
                    value={groupSize}
                    onChange={(e) => setGroupSize(e.target.value)}
                    className="h-11"
                  />
                </div>
              )}
            </div>
          </Card>
        ))}

        {/* Summary */}
        {trip && (
          <Card className="p-5 bg-primary/5 border-primary/20">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">
                  {isCharter
                    ? "Entire vehicle (charter)"
                    : `${passengers.length} passenger${passengers.length > 1 ? "s" : ""} × ₦${(typeof trip.price === "object" ? trip.price.amount : trip.price).toLocaleString()}`}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isCharter ? `${Number(groupSize) || 1} traveller${(Number(groupSize) || 1) > 1 ? "s" : ""}` : `Seats: ${seats.join(", ")}`}
                </p>
              </div>
              <p className="text-xl font-extrabold text-primary">
                ₦{(isCharter
                  ? Number(charterPrice)
                  : (typeof trip.price === "object" ? trip.price.amount : trip.price) * passengers.length
                ).toLocaleString()}
              </p>
            </div>
          </Card>
        )}

        <Button
          onClick={handleContinue}
          size="lg"
          className="w-full h-12 font-semibold cursor-pointer"
          disabled={!isValid}
        >
          Continue to Payment
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}

export default function PassengerDetailsPage({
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
      <PassengerDetailsContent tripId={id} />
    </Suspense>
  );
}
