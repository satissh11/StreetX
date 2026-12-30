"use client";
import { useEffect, useRef, useState } from "react";
import type { CategoryId } from "@/data/catalog-model";
import { ingredients, type CustomDesign } from "@/data/custom-design";

type V = [number, number, number];
type Part = { pos: V; size: V; color: string; rough?: number; shape?: "ball" | "box" | "tube" | "dome"; tilt?: number };
const ink = "#292b30", lime = "#a9ca27", cream = "#e5d2ac", wood = "#a46b3b";
function parts(category: CategoryId, name: string, design?: CustomDesign): Part[] {
  const p: Part[] = [];
  const warm = /tan|olive|brown|walnut|spiced/i.test(name), light = /slate|oak|sona/i.test(name);
  const accent = warm ? "#a87b44" : light ? "#687783" : lime;
  const add = (pos: V, size: V, color: string, shape: Part["shape"] = "ball", rough = .7, tilt = 0) => p.push({pos,size,color,shape,rough,tilt});
  if (category === "shoes") {
    add([0,-.35,0],[.95,.16,.38],"#dedbd0");
    add([0,-.22,0],[.91,.11,.36],ink);
    add([.08,-.08,0],[.82,.27,.33],light?"#65717c":"#46505a");
    add([-.48,.08,0],[.36,/high/i.test(name)?.51:.35,.31],ink);
    add([-.48,.32,0],[.23,.055,.22],"#111318");
    for(let i=0;i<5;i++) add([-.23+i*.14,.17-i*.035,0],[.035,.035,.24],"#f1eee1","ball",.8);
    add([-.17,-.04,.31],[.38,.065,.025],accent);
  } else if(category === "belts") {
    for(let i=0;i<80;i++){const a=i/80*Math.PI*2; add([Math.cos(a)*.72,0,Math.sin(a)*.42],[.09,.19,.075],/ink/i.test(name)?ink:warm?"#a67542":"#805638","ball",.65);}
    add([0,0,.46],[.27,.21,.08],"#b6a584","box",.22);
    add([0,0,.55],[.17,.12,.025],"#63452f","box");
  } else if(category === "caps") {
    add([0,-.06,0],[.64,.59,.58],warm?"#59613f":light?"#58626d":ink,"dome");
    add([.42,-.06,0],[.57,.065,.48],"#383b3f");
    add([0,.53,0],[.09,.055,.09],lime);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2; const b=(i+1)/14*Math.PI*2;
      add([.61*Math.cos(a),-.045,.56*Math.sin(a)],[.07,.035,.07],"#505256"); void b;}
  } else if(category === "food") {
    add([0,-.27,0],[.73,.31,.65],"#ede3cd","ball",.28);
    add([0,-.08,0],[.71,.08,.63],"#bda98c","ball",.27);
    const selected=design?.ingredients ? ingredients.filter(i=>design.ingredients!.includes(i.name)) : [];
    const count=design?selected.length*10:35;
    for(let i=0;i<count;i++){const a=i*2.4,r=.52*Math.sqrt(i/count); add([Math.cos(a)*r,-.01+(i%4)*.035,Math.sin(a)*r*.85],[.16,.07,.075], design?selected[i%selected.length].color:["#bd7134","#d99d50","#719344","#e7bd73"][i%4]);}
  } else if(category === "grocery") {
    add([0,0,0],[.51,.77,.32],warm?"#9b7045":light?"#dfc793":"#c59a64","box");
    add([0,.7,0],[.49,.08,.3],"#9c754a","box");
    add([0,.05,.325],[.4,.31,.015],"#eee4c6","box");
    add([0,.05,.35],[.23,.045,.01],lime,"box");
  } else if(category === "produce") {
    const mango = /mango|आम/i.test(name);
    [[-.35,-.1,.08],[.3,-.16,.14],[0,.13,-.22]].forEach((v,i)=>{
      add(v as V,mango?[.39,.3,.31]:[.34,.33,.34],mango?["#e6a72c","#d99026","#e1b13c"][i]:["#c94c32","#e35a35","#bd422c"][i],"ball",.35,.3);
      add([v[0],v[1]+.28,v[2]],[.13,.045,.13],"#568237");
    });
  } else if(category === "furniture") {
    add([0,-.03,0],[.62,.12,.54],warm?"#70472d":light?"#c49a64":wood,"box");
    if(design?.style!=="Stool") add([0,.43,-.47],[.62,.46,.09],warm?"#70472d":light?"#c49a64":wood,"box",.7,design?.style==="Lounge chair" ? .16 : 0);
    for(const x of [-.48,.48]) for(const z of [-.4,.4]) add([x,-.45,z],[.075,.43,.075],"#875329","box",.6,x*.09);
  }
  if(design) p.forEach((part,i)=>{
    const c=design.colors;
    if(category==="shoes") { if(i===0||i===1) part.color=c.Sole; else if(i===2||i===3||i===10) part.color=c.Upper;
      else if(i>=5&&i<=9) part.color=c.Laces;
      part.rough=design.material==="Leather" ? .28 : design.material==="Suede" ? .9 : .72;
      if(i===3) part.size=[.36,design.style==="High top" ? .55 : .35,.31]; }
    if(category==="belts") {part.color=i<80?c.Strap:c.Buckle;part.rough=i<80 ? .65 : .2;
      if(i===80&&design.style==="Square buckle") part.size=[.23,.23,.08];}
    if(category==="caps") {if(i===0)part.color=c.Crown; if(i===1)part.color=c.Brim;
      if(i===1&&design.style==="Flat brim")part.size=[.62,.055,.48];
      part.rough=design.material==="Ripstop" ? .55 : .85;}
    if(category==="furniture") {part.color=c["Finish tint"]||wood;part.rough=.58;}
  });
  if(design) {
    const d=design.details??{}, mark=design.colors.Mark??"#252525";
    if(category!=="food") for(const part of p) {
      if(d.Finish) part.rough=d.Finish==="Gloss"?.2:d.Finish==="Satin"?.48:.88;
    }
    if(category==="shoes"&&d.Panel!=="Plain") for(let i=0;i<(d.Panel==="Double stripe"?2:1);i++)
      add([-.26+i*.19,-.02,.335],[.055,.15,.018],mark,"ball",.65,-.35);
    if(category==="belts") {
      if(d.Stitching==="Contrast stitch") for(let i=0;i<26;i++) for(const y of [-.13,.13]) {
        const a=Math.PI*(.12+i*.76/25);add([Math.cos(a)*.73,y,Math.sin(a)*.43],[.023,.012,.014],mark,"box");
      }
      const holes=d.Holes==="Seven"?7:5;
      for(let i=0;i<holes;i++)add([-.65+i*.07,0,.30+i*.018],[.018,.035,.012],"#24201c");
    }
    if(category==="caps"&&d.Panels==="Contrast seams") for(let i=0;i<9;i++) {
      const a=i/8*Math.PI/2;add([0,-.05+Math.sin(a)*.58,Math.cos(a)*.58],[.018,.025,.018],mark);
    }
    if(category==="food") {
      const factor=d.Portion==="Small"?.82:d.Portion==="Large"?1.1:1;
      for(const part of p){part.pos=part.pos.map(v=>v*factor) as V;part.size=part.size.map(v=>v*factor) as V;}
      if(d.Sauce&&d.Sauce!=="None")for(let i=0;i<9;i++)add([-.24+i*.06,.12,0],[.055,.025,.07],d.Sauce==="Mint"?"#568944":"#8a4a25");
      if(d.Spice!=="Mild")for(let i=0;i<(d.Spice==="Hot"?20:8);i++){const a=i*2.4;add([Math.cos(a)*.36,.13,Math.sin(a)*.3],[.018,.012,.018],"#c24c26");}
    }
    if(category==="furniture") {
      if(d.Seat==="Cushioned")add([0,.13,0],[.56,.12,.48],"#a39780","ball",.9);
      if(d.Legs&&d.Legs!=="Straight") for(const part of p) if(part.pos[1]<-.2) {
        part.tilt=(part.pos[0]<0?-1:1)*(d.Legs==="Splayed"?.22:.09);
        if(d.Legs==="Tapered")part.size[0]*=.8;
      }
      if(design.dimensions){const {width,depth,height}=design.dimensions;
        const scale:V=[Math.max(.7,Math.min(1.2,width/48)),Math.max(.7,Math.min(1.2,height/82)),Math.max(.7,Math.min(1.2,depth/52))];
        for(const part of p){part.pos=part.pos.map((v,i)=>v*scale[i]) as V;part.size=part.size.map((v,i)=>v*scale[i]) as V;}}
    }
    if(design.text?.trim()&&category!=="food"&&typeof document!=="undefined") {
      const canvas=document.createElement("canvas");canvas.width=80;canvas.height=16;
      const ctx=canvas.getContext("2d");if(ctx){ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
        ctx.fillText(design.text.trim(),40,8,78);const pixels=ctx.getImageData(0,0,80,16).data;
        const origin:V=category==="shoes"?[-.12,-.02,.37]:category==="caps"?[0,.16,.55]:category==="belts"?[0,0,.59]:[0,.43,-.36];
        const width=category==="belts"?.32:category==="furniture"?.75:.55, unit=width/80;
        for(let y=0;y<16;y++){let x=0;while(x<80){if(pixels[(y*80+x)*4+3]<100){x++;continue;}
          const start=x;while(x<80&&pixels[(y*80+x)*4+3]>=100)x++;
          add([origin[0]+((start+x)/2-40)*unit,origin[1]+(8-y)*unit,origin[2]],[(x-start)*unit/2,unit/2,.008],mark,"box");
        }}
      }
    }
  }
  return p;
}

