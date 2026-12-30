"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useBag } from "@/store/bag-context";
import { inr } from "@/data/products";
import type { DeliveryType } from "@/data/catalog-model";

const labels: Record<DeliveryType,string> = {
  standard:"Standard delivery", fresh:"Fresh delivery", "food-fast":"Food · fast delivery", scheduled:"Scheduled delivery"
};
export default function BagDrawer() {
  const { items, open, setOpen, change, flight } = useBag();
  const catching=!!flight&&Date.now()-flight.id<1000;
  const total = items.reduce((n,i)=>n+i.qty*i.product.price,0);
  const groups = (Object.keys(labels) as DeliveryType[]).map(type=>({
    type, items: items.filter(i=>(i.product.catalog?.delivery ?? "standard")===type)
  })).filter(g=>g.items.length);
  const order = items.map(i=>`${i.product.name} (${i.size}, ${i.product.colorway}) x${i.qty}` +
    (i.product.customDesign ? `\nDesign: ${i.product.customDesign}` : "") +
    (i.product.printDesign ? " [Attach front/back PNG]" : "")).join("\n") + `\nTotal: ${inr(total)}`;
  useEffect(()=>{ const esc=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    window.addEventListener("keydown",esc); return ()=>window.removeEventListener("keydown",esc);
  },[setOpen]);
  return <AnimatePresence>{open && <motion.div className="bag-shade" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
    onClick={()=>setOpen(false)}>
    <motion.aside role="dialog" aria-modal="true" aria-label="Your bag" className="bag-panel"
      initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} onClick={e=>e.stopPropagation()}>
      <div className="bag-panel-head"><div><p className="market-kicker">STREETX MARKET</p><h2>Your bag</h2></div>
        <motion.svg key={flight?.id ?? 0} viewBox="0 0 48 48" className="catch-icon" aria-hidden="true"
          initial={false} animate={catching ? {x:[0,0,4,-4,3,-2,0],rotate:[0,0,12,-12,7,-4,0],scale:[1,1,1.18,1.1,1.06,1,1]} : {x:0,rotate:0,scale:1}}
          transition={catching ? {duration:1.1,times:[0,.6,.68,.76,.84,.92,1],ease:"easeOut"} : {duration:.15}}>
          <path d="M10 18h28l-3 25H13Z" fill="#c8ff00" stroke="#0a0a0a" strokeWidth="2.5" />
          <path d="M17 19v-6a7 7 0 0 1 14 0v6" fill="none" stroke="#0a0a0a" strokeWidth="2.5" />
        </motion.svg>
        <button autoFocus onClick={()=>setOpen(false)}>Close ×</button>
      </div>
      <div className="bag-items">
        {!items.length && <p className="text-sm">Your bag is empty.</p>}
        {groups.map(g=><section key={g.type} className="bag-group"><h3>{labels[g.type]}</h3>
          {g.items.map(i=><div key={i.key} className="bag-line">
            <div><strong>{i.product.name}</strong><p>{i.size} · {i.product.colorway}</p><p>{inr(i.product.price)}</p>
              {i.product.customDesign && <p className="bag-custom-summary">{i.product.customDesign}</p>}
              {i.product.printDesign && <>
                <a href={i.product.printDesign.png} download={`front-${i.product.printDesign.id}.png`}>Front PNG</a>{" "}
                {i.product.printDesign.backPng && <a href={i.product.printDesign.backPng} download={`back-${i.product.printDesign.id}.png`}>Back PNG</a>}
              </>}
            </div>
            <div className="bag-stepper"><button aria-label="Remove one" onClick={()=>change(i.key,-1)}>−</button>
              <span>{i.qty}</span><button aria-label="Add one" onClick={()=>change(i.key,1)}>+</button></div>
          </div>)}
        </section>)}
      </div>
      <div className="bag-total"><span>Total</span><strong>{inr(total)}</strong></div>
      {items.some(i=>i.product.printDesign) && <p className="text-xs">Attach downloaded print PNGs to your order.</p>}
      {items.length>0 && <a className="market-add text-center" href={`https://wa.me/?text=${encodeURIComponent(order)}`}
        target="_blank" rel="noreferrer">SHARE ORDER ON WHATSAPP</a>}
    </motion.aside>
  </motion.div>}</AnimatePresence>;
}
