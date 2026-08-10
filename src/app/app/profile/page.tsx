"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/auth-context";
import {
  User, Mail, Phone, Shield, Edit, Star, Wallet,
  ChevronRight, LogOut, HelpCircle, Bell,
  CreditCard, UserCircle, Award, Car,
} from "lucide-react";
import Link from "next/link";
import { TIER_CONFIG } from "@/lib/constants";

const menuItems = [
  { icon: Edit, label: "Edit Profile", href: "/app/profile/edit" },
  { icon: Shield, label: "Security", href: "/app/security" },
  { icon: Wallet, label: "Wallet", href: "/app/wallet" },
  { icon: CreditCard, label: "Bank Account", href: "/app/wallet/bank" },
  { icon: Star, label: "BusPadi Miles", href: "/app/loyalty" },
  { icon: Award, label: "Affiliate Program", href: "/app/affiliate" },
  { icon: Car, label: "Carpool Host", href: "/app/carpool" },
  { icon: Bell, label: "Notifications", href: "/app/notifications" },
  { icon: HelpCircle, label: "Support", href: "/app/support" },
];

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const tier = user?.loyaltyPoints?.tier || "bronze";
  const tierInfo = TIER_CONFIG[tier as keyof typeof TIER_CONFIG] || TIER_CONFIG.bronze;

  return (
    <div className="space-y-6 pb-20 lg:pb-8 max-w-2xl">
      {/* Profile header */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
            {user?.profile.firstName.charAt(0)}{user?.profile.lastName.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">
              {user?.profile.firstName} {user?.profile.lastName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div
                className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: tierInfo.color }}
              >
                {tierInfo.label}
              </div>
              <span className="text-xs text-muted-foreground">
                {user?.loyaltyPoints?.balance || 0} Miles
              </span>
            </div>
          </div>
          <Link href="/app/profile/edit">
            <Button variant="outline" size="sm" className="cursor-pointer gap-1">
              <Edit className="w-3.5 h-3.5" />
              Edit
            </Button>
          </Link>
        </div>

        <Separator className="my-4" />

        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <span>{user?.email}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground" />
            <span>{user?.phone}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <UserCircle className="w-4 h-4 text-muted-foreground" />
            <span>Referral Code: <span className="font-mono font-bold text-primary">{user?.referralCode}</span></span>
          </div>
        </div>
      </Card>

      {/* Menu */}
      <Card className="p-2">
        {menuItems.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-muted transition-colors"
          >
            <item.icon className="w-5 h-5 text-muted-foreground" />
            <span className="flex-1 text-sm font-medium">{item.label}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </Link>
        ))}
      </Card>

      {/* Sign out */}
      <Button
        variant="outline"
        className="w-full text-destructive hover:bg-destructive/10 border-destructive/20 cursor-pointer gap-2"
        onClick={logout}
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </Button>
    </div>
  );
}
