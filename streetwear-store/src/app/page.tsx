"use client";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import StoreHeader from "@/components/StoreHeader";
import GarmentRail from "@/components/GarmentRail";
import PieceInspector from "@/components/PieceInspector";
import BagDrawer from "@/components/BagDrawer";
import { MarketCategories, MarketShelf } from "@/components/MarketBrowse";
import type { CatalogProduct, CategoryId } from "@/data/catalog-model";
import { products } from "@/data/products";
import DayScene from "@/components/DayScene";

export default function Page() {
  const [active,setActive]=useState(0),[detail,setDetail]=useState(false);
  const [category,setCategory]=useState<CategoryId|null>(null),[requested,setRequested]=useState<string|null>(null);
  const home=()=>{setDetail(false);setCategory(null);setRequested(null);window.scrollTo({top:0,behavior:"instant"});};
  const browse=(c:CategoryId)=>{setDetail(false);setCategory(c);setRequested(null);window.scrollTo({top:0,behavior:"instant"});};
  const product=(p:CatalogProduct)=>{setCategory(p.category);setRequested(p.id);
    const index=products.findIndex(x=>x.id===p.id);
    if(p.category==="clothing"&&index>=0){setActive(index);setDetail(true);}else setDetail(false);
    window.scrollTo({top:0,behavior:"instant"});};
  return <MotionConfig reducedMotion="user" transition={{type:"spring",stiffness:220,damping:28}}>
    <div className="market-shell flex min-h-dvh flex-col overflow-x-hidden">
      <div className="market-atmosphere" aria-hidden="true"><i/><i/><b/></div>
      <StoreHeader category={category} onHome={home} onCategory={browse} onProduct={product}/>
      {!category&&!detail&&<><DayScene/><MarketCategories active={null} onChange={browse}/></>}
      <main className="flex flex-1 flex-col">
        {detail?<><button className="collection-back" onClick={()=>setDetail(false)}>← Back to clothing</button>
          <PieceInspector initialStudio index={active} setIndex={setActive} onBack={()=>setDetail(false)}/></>:
          category==="clothing"?<><GarmentRail active={active} setActive={setActive} open={()=>setDetail(true)}/>
            <MarketShelf key={`clothing-${requested??""}`} category="clothing" onlyAdded initialProductId={requested}/></>:
          category?<MarketShelf key={`${category}-${requested??""}`} category={category} initialProductId={requested}/>:null}
      </main>
    </div><BagDrawer/>
  </MotionConfig>;
}
