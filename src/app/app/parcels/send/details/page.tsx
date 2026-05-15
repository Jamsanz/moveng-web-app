"use client";

import { useState, useEffect, startTransition } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Trip, ParcelCategoryOption } from "@/types";
import {
  ArrowLeft, ArrowRight, Package, User, Phone,
  FileText, Loader2, Bus, Mail, Weight, AlertTriangle,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, string> = {
  envelope: "✉️",
  small_box: "📦",
  medium_box: "📦",
  large_box: "📦",
  heavy: "🏋️",
  fragile: "⚠️",
};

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

export default function ParcelDetailsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [trip] = useState<Trip | null>(loadParcelTrip);
  const [form, setForm] = useState({
    senderName: "",
    senderPhone: "",
    receiverName: "",
    receiverPhone: "",
    description: "",
    category: "",
  });

  useEffect(() => {
    if (!trip) router.push("/app/parcels/send");
  }, [trip, router]);

  useEffect(() => {
    if (!user || form.senderName) return;
    startTransition(() => {
      setForm((f) => ({
        ...f,
        senderName: `${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""}`.trim(),
        senderPhone: user.phone ?? "",
      }));
    });
  }, [user, form.senderName]);

  const update = (field: string, value: string) => setForm({ ...form, [field]: value });

  const agencyCategories: ParcelCategoryOption[] = trip?.agency?.settings?.parcelCategories ?? [];
  const selectedCategoryOption = agencyCategories.find((c) => c.key === form.category) ?? null;
  const estimatedPrice = selectedCategoryOption?.price ?? 0;

  const isValid =
    trip &&
    form.senderName.trim() &&
    form.senderPhone.length >= 10 &&
    form.receiverName.trim() &&
    form.receiverPhone.length >= 10 &&
    form.description.trim() &&
    form.category;

  const handleContinue = () => {
    if (!isValid) return;
    sessionStorage.setItem(
      "parcel_details",
      JSON.stringify({ ...form, selectedCategoryOption })
    );
    router.push("/app/parcels/send/payment");
  };

  if (!trip) {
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
            Parcel Details
          </h1>
          <p className="text-sm text-muted-foreground">Step 2: Fill in parcel and recipient details</p>
        </div>
      </div>

      {/* Selected trip summary */}
      <Card className="p-4 bg-primary/5 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bus className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-primary">{trip.agency?.name ?? "Agency"}</span>
          </div>
          <button onClick={() => router.back()} className="text-sm text-primary font-medium cursor-pointer">
            Change
          </button>
        </div>
        <p className="text-sm mt-1">
          {trip.route?.origin?.city ?? trip.route?.origin?.state} → {trip.route?.destination?.city ?? trip.route?.destination?.state}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(trip.departureTime).toLocaleDateString("en-NG", {
            weekday: "short", month: "short", day: "numeric",
          })} at {new Date(trip.departureTime).toLocaleTimeString("en-NG", {
            hour: "2-digit", minute: "2-digit", hour12: true,
          })}
        </p>
      </Card>

      {/* Sender Details */}
      <Card className="p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <ArrowRight className="w-4 h-4 text-primary -rotate-45" />
          Sender Details
        </h3>
        <div className="space-y-2">
          <Label>Full Name</Label>
          <Input
            placeholder="Sender name"
            value={form.senderName}
            onChange={(e) => update("senderName", e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="08012345678"
              value={form.senderPhone}
              onChange={(e) => update("senderPhone", e.target.value)}
              className="pl-10 h-11"
            />
          </div>
        </div>
      </Card>

      {/* Receiver Details */}
      <Card className="p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <ArrowRight className="w-4 h-4 text-orange-500 rotate-45" />
          Receiver Details
        </h3>
        <div className="space-y-2">
          <Label>Full Name</Label>
          <Input
            placeholder="Receiver name"
            value={form.receiverName}
            onChange={(e) => update("receiverName", e.target.value)}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="tel"
              placeholder="08012345678"
              value={form.receiverPhone}
              onChange={(e) => update("receiverPhone", e.target.value)}
              className="pl-10 h-11"
            />
          </div>
        </div>
      </Card>

      {/* Parcel Category — from agency settings */}
      <Card className="p-5 space-y-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Package className="w-4 h-4 text-orange-500" />
          What are you sending?
        </h3>
        <p className="text-xs text-muted-foreground">
          Pick the closest size category. Pricing is set by the agency.
        </p>

        {agencyCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            This agency has not configured parcel categories yet.
          </p>
        ) : (
          <div className="space-y-2">
            {agencyCategories.map((opt) => {
              const selected = form.category === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => update("category", opt.key)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer text-left ${selected
                    ? "border-orange-500 bg-orange-500/5"
                    : "border-border hover:border-orange-500/20"
                    }`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="text-xl shrink-0">{CATEGORY_ICONS[opt.key] ?? "📦"}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{opt.label}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {opt.description ? `${opt.description} · ` : ""}~{opt.estimatedWeightKg} kg
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-bold shrink-0 ${selected ? "text-orange-500" : ""}`}>
                    ₦{opt.price.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Description */}
        <div className="space-y-2">
          <Label>Description (required)</Label>
          <Input
            placeholder="e.g. 2 laptops in padded bag"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            className="h-11"
          />
        </div>
      </Card>

      {/* Bottom CTA */}
      <Button
        onClick={handleContinue}
        size="lg"
        className="w-full h-12 font-semibold cursor-pointer gap-2 bg-orange-500 hover:bg-orange-600"
        disabled={!isValid}
      >
        Continue to Payment{estimatedPrice > 0 ? ` — ₦${estimatedPrice.toLocaleString()}` : ""}
        <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
}
