"use client";

import { useAuth } from "@/contexts/auth-context";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Home, Ticket, Package, Star, User, Bell, LogOut, Wallet,
  Search, Settings, HelpCircle, ChevronDown, Menu, X, Bus,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const mainNav = [
  { icon: Home, label: "Home", href: "/app" },
  { icon: Ticket, label: "My Bookings", href: "/app/bookings" },
  { icon: Package, label: "Parcels", href: "/app/parcels" },
  { icon: Star, label: "BusPadi Miles", href: "/app/loyalty" },
  { icon: Wallet, label: "Wallet", href: "/app/wallet" },
];

const secondaryNav = [
  { icon: User, label: "Profile", href: "/app/profile" },
  { icon: Settings, label: "Security", href: "/app/security" },
  { icon: HelpCircle, label: "Support", href: "/app/support" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top navbar */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <button
                className="lg:hidden p-2 hover:bg-muted rounded-lg cursor-pointer"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <Logo size="small" />
            </div>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {mainNav.map((item) => {
                const isActive = item.href === "/app"
                  ? pathname === "/app"
                  : pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link href="/app/notifications">
                <Button variant="ghost" size="icon" className="rounded-full relative cursor-pointer">
                  <Bell className="w-5 h-5" />
                </Button>
              </Link>
              {/* User dropdown (simplified) */}
              <Link
                href="/app/profile"
                className="hidden sm:flex items-center gap-2 pl-2 border-l border-border ml-2 hover:opacity-80 transition-opacity cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                  {user?.profile.firstName.charAt(0)}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium leading-tight">{user?.profile.firstName}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{user?.loyaltyPoints?.tier || "Bronze"} • {user?.loyaltyPoints?.balance || 0} pts</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-xs" />
          <div
            className="absolute top-16 left-0 w-72 h-[calc(100vh-4rem)] bg-card border-r border-border p-4 space-y-1 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* User info */}
            <div className="flex items-center gap-3 p-3 mb-4 bg-muted/50 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                {user?.profile.firstName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold">{user?.profile.firstName} {user?.profile.lastName}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">Main</p>
            {mainNav.map((item) => {
              const isActive = item.href === "/app"
                ? pathname === "/app"
                : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors ${isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-muted"
                    }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}

            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 mt-4">Account</p>
            {secondaryNav.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-xl transition-colors ${isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-foreground hover:bg-muted"
                    }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-border">
              <button
                onClick={logout}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10 rounded-xl w-full cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {children}
      </main>
    </div>
  );
}


      // {/* Mobile bottom nav — matches mobile app design */}
      // <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-1">
      //   <div className="flex items-center gap-3">
      //     {/* Main tabs pill */}
      //     <div className="flex-1 flex items-center justify-around bg-card rounded-full shadow-lg shadow-black/10 border border-border/50 py-2 px-1">
      //       {([
      //         { icon: Home, label: "Home", href: "/app" },
      //         { icon: Bus, label: "My Trips", href: "/app/bookings" },
      //         { icon: Package, label: "Parcels", href: "/app/parcels" },
      //         { icon: Star, label: "Rewards", href: "/app/loyalty" },
      //       ] as const).map((item) => {
      //         const isActive = item.href === "/app"
      //           ? pathname === "/app"
      //           : pathname === item.href || pathname.startsWith(item.href + "/");
      //         return (
      //           <Link
      //             key={item.href}
      //             href={item.href}
      //             className={`flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5 transition-colors ${isActive
      //                 ? "bg-primary/10 text-primary"
      //                 : "text-muted-foreground"
      //               }`}
      //           >
      //             <item.icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
      //             <span className={`text-[10px] leading-tight ${isActive ? "font-bold text-primary" : "font-medium"}`}>
      //               {item.label}
      //             </span>
      //           </Link>
      //         );
      //       })}
      //     </div>

      //     {/* Profile floating button */}
      //     <Link
      //       href="/app/profile"
      //       className={`shrink-0 w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-black/10 border border-border/50 transition-colors ${pathname === "/app/profile" || pathname.startsWith("/app/profile/")
      //           ? "bg-primary/10 text-primary"
      //           : "bg-card text-muted-foreground"
      //         }`}
      //     >
      //       <User className="w-6 h-6" strokeWidth={2} />
      //     </Link>
      //   </div>
      // </nav>