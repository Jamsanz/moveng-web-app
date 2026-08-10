"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bus, Car, MapPin, QrCode, Shield, Home, Ticket, Package, Star, User } from "lucide-react";

const tabNavItems = [
  { icon: Home, label: "Home" },
  { icon: Ticket, label: "Trips" },
  { icon: Package, label: "Parcels" },
  { icon: Star, label: "Rewards" },
  { icon: User, label: "Profile" },
];
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

const trustItems = [
  { icon: Bus, label: "50+ Agencies" },
  { icon: Car, label: "Interstate Carpool" },
  { icon: MapPin, label: "37 States" },
  { icon: QrCode, label: "Digital QR Tickets" },
  { icon: Shield, label: "Secure Payments" },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-20 lg:pt-0" id="hero">
      {/* Background gradient orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 -right-1/4 w-[500px] h-[500px] rounded-full bg-moveng-blue/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-moveng-green-light/30 dark:bg-moveng-green-light/10 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Copy */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="space-y-8"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold border border-primary/20">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                Launching Soon in Nigeria
              </span>
            </motion.div>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Travel Smarter{" "}
                <span className="bg-gradient-to-r from-[#00A86B] via-[#00C985] to-[#34D399] bg-clip-text text-transparent">
                  Across Nigeria
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground max-w-lg leading-relaxed">
                Compare prices across agencies, book seats in seconds, and get instant QR tickets.
                MoveNG is the future of road travel.
              </p>
            </div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <a href="#waitlist">
                <Button size="lg" className="text-base font-semibold gap-2 h-12 px-8 w-full sm:w-auto cursor-pointer animate-pulse-glow">
                  Join the Waitlist
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
              <a href="#features">
                <Button size="lg" variant="outline" className="text-base font-semibold h-12 px-8 w-full sm:w-auto cursor-pointer">
                  See Features
                </Button>
              </a>
            </motion.div>

            {/* Trust Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="flex flex-wrap gap-x-6 gap-y-3 pt-2"
            >
              {trustItems.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-muted-foreground">
                  <item.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right — Phone Mockup */}
          <motion.div
            initial={{ opacity: 0, x: 50, rotateY: -10 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative">
              {/* Glow behind phone */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-moveng-blue/10 to-moveng-orange/10 rounded-[3rem] blur-2xl scale-110" />

              {/* Phone frame */}
              <div className="relative bg-card rounded-[2.5rem] border-[6px] border-foreground/10 shadow-2xl overflow-hidden w-[280px] sm:w-[300px] animate-float">
                {/* Status bar */}
                <div className="bg-gradient-to-r from-[#00A86B] to-[#00C985] h-8 flex items-center justify-center">
                  <div className="w-20 h-4 bg-foreground/20 rounded-full" />
                </div>

                {/* App content preview */}
                <div className="p-4 space-y-4 bg-card">
                  {/* Greeting */}
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Good morning, Traveler 👋</p>
                    <p className="text-sm font-bold">Where are you going?</p>
                  </div>

                  {/* Search card */}
                  <div className="bg-surface rounded-xl p-3 space-y-3 border border-border">
                    {/* Bus / Carpool toggle */}
                    <div className="flex bg-muted rounded-lg p-0.5">
                      <div className="flex-1 flex items-center justify-center gap-1 text-[10px] font-semibold py-1.5 bg-card rounded-md shadow-sm">
                        <Bus className="w-2.5 h-2.5 text-primary" />
                        Bus
                      </div>
                      <div className="flex-1 flex items-center justify-center gap-1 text-[10px] text-muted-foreground py-1.5">
                        <Car className="w-2.5 h-2.5" />
                        Carpool
                      </div>
                    </div>

                    {/* Trip type toggle */}
                    <div className="flex bg-muted rounded-lg p-0.5">
                      <div className="flex-1 text-center text-[10px] font-semibold py-1.5 bg-card rounded-md shadow-sm">One Way</div>
                      <div className="flex-1 text-center text-[10px] text-muted-foreground py-1.5">Round Trip</div>
                    </div>

                    {/* Origin */}
                    <div className="flex items-center gap-2 p-2 bg-background rounded-lg border border-border">
                      <div className="w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      </div>
                      <div>
                        <p className="text-[8px] text-muted-foreground">From</p>
                        <p className="text-[11px] font-semibold">Lagos</p>
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="flex items-center gap-2 p-2 bg-background rounded-lg border border-border">
                      <div className="w-5 h-5 rounded-full bg-moveng-orange/15 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-moveng-orange" />
                      </div>
                      <div>
                        <p className="text-[8px] text-muted-foreground">To</p>
                        <p className="text-[11px] font-semibold">Abuja (FCT)</p>
                      </div>
                    </div>

                    {/* Date + Passengers */}
                    <div className="flex gap-2">
                      <div className="flex-1 p-2 bg-background rounded-lg border border-border">
                        <p className="text-[8px] text-muted-foreground">Date</p>
                        <p className="text-[10px] font-medium">May 15</p>
                      </div>
                      <div className="flex-1 p-2 bg-background rounded-lg border border-border">
                        <p className="text-[8px] text-muted-foreground">Passengers</p>
                        <p className="text-[10px] font-medium text-center">2</p>
                      </div>
                    </div>

                    {/* Search button */}
                    <div className="bg-primary text-primary-foreground text-[11px] font-semibold text-center py-2.5 rounded-lg">
                      Search Trips
                    </div>
                  </div>

                  {/* Popular routes preview */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold">Popular Routes 🔥</p>
                    <div className="flex gap-2 overflow-hidden">
                      {[
                        { from: "FCT", to: "Lagos", emoji: "🏛️" },
                        { from: "Lagos", to: "Benin", emoji: "🌴" },
                      ].map((r, i) => (
                        <div key={i} className="bg-surface border border-border rounded-lg p-2 min-w-[80px]">
                          <p className="text-sm mb-1">{r.emoji}</p>
                          <p className="text-[10px] font-semibold">{r.from}</p>
                          <p className="text-[8px] text-muted-foreground">→ {r.to}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom nav */}
                <div className="flex gap-2 items-center mx-2">
                  <div className="flex items-center justify-around py-3 border border-border bg-card rounded-full mb-2 flex-1">
                    {tabNavItems.slice(0, 4).map((tab, i) => (
                      <div key={tab.label} className="flex flex-col items-center gap-0.5">
                        <tab.icon className={`w-4 h-4 ${i === 0 ? "text-primary" : "text-muted-foreground"}`} strokeWidth={i === 0 ? 2.5 : 1.5} />
                        <span className={`text-[7px] ${i === 0 ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                          {tab.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-around p-4 border border-border bg-card rounded-full mb-2">
                    {tabNavItems.slice(-1).map((tab, i) => (
                      <div key={tab.label} className="flex flex-col items-center gap-0.5">
                        <tab.icon className={`w-4 h-4 ${i === 0 ? "text-primary" : "text-muted-foreground"}`} strokeWidth={i === 0 ? 2.5 : 1.5} />

                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="absolute -left-4 top-1/4 bg-card border border-border rounded-xl px-3 py-2 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center">
                    <QrCode className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold">QR Ticket</p>
                    <p className="text-[8px] text-muted-foreground">Instant boarding</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute -right-4 bottom-1/3 bg-card border border-border rounded-xl px-3 py-2 shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-moveng-gold/15 flex items-center justify-center">
                    <span className="text-sm">⭐</span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold">500 Miles</p>
                    <p className="text-[8px] text-muted-foreground">Sign up bonus</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
