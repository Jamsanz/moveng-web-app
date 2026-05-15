"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuth } from "@/contexts/auth-context";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Routes", href: "#routes" },
  { label: "Agencies", href: "#agencies" },
];

export function Navbar() {
  const { isAuthenticated, isLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-border shadow-sm"
          : "bg-transparent"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-18">
          {/* Logo */}
          <Logo />

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            {!isLoading && isAuthenticated ? (
              <Link href="/app">
                <Button className="font-semibold gap-2 cursor-pointer">
                  Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost" className="font-medium cursor-pointer">
                    Sign In
                  </Button>
                </Link>
                <a href="#waitlist">
                  <Button className="font-semibold gap-2 cursor-pointer">
                    Join Waitlist
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-1">
            <ThemeToggle />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger className="inline-flex items-center justify-center rounded-full w-10 h-10 hover:bg-muted transition-colors cursor-pointer">
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent side="right" className="w-80 p-0">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-border">
                    <Logo />
                  </div>
                  <div className="flex-1 p-6 space-y-1">
                    {navLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center px-4 py-3 text-base font-medium text-foreground hover:bg-muted rounded-xl transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                  <div className="p-6 space-y-3 border-t border-border">
                    {!isLoading && isAuthenticated ? (
                      <Link href="/app" onClick={() => setMobileOpen(false)} className="block">
                        <Button className="w-full font-semibold gap-2 cursor-pointer">
                          Dashboard
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    ) : (
                      <>
                        <Link href="/auth/login" className="block">
                          <Button variant="outline" className="w-full font-medium cursor-pointer">
                            Sign In
                          </Button>
                        </Link>
                        <a href="#waitlist" onClick={() => setMobileOpen(false)}>
                          <Button className="w-full font-semibold gap-2 cursor-pointer mt-2">
                            Join Waitlist
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
