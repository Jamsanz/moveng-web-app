"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Navbar } from "@/components/landing/navbar";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Parcel, Trip } from "@/types";
import {
  Package, MapPin, ArrowRight, Clock, User, Phone,
  Loader2, AlertCircle, CheckCircle2, Truck, ArrowLeft,
  Copy, Check,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const statusConfig: Record<string, { label: string; icon: typeof Package; color: string; bg: string }> = {
  registered: { label: "Registered", icon: Package, color: "text-blue-500", bg: "bg-blue-500" },
  checked_in: { label: "Checked In", icon: CheckCircle2, color: "text-purple-500", bg: "bg-purple-500" },
  in_transit: { label: "In Transit", icon: Truck, color: "text-orange-500", bg: "bg-orange-500" },
  arrived: { label: "Arrived", icon: MapPin, color: "text-primary", bg: "bg-primary" },
  collected: { label: "Collected", icon: CheckCircle2, color: "text-green-600", bg: "bg-green-600" },
  uncollected: { label: "Uncollected", icon: AlertCircle, color: "text-yellow-600", bg: "bg-yellow-600" },
  returned: { label: "Returned", icon: ArrowLeft, color: "text-destructive", bg: "bg-destructive" },
};

const statusOrder = ["registered", "checked_in", "in_transit", "arrived", "collected"];

export default function TrackingDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["parcel-tracking", code],
    queryFn: () => api.get<Parcel>(`/parcels/track/${code}`),
  });

  const parcel = data?.data;
  const trip = parcel?.trip as Trip | undefined;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentStatusIndex = statusOrder.indexOf(parcel?.status || "");

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
            <p className="text-sm text-muted-foreground">Tracking parcel...</p>
          </div>
        ) : error || !parcel ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <AlertCircle className="w-12 h-12 text-destructive" />
            <h1 className="text-xl font-bold">Parcel Not Found</h1>
            <p className="text-sm text-muted-foreground max-w-sm">
              No parcel found with tracking code <span className="font-mono font-bold">{code}</span>.
              Please double-check the code and try again.
            </p>
            <Link href="/parcels/track">
              <Button variant="outline" className="cursor-pointer gap-2 mt-2">
                <ArrowLeft className="w-4 h-4" />
                Try Again
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Tracking header */}
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-orange-400 p-6 text-white">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs uppercase tracking-wider opacity-80">Tracking Code</p>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/20 text-xs font-medium hover:bg-white/30 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-2xl font-bold tracking-wider font-mono">{parcel.trackingCode}</p>
                <div className="mt-3">
                  <Badge className={`${statusConfig[parcel.status]?.bg || "bg-muted"} text-white border-white/30`}>
                    {statusConfig[parcel.status]?.label || parcel.status}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Status timeline */}
            <Card className="p-6">
              <h2 className="font-semibold mb-6">Tracking Timeline</h2>
              <div className="space-y-0">
                {statusOrder.map((status, i) => {
                  const config = statusConfig[status];
                  const isCompleted = i <= currentStatusIndex;
                  const isCurrent = i === currentStatusIndex;
                  const historyEntry = parcel.statusHistory?.find((h) => h.status === status);

                  return (
                    <div key={status} className="flex gap-4">
                      {/* Vertical line + dot */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${isCompleted
                              ? `${config.bg} border-transparent`
                              : "border-border bg-card"
                            } ${isCurrent ? "ring-4 ring-orange-500/20 scale-110" : ""}`}
                        >
                          <config.icon className={`w-4 h-4 ${isCompleted ? "text-white" : "text-muted-foreground"}`} />
                        </div>
                        {i < statusOrder.length - 1 && (
                          <div
                            className={`w-0.5 h-12 ${i < currentStatusIndex ? config.bg : "bg-border"
                              }`}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className="pb-8">
                        <p className={`font-semibold text-sm ${isCurrent ? "text-orange-500" : isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                          {config.label}
                          {isCurrent && (
                            <span className="ml-2 text-[10px] bg-orange-500/10 text-orange-500 px-2 py-0.5 rounded-full">
                              Current
                            </span>
                          )}
                        </p>
                        {historyEntry && (
                          <div className="mt-1">
                            <p className="text-xs text-muted-foreground">
                              {new Date(historyEntry.timestamp).toLocaleString("en-NG", {
                                month: "short", day: "numeric",
                                hour: "2-digit", minute: "2-digit", hour12: true,
                              })}
                            </p>
                            {historyEntry.note && (
                              <p className="text-xs text-muted-foreground mt-0.5">{historyEntry.note}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Parcel details */}
            <Card className="p-6">
              <h2 className="font-semibold mb-4">Parcel Details</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="text-sm font-semibold capitalize">{parcel.category}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3">
                  <p className="text-xs text-muted-foreground">Weight</p>
                  <p className="text-sm font-semibold">{parcel.weight} kg</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3 col-span-2">
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="text-sm font-semibold">{parcel.description}</p>
                </div>
              </div>
            </Card>

            {/* Route + Recipient */}
            <div className="grid sm:grid-cols-2 gap-4">
              {trip && typeof trip === "object" && (
                <Card className="p-5">
                  <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    Route
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-semibold">{trip.route?.origin?.state}</span>
                      <ArrowRight className="w-3 h-3 text-muted-foreground" />
                      <span className="font-semibold">{trip.route?.destination?.state}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {new Date(trip.departureTime).toLocaleDateString("en-NG", {
                          weekday: "short", month: "short", day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="p-5">
                <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                  <User className="w-4 h-4 text-orange-500" />
                  Recipient
                </h3>
                <div className="space-y-2">
                  <p className="text-sm font-semibold">{parcel.receiver.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{parcel.receiver.phone}</span>
                  </div>
                </div>
              </Card>
            </div>

            <div className="text-center">
              <Link href="/parcels/track">
                <Button variant="outline" className="cursor-pointer gap-2">
                  <Package className="w-4 h-4" />
                  Track Another Parcel
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
