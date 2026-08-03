"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Loader2, Plus } from "lucide-react";

const VEHICLE_TYPES = ["compact", "sedan", "suv", "mpv", "sienna"] as const;

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-500/10 text-emerald-600",
  booked: "bg-blue-500/10 text-blue-600",
  cancelled: "bg-red-500/10 text-red-600",
  expired: "bg-muted text-muted-foreground",
};

export default function ChartersPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    originState: "",
    originCity: "",
    destinationState: "",
    destinationCity: "",
    travelDate: "",
    passengerCount: "4",
    vehicleTypePreference: "",
    notes: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["charter-requests"],
    queryFn: () => api.get<any[]>("/charters/requests"),
  });
  const requests: any[] = data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: () =>
      api.post("/charters/requests", {
        originState: form.originState,
        originCity: form.originCity || undefined,
        destinationState: form.destinationState,
        destinationCity: form.destinationCity || undefined,
        travelDate: form.travelDate,
        passengerCount: Number(form.passengerCount),
        vehicleTypePreference: form.vehicleTypePreference || undefined,
        notes: form.notes || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["charter-requests"] });
      setShowForm(false);
    },
  });

  const isValid =
    form.originState.trim() &&
    form.destinationState.trim() &&
    form.travelDate &&
    Number(form.passengerCount) >= 1;

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Charter Requests</h1>
          <p className="text-sm text-muted-foreground">
            Ask carpool hosts to take your group on a full-vehicle trip
          </p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} className="cursor-pointer">
          <Plus className="w-4 h-4 mr-1" /> New Request
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>From (state)</Label>
              <Input value={form.originState} onChange={(e) => setForm((p) => ({ ...p, originState: e.target.value }))} placeholder="Kano" />
            </div>
            <div className="space-y-2">
              <Label>To (state)</Label>
              <Input value={form.destinationState} onChange={(e) => setForm((p) => ({ ...p, destinationState: e.target.value }))} placeholder="FCT" />
            </div>
            <div className="space-y-2">
              <Label>Travel date</Label>
              <Input type="date" value={form.travelDate} onChange={(e) => setForm((p) => ({ ...p, travelDate: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Travellers</Label>
              <Input type="number" min={1} value={form.passengerCount} onChange={(e) => setForm((p) => ({ ...p, passengerCount: e.target.value }))} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Vehicle preference (optional)</Label>
            <div className="flex flex-wrap gap-2">
              {VEHICLE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, vehicleTypePreference: p.vehicleTypePreference === type ? "" : type }))}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize cursor-pointer ${form.vehicleTypePreference === type ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Input value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} placeholder="e.g. Early departure preferred" />
          </div>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!isValid || createMutation.isPending}
            className="w-full cursor-pointer"
          >
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish Request"}
          </Button>
        </Card>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : requests.length === 0 && !showForm ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          You haven't requested a charter yet.
        </Card>
      ) : (
        requests.map((request) => (
          <Card
            key={request._id}
            className="p-5 cursor-pointer hover:border-primary/30 transition-all"
            onClick={() => router.push(`/app/charters/${request._id}`)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold flex items-center gap-2">
                  {request.origin?.state}
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  {request.destination?.state}
                </p>
                <p className="text-sm text-muted-foreground">
                  {new Date(request.travelDate).toLocaleDateString("en-NG", { weekday: "short", month: "long", day: "numeric" })}
                  {" · "}{request.passengerCount} traveller{request.passengerCount > 1 ? "s" : ""}
                </p>
              </div>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full capitalize ${STATUS_STYLES[request.status] ?? "bg-muted"}`}>
                {request.status}
              </span>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
