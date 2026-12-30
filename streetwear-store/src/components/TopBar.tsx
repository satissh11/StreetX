"use client";
import { useBag } from "@/store/bag-context";
import Link from "next/link";
import HeaderBike from "./HeaderBike";
import { motion } from "framer-motion";
const two = (n: number) => String(n).padStart(2, "0");

export default function TopBar({ detail, index, onBack, onHome }: { detail: boolean; index: number; onBack: () => void; onHome: () => void }) {
  const { count, setOpen, flight } = useBag();
  return (
    <header className="market-header">
      <div className="header-brand">
        <Link href="/" onClick={onHome} className="streetx-logo font-display text-3xl" aria-label="StreetX home">StreetX</Link>
        {!detail && <HeaderBike />}
      </div>
      <div className="text-center">
        {detail ? <button onClick={onBack} className="underline">Back to rack</button>
                : <span className="header-market-label">INDIA · MARKET</span>}
      </div>
      <button data-bag-target onClick={() => setOpen(true)} className="header-bag">
        <motion.span key={flight?.id ?? 0} className="bag-catch-mark"
          initial={flight ? {scale:.7, rotate:-15} : false} animate={{scale:1,rotate:0}}
          transition={{type:"spring",stiffness:350,damping:13,delay:.55}}>▣</motion.span> BAG {two(count)}
      </button>
    </header>
  );
}