const vertex = `#version 300 es
in vec3 p; in vec3 n; in vec4 c; uniform float angle; uniform float aspect;
out vec3 N; out vec3 P; out vec4 C;
void main(){float a=cos(angle),b=sin(angle); mat3 r=mat3(a,0.,-b,0.,1.,0.,b,0.,a);
 vec3 q=r*p; N=r*n; q.yz=mat2(.94,-.34,.34,.94)*q.yz; N.yz=mat2(.94,-.34,.34,.94)*N.yz;
 P=q; C=c; float z=4.-q.z; gl_Position=vec4(q.x*3.55/aspect,q.y*3.55,-q.z*.5,z);}`;
const fragment = `#version 300 es
precision highp float; in vec3 N; in vec3 P; in vec4 C; out vec4 outColor;
float hash(vec3 p){return fract(sin(dot(p,vec3(17.1,113.5,27.7)))*43758.5);}
void main(){vec3 n=normalize(N); float grain=hash(floor(P*330.))-.5;
 n=normalize(n+grain*.045); vec3 l=normalize(vec3(-.8,.8,1.)); vec3 v=normalize(vec3(0.,0.,4.)-P);
 float d=max(dot(n,l),0.); float spec=pow(max(dot(n,normalize(l+v)),0.),mix(85.,9.,C.a));
 float rim=pow(1.-max(dot(n,v),0.),3.); float ao=mix(.67,1.,smoothstep(-.8,.15,P.y));
 vec3 refl=reflect(-v,n); float glint=pow(max(dot(refl,normalize(vec3(-.5,.65,.7))),0.),24.)*(1.-C.a);
 vec3 col=C.rgb*(vec3(.35,.39,.46)+vec3(1.,.79,.54)*d*1.05)*ao+spec*.35+glint*.18+rim*vec3(.16,.12,.07)+grain*.018;
 col=mix(col,vec3(.64,.55,.42),.018*max(0.,P.z));
 col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.); outColor=vec4(pow(col,vec3(1./2.2)),1.);}`;

