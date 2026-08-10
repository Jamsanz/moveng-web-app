"use client";

import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { flattenBookingPages, getNextBookingsPageParam, type BookingsPage } from "@/lib/bookings";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Booking, Trip } from "@/types";
import {
  Ticket, ArrowRight, Clock, MapPin, Loader2, Bus,
  QrCode, CalendarDays,
} from "lucide-react";
import Link from "next/link";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600",
  confirmed: "bg-primary/10 text-primary",
  checked_in: "bg-blue-500/10 text-blue-500",
  completed: "bg-green-600/10 text-green-600",
  cancelled: "bg-destructive/10 text-destructive",
  no_show: "bg-orange-500/10 text-orange-500",
  rebooked: "bg-purple-500/10 text-purple-500",
};

type Tab = "upcoming" | "completed" | "cancelled";

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("upcoming");

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["bookings"],
    queryFn: ({ pageParam }) =>
      api.get<Booking[]>("/bookings", { page: pageParam, limit: 20 }).then((res) => ({
        data: Array.isArray(res.data) ? res.data : [],
        meta: res.meta,
      }) satisfies BookingsPage),
    initialPageParam: 1,
    getNextPageParam: getNextBookingsPageParam,
  });

  const allBookings = flattenBookingPages(data?.pages);

  const bookings = allBookings.filter((b) => {
    switch (activeTab) {
      case "upcoming":
        return ["pending", "confirmed"].includes(b.status);
      case "completed":
        return b.status === "completed";
      case "cancelled":
        return ["cancelled", "no_show", "rebooked"].includes(b.status);
    }
  });

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div>
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-muted-foreground">Manage your trips and tickets</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-muted rounded-xl p-1">
        {[
          { value: "upcoming" as Tab, label: "Upcoming" },
          { value: "completed" as Tab, label: "Completed" },
          { value: "cancelled" as Tab, label: "Cancelled" },
        ].map((tab) => {
          const count = allBookings.filter((booking) => {
            if (tab.value === "upcoming") return ["pending", "confirmed", "checked_in"].includes(booking.status);
            if (tab.value === "completed") return booking.status === "completed";
            return ["cancelled", "no_show", "rebooked"].includes(booking.status);
          }).length;

          return (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${activeTab === tab.value
              ? "bg-card text-foreground shadow-sm dark:bg-[#334155] dark:text-white"
              : "text-muted-foreground hover:text-foreground"
              }`}
          >
            {tab.label}{count > 0 ? ` (${count})` : ""}
          </button>
        )})}
      </div>

      {/* Bookings list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <Ticket className="w-12 h-12 text-muted-foreground" />
          <p className="font-semibold">No {activeTab} bookings</p>
          <p className="text-sm text-muted-foreground max-w-sm">
            {activeTab === "upcoming"
              ? "You don't have any upcoming trips. Search for a trip to get started!"
              : activeTab === "completed"
                ? "Your completed trips will appear here."
                : "No cancelled bookings."}
          </p>
          {activeTab === "upcoming" && (
            <Link href="/app">
              <Button className="cursor-pointer gap-2">
                <Bus className="w-4 h-4" />
                Search Trips
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {bookings?.map((booking) => {
            const trip = booking.trip as Trip;
            return (
              <Link key={booking._id} href={`/app/bookings/${booking._id}/confirmation`}>
                <Card className="p-5 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Route */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={`text-[10px] ${statusColors[booking.status] || ""}`}>
                          {booking.status.replace("_", " ")}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {booking.bookingRef}
                        </span>
                      </div>
                      {trip && typeof trip === "object" ? (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-bold">{trip.route?.origin?.state ?? trip.carpoolRoute?.origin.state}</span>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <span className="font-bold">{trip.route?.destination?.state ?? trip.carpoolRoute?.destination.state}</span>
                        </div>
                      ) : (
                        <p className="font-bold mt-2">Trip details</p>
                      )}
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        {trip && typeof trip === "object" && (
                          <>
                            <span className="flex items-center gap-1">
                              <CalendarDays className="w-3.5 h-3.5" />
                              {new Date(trip.departureTime).toLocaleDateString("en-NG", {
                                month: "short", day: "numeric",
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date(trip.departureTime).toLocaleTimeString("en-NG", {
                                hour: "2-digit", minute: "2-digit", hour12: true,
                              })}
                            </span>
                          </>
                        )}
                        <span>{booking.passengers.length} passenger{booking.passengers.length > 1 ? "s" : ""}</span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                      <p className="text-lg font-extrabold text-primary">
                        ₦{booking.totalAmount.toLocaleString()}
                      </p>
                      {booking.status === "confirmed" && (
                        <div className="flex items-center gap-1 text-primary">
                          <QrCode className="w-4 h-4" />
                          <span className="text-xs font-semibold">View Ticket</span>
                        </div>
                      )}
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
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Loading more...
                </>
              ) : (
                "Load more bookings"
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
