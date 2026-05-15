"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { SupportTicket } from "@/types";
import {
  ArrowLeft, Loader2, Send, User, Shield,
  Clock, CheckCircle2,
} from "lucide-react";

const statusConfig: Record<string, { color: string; label: string }> = {
  open: { color: "bg-blue-500/10 text-blue-500", label: "Open" },
  in_progress: { color: "bg-yellow-500/10 text-yellow-600", label: "In Progress" },
  resolved: { color: "bg-primary/10 text-primary", label: "Resolved" },
  closed: { color: "bg-muted text-muted-foreground", label: "Closed" },
};

export default function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["ticket", id],
    queryFn: () => api.get<SupportTicket>(`/support/tickets/${id}`),
  });

  const replyMutation = useMutation({
    mutationFn: (msg: string) =>
      api.post(`/support/tickets/${id}/reply`, { message: msg }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket", id] });
      setMessage("");
    },
  });

  const ticket = data?.data;

  const handleSend = () => {
    if (!message.trim()) return;
    replyMutation.mutate(message.trim());
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <p className="font-semibold">Ticket not found</p>
        <Button variant="outline" onClick={() => router.back()} className="cursor-pointer">
          Go Back
        </Button>
      </div>
    );
  }

  const isClosed = ticket.status === "closed" || ticket.status === "resolved";

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <Badge className={`text-[10px] ${statusConfig[ticket.status]?.color || ""}`}>
              {statusConfig[ticket.status]?.label || ticket.status}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-mono">
              {ticket.ticketRef}
            </span>
          </div>
          <h1 className="text-lg font-bold truncate">{ticket.subject}</h1>
        </div>
      </div>

      {/* Ticket info */}
      <Card className="p-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>
              Created{" "}
              {new Date(ticket.createdAt).toLocaleDateString("en-NG", {
                month: "short", day: "numeric", year: "numeric",
              })}
            </span>
          </div>
          <span>·</span>
          <span className="capitalize">{ticket.category}</span>
        </div>
        <p className="text-sm mt-2">{ticket.description}</p>
      </Card>

      {/* Messages */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Conversation ({ticket.messages?.length || 0})
        </h3>

        {(ticket.messages || []).length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p className="text-sm">No replies yet. Our team will respond shortly.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {ticket.messages.map((msg, i) => {
              const isUser = msg.senderRole === "user";
              return (
                <div
                  key={i}
                  className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isUser ? "bg-primary/10" : "bg-blue-500/10"
                    }`}
                  >
                    {isUser ? (
                      <User className="w-4 h-4 text-primary" />
                    ) : (
                      <Shield className="w-4 h-4 text-blue-500" />
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] ${isUser ? "text-right" : ""}`}
                  >
                    <div
                      className={`inline-block rounded-2xl px-4 py-2.5 text-sm ${
                        isUser
                          ? "bg-primary text-primary-foreground rounded-tr-md"
                          : "bg-muted rounded-tl-md"
                      }`}
                    >
                      {msg.message}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {isUser ? "You" : "Support"} ·{" "}
                      {new Date(msg.createdAt).toLocaleTimeString("en-NG", {
                        hour: "2-digit", minute: "2-digit", hour12: true,
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reply input */}
      {!isClosed ? (
        <div className="sticky bottom-16 lg:bottom-0 bg-background pt-3 border-t border-border -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="h-11"
              disabled={replyMutation.isPending}
            />
            <Button
              onClick={handleSend}
              size="icon"
              className="h-11 w-11 shrink-0 cursor-pointer"
              disabled={!message.trim() || replyMutation.isPending}
            >
              {replyMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-muted text-muted-foreground">
          <CheckCircle2 className="w-4 h-4" />
          <p className="text-sm">This ticket has been {ticket.status}.</p>
        </div>
      )}
    </div>
  );
}