function geometry(list: Part[]) {
  const out: number[] = [];
  for(const item of list) {
    const rgb = item.color.match(/\w\w/g)!.map(x=>Math.pow(parseInt(x,16)/255,2.2));
    const emit=(v:V,n:V)=>{ const t=item.tilt||0, c=Math.cos(t),s=Math.sin(t);
      const q:V=[v[0]*item.size[0],v[1]*item.size[1],v[2]*item.size[2]];
      const nn:V=[n[0]/item.size[0],n[1]/item.size[1],n[2]/item.size[2]];
      const len=Math.hypot(...nn)||1;
      out.push(q[0]*c-q[1]*s+item.pos[0],q[0]*s+q[1]*c+item.pos[1],q[2]+item.pos[2],
        (nn[0]*c-nn[1]*s)/len,(nn[0]*s+nn[1]*c)/len,nn[2]/len,...rgb,item.rough??.7); };
    if(item.shape === "box") {
      for(let axis=0;axis<3;axis++) for(const sign of [-1,1]) {
        const normal:V=[0,0,0]; normal[axis]=sign;
        const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
        for(const k of [0,1,2,0,2,3]) {const v:V=[0,0,0];v[axis]=sign;v[(axis+1)%3]=corners[k][0];v[(axis+2)%3]=corners[k][1];emit(v,normal);}
      }
    } else {
      const max=item.shape === "dome"?Math.PI/2:Math.PI;
      const rows=Math.max(...item.size)<.15?4:7,cols=rows*2;
      const point=(i:number,j:number):V=>{const a=i/rows*max,b=j/cols*Math.PI*2;return [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];};
      for(let i=0;i<rows;i++) for(let j=0;j<cols;j++) for(const [u,v] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]) {const q=point(u,v);emit(q,q);}
    }
  }
  return new Float32Array(out);
}

