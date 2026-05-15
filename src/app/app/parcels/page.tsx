"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Package, ArrowRight, Loader2, Search, Bus, FileText,
  User, Hash,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Parcel } from "@/types";

const STATUS_CONFIG: Record<string, { color: string; bg: string }> = {
  registered: { color: "text-gray-500", bg: "bg-gray-100 dark:bg-gray-800" },
  checked_in: { color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/30" },
  loaded: { color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/30" },
  in_transit: { color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-900/30" },
  arrived: { color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
  collected: { color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/30" },
  uncollected: { color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-900/30" },
  returned: { color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/30" },
};

export default function ParcelsPage() {
  const router = useRouter();
  const [trackingCode, setTrackingCode] = useState("");

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["my-parcels"],
    queryFn: ({ pageParam }) =>
      api.get<Parcel[]>("/parcels/my", { page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.meta;
      if (meta?.hasNextPage) return (meta.page ?? 0) + 1;
      return undefined;
    },
  });

  const parcels: Parcel[] = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap((page) => page.data ?? []);
  }, [data]);

  const handleTrack = () => {
    if (!trackingCode.trim()) return;
    router.push(`/app/parcels/track/${trackingCode.trim().toUpperCase()}`);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header with tracking + send */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        {/* Tracking input */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Enter tracking code"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleTrack()}
              className="pl-10 h-11"
            />
          </div>
          <Button
            onClick={handleTrack}
            disabled={!trackingCode.trim()}
            className="h-11 px-5 cursor-pointer bg-orange-500 hover:bg-orange-600"
          >
            Track
          </Button>
        </div>

        <Link href="/app/parcels/send" className="block">
          <Button className="w-full h-11 cursor-pointer gap-2 bg-orange-500 hover:bg-orange-600 font-semibold">
            <Package className="w-4 h-4" />
            Send a Parcel
          </Button>
        </Link>
      </div>

      {/* Parcels list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      ) : parcels.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <span className="text-5xl">📦</span>
          <p className="font-semibold text-lg">No parcels yet</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            Send a parcel or track one using a tracking code
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {parcels.length} parcel{parcels.length !== 1 ? "s" : ""}
          </p>
          {parcels.map((parcel) => {
            const status = STATUS_CONFIG[parcel.status] ?? STATUS_CONFIG.registered;
            const route = typeof parcel.trip === "object" ? parcel.trip?.route : undefined;

            return (
              <Link key={parcel._id} href={`/app/parcels/track/${parcel.trackingCode}`}>
                <Card className="p-4 hover:border-orange-500/30 hover:shadow-md transition-all cursor-pointer mb-3">
                  <div className="space-y-3">
                    {/* Tracking code + status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Hash className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm font-semibold font-mono">{parcel.trackingCode}</span>
                      </div>
                      <Badge className={`text-[10px] ${status.bg} ${status.color} border-0`}>
                        {parcel.status.replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>

                    {/* Route */}
                    {route && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Bus className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">
                          {route.origin?.city} → {route.destination?.city}
                        </span>
                        {typeof parcel.trip === "object" && parcel.trip?.departureTime && (
                          <span className="ml-auto text-xs shrink-0">
                            {new Date(parcel.trip.departureTime).toLocaleDateString("en-NG", {
                              month: "short", day: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{parcel.description}</span>
                    </div>

                    {/* Receiver + Price */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="w-3.5 h-3.5 shrink-0" />
                        <span>To: {parcel.receiver.name}</span>
                      </div>
                      <span className="text-sm font-bold text-orange-500">
                        ₦{parcel.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}

          {hasNextPage && (
            <Button
              variant="outline"
              className="w-full cursor-pointer"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Load more"
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
