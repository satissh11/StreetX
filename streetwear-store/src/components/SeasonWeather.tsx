"use client";
import { useEffect, useState } from "react";
type Season = "summer"|"monsoon"|"autumn"|"winter"|"spring";
const seasons:Season[]=["summer","monsoon","autumn","winter","spring"];
function currentSeason():Season {
  const override=new URLSearchParams(location.search).get("season") as Season|null;
  if(override&&seasons.includes(override))return override;
  const month=Number(new Intl.DateTimeFormat("en-IN",{month:"numeric",timeZone:"Asia/Kolkata"}).format(new Date()));
  return month>=4&&month<=6?"summer":month>=7&&month<=9?"monsoon":month>=10&&month<=11?"autumn":month===12||month===1?"winter":"spring";
}
export default function SeasonWeather() {
  const [season,setSeason]=useState<Season|null>(null);
  useEffect(()=>{const sync=()=>setSeason(currentSeason());sync();const timer=window.setInterval(sync,3600000);
    window.addEventListener("popstate",sync);return()=>{clearInterval(timer);window.removeEventListener("popstate",sync);};},[]);
  if(!season)return null;
  return <g className={`season-weather season-${season}`} aria-hidden="true" pointerEvents="none">
    {season==="summer"&&<><circle cx="117" cy="9" r="6" fill="#f7a529" opacity=".85"/>
      {[0,1,2].map(i=><path key={i} className="heat-wave" style={{animationDelay:`${i*-.4}s`}} d={`M${67+i*10} 31q-3 -4 0 -8t0 -8`} fill="none" stroke="#d69039" strokeWidth="1.2" opacity=".7"/>)}</>}
    {season==="monsoon"&&Array.from({length:16},(_,i)=><path key={i} className="rain-drop" style={{animationDelay:`${-i*.17}s`}}
      d={`M${8+(i*37)%130} ${(i*13)%47}l-2 5`} stroke="#4785b2" strokeWidth="1.3" opacity=".7"/>)}
    {season==="winter"&&Array.from({length:17},(_,i)=><circle key={i} className="snow-flake" style={{animationDelay:`${-i*.29}s`}}
      cx={5+(i*31)%132} cy={(i*17)%46} r={i%3===0?1.8:1.1} fill="#fff" stroke="#7297b2" strokeWidth=".5"/>)}
    {(season==="autumn"||season==="spring")&&Array.from({length:9},(_,i)=><g key={i} className="fall-leaf" style={{animationDelay:`${-i*.7}s`}}>
      <path transform={`translate(${7+(i*29)%126} ${4+(i*11)%35}) rotate(${i*37})`} d="M-2 0q2 -4 5 -1q-1 4 -5 1Z"
        fill={season==="autumn"?["#bd7134","#d39b3e","#a95627"][i%3]:["#dc81a5","#e9ae59","#aa84c8"][i%3]}/></g>)}
  </g>;
}
