"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Smartphone, Apple, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export function DownloadApp() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="download" className="py-24 lg:py-32 relative overflow-hidden" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-moveng-blue/5" />
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-moveng-blue/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase">
                <MonitorSmartphone className="w-3.5 h-3.5" />
                Available Everywhere
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Download the{" "}
                <span className="bg-gradient-to-r from-[#00A86B] via-[#00C985] to-[#34D399] bg-clip-text text-transparent">
                  MoveNG App
                </span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-lg leading-relaxed">
                Get the full MoveNG experience on your phone. Available on iOS and Android — with push notifications, QR tickets, and offline access.
              </p>
            </div>

            {/* App store buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#"
                className="group flex items-center gap-4 bg-foreground text-background rounded-2xl px-6 py-4 hover:opacity-90 transition-opacity"
              >
                <Apple className="w-8 h-8 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-80">Download on the</p>
                  <p className="text-lg font-semibold -mt-0.5">App Store</p>
                </div>
              </a>
              <a
                href="#"
                className="group flex items-center gap-4 bg-foreground text-background rounded-2xl px-6 py-4 hover:opacity-90 transition-opacity"
              >
                <svg className="w-8 h-8 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-1.412l2.56 1.484c.498.29.498 1.011 0 1.301l-2.56 1.484-2.534-2.534 2.534-2.735zM5.864 2.658L16.8 8.991l-2.302 2.302-8.634-8.635z" />
                </svg>
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-80">Get it on</p>
                  <p className="text-lg font-semibold -mt-0.5">Google Play</p>
                </div>
              </a>
            </div>

            {/* Platform availability */}
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span>iOS 15+</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span>Android 8+</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary" />
                <span>Web App</span>
              </div>
            </div>
          </motion.div>

          {/* Right — Visual */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative">
              {/* Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-moveng-blue/10 rounded-[3rem] blur-2xl scale-110" />

              {/* Two phones stacked */}
              <div className="relative flex items-end gap-4">
                {/* Phone 1 — QR Ticket */}
                <div className="relative bg-card rounded-[2rem] border-[5px] border-foreground/10 shadow-2xl overflow-hidden w-[180px] sm:w-[200px] -rotate-6 translate-y-4">
                  <div className="bg-gradient-to-r from-[#1D4ED8] to-[#60A5FA] h-6 flex items-center justify-center">
                    <div className="w-14 h-3 bg-white/20 rounded-full" />
                  </div>
                  <div className="p-4 space-y-3 bg-card">
                    <div className="text-center space-y-2">
                      <p className="text-[9px] text-muted-foreground">Your Ticket</p>
                      <p className="text-xs font-bold">BP-A3K9M2</p>
                    </div>
                    {/* QR placeholder */}
                    <div className="mx-auto w-24 h-24 bg-foreground/5 dark:bg-foreground/10 rounded-xl flex items-center justify-center border border-border">
                      <div className="grid grid-cols-5 gap-0.5">
                        {Array.from({ length: 25 }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-3 h-3 rounded-sm ${
                              [0,1,2,4,5,6,10,12,14,18,20,21,22,24].includes(i)
                                ? "bg-foreground/80"
                                : "bg-transparent"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-center space-y-0.5">
                      <p className="text-[9px] font-semibold">Lagos → Abuja</p>
                      <p className="text-[8px] text-muted-foreground">Seat 4A · May 15, 08:00</p>
                    </div>
                  </div>
                </div>

                {/* Phone 2 — Parcel Tracking */}
                <div className="relative bg-card rounded-[2rem] border-[5px] border-foreground/10 shadow-2xl overflow-hidden w-[180px] sm:w-[200px] rotate-3">
                  <div className="bg-gradient-to-r from-[#C2410C] to-[#FDBA74] h-6 flex items-center justify-center">
                    <div className="w-14 h-3 bg-white/20 rounded-full" />
                  </div>
                  <div className="p-4 space-y-3 bg-card">
                    <div className="space-y-1">
                      <p className="text-[9px] text-muted-foreground">Tracking</p>
                      <p className="text-xs font-bold">PKG-C4D8E1</p>
                    </div>
                    {/* Status steps */}
                    <div className="space-y-2">
                      {[
                        { label: "Registered", done: true },
                        { label: "Checked In", done: true },
                        { label: "In Transit", done: true },
                        { label: "Arrived", done: false },
                        { label: "Collected", done: false },
                      ].map((step, i) => (
                        <div key={step.label} className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full border-2 ${
                            step.done
                              ? "bg-primary border-primary"
                              : "border-border bg-transparent"
                          }`}>
                            {step.done && (
                              <svg className="w-full h-full text-primary-foreground" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M2 6l3 3 5-5" />
                              </svg>
                            )}
                          </div>
                          <span className={`text-[9px] ${step.done ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                            {step.label}
                          </span>
                          {i === 2 && step.done && (
                            <span className="text-[7px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-semibold ml-auto">
                              Current
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
