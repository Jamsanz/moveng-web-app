"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { TIER_CONFIG } from "@/lib/constants";
import {
  Star, TrendingUp, Gift, Crown, ArrowUpRight,
  ArrowDownLeft, Loader2, Clock, Zap,
} from "lucide-react";

interface PointsTransaction {
  _id: string;
  type: "earned" | "redeemed" | "bonus" | "expired";
  points: number;
  description: string;
  createdAt: string;
}

const txTypeConfig: Record<string, { icon: typeof Star; color: string; bg: string; sign: string }> = {
  earned: { icon: ArrowDownLeft, color: "text-primary", bg: "bg-primary/10", sign: "+" },
  bonus: { icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10", sign: "+" },
  redeemed: { icon: ArrowUpRight, color: "text-blue-500", bg: "bg-blue-500/10", sign: "-" },
  expired: { icon: Clock, color: "text-destructive", bg: "bg-destructive/10", sign: "-" },
};

export default function LoyaltyPage() {
  const { user } = useAuth();
  const points = user?.loyaltyPoints?.balance || 0;
  const tier = user?.loyaltyPoints?.tier || "bronze";
  const lifetime = user?.loyaltyPoints?.lifetimeEarned || 0;
  const tierInfo = TIER_CONFIG[tier as keyof typeof TIER_CONFIG] || TIER_CONFIG.bronze;

  const tiers = Object.entries(TIER_CONFIG);
  const currentTierIdx = tiers.findIndex(([k]) => k === tier);
  const nextTier = tiers[currentTierIdx + 1];
  const progress = nextTier ? Math.min(100, (lifetime / nextTier[1].threshold) * 100) : 100;

  const { data: historyData, isLoading } = useQuery({
    queryKey: ["loyalty-history"],
    queryFn: () => api.get<PointsTransaction[]>("/loyalty/history"),
  });

  const transactions = historyData?.data || [];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Star className="w-6 h-6 text-yellow-500" />
          BusPadi Miles
        </h1>
        <p className="text-muted-foreground">Earn miles with every trip, redeem for discounts</p>
      </div>

      {/* Balance card */}
      <Card className="overflow-hidden">
        <div
          className="p-6 text-white relative overflow-hidden"
          style={{ background: `linear-gradient(135deg, ${tierInfo.color}, ${tierInfo.color}99)` }}
        >
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5" />
                <Badge className="bg-white/20 text-white border-white/30 text-xs">
                  {tierInfo.label} Tier
                </Badge>
              </div>
              <TrendingUp className="w-5 h-5 opacity-70" />
            </div>
            <p className="text-4xl font-extrabold">{points.toLocaleString()}</p>
            <p className="text-sm opacity-80 mt-1">
              Available Miles · Worth ₦{(points * 0.5).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Tier progress */}
        <div className="p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Tier Progress</span>
            <span className="font-semibold">
              {nextTier
                ? `${lifetime.toLocaleString()} / ${nextTier[1].threshold.toLocaleString()} pts`
                : "Max tier reached! 🎉"}
            </span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, backgroundColor: tierInfo.color }}
            />
          </div>
          {nextTier && (
            <p className="text-xs text-muted-foreground mt-2">
              {(nextTier[1].threshold - lifetime).toLocaleString()} more points to reach{" "}
              <span className="font-semibold" style={{ color: nextTier[1].color }}>
                {nextTier[1].label}
              </span>
            </p>
          )}
        </div>
      </Card>

      {/* All tiers */}
      <div className="grid grid-cols-4 gap-3">
        {tiers.map(([key, info], i) => {
          const isActive = key === tier;
          const isAchieved = i <= currentTierIdx;
          return (
            <Card
              key={key}
              className={`p-3 text-center transition-all ${
                isActive
                  ? "border-2 shadow-md"
                  : isAchieved
                  ? "border-primary/20"
                  : "opacity-50"
              }`}
              style={isActive ? { borderColor: info.color } : undefined}
            >
              <div
                className="w-8 h-8 rounded-full mx-auto mb-1.5 flex items-center justify-center"
                style={{ backgroundColor: `${info.color}20` }}
              >
                <Crown className="w-4 h-4" style={{ color: info.color }} />
              </div>
              <p className="text-xs font-semibold">{info.label}</p>
              <p className="text-[10px] text-muted-foreground">{info.threshold.toLocaleString()} pts</p>
            </Card>
          );
        })}
      </div>

      {/* How to earn */}
      <Card className="p-5">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Gift className="w-4 h-4 text-primary" />
          How to Earn Miles
        </h3>
        <div className="space-y-3">
          {[
            { action: "Book a trip", points: "10 pts/₦1,000 spent", icon: "🚌" },
            { action: "Complete a trip", points: "50 bonus pts", icon: "✅" },
            { action: "Send a parcel", points: "5 pts/₦500 spent", icon: "📦" },
            { action: "Refer a friend", points: "200 bonus pts", icon: "🤝" },
            { action: "Write a review", points: "25 bonus pts", icon: "⭐" },
          ].map((item) => (
            <div key={item.action} className="flex items-center gap-3 text-sm">
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1">{item.action}</span>
              <Badge variant="outline" className="text-xs text-primary">
                {item.points}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Points history */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-muted-foreground" />
          Points History
        </h3>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Star className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No points activity yet</p>
            <p className="text-xs mt-1">Book a trip to start earning!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => {
              const config = txTypeConfig[tx.type] || txTypeConfig.earned;
              return (
                <Card key={tx._id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${config.bg}`}>
                        <config.icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(tx.createdAt).toLocaleDateString("en-NG", {
                            month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <p className={`font-bold ${config.color}`}>
                      {config.sign}{tx.points.toLocaleString()} pts
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
