"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
export type Flight = { id: number; name: string; from: {x:number;y:number}; to: {x:number;y:number} };
export default function BagFlight({ flight }: { flight: Flight | null }) {
  const reduced = useReducedMotion();
  return <AnimatePresence>
    {flight && !reduced && <motion.div key={flight.id} aria-hidden="true" className="bag-flight"
      initial={{ left: flight.from.x, top: flight.from.y, scale: .9, opacity: 1 }}
      animate={{ left: [flight.from.x, (flight.from.x+flight.to.x)/2, flight.to.x],
        top: [flight.from.y, Math.max(16, Math.min(flight.from.y,flight.to.y)-65), flight.to.y],
        scale: [ .9, 1, .25 ], rotate: [0,-12,8], opacity: [1,1,0] }}
      exit={{ opacity: 0 }} transition={{ duration: .7, ease: "easeInOut" }}>
      <span>▣</span> {flight.name}
    </motion.div>}
  </AnimatePresence>;
}
