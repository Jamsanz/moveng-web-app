"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Loader2, Star } from "lucide-react";

export default function CharterRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["charter-request", id],
    queryFn: () => api.get<any>(`/charters/requests/${id}`),
  });
  const request: any = data?.data;
  const offers: any[] = (request?.offers ?? []).filter((o: any) => o.status === "pending");

  const acceptMutation = useMutation({
    mutationFn: (offerId: string) =>
      api.post<{ tripId: string; charterPrice: number }>(
        `/charters/requests/${id}/offers/${offerId}/accept`,
      ),
    onSuccess: (response) => {
      const payload = response.data;
      queryClient.invalidateQueries({ queryKey: ["charter-request", id] });
      router.push(
        `/app/trips/${payload.tripId}/passengers?mode=charter&charterPrice=${payload.charterPrice}`,
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.delete(`/charters/requests/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charter-requests"] });
      router.push("/app/charters");
    },
  });

  if (isLoading || !request) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const isOpen = request.status === "open";

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-3xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            {request.origin?.state}
            <ArrowRight className="w-4 h-4 text-muted-foreground" />
            {request.destination?.state}
          </h1>
          <p className="text-sm text-muted-foreground">
            {new Date(request.travelDate).toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric" })}
            {" · "}{request.passengerCount} traveller{request.passengerCount > 1 ? "s" : ""}
            {" · "}<span className="capitalize">{request.status}</span>
          </p>
        </div>
      </div>

      <h2 className="font-bold">Offers ({offers.length})</h2>

      {offers.length === 0 && (
        <Card className="p-6 text-sm text-muted-foreground">
          No offers yet — hosts in {request.origin?.state} have been notified.
        </Card>
      )}

      {offers.map((offer) => {
        const vehicle = offer.carpoolVehicleId;
        const host = offer.hostId;
        return (
          <Card key={offer._id} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">
                  {host?.profile?.firstName
                    ? `${host.profile.firstName} ${host.profile.lastName ?? ""}`.trim()
                    : "Carpool host"}
                  {offer.hostRating?.average ? (
                    <span className="ml-2 text-xs text-amber-600 inline-flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {offer.hostRating.average.toFixed(1)}
                    </span>
                  ) : null}
                </p>
                <p className="text-sm text-muted-foreground">
                  {[vehicle?.make, vehicle?.model, vehicle?.color].filter(Boolean).join(" · ") || "Vehicle"}
                  {vehicle?.totalSeats ? ` · ${vehicle.totalSeats} seats` : ""}
                </p>
                <p className="text-sm text-muted-foreground">
                  Departs {new Date(offer.proposedDepartureTime).toLocaleString("en-NG", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                </p>
                {offer.note && <p className="text-xs text-muted-foreground mt-1">{offer.note}</p>}
              </div>
              <p className="text-2xl font-extrabold text-primary">
                ₦{offer.price?.amount?.toLocaleString()}
              </p>
            </div>
            {isOpen && (
              <Button
                onClick={() => acceptMutation.mutate(offer._id)}
                disabled={acceptMutation.isPending}
                className="w-full cursor-pointer"
              >
                {acceptMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Accept & Pay"}
              </Button>
            )}
          </Card>
        );
      })}

      {isOpen && (
        <Button
          variant="ghost"
          className="w-full text-destructive cursor-pointer"
          onClick={() => cancelMutation.mutate()}
          disabled={cancelMutation.isPending}
        >
          Cancel Request
        </Button>
      )}
    </div>
  );
}
