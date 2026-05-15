"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { Gift, Tag, Rocket, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const perks = [
  { icon: Gift, label: "1,000 bonus BusPadi Miles", detail: "Worth ₦500 — use on your first trip" },
  { icon: Tag, label: "20% off your first 3 bookings", detail: "Exclusive early-bird discount" },
  { icon: Rocket, label: "Early access before public launch", detail: "Be among the first to book" },
];

export function Waitlist() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Please fill in your name and email.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    // Simulate API call (will be replaced with actual POST /waitlist)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="waitlist" className="py-24 lg:py-32 relative" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/[0.03] to-background" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left — Perks */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-moveng-gold/10 text-moveng-gold text-xs font-semibold tracking-wider uppercase">
                  <Sparkles className="w-3.5 h-3.5" />
                  Early Access
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Be the First{" "}
                  <span className="bg-gradient-to-r from-[#B45309] via-[#EAB308] to-[#FDE68A] bg-clip-text text-transparent">
                    to Ride
                  </span>
                </h2>
                <p className="text-muted-foreground text-lg">
                  Join the waitlist now and unlock exclusive perks when MoveNG launches.
                </p>
              </div>

              <div className="space-y-4">
                {perks.map((perk, i) => (
                  <motion.div
                    key={perk.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.4 }}
                    className="flex gap-4 items-start"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <perk.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{perk.label}</p>
                      <p className="text-muted-foreground text-sm">{perk.detail}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right — Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              {submitted ? (
                /* Success state */
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="bg-card border border-border rounded-2xl p-8 text-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">You&apos;re on the list! 🎉</h3>
                  <p className="text-muted-foreground">
                    We&apos;ll notify you when MoveNG launches. Your 1,000 BusPadi Miles bonus will be waiting for you.
                  </p>
                  <div className="pt-4">
                    <p className="text-sm text-muted-foreground">
                      Share with friends and earn even more rewards!
                    </p>
                  </div>
                </motion.div>
              ) : (
                /* Form */
                <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 lg:p-8 space-y-5 shadow-xl shadow-primary/5">
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold">Join the Waitlist</h3>
                    <p className="text-muted-foreground text-sm">Free to join. No spam, ever.</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="waitlist-name">Full Name</Label>
                      <Input
                        id="waitlist-name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="waitlist-email">Email Address</Label>
                      <Input
                        id="waitlist-email"
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="waitlist-phone">
                        Phone Number <span className="text-muted-foreground">(optional)</span>
                      </Label>
                      <Input
                        id="waitlist-phone"
                        type="tel"
                        placeholder="080XXXXXXXX"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="h-11"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-sm text-destructive font-medium">{error}</p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full font-semibold h-12 text-base cursor-pointer"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Joining...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Join Waitlist — It&apos;s Free
                      </>
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    By joining, you agree to our{" "}
                    <a href="#" className="underline hover:text-foreground">Privacy Policy</a>.
                    We&apos;ll only email you about MoveNG.
                  </p>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
