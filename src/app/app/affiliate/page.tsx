"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Award, Copy, Check, Loader2, TrendingUp,
  Users, Wallet, ArrowRight, Star, CheckCircle2,
  ArrowDownLeft, Clock,
} from "lucide-react";

interface AffiliateData {
  _id: string;
  code: string;
  totalReferrals: number;
  totalEarnings: number;
  availableBalance?: number;
  totalBookings: number;
  status: "active" | "pending" | "inactive";
}

interface Earning {
  _id: string;
  amount: number;
  booking: string;
  description: string;
  createdAt: string;
}

export default function AffiliatePage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const { data: affiliateData, isLoading } = useQuery({
    queryKey: ["affiliate-me"],
    queryFn: () => api.get<AffiliateData>("/affiliates/me"),
  });

  const { data: earningsData } = useQuery({
    queryKey: ["affiliate-earnings"],
    queryFn: () => api.get<Earning[]>("/affiliates/earnings"),
    enabled: !!affiliateData?.data,
  });

  const applyMutation = useMutation({
    mutationFn: () => api.post("/affiliates/apply"),
  });

  const queryClient = useQueryClient();
  const [actionMsg, setActionMsg] = useState("");

  const withdrawMutation = useMutation({
    mutationFn: (amount: number) => api.post("/affiliates/withdraw", { amount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliate-me"] });
      setActionMsg("Withdrawal initiated — your earnings are on the way to your bank account.");
      setTimeout(() => setActionMsg(""), 5000);
    },
    onError: (err: any) => {
      setActionMsg(err?.response?.data?.message || "Withdrawal failed");
      setTimeout(() => setActionMsg(""), 5000);
    },
  });

  const transferMutation = useMutation({
    mutationFn: (amount: number) => api.post("/affiliates/transfer-to-wallet", { amount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["affiliate-me"] });
      setActionMsg("Earnings moved to your wallet.");
      setTimeout(() => setActionMsg(""), 5000);
    },
    onError: (err: any) => {
      setActionMsg(err?.response?.data?.message || "Transfer failed");
      setTimeout(() => setActionMsg(""), 5000);
    },
  });

  const affiliate = affiliateData?.data;
  const earnings = earningsData?.data || [];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not yet an affiliate
  if (!affiliate) {
    return (
      <div className="space-y-6 pb-20 lg:pb-8 max-w-lg mx-auto text-center">
        <div className="pt-8 space-y-3">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Award className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Affiliate Program</h1>
          <p className="text-muted-foreground">
            Earn money by referring people to MoveNG. Get a commission for every booking made with your code.
          </p>
        </div>

        <Card className="p-5 text-left">
          <h3 className="font-semibold mb-4">How it works</h3>
          <div className="space-y-4">
            {[
              { step: "1", title: "Apply", desc: "Request to join the affiliate program" },
              { step: "2", title: "Get your code", desc: "Receive a unique affiliate code" },
              { step: "3", title: "Share", desc: "Share your code with friends and family" },
              { step: "4", title: "Earn", desc: "Get 2% commission on every booking" },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                  {item.step}
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Button
          onClick={() => applyMutation.mutate()}
          size="lg"
          className="w-full h-12 font-semibold cursor-pointer gap-2"
          disabled={applyMutation.isPending || applyMutation.isSuccess}
        >
          {applyMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Applying...
            </>
          ) : applyMutation.isSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Application Submitted!
            </>
          ) : (
            <>
              <Award className="w-4 h-4" />
              Apply Now
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" />
          Affiliate Dashboard
        </h1>
        <p className="text-muted-foreground">Track your referrals and earnings</p>
      </div>

      {/* Affiliate code card */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-[#00A86B] to-[#34D399] p-6 text-white">
          <p className="text-xs uppercase tracking-wider opacity-80 mb-1">Your Affiliate Code</p>
          <div className="flex items-center justify-between">
            <p className="text-3xl font-bold tracking-widest font-mono">{affiliate.code}</p>
            <button
              onClick={() => handleCopy(affiliate.code)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/20 text-sm font-medium hover:bg-white/30 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <Badge className="mt-3 bg-white/20 text-white border-white/30 capitalize">
            {affiliate.status}
          </Badge>
        </div>
      </Card>

      {/* Withdrawable balance */}
      <Card className="p-5">
        {actionMsg && (
          <p className="text-sm text-primary font-medium mb-3">{actionMsg}</p>
        )}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs text-muted-foreground">Available Balance</p>
            <p className="text-3xl font-extrabold">
              ₦{(affiliate.availableBalance ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => withdrawMutation.mutate(affiliate.availableBalance ?? 0)}
              disabled={(affiliate.availableBalance ?? 0) < 1000 || withdrawMutation.isPending}
              className="cursor-pointer"
            >
              Withdraw to Bank
            </Button>
            <Button
              variant="outline"
              onClick={() => transferMutation.mutate(affiliate.availableBalance ?? 0)}
              disabled={(affiliate.availableBalance ?? 0) < 1 || transferMutation.isPending}
              className="cursor-pointer"
            >
              Move to Wallet
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Withdrawals go to your saved bank account (min ₦1,000). Moving to wallet lets you spend earnings on bookings.
        </p>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 text-center">
          <Users className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-extrabold">{affiliate.totalReferrals}</p>
          <p className="text-[10px] text-muted-foreground">Referrals</p>
        </Card>
        <Card className="p-4 text-center">
          <Star className="w-5 h-5 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-extrabold">{affiliate.totalBookings}</p>
          <p className="text-[10px] text-muted-foreground">Bookings</p>
        </Card>
        <Card className="p-4 text-center">
          <Wallet className="w-5 h-5 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-extrabold">₦{affiliate.totalEarnings.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground">Total Earnings</p>
        </Card>
      </div>

      {/* Share link */}
      <Card className="p-4">
        <p className="text-xs text-muted-foreground mb-2">Share this link</p>
        <div className="flex gap-2">
          <Input
            readOnly
            value={`https://moveng.ng/?ref=${affiliate.code}`}
            className="h-10 font-mono text-xs bg-muted"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCopy(`https://moveng.ng/?ref=${affiliate.code}`)}
            className="cursor-pointer shrink-0"
          >
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Earnings history */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-muted-foreground" />
          Earnings History
        </h3>
        {earnings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Wallet className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No earnings yet</p>
            <p className="text-xs mt-1">Share your code to start earning!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {earnings.map((e) => (
              <Card key={e._id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <ArrowDownLeft className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{e.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(e.createdAt).toLocaleDateString("en-NG", {
                          month: "short", day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-primary">+₦{e.amount.toLocaleString()}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
