"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Search, QrCode, Package, Star, Car } from "lucide-react";
import { FEATURES } from "@/lib/constants";

const icons = { Search, QrCode, Package, Star, Car };

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="features" className="py-24 lg:py-32 relative" ref={ref}>
      {/* Subtle background */}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-background via-surface/50 to-background" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4 mb-16"
        >
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase">
            Why MoveNG
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Everything You Need for{" "}
            <span className="bg-linear-to-r from-primary to-[#34D399] bg-clip-text text-transparent">
              Road Travel
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            From searching trips to earning rewards, MoveNG gives you the complete digital travel experience.
          </p>
        </motion.div>

        {/* Feature cards */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {FEATURES.map((feature, i) => {
            const Icon = icons[feature.icon as keyof typeof icons];
            const isLast = i === FEATURES.length - 1;
            return (
              <motion.div
                key={feature.tag}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className={`${isLast ? "md:hidden" : ""}`}
              >
                <div className="group relative bg-card border border-border rounded-2xl p-6 lg:p-8 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 h-full">
                  {/* Gradient bar */}
                  <div className={`absolute top-0 left-6 right-6 h-1 rounded-b-full bg-linear-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                  <div className="space-y-4">
                    {/* Icon + Tag */}
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl ${feature.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`w-6 h-6 ${feature.iconColor}`} />
                      </div>
                      <span className="text-[11px] font-bold tracking-[0.15em] text-muted-foreground uppercase">
                        {feature.tag}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl lg:text-2xl font-bold tracking-tight">
                      {feature.title}
                    </h3>

                    {/* Description */}
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.subtitle}
                    </p>
                  </div>

                  {/* Hover gradient overlay */}
                  <div className={`absolute inset-0 rounded-2xl bg-linear-to-br ${feature.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-300`} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
