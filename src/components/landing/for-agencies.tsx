"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { BarChart3, Bus, Wallet, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const agencyPerks = [
  { icon: Bus, label: "Fleet Management", desc: "Track vehicles, manage drivers, and organize trips." },
  { icon: BarChart3, label: "Real-time Analytics", desc: "Revenue trends, occupancy rates, and demand heatmaps." },
  { icon: Wallet, label: "Automated Payouts", desc: "Direct settlements via Paystack. No manual transfers." },
  { icon: Users, label: "Customer Insights", desc: "Repeat rates, top customers, and booking patterns." },
];

export function ForAgencies() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="agencies" className="py-24 lg:py-32 relative" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative bg-gradient-to-br from-[#0F172A] to-[#1E293B] rounded-3xl overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-moveng-blue/10 rounded-full blur-3xl" />

          <div className="relative p-8 lg:p-16">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.6 }}
                className="space-y-6"
              >
                <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/10 text-white/90 text-xs font-semibold tracking-wider uppercase">
                  For Transport Companies
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Digitize Your Fleet with{" "}
                  <span className="text-primary">MoveNG</span>
                </h2>
                <p className="text-white/70 text-lg leading-relaxed">
                  Join 50+ transport agencies already on the platform. Manage trips, track revenue, and reach more passengers — all from one dashboard.
                </p>
                <a href="https://dashboard.moveng.ng" target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="font-semibold gap-2 h-12 cursor-pointer mt-2">
                    Register Your Agency
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </a>
              </motion.div>

              {/* Right — Feature grid */}
              <div className="grid grid-cols-2 gap-4">
                {agencyPerks.map((perk, i) => (
                  <motion.div
                    key={perk.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                    className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors"
                  >
                    <perk.icon className="w-8 h-8 text-primary mb-3" />
                    <h4 className="text-white font-semibold text-sm mb-1">{perk.label}</h4>
                    <p className="text-white/50 text-xs leading-relaxed">{perk.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
