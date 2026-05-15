"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  Wallet, Plus, ArrowDownLeft, ArrowUpRight, Loader2,
  CreditCard, Building, TrendingUp, X, AlertCircle,
  Shield, CheckCircle2, ArrowLeft,
} from "lucide-react";
import Link from "next/link";

type Modal = "fund" | "withdraw" | null;

export default function WalletPage() {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const balance = user?.wallet?.balance || 0;
  const [modal, setModal] = useState<Modal>(null);
  const [amount, setAmount] = useState("");
  const [success, setSuccess] = useState("");

  const { data: historyData, isLoading } = useQuery({
    queryKey: ["wallet-history"],
    queryFn: () =>
      api.get<{ type: string; amount: number; description: string; createdAt: string }[]>(
        "/payments/wallet/history"
      ),
  });

  const { data: bankData } = useQuery({
    queryKey: ["bank-account"],
    queryFn: () =>
      api.get<{ bankName: string; accountNumber: string; accountName: string } | null>(
        "/payments/wallet/bank-account"
      ),
  });

  const transactions = historyData?.data || [];
  const bankAccount = bankData?.data;

  // Fund wallet mutation
  const fundMutation = useMutation({
    mutationFn: (amt: number) => api.post("/payments/wallet/fund", { amount: amt }),
    onSuccess: () => {
      refreshUser();
      queryClient.invalidateQueries({ queryKey: ["wallet-history"] });
      setSuccess(`₦${parseInt(amount).toLocaleString()} funded successfully!`);
      setModal(null);
      setAmount("");
      setTimeout(() => setSuccess(""), 4000);
    },
  });

  // Withdraw mutation
  const withdrawMutation = useMutation({
    mutationFn: (amt: number) => api.post("/payments/wallet/withdraw", { amount: amt }),
    onSuccess: () => {
      refreshUser();
      queryClient.invalidateQueries({ queryKey: ["wallet-history"] });
      setSuccess(`₦${parseInt(amount).toLocaleString()} withdrawal initiated!`);
      setModal(null);
      setAmount("");
      setTimeout(() => setSuccess(""), 4000);
    },
  });

  const quickAmounts = [1000, 2000, 5000, 10000, 20000, 50000];

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Wallet</h1>
          <p className="text-muted-foreground">Manage your funds</p>
        </div>
      </div>

      {/* Success banner */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Balance card */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA] p-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-5 h-5" />
            <span className="text-sm opacity-80">Available Balance</span>
          </div>
          <p className="text-3xl font-extrabold">₦{balance.toLocaleString()}</p>
        </div>
        <div className="p-4 flex gap-3">
          <Button onClick={() => setModal("fund")} className="flex-1 gap-2 cursor-pointer">
            <Plus className="w-4 h-4" />
            Fund Wallet
          </Button>
          <Button
            onClick={() => setModal("withdraw")}
            variant="outline"
            className="flex-1 gap-2 cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            Withdraw
          </Button>
          <Link href="/app/wallet/bank" className="flex-1">
            <Button variant="outline" className="w-full gap-2 cursor-pointer">
              <Building className="w-4 h-4" />
              Bank
            </Button>
          </Link>
        </div>
      </Card>

      {/* Bank account info */}
      {bankAccount && (
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Building className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{bankAccount.accountName}</p>
            <p className="text-xs text-muted-foreground">
              {bankAccount.bankName} · {bankAccount.accountNumber}
            </p>
          </div>
          <Link href="/app/wallet/bank">
            <Button variant="ghost" size="sm" className="cursor-pointer text-xs">
              Manage
            </Button>
          </Link>
        </Card>
      )}

      {/* Transaction history */}
      <div>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-muted-foreground" />
          Transaction History
        </h3>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CreditCard className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No transactions yet</p>
            <p className="text-xs mt-1">Fund your wallet to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx, i) => (
              <Card key={i} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        tx.type === "credit" ? "bg-primary/10" : "bg-destructive/10"
                      }`}
                    >
                      {tx.type === "credit" ? (
                        <ArrowDownLeft className="w-4 h-4 text-primary" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-destructive" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString("en-NG", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-bold ${
                      tx.type === "credit" ? "text-primary" : "text-destructive"
                    }`}
                  >
                    {tx.type === "credit" ? "+" : "-"}₦{tx.amount.toLocaleString()}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Fund/Withdraw Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-xs" />
          <Card className="relative z-10 w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">
                {modal === "fund" ? "Fund Wallet" : "Withdraw Funds"}
              </h3>
              <button onClick={() => setModal(null)} className="p-1 hover:bg-muted rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Amount input */}
              <div className="space-y-2">
                <Label>Amount (₦)</Label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-13 text-xl text-center font-bold"
                  min={modal === "withdraw" ? 1000 : 100}
                  autoFocus
                />
              </div>

              {/* Quick amounts */}
              <div className="grid grid-cols-3 gap-2">
                {quickAmounts.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setAmount(amt.toString())}
                    className={`py-2 px-3 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                      parseInt(amount) === amt
                        ? "bg-primary/10 border-primary/30 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/20"
                    }`}
                  >
                    ₦{amt.toLocaleString()}
                  </button>
                ))}
              </div>

              {/* Withdraw warnings */}
              {modal === "withdraw" && (
                <div className="space-y-2">
                  {!bankAccount && (
                    <div className="flex gap-2 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                      <AlertCircle className="w-4 h-4 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-yellow-700 dark:text-yellow-500">No bank account</p>
                        <p className="text-xs text-muted-foreground">
                          Please{" "}
                          <Link href="/app/wallet/bank" className="text-primary underline">
                            add a bank account
                          </Link>{" "}
                          before withdrawing.
                        </p>
                      </div>
                    </div>
                  )}
                  {parseInt(amount) > balance && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Insufficient balance
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Min: ₦1,000 · Max: ₦500,000/day · Processing: 24 hours
                  </p>
                </div>
              )}

              {modal === "fund" && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" />
                  Secured by Paystack. Min: ₦100
                </p>
              )}

              <Button
                onClick={() => {
                  const amt = parseInt(amount);
                  if (!amt || amt < 100) return;
                  if (modal === "fund") {
                    fundMutation.mutate(amt);
                  } else {
                    if (!bankAccount || amt > balance || amt < 1000) return;
                    withdrawMutation.mutate(amt);
                  }
                }}
                size="lg"
                className="w-full h-12 font-semibold cursor-pointer"
                disabled={
                  !amount ||
                  parseInt(amount) < (modal === "fund" ? 100 : 1000) ||
                  (modal === "withdraw" && (!bankAccount || parseInt(amount) > balance)) ||
                  fundMutation.isPending ||
                  withdrawMutation.isPending
                }
              >
                {fundMutation.isPending || withdrawMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    {modal === "fund" ? (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Fund ₦{parseInt(amount || "0").toLocaleString()}
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="w-4 h-4 mr-2" />
                        Withdraw ₦{parseInt(amount || "0").toLocaleString()}
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
