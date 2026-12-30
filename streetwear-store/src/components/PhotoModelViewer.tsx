"use client";
import { useEffect, useRef, useState } from "react";
import { buildPhotoMesh } from "@/data/photo-model";

export default function PhotoModelViewer({image,name}:{image:string;name:string}) {
  const canvas=useRef<HTMLCanvasElement>(null),angle=useRef(-.35),drag=useRef<number|null>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=canvas.current;if(!el)return;
    const gl=el.getContext("webgl2",{alpha:true,antialias:true});if(!gl)return;
    let cancelled=false,frame=0,dispose=()=>{};
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const vertex=`#version 300 es
      in vec3 p; in vec3 n; in vec2 uv; uniform float angle,aspect,scale; out vec2 tex; out vec3 normal;
      void main(){float a=cos(angle),b=sin(angle);mat3 r=mat3(a,0.,-b,0.,1.,0.,b,0.,a);
      vec3 q=r*p; normal=r*n; tex=uv;gl_Position=vec4(q.x*scale/aspect,q.y*scale,-q.z*.4,1.);}`;
    const fragment=`#version 300 es
      precision highp float; in vec2 tex; in vec3 normal; uniform sampler2D photo; out vec4 outColor;
      void main(){vec4 c=texture(photo,tex);if(c.a<.4)discard;
      float light=.76+.24*abs(dot(normalize(normal),normalize(vec3(-.6,.8,1.))));outColor=vec4(c.rgb*light,1.);}`;
    const shader=(type:number,src:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,src);gl.compileShader(s);return s;};
    async function init(){
      const mesh=await buildPhotoMesh(image);
      const img=await new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=image;});
      if(cancelled)return;
      const vs=shader(gl!.VERTEX_SHADER,vertex),fs=shader(gl!.FRAGMENT_SHADER,fragment),prog=gl!.createProgram()!;
      gl!.attachShader(prog,vs);gl!.attachShader(prog,fs);gl!.linkProgram(prog);
      if(!gl!.getProgramParameter(prog,gl!.LINK_STATUS)){gl!.deleteProgram(prog);gl!.deleteShader(vs);gl!.deleteShader(fs);return;}
      gl!.useProgram(prog);const buffers:WebGLBuffer[]=[];
      for(const [key,data,size] of [["p",mesh.positions,3],["n",mesh.normals,3],["uv",mesh.uv,2]] as const){
        const buf=gl!.createBuffer()!;buffers.push(buf);gl!.bindBuffer(gl!.ARRAY_BUFFER,buf);gl!.bufferData(gl!.ARRAY_BUFFER,data,gl!.STATIC_DRAW);
        const loc=gl!.getAttribLocation(prog,key);gl!.enableVertexAttribArray(loc);gl!.vertexAttribPointer(loc,size,gl!.FLOAT,false,0,0);}
      const texture=gl!.createTexture();gl!.bindTexture(gl!.TEXTURE_2D,texture);gl!.texImage2D(gl!.TEXTURE_2D,0,gl!.RGBA,gl!.RGBA,gl!.UNSIGNED_BYTE,img);
      gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MIN_FILTER,gl!.LINEAR);gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_MAG_FILTER,gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_S,gl!.CLAMP_TO_EDGE);gl!.texParameteri(gl!.TEXTURE_2D,gl!.TEXTURE_WRAP_T,gl!.CLAMP_TO_EDGE);
      gl!.enable(gl!.DEPTH_TEST);const a=gl!.getUniformLocation(prog,"angle"),aspect=gl!.getUniformLocation(prog,"aspect"),scale=gl!.getUniformLocation(prog,"scale");
      let last=0;const draw=(now:number)=>{if(last&&!reduced.matches&&drag.current===null&&!document.hidden)angle.current+=Math.min(50,now-last)*.00022;last=now;
        const w=Math.max(1,Math.round(el!.clientWidth*Math.min(devicePixelRatio,1.5))),h=Math.max(1,Math.round(el!.clientHeight*Math.min(devicePixelRatio,1.5)));
        if(el!.width!==w||el!.height!==h){el!.width=w;el!.height=h;}gl!.viewport(0,0,w,h);gl!.clearColor(0,0,0,0);gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT);
        gl!.uniform1f(a,angle.current);gl!.uniform1f(aspect,w/h);gl!.uniform1f(scale,.77*Math.min(1,(w/h)/(img.width/img.height)));
        gl!.drawArrays(gl!.TRIANGLES,0,mesh.positions.length/3);if(!document.hidden)frame=requestAnimationFrame(draw);};
      const sync=()=>{cancelAnimationFrame(frame);last=0;if(!document.hidden)frame=requestAnimationFrame(draw);};
      document.addEventListener("visibilitychange",sync);dispose=()=>{document.removeEventListener("visibilitychange",sync);buffers.forEach(b=>gl!.deleteBuffer(b));gl!.deleteTexture(texture);gl!.deleteProgram(prog);gl!.deleteShader(vs);gl!.deleteShader(fs);};
      setReady(true);sync();
    }
    void init().catch(()=>setReady(false));
    return()=>{cancelled=true;cancelAnimationFrame(frame);dispose();};
  },[image]);
  return <div className="photo-model-viewer">
    {!ready&&<img src={image} alt={name}/>}
    <canvas ref={canvas} style={{visibility:ready?"visible":"hidden"}} role="img" aria-label={`${name} photo-based 3D preview`} tabIndex={0}
      onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();angle.current+=e.key==="ArrowLeft"?-.3:.3;}}}
      onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={e=>{if(drag.current!==null){angle.current+=(e.clientX-drag.current)*.012;drag.current=e.clientX;}}}
      onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}/>
  </div>;
}
