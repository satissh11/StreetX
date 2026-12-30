"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
const Ctx=createContext<{ids:string[];toggle:(id:string)=>void}|null>(null);
export function WishlistProvider({children}:{children:ReactNode}) {
  const [ids,setIds]=useState<string[]>([]),[ready,setReady]=useState(false);
  useEffect(()=>{try{const value=JSON.parse(localStorage.getItem("streetx-wishlist")??"[]");if(Array.isArray(value))setIds(value.filter(v=>typeof v==="string"));}catch{}setReady(true);},[]);
  useEffect(()=>{if(ready)try{localStorage.setItem("streetx-wishlist",JSON.stringify(ids));}catch{}},[ids,ready]);
  return <Ctx.Provider value={{ids,toggle:id=>setIds(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}}>{children}</Ctx.Provider>;
}
export const useWishlist=()=>{const ctx=useContext(Ctx);if(!ctx)throw new Error("WishlistProvider required");return ctx;};
