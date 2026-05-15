"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { POPULAR_ROUTES } from "@/lib/constants";

export function PopularRoutes() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="routes" className="py-24 lg:py-32 relative" ref={ref}>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-surface/30 to-background" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4 mb-16"
        >
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-moveng-orange/10 text-moveng-orange text-xs font-semibold tracking-wider uppercase">
            Popular Destinations
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Popular Routes{" "}
            <span className="bg-gradient-to-r from-[#C2410C] to-[#FDBA74] bg-clip-text text-transparent">
              Across Nigeria
            </span>{" "}
            🔥
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Thousands of Nigerians travel these routes daily. With MoveNG, find the best trips in seconds.
          </p>
        </motion.div>

        {/* Route cards — horizontal scroll */}
        <div className="flex gap-1 sm:gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide  px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          {POPULAR_ROUTES.map((route, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ delay: i * 0.1, duration: 0.4 }}
              className="snap-start shrink-0 w-40 sm:w-44"
            >
              <div className="group bg-card border border-border rounded-2xl p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer hover:-translate-y-1 h-full">
                <div className="space-y-3">
                  <span className="text-3xl">{route.icon}</span>
                  <div>
                    <p className="text-sm font-bold">{route.origin}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                      <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{route.destination}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}


// {/* Route cards */ }
// <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
//   {POPULAR_ROUTES.map((route, i) => (
//     <motion.div
//       key={i}
//       initial={{ opacity: 0, y: 20, scale: 0.95 }}
//       animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
//       transition={{ delay: i * 0.1, duration: 0.4 }}
//     >
//       <div className="group bg-card border border-border rounded-2xl p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer hover:-translate-y-1 h-full">
//         <div className="space-y-3">
//           <span className="text-3xl">{route.icon}</span>
//           <div>
//             <p className="text-sm font-bold">{route.origin}</p>
//             <div className="flex items-center gap-1 mt-1">
//               <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
//               <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{route.destination}</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </motion.div>
//   ))}
// </div>