// One shared offscreen renderer keeps the category navigation inexpensive.
let thumbnailCanvas: HTMLCanvasElement | null = null;
const thumbnailCache = new Map<string,string>();
function renderThumbnail(category: CategoryId, name: string) {
  const key=category+name, cached=thumbnailCache.get(key); if(cached) return cached;
  if(!thumbnailCanvas) { thumbnailCanvas=document.createElement("canvas"); thumbnailCanvas.width=320; thumbnailCanvas.height=190; }
  const gl=thumbnailCanvas.getContext("webgl2",{alpha:true,antialias:true,preserveDrawingBuffer:true}); if(!gl)return null;
  const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);return shader;};
  const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment),program=gl.createProgram()!;
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return null;}
  gl.useProgram(program);const buffer=gl.createBuffer(),data=geometry(parts(category,name));
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [attr,count,offset] of [["p",3,0],["n",3,12],["c",4,24]] as const){const loc=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,40,offset);}
  gl.viewport(0,0,320,190);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(gl.getUniformLocation(program,"angle"),-.55);gl.uniform1f(gl.getUniformLocation(program,"aspect"),320/190);
  gl.drawArrays(gl.TRIANGLES,0,data.length/10);const url=thumbnailCanvas.toDataURL();thumbnailCache.set(key,url);
  gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return url;
}

export function StudioThumbnail({category,name,fallback}:{category:CategoryId;name:string;fallback:React.ReactNode}) {
  const [url,setUrl]=useState<string|null>(null);
  useEffect(()=>{
    const render=()=>setUrl(renderThumbnail(category,name));
    if(typeof window.requestIdleCallback==="function"){const id=window.requestIdleCallback(render,{timeout:1500});return()=>window.cancelIdleCallback(id);}
    const id=window.setTimeout(render,30);return()=>window.clearTimeout(id);
  },[category,name]);
  return <span className="studio-thumbnail">{url?<img src={url} alt="" />:fallback}</span>;
}

export default function StudioObject({ category, name, interactive = false, design, animate = true }: { category: CategoryId; name: string; interactive?: boolean; design?: CustomDesign; animate?:boolean }) {
  const canvas=useRef<HTMLCanvasElement>(null), angle=useRef(-.35), drag=useRef<number|null>(null);
  const designRef=useRef(design),updateMesh=useRef<(()=>void)|null>(null),redraw=useRef<(()=>void)|null>(null);
  designRef.current=design;
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const el=canvas.current; if(!el) return;
    const gl=el.getContext("webgl2",{alpha:true,antialias:true}); if(!gl) { setFailed(true); return; }
    const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s;};
    const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment),prog=gl.createProgram()!;
    gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs);setFailed(true);return;}
    gl.useProgram(prog);const buf=gl.createBuffer();let data=geometry(parts(category,name,designRef.current));gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [attr,count,offset] of [["p",3,0],["n",3,12],["c",4,24]] as const){const loc=gl.getAttribLocation(prog,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,40,offset);}
    const a=gl.getUniformLocation(prog,"angle"),aspect=gl.getUniformLocation(prog,"aspect");gl.enable(gl.DEPTH_TEST);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");let frame=0,last=0,visible=true;
    const draw=(now:number)=>{frame=0;if(last&&animate&&!reduced.matches&&now-last<32){frame=requestAnimationFrame(draw);return;}
      const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
      if(animate&&!reduced.matches && drag.current===null) angle.current+=dt*(interactive?.32:.14);
      const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.max(1,Math.round(el.clientWidth*dpr)),h=Math.max(1,Math.round(el.clientHeight*dpr));
      if(el.width!==w||el.height!==h){el.width=w;el.height=h;}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(a,angle.current);gl.uniform1f(aspect,w/h);gl.drawArrays(gl.TRIANGLES,0,data.length/10);
      if(visible&&!document.hidden&&animate&&!reduced.matches) frame=requestAnimationFrame(draw);
    };
    redraw.current=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw);};
    updateMesh.current=()=>{data=geometry(parts(category,name,designRef.current));gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);redraw.current?.();};
    const sync=()=>{cancelAnimationFrame(frame);frame=0;last=0;redraw.current?.();};
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});observer.observe(el);
    const resize=new ResizeObserver(()=>redraw.current?.());resize.observe(el);
    document.addEventListener("visibilitychange",sync);reduced.addEventListener("change",sync);sync();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();redraw.current=null;updateMesh.current=null;document.removeEventListener("visibilitychange",sync);reduced.removeEventListener("change",sync);gl.deleteBuffer(buf);gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[category,name,interactive,animate]);
  useEffect(()=>{updateMesh.current?.();},[design]);
  if(failed) return <div className="studio-fallback">{name}</div>;
  return <div className={"studio-object"+(interactive?" studio-interactive":"")}>
    <div className="studio-shadow" />
    <canvas ref={canvas} aria-label={`${name} dimensional product preview`} role="img" tabIndex={interactive?0:undefined}
      onKeyDown={e=>{if(interactive&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();angle.current+=e.key==="ArrowLeft"?-.3:.3;redraw.current?.();}}}
      onPointerDown={e=>{if(!interactive)return;drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{if(drag.current===null)return;angle.current+=(e.clientX-drag.current)*.012;drag.current=e.clientX;redraw.current?.();}}
      onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} />
  </div>;
}
