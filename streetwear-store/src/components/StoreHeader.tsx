"use client";
import { useState } from "react";
import Link from "next/link";
import { categories } from "@/data/sample-catalog";
import type { CatalogProduct, CategoryId } from "@/data/catalog-model";
import { useCatalog } from "@/store/catalog-context";
import { useBag } from "@/store/bag-context";
import { useWishlist } from "@/store/wishlist-context";
import HeaderBike from "./HeaderBike";

export function StoreIcon({name}:{name:"search"|"heart"|"bag"|"home"|"arrow"|"truck"|"studio"}) {
  const paths={search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    heart:<path d="M20.5 8.5c0 5-8.5 11-8.5 11s-8.5-6-8.5-11a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>,
    bag:<><path d="M3 7h3l2 11h11l2-9H7M9 21h.1m9 0h.1"/></>,
    home:<><path d="m3 11 9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/></>,
    arrow:<path d="M4 12h15m-6-6 6 6-6 6"/>,
    truck:<><path d="M2 6h12v11H2zm12 4h4l4 4v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>,
    studio:<><path d="m4 19 5-1 11-11-3-3L6 15Z M14 7l3 3"/></>};
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
export default function StoreHeader({category,onHome,onCategory,onProduct}:{category:CategoryId|null;onHome:()=>void;onCategory:(c:CategoryId)=>void;onProduct:(p:CatalogProduct)=>void}) {
  const {products}=useCatalog(),{count,setOpen,flight}=useBag(),{ids}=useWishlist();
  const [query,setQuery]=useState(""),[searchOpen,setSearchOpen]=useState(false),[wishes,setWishes]=useState(false);
  const q=query.trim().toLowerCase();
  const results=q?products.filter(p=>`${p.name.en} ${p.name.hi} ${p.category}`.toLowerCase().includes(q)).slice(0,8):[];
  const saved=products.filter(p=>ids.includes(p.id));
  const choose=(p:CatalogProduct)=>{setQuery("");setSearchOpen(false);setWishes(false);onProduct(p);};
  return <>
    <div className="store-utility"><div><StoreIcon name="truck"/> India Market <span>·</span> INR</div>
      <Link href="/admin"><StoreIcon name="studio"/> Product studio</Link></div>
    <header className="store-header">
      <div className="store-brand-group"><button className="store-logo" aria-label="StreetX home" onClick={()=>{onHome();setWishes(false);}}>
        <span className="brand-word">Street<b>X</b></span><small>SHOP · STYLE · MORE</small></button><div className="store-mascot"><HeaderBike/></div></div>
      <form className="store-search" onSubmit={e=>{e.preventDefault();if(results[0])choose(results[0]);else setSearchOpen(true);}}>
        <input aria-label="Search products" placeholder="Search for products..." value={query} onFocus={()=>setSearchOpen(true)}
          onChange={e=>{setQuery(e.target.value);setSearchOpen(true);}} onKeyDown={e=>{if(e.key==="Escape")setSearchOpen(false);}} />
        <button aria-label="Search" type="submit"><StoreIcon name="search"/></button>
        {searchOpen&&q&&<div className="search-results">{results.length?results.map(p=><button type="button" key={p.id} onClick={()=>choose(p)}>{p.name.en}<small>{p.category}</small></button>):<p>No matching products.</p>}
          <button type="button" className="search-close" onClick={()=>setSearchOpen(false)}>Close results</button></div>}
      </form>
      <div className="store-actions"><div className="wishlist-wrap"><button aria-label={`Wishlist, ${saved.length} products`} onClick={()=>setWishes(!wishes)}>
        <StoreIcon name="heart"/><b>{saved.length}</b></button>
        {wishes&&<div className="wishlist-pop"><strong>Wishlist</strong>{saved.length?saved.map(p=><button key={p.id} onClick={()=>choose(p)}>{p.name.en}</button>):<p>Save products from their details.</p>}
          <button onClick={()=>setWishes(false)}>Close</button></div>}</div>
        <button data-bag-target aria-label={`Bag, ${count} products`} onClick={()=>{setWishes(false);setOpen(true);}}>
          <span key={flight?.id??0} className={flight?"bag-impact":""}><StoreIcon name="bag"/></span><b>{count}</b></button></div>
    </header>
    <nav className="store-nav" aria-label="Store navigation">
      <button className={!category?"active":""} onClick={onHome}><StoreIcon name="home"/> Home</button>
      {categories.map(c=><button key={c.id} className={category===c.id?"active":""} onClick={()=>onCategory(c.id)}>{c.label.en}</button>)}
    </nav>
  </>;
}

