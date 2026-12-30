"use client";
import { useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import type { Product } from "@/data/products";
import { clothMesh, clothTexture, clothMask, shapes } from "./cloth-mesh";

export type Spin = { angle: number; speed: number; dragging: boolean; resumeAt: number; target?: number };
const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in float side;
layout(location=4) in float ao;
uniform float angle, aspect, meshScale, jolt;
out vec3 N, P;
out vec2 tex;
out float S, A;
void main() {
  float c=cos(angle), s=sin(angle);
  mat3 rot=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  vec3 local=pos*meshScale;
  local.x+=jolt*(.5+abs(pos.y)*.5);
  vec3 p=rot*local;
  p.yz=mat2(.998,-.063,.063,.998)*p.yz;
  N=rot*normal; N.yz=mat2(.998,-.063,.063,.998)*N.yz;
  P=p; tex=uv; S=side; A=ao;
  float z=3.65-p.z;
  gl_Position=vec4(p.x*2.48/aspect,p.y*2.48, z*1.002-.2002,z);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 N, P;
in vec2 tex;
in float S, A;
uniform vec3 base, oldColor;
uniform float customArt;
uniform sampler2D artwork, artworkBack, maskMap;
uniform float fire, clockTime;
out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p) {
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main() {
  float coverage=texture(maskMap,tex).a;
  if(coverage<.02) discard;
  float fine=noise(tex*vec2(510.,600.));
  float weave=sin(tex.x*2400.)*sin(tex.y*2800.);
  float alias=1.-smoothstep(.001,.004,max(fwidth(tex.x),fwidth(tex.y)));
  float grain=(fine-.5)*.055+weave*.012*alias;
  float sideFold=smoothstep(.17,.44,abs(tex.x-.5));
  float drape=sin(tex.x*58.+sin(tex.y*12.)*2.7)*sideFold;
  float hem=sin(tex.y*83.+tex.x*17.)*smoothstep(.68,.95,tex.y);
  float relief=drape*.004+hem*.0015+grain*.0015;
  vec3 n=normalize(N);
  vec3 dx=dFdx(P), dy=dFdy(P);
  vec3 r1=cross(dy,n), r2=cross(n,dx);
  float det=dot(dx,r1);
  n=normalize(abs(det)*n-sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2)+vec3(0.,0.,.00000001));
  vec3 view=normalize(vec3(0,0,3.65)-P);
  vec3 L=normalize(vec3(-.85,.72,.55));
  vec3 H=normalize(L+view);
  float nl=max(dot(n,L),0.), nv=max(dot(n,view),.001), nh=max(dot(n,H),0.);
  float rough=clamp(.78+grain*.8,.55,.95);
  float a=rough*rough, a2=a*a;
  float denom=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159*denom*denom);
  float k=(rough+1.)*(rough+1.)/8.;
  float G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);
  float F=.045+.955*pow(1.-max(dot(view,H),0.),5.);
  float spec=D*G*F/max(4.*nl*nv,.001);
  vec3 cloth=base;
  float flame=0.;
  if(fire>=0.) {
    float turbulence=noise(tex*vec2(12.,9.)+vec2(0.,clockTime*1.5));
    float front=1.22-fire*1.5;
    float band=tex.y-front+(turbulence-.5)*.18;
    cloth=mix(oldColor,base,smoothstep(-.045,.045,band));
    flame=(1.-smoothstep(.015,.085,abs(band)))*(1.-smoothstep(.8,1.,fire));
  }
  vec4 art=S>0. ? texture(artwork,tex) : texture(artworkBack,vec2(1.-tex.x,tex.y));
  if(customArt<.5 && S>0.) {
    float ink=dot(base,vec3(.3,.6,.1))>.53?.015:.85;
    art.rgb=mix(art.rgb,vec3(ink),smoothstep(.8,.95,art.r));
  }
  cloth=mix(cloth,pow(art.rgb,vec3(2.2)),art.a);
  float ao=mix(.58,1.,A);
  vec3 warm=vec3(1.35,.86,.46), cool=vec3(.38,.46,.62);
  vec3 col=cloth*(cool*.63+warm*nl)*ao*(1.+grain);
  col+=vec3(.017,.018,.020)*ao;
  col*=1.+drape*.12+hem*.05;
  float sheen=pow(1.-nv,3.)*nl;
  col+=vec3(.09,.085,.075)*sheen;
  col+=warm*spec*nl*.7;
  vec3 refl=reflect(-view,n);
  float softbox=pow(max(dot(refl,normalize(vec3(-.6,.8,.4))),0.),18.);
  float fres=pow(1.-nv,4.);
  col+=vec3(.65,.76,1.)*(softbox*.12+fres*.045);
  float rim=pow(1.-nv,2.)*max(dot(-n,L),0.);
  col+=cloth*warm*rim*.38;
  col=mix(col,vec3(.53,.47,.39),smoothstep(3.5,5.5,3.65-P.z)*.08);
  col+=vec3(3.5,.68,.055)*flame;
  outColor=vec4(col/4.,coverage);
}`;
const postVertex = `#version 300 es
layout(location=0) in vec2 p;
out vec2 uv;
void main(){uv=p*.5+.5; gl_Position=vec4(p,0,1);}`;
const postFragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D scene;
uniform vec2 pixel;
uniform float velocity, time, transparentBg;
out vec4 outColor;
vec3 aces(vec3 x) {
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,289.1)))*45758.54);}
void main() {
  vec4 c=texture(scene,uv);
  vec2 blur=vec2(velocity*.0015,0.);
  if(abs(velocity)>.01) {
    c=(c+texture(scene,uv+blur)+texture(scene,uv-blur))/3.;
  }
  vec3 glow=vec3(0.);
  for(int i=0;i<8;i++){
    float t=float(i)*.785398;
    vec3 q=texture(scene,uv+vec2(cos(t),sin(t))*pixel*4.).rgb*4.;
    glow+=max(q-vec3(1.15),vec3(0.))/8.;
  }
  vec3 bg=mix(vec3(.34,.31,.27),vec3(.68,.60,.48),exp(-length((uv-vec2(.28,.78))*vec2(1.1,.8))*2.));
  bg+=vec3(.035,.05,.075)*uv.x;
  vec2 sh=vec2((uv.x-.5)*5.,(uv.y-.08)*37.);
  float shadow=exp(-dot(sh,sh));
  bg*=1.-shadow*.43;
  float dust=step(.9985,hash(floor(uv*350.+vec2(time*.2,0.))));
  bg+=dust*.035*exp(-length(uv-vec2(.25,.8))*3.);
  vec3 col=mix(bg,c.rgb*4.,c.a)+glow*.16;
  if(transparentBg>.5) {
    vec3 surface=c.rgb*4./max(c.a,.001)+glow*.16;
    outColor=vec4(pow(aces(surface*.95),vec3(1./2.2)),c.a);
  } else outColor=vec4(pow(aces(col*.95),vec3(1./2.2)),1.);
}`;

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#",""),16);
  return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255].map(v => Math.pow(v,2.2)) as [number,number,number];
}
function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p=gl.createProgram()!;
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as const) {
    const s=gl.createShader(type)!; gl.shaderSource(s,src); gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) { const e=gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(e || "Shader failed"); }
    gl.attachShader(p,s); gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "Program failed");
  return p;
}

