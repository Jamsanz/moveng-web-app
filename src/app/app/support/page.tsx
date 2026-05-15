"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SupportTicket } from "@/types";
import {
  HelpCircle, Plus, Loader2, MessageSquare, Clock,
  CheckCircle2, AlertCircle, ArrowRight, ChevronRight,
  X,
} from "lucide-react";
import Link from "next/link";

const statusConfig: Record<string, { color: string; label: string }> = {
  open: { color: "bg-blue-500/10 text-blue-500", label: "Open" },
  in_progress: { color: "bg-yellow-500/10 text-yellow-600", label: "In Progress" },
  resolved: { color: "bg-primary/10 text-primary", label: "Resolved" },
  closed: { color: "bg-muted text-muted-foreground", label: "Closed" },
};

const categoryOptions = [
  { value: "booking", label: "Booking Issue", icon: "🎫" },
  { value: "payment", label: "Payment Problem", icon: "💳" },
  { value: "parcel", label: "Parcel Issue", icon: "📦" },
  { value: "agency", label: "Agency Complaint", icon: "🏢" },
  { value: "technical", label: "Technical Bug", icon: "🐛" },
  { value: "other", label: "Other", icon: "💬" },
];

export default function SupportPage() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    category: "",
    subject: "",
    description: "",
  });
  const [createSuccess, setCreateSuccess] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["support-tickets"],
    queryFn: () => api.get<SupportTicket[]>("/support/tickets"),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      api.post("/support/tickets", {
        category: createForm.category,
        subject: createForm.subject,
        description: createForm.description,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      setCreateSuccess(true);
      setCreateForm({ category: "", subject: "", description: "" });
      setTimeout(() => {
        setCreateSuccess(false);
        setShowCreate(false);
      }, 2000);
    },
  });

  const tickets = data?.data || [];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HelpCircle className="w-6 h-6" />
            Support
          </h1>
          <p className="text-muted-foreground">Get help with your account</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2 cursor-pointer">
          <Plus className="w-4 h-4" />
          New Ticket
        </Button>
      </div>

      {/* Create ticket modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs" />
          <Card className="relative z-10 w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            {createSuccess ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-primary mx-auto" />
                <h3 className="text-lg font-bold">Ticket Created!</h3>
                <p className="text-sm text-muted-foreground">
                  Our team will respond shortly.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">Create Support Ticket</h3>
                  <button onClick={() => setShowCreate(false)} className="p-1 hover:bg-muted rounded-lg cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Category */}
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {categoryOptions.map((cat) => (
                        <button
                          key={cat.value}
                          onClick={() => setCreateForm({ ...createForm, category: cat.value })}
                          className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                            createForm.category === cat.value
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/20"
                          }`}
                        >
                          <span className="text-xl">{cat.icon}</span>
                          <span className="text-[10px] font-semibold">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="space-y-2">
                    <Label htmlFor="ticket-subject">Subject</Label>
                    <Input
                      id="ticket-subject"
                      placeholder="Brief description of your issue"
                      value={createForm.subject}
                      onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                      className="h-11"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="ticket-desc">Description</Label>
                    <textarea
                      id="ticket-desc"
                      placeholder="Describe your issue in detail..."
                      value={createForm.description}
                      onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                      className="w-full min-h-[120px] px-4 py-3 rounded-lg border border-input bg-background text-sm resize-none focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>

                  <Button
                    onClick={() => createMutation.mutate()}
                    size="lg"
                    className="w-full h-12 font-semibold cursor-pointer"
                    disabled={
                      !createForm.category ||
                      !createForm.subject.trim() ||
                      !createForm.description.trim() ||
                      createMutation.isPending
                    }
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Ticket"
                    )}
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Tickets list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <MessageSquare className="w-12 h-12 text-muted-foreground" />
          <p className="font-semibold">No support tickets</p>
          <p className="text-sm text-muted-foreground">
            Need help? Create a support ticket and our team will assist you.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link key={ticket._id} href={`/app/support/${ticket._id}`}>
              <Card className="p-4 hover:border-primary/20 transition-all cursor-pointer mb-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge className={`text-[10px] ${statusConfig[ticket.status]?.color || ""}`}>
                        {statusConfig[ticket.status]?.label || ticket.status}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {ticket.ticketRef}
                      </span>
                    </div>
                    <p className="text-sm font-semibold truncate">{ticket.subject}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize">{ticket.category}</span>
                      <span>·</span>
                      <span>
                        {new Date(ticket.createdAt).toLocaleDateString("en-NG", {
                          month: "short", day: "numeric",
                        })}
                      </span>
                      {ticket.messages?.length > 0 && (
                        <>
                          <span>·</span>
                          <span>{ticket.messages.length} message{ticket.messages.length > 1 ? "s" : ""}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
