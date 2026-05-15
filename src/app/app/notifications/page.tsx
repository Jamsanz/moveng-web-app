"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Notification } from "@/types";
import {
  Bell, Loader2, CheckCheck, Ticket, Package,
  Wallet, Star, AlertCircle, Info, Gift,
} from "lucide-react";

const notifTypeConfig: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
  booking: { icon: Ticket, color: "text-primary", bg: "bg-primary/10" },
  parcel: { icon: Package, color: "text-orange-500", bg: "bg-orange-500/10" },
  payment: { icon: Wallet, color: "text-blue-500", bg: "bg-blue-500/10" },
  loyalty: { icon: Star, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  promo: { icon: Gift, color: "text-purple-500", bg: "bg-purple-500/10" },
  system: { icon: Info, color: "text-muted-foreground", bg: "bg-muted" },
  alert: { icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10" },
};

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get<Notification[]>("/notifications"),
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.patch("/notifications/read-all"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markOneMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const notifications = data?.data || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
          </h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="cursor-pointer gap-1 text-primary"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <Bell className="w-12 h-12 text-muted-foreground" />
          <p className="font-semibold">No notifications</p>
          <p className="text-sm text-muted-foreground">
            You&apos;re all caught up! New notifications will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const config = notifTypeConfig[notif.type] || notifTypeConfig.system;
            return (
              <Card
                key={notif._id}
                className={`p-4 cursor-pointer transition-all hover:border-primary/20 ${
                  !notif.isRead ? "bg-primary/[0.02] border-primary/10" : ""
                }`}
                onClick={() => {
                  if (!notif.isRead) markOneMutation.mutate(notif._id);
                }}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.bg}`}>
                    <config.icon className={`w-4 h-4 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm ${!notif.isRead ? "font-semibold" : "font-medium"}`}>
                        {notif.title}
                      </p>
                      {!notif.isRead && (
                        <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                      {notif.body}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {new Date(notif.createdAt).toLocaleDateString("en-NG", {
                        month: "short", day: "numeric",
                        hour: "2-digit", minute: "2-digit", hour12: true,
                      })}
                    </p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
