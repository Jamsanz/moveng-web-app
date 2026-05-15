"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Parcel } from "@/types";
import {
  ArrowLeft, Package, MapPin, Clock, Weight, Banknote,
  Check, Truck, CircleDot, FileText, Loader2, AlertTriangle,
  User, Phone, Lock, Building,
} from "lucide-react";
import Link from "next/link";

const STATUS_STEPS = [
  { key: "registered", label: "Registered", icon: FileText },
  { key: "checked_in", label: "Checked In", icon: Check },
  { key: "loaded", label: "Loaded", icon: Package },
  { key: "in_transit", label: "In Transit", icon: Truck },
  { key: "arrived", label: "Arrived", icon: MapPin },
  { key: "collected", label: "Collected", icon: Check },
];

const CANCELLABLE_STATUSES = ["registered", "pending_payment"];

export default function ParcelTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const code = params.code as string;

  const { data, isLoading, error } = useQuery({
    queryKey: ["parcel-tracking", code],
    queryFn: () => api.get<Parcel>(`/parcels/track/${code}`),
    enabled: !!code,
  });

  const parcel = data?.data;
  const trip = parcel?.trip && typeof parcel.trip === "object" ? parcel.trip : null;
  const route = trip?.route;
  const departure = trip?.departureTime ? new Date(trip.departureTime) : null;
  const arrival = trip?.estimatedArrivalTime ? new Date(trip.estimatedArrivalTime) : null;

  const cancelMutation = useMutation({
    mutationFn: (parcelId: string) =>
      api.post(`/parcels/${parcelId}/cancel`, { reason: "User cancelled from tracking page" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parcel-tracking", code] });
      queryClient.invalidateQueries({ queryKey: ["my-parcels"] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading tracking info...</p>
      </div>
    );
  }

  if (error || !parcel) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
        <Package className="w-12 h-12 text-muted-foreground" />
        <p className="font-semibold text-lg">Parcel Not Found</p>
        <p className="text-sm text-muted-foreground max-w-sm">
          No parcel found with tracking code &ldquo;{code}&rdquo;
        </p>
        <Link href="/app/parcels">
          <Button variant="outline" className="cursor-pointer">Back to Parcels</Button>
        </Link>
      </div>
    );
  }

  const isCancelled = parcel.status === "cancelled" || parcel.status === "expired";
  const isUncollected = parcel.status === "uncollected";
  const canCancel = CANCELLABLE_STATUSES.includes(parcel.status) && !isCancelled;
  const currentStepIdx = STATUS_STEPS.findIndex((s) => s.key === parcel.status);
  const sender = parcel.sender && typeof parcel.sender === "object" ? parcel.sender : null;

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Track Parcel</h1>
          <p className="text-sm text-muted-foreground">Real-time tracking</p>
        </div>
      </div>

      {/* Tracking Code Banner */}
      <Card className={`p-6 text-center ${isCancelled ? "bg-destructive/5 border-destructive/30" : "bg-primary/5 border-primary/30"}`}>
        <p className={`text-sm font-medium ${isCancelled ? "text-destructive" : "text-primary"}`}>
          {isCancelled ? "Cancelled" : "Tracking Code"}
        </p>
        <p className={`text-3xl font-bold tracking-widest mt-1 ${isCancelled ? "text-destructive" : "text-primary"}`}>
          {parcel.trackingCode}
        </p>
      </Card>

      {/* Refund Status */}
      {isCancelled && parcel.payment?.refund && (
        <Card className="p-5 border-orange-300 dark:border-orange-600">
          <h3 className="font-bold flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            Refund Status
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold">₦{parcel.payment.refund.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Method</span>
              <span className="font-semibold">
                {parcel.payment.refund.method === "card_reversal" ? "Card Reversal" : "Wallet Credit"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-semibold capitalize">{parcel.payment.refund.status}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Uncollected Warning */}
      {isUncollected && (
        <Card className="p-5 border-yellow-400 dark:border-yellow-600 bg-yellow-50 dark:bg-yellow-900/10">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <h3 className="font-bold">Awaiting Collection</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            This parcel has been at the terminal for over 48 hours. Please collect it as soon as possible or contact the agency.
          </p>
        </Card>
      )}

      {/* Tracking Timeline */}
      <Card className="p-6">
        <h3 className="font-bold mb-6">Tracking Progress</h3>
        <div className="space-y-0">
          {STATUS_STEPS.map((step, i) => {
            const isPast = i <= currentStepIdx;
            const isCurrent = i === currentStepIdx;
            const isLast = i === STATUS_STEPS.length - 1;
            const historyEntry = parcel.statusHistory?.find((h) => h.status === step.key);
            const StepIcon = step.icon;

            return (
              <div key={step.key} className="flex gap-4">
                {/* Timeline column */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex items-center justify-center rounded-full ${
                      isCurrent
                        ? `w-8 h-8 ${isCancelled ? "bg-destructive" : "bg-primary"} shadow-lg`
                        : isPast
                          ? `w-6 h-6 ${isCancelled ? "bg-destructive" : "bg-primary"}`
                          : "w-6 h-6 bg-border"
                    }`}
                  >
                    <StepIcon className={`${isCurrent ? "w-4 h-4" : "w-3 h-3"} text-white ${!isPast ? "text-muted-foreground" : ""}`} />
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 h-10 ${
                        isPast && i < currentStepIdx
                          ? isCancelled ? "bg-destructive" : "bg-primary"
                          : "bg-border"
                      }`}
                    />
                  )}
                </div>

                {/* Content */}
                <div className={`pb-6 ${isLast ? "pb-0" : ""}`}>
                  <p className={`text-sm ${isCurrent ? "font-bold" : isPast ? "font-medium" : "text-muted-foreground"}`}>
                    {step.label}
                  </p>
                  {historyEntry && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(historyEntry.timestamp).toLocaleDateString("en-NG", {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Parcel Details */}
      <Card className="p-6">
        <h3 className="font-bold mb-4">Details</h3>
        <div className="space-y-3">
          <DetailRow icon={<FileText className="w-4 h-4" />} label="Description" value={parcel.description} />
          <DetailRow icon={<Weight className="w-4 h-4" />} label="Weight" value={`${parcel.weight} kg`} />
          <DetailRow icon={<Banknote className="w-4 h-4" />} label="Price" value={`₦${parcel.price.toLocaleString()}`} />
          <DetailRow icon={<Package className="w-4 h-4" />} label="Category" value={parcel.category} />
        </div>
      </Card>

      {/* Trip & Route Info */}
      {(route || trip) && (
        <Card className="p-6">
          <h3 className="font-bold mb-4">Trip Info</h3>
          {route && (
            <div className="bg-muted rounded-xl p-4 space-y-3 mb-4">
              <div className="flex items-center gap-3">
                <CircleDot className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">From</p>
                  <p className="text-sm font-semibold">
                    {route.origin.city}, {route.origin.state}
                  </p>
                  {route.origin.terminal && (
                    <p className="text-xs text-muted-foreground">{route.origin.terminal}</p>
                  )}
                </div>
              </div>
              <div className="ml-2 border-l-2 border-border h-3" />
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-green-500 shrink-0" />
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase">To</p>
                  <p className="text-sm font-semibold">
                    {route.destination.city}, {route.destination.state}
                  </p>
                  {route.destination.terminal && (
                    <p className="text-xs text-muted-foreground">{route.destination.terminal}</p>
                  )}
                </div>
              </div>
              {route.distance && (
                <p className="text-xs text-muted-foreground mt-2">
                  {route.distance} km · ~{Math.round((route.estimatedDuration ?? 0) / 60)}h {(route.estimatedDuration ?? 0) % 60}m
                </p>
              )}
            </div>
          )}
          <div className="space-y-3">
            {departure && (
              <DetailRow icon={<Clock className="w-4 h-4" />} label="Departure" value={departure.toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} />
            )}
            {arrival && (
              <DetailRow icon={<Clock className="w-4 h-4" />} label="ETA" value={arrival.toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} />
            )}
            {trip?.status && (
              <DetailRow icon={<Truck className="w-4 h-4" />} label="Trip Status" value={trip.status.replace("_", " ").toUpperCase()} />
            )}
            {parcel.agency && (
              <DetailRow icon={<Building className="w-4 h-4" />} label="Agency" value={parcel.agency.name} />
            )}
          </div>
        </Card>
      )}

      {/* Sender & Receiver */}
      <Card className="p-6">
        <h3 className="font-bold mb-4">Sender & Receiver</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] uppercase text-muted-foreground font-semibold">Sender</p>
            {sender && typeof sender === "object" && "name" in sender ? (
              <>
                <p className="text-sm font-semibold">{sender.name}</p>
                {"phone" in sender && <p className="text-xs text-muted-foreground">{sender.phone}</p>}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">—</p>
            )}
          </div>
          <div className="space-y-1 border-l border-border pl-4">
            <p className="text-[10px] uppercase text-muted-foreground font-semibold">Receiver</p>
            <p className="text-sm font-semibold">{parcel.receiver.name}</p>
            <p className="text-xs text-muted-foreground">{parcel.receiver.phone}</p>
          </div>
        </div>
      </Card>

      {/* Collection Code */}
      {(parcel.status === "arrived" || isUncollected) && parcel.collectionCode && (
        <Card className="p-6 text-center bg-green-50 dark:bg-green-900/10 border-green-300 dark:border-green-600">
          <Lock className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <p className="text-sm text-green-600 font-medium">Collection Code</p>
          <p className="text-4xl font-bold text-green-600 tracking-[0.3em] mt-1">
            {parcel.collectionCode}
          </p>
          <p className="text-xs text-green-600/80 mt-2">
            Share this code with the receiver for parcel collection
          </p>
        </Card>
      )}

      {/* Cancel Button */}
      {canCancel && (
        <Button
          variant="outline"
          className="w-full border-destructive text-destructive hover:bg-destructive/10 cursor-pointer"
          onClick={() => {
            if (confirm("Are you sure you want to cancel this dispatch? A refund will be processed.")) {
              cancelMutation.mutate(parcel._id);
            }
          }}
          disabled={cancelMutation.isPending}
        >
          {cancelMutation.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : null}
          Cancel Dispatch
        </Button>
      )}
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-sm text-muted-foreground w-24">{label}</span>
      <span className="text-sm font-medium flex-1">{value}</span>
    </div>
  );
}