export default function ClothCanvas({ p, color, size, spin, staticView = false, autoRotate = true, viewSide }: {
  p: Product; color: string; size: string; spin: MutableRefObject<Spin>; staticView?: boolean;
  autoRotate?: boolean; viewSide?: "front" | "back";
}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [failed,setFailed]=useState(false);
  const scales: Record<string,number> = { S:.88, M:.95, L:1.02, XL:1.09 };
  const props=useRef({p,color,size}); props.current={p,color,size};
  const fit=useRef({size, scale:scales[size] ?? .95, at:-10000});
  useEffect(() => {
    if (fit.current.size !== size) {
      fit.current.size=size;
      fit.current.at=performance.now();
    }
  },[size]);
  const transition=useRef({color, old:color, at:-10000});
  useEffect(() => {
    if(transition.current.color !== color) {
      transition.current={color,old:transition.current.color,at:performance.now()};
    }
  },[color]);
  useEffect(() => {
    const el=canvas.current!;
    const context=el.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!context) { setFailed(true); return; }
    const gl: WebGL2RenderingContext = context;
    let main: WebGLProgram, post: WebGLProgram;
    try { main=program(gl,vertex,fragment); post=program(gl,postVertex,postFragment); }
    catch { setFailed(true); return; }
    const mesh=clothMesh(p.kind);
    const buffer=gl.createBuffer(), vao=gl.createVertexArray(), quad=gl.createVertexArray(), qb=gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    for(const [loc,count,offset] of [[0,3,0],[1,3,3],[2,2,6],[3,1,8],[4,1,9]]) {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,count,gl.FLOAT,false,40,offset*4);
    }
    gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER,qb);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const art=gl.createTexture(), back=gl.createTexture(), mask=gl.createTexture(), target=gl.createTexture(), depth=gl.createRenderbuffer(), fb=gl.createFramebuffer();
    for (const tex of [art,back]) {
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
    }
    gl.bindTexture(gl.TEXTURE_2D,mask);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,clothMask(p.kind));
    for(const tex of [art,back,mask,target]) {
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    }
    let alive=true, frame=0, last=0, width=0, height=0, visible=true;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let lastPrint: string | undefined | null = null;
    let lastBack: string | undefined;
    let lastFull: boolean | undefined;
    let textureVersion=0;
    const observer=new IntersectionObserver(entries => { visible=entries[0].isIntersecting; last=0; });
    observer.observe(el);
    const u=(prog: WebGLProgram,name: string)=>gl.getUniformLocation(prog,name);
    const uniforms=Object.fromEntries(["angle","aspect","meshScale","jolt","base","oldColor","fire","clockTime","artwork","artworkBack","maskMap","customArt"].map(n=>[n,u(main,n)]));
    const pu=Object.fromEntries(["scene","pixel","velocity","time","transparentBg"].map(n=>[n,u(post,n)]));
    let previousStatic = "";
    let homeMoving = false;
    function draw(now: number) {
      if(!alive) return;
      frame=requestAnimationFrame(draw);
      if(!visible || document.hidden) { last=0; return; }
      const dt=last?Math.min(50,now-last):0; last=now;
      const s=spin.current;
      const hover = staticView && !media.matches && matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !!el.closest(".rail-piece")?.matches(":hover");
      if(hover) {
        s.angle+=dt*.00032; s.speed=.32; homeMoving=true;
      } else if(staticView && homeMoving) {
        const target=Math.round(s.angle/(Math.PI*2))*Math.PI*2;
        const delta=target-s.angle;
        s.angle+=delta*(1-Math.exp(-dt/220));
        s.speed=delta*3;
        if(Math.abs(delta)<.001) { s.angle=target; s.speed=0; homeMoving=false; previousStatic=""; }
      } else if(!s.dragging && s.target !== undefined) {
        const delta=s.target-s.angle;
        s.angle=media.matches ? s.target : s.angle+delta*(1-Math.exp(-dt/130));
        s.speed=0;
        if(Math.abs(delta)<.002 || media.matches) { s.angle=s.target; s.target=undefined; }
      } else if(autoRotate && !staticView && !media.matches && !s.dragging && now>=s.resumeAt) {
        s.angle+=dt*.00042; s.speed=.42;
      } else if(!s.dragging) s.speed=0;
      const dpr=Math.min(devicePixelRatio||1,1.75);
      const w=Math.max(1,Math.round(el.clientWidth*dpr)), h=Math.max(1,Math.round(el.clientHeight*dpr));
      if(w!==width || h!==height) {
        width=w; height=h; el.width=w; el.height=h;
        gl.bindTexture(gl.TEXTURE_2D,target);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.bindRenderbuffer(gl.RENDERBUFFER,depth); gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,target,0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      }
      const tr=transition.current;
      const raw=media.matches?1:Math.min(1,(now-tr.at)/2100);
      const t=raw*raw*(3-2*raw);
      const f=fit.current;
      const targetScale=scales[props.current.size] ?? .95;
      f.scale=media.matches?targetScale:f.scale+(targetScale-f.scale)*(1-Math.exp(-dt/105));
      const elapsed=Math.max(0,(now-f.at)/1000);
      const shake=media.matches || elapsed>.4 ? 0 : .012*Math.sin(elapsed*65)*Math.exp(-elapsed*11);
      const signature = `${width}:${height}:${props.current.color}:${f.scale.toFixed(4)}:${shake.toFixed(4)}:${props.current.p.printDesign?.png ?? ""}`;
      if (staticView && !hover && !homeMoving && t>=1 && signature===previousStatic) return;
      previousStatic=signature;
      gl.viewport(0,0,width,height); gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(main); gl.bindVertexArray(vao);
      gl.uniform1f(uniforms.angle,s.angle); gl.uniform1f(uniforms.aspect,width/height);
      gl.uniform1f(uniforms.meshScale,f.scale); gl.uniform1f(uniforms.jolt,shake);
      gl.uniform3fv(uniforms.base,rgb(props.current.color)); gl.uniform3fv(uniforms.oldColor,rgb(tr.old));
      gl.uniform1f(uniforms.customArt,props.current.p.printDesign ? 1 : 0);
      gl.uniform1f(uniforms.fire,t<1?t:-1); gl.uniform1f(uniforms.clockTime,now*.001);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,art); gl.uniform1i(uniforms.artwork,0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,mask); gl.uniform1i(uniforms.maskMap,1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,back); gl.uniform1i(uniforms.artworkBack,2);
      gl.activeTexture(gl.TEXTURE0);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/10);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(post); gl.bindVertexArray(quad); gl.bindTexture(gl.TEXTURE_2D,target);
      gl.uniform1i(pu.scene,0); gl.uniform2f(pu.pixel,1/width,1/height);
      gl.uniform1f(pu.velocity,media.matches?0:s.speed); gl.uniform1f(pu.time,now*.001);
      gl.uniform1f(pu.transparentBg,staticView?1:0);
      gl.drawArrays(gl.TRIANGLES,0,6);
      const design=props.current.p.printDesign;
      const print=design?.png;
      if(print!==lastPrint || design?.backPng!==lastBack || design?.fullCanvas!==lastFull) {
        lastPrint=print; lastBack=design?.backPng; lastFull=design?.fullCanvas;
        const version=++textureVersion;
        Promise.all([
          clothTexture(p.kind,print,false,design?.fullCanvas),
          clothTexture(p.kind,design?.backPng,true,design?.fullCanvas)
        ]).then(([c,b]) => {
          if(!alive || version!==textureVersion) return;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D,art); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
          gl.bindTexture(gl.TEXTURE_2D,back); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,b);
          previousStatic="";
        }).catch(()=>{});
      }
    }
    frame=requestAnimationFrame(draw);
    return () => {
      alive=false; cancelAnimationFrame(frame); observer.disconnect();
      gl.deleteBuffer(buffer); gl.deleteBuffer(qb); gl.deleteVertexArray(vao); gl.deleteVertexArray(quad);
      gl.deleteTexture(art); gl.deleteTexture(back); gl.deleteTexture(mask); gl.deleteTexture(target); gl.deleteRenderbuffer(depth); gl.deleteFramebuffer(fb);
      gl.deleteProgram(main); gl.deleteProgram(post);
    };
  },[p.kind,spin,staticView,autoRotate]);
  if(failed) return <svg viewBox="0 0 240 280" className="cloth-fallback" role="img" aria-label={p.name + " flat preview"}>
    <defs><linearGradient id="fallback-cloth" x2="1" y2=".7">
      <stop stopColor="#000" stopOpacity=".25" /><stop offset=".45" stopColor="#fff" stopOpacity=".15" />
      <stop offset="1" stopColor="#000" stopOpacity=".3" />
    </linearGradient></defs>
    <path d={shapes[p.kind]} fill={color} /><path d={shapes[p.kind]} fill="url(#fallback-cloth)" />
    {viewSide === "back" ? p.printDesign?.backPng && <image href={p.printDesign.backPng} width="240" height="280" /> :
      p.printDesign ? <image href={p.printDesign.png} {...(p.printDesign.fullCanvas ? { x:0,y:0,width:240,height:280 } : { x:70,y:78,width:100,height:90 })} /> :
      <text x="120" y="130" fill="#fff" fontSize="18" textAnchor="middle">StreetX</text>}
  </svg>;
  return <canvas ref={canvas} className="cloth-canvas" aria-label={p.name + " 3D garment"} />;
}
