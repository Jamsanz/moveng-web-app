"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Building, Search, Loader2, CheckCircle2,
  AlertCircle, Trash2, Shield, ChevronDown,
} from "lucide-react";

interface Bank {
  name: string;
  code: string;
}

interface BankAccount {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
}

export default function BankAccountPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showBankPicker, setShowBankPicker] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);
  const [accountNumber, setAccountNumber] = useState("");
  const [resolvedName, setResolvedName] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch existing bank account
  const { data: existingData, isLoading: existingLoading } = useQuery({
    queryKey: ["bank-account"],
    queryFn: () => api.get<BankAccount | null>("/payments/wallet/bank-account"),
  });

  const existingAccount = existingData?.data;

  // Fetch banks list
  const { data: banksData, isLoading: banksLoading } = useQuery({
    queryKey: ["banks-list"],
    queryFn: () => api.get<Bank[]>("/payments/banks"),
  });

  const banks = banksData?.data || [];
  const filteredBanks = banks.filter((b) =>
    b.name.toLowerCase().includes(bankSearch.toLowerCase())
  );

  // Resolve account name
  const resolveMutation = useMutation({
    mutationFn: () =>
      api.post<{ account_name: string }>("/payments/wallet/resolve-account", {
        bankCode: selectedBank?.code,
        accountNumber,
      }),
    onSuccess: (data) => {
      setResolvedName(data.data.account_name);
    },
    onError: () => {
      setResolvedName("");
    },
  });

  // Auto-resolve when account number is 10 digits
  useEffect(() => {
    if (accountNumber.length === 10 && selectedBank) {
      resolveMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountNumber, selectedBank]);

  const displayResolvedName =
    accountNumber.length === 10 && selectedBank ? resolvedName : "";

  // Save bank account
  const saveMutation = useMutation({
    mutationFn: () =>
      api.post("/payments/wallet/bank-account", {
        bankName: selectedBank?.name,
        bankCode: selectedBank?.code,
        accountNumber,
        accountName: displayResolvedName,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-account"] });
      setSuccess("Bank account saved successfully!");
      setTimeout(() => setSuccess(""), 4000);
    },
  });

  // Delete bank account
  const deleteMutation = useMutation({
    mutationFn: () => api.delete("/payments/wallet/bank-account"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bank-account"] });
      setSelectedBank(null);
      setAccountNumber("");
      setResolvedName("");
      setSuccess("Bank account removed.");
      setTimeout(() => setSuccess(""), 4000);
    },
  });

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Bank Account</h1>
          <p className="text-sm text-muted-foreground">For wallet withdrawals</p>
        </div>
      </div>

      {/* Success */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {/* Existing account */}
      {existingLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : existingAccount ? (
        <Card className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
              <Building className="w-6 h-6 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="font-bold">{existingAccount.accountName}</p>
              <p className="text-sm text-muted-foreground">
                {existingAccount.bankName}
              </p>
              <p className="text-sm font-mono text-muted-foreground">
                {existingAccount.accountNumber}
              </p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-primary" />
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer gap-1 text-destructive hover:bg-destructive/10"
              onClick={() => {
                if (confirm("Remove this bank account?")) {
                  deleteMutation.mutate();
                }
              }}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              Remove
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Add/update bank account form */}
      <Card className="p-5 space-y-5">
        <h3 className="font-semibold">
          {existingAccount ? "Update Bank Account" : "Add Bank Account"}
        </h3>

        {/* Bank selector */}
        <div className="space-y-2">
          <Label>Bank</Label>
          <div className="relative">
            <button
              onClick={() => setShowBankPicker(!showBankPicker)}
              className="w-full flex items-center justify-between h-12 px-4 rounded-lg border border-input bg-background text-sm cursor-pointer hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-muted-foreground" />
                <span className={selectedBank ? "text-foreground" : "text-muted-foreground"}>
                  {selectedBank?.name || "Select your bank"}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showBankPicker ? "rotate-180" : ""}`} />
            </button>

            {showBankPicker && (
              <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg max-h-64 overflow-hidden flex flex-col">
                <div className="p-2 border-b border-border">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search banks..."
                      value={bankSearch}
                      onChange={(e) => setBankSearch(e.target.value)}
                      className="pl-10 h-9"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="overflow-y-auto max-h-48">
                  {banksLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : filteredBanks.length === 0 ? (
                    <p className="text-center py-4 text-sm text-muted-foreground">No banks found</p>
                  ) : (
                    filteredBanks.map((bank) => (
                      <button
                        key={bank.code}
                        onClick={() => {
                          setSelectedBank(bank);
                          setShowBankPicker(false);
                          setBankSearch("");
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors cursor-pointer ${
                          selectedBank?.code === bank.code ? "bg-primary/5 text-primary font-medium" : ""
                        }`}
                      >
                        {bank.name}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Account number */}
        <div className="space-y-2">
          <Label htmlFor="acct-num">Account Number</Label>
          <Input
            id="acct-num"
            type="text"
            inputMode="numeric"
            placeholder="Enter 10-digit account number"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
            className="h-12 font-mono text-lg tracking-wider"
            maxLength={10}
          />
        </div>

        {/* Resolved name */}
        {resolveMutation.isPending && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying account...</span>
          </div>
        )}

        {displayResolvedName && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-primary/10 border border-primary/20">
            <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Account Name</p>
              <p className="text-sm font-semibold text-primary">{displayResolvedName}</p>
            </div>
          </div>
        )}

        {resolveMutation.isError && accountNumber.length === 10 && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            <p className="text-sm text-destructive">
              Could not verify this account. Please check the details.
            </p>
          </div>
        )}

        <Button
          onClick={() => saveMutation.mutate()}
          size="lg"
          className="w-full h-12 font-semibold cursor-pointer"
          disabled={!selectedBank || !displayResolvedName || saveMutation.isPending}
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 mr-2" />
              {existingAccount ? "Update Bank Account" : "Save Bank Account"}
            </>
          )}
        </Button>

        {saveMutation.isError && (
          <p className="text-sm text-destructive text-center">
            Failed to save. Please try again.
          </p>
        )}
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Your bank details are encrypted and only used for withdrawals. Powered by Paystack.
      </p>
    </div>
  );
}
