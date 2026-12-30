"use client";
import { ReactNode, useEffect, useRef } from "react";

const VS = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
const FS = `precision mediump float;varying vec2 v;uniform sampler2D img;uniform float time,blur,grade;uniform float on[12];
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
vec4 tex(vec2 p){return texture2D(img,p);}
float spread(vec2 p,float r){float s=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;s+=tex(p+r*vec2(cos(t),sin(t))).a;}return s/12.;}
float height(vec2 p){vec4 c=tex(p);return dot(c.rgb,vec3(.3,.6,.1))*.35+noise(p*vec2(14.,5.))*.5*c.a+noise(p*320.)*.06;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 vec4 c=vec4(0.);for(int i=0;i<6;i++)c+=tex(v+vec2(float(i)*blur*.02,0.))/6.; /* 11 motion blur */
 vec3 base=c.a>0.?min(c.rgb,1.):vec3(0.);
 float e=.004,h=height(v);
 vec3 n=normalize(vec3(h-height(v+vec2(e,0.)),h-height(v+vec2(0.,e)),.06));n=normalize(mix(vec3(0,0,1),n,on[1])); /* 1,2 texture + normals */
 vec3 L=normalize(vec3(-.8,-.35,.55));
 float diff=max(dot(n,L),0.),lum=dot(base,vec3(.3,.6,.1));
 float spec=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),mix(8.,48.,lum))*mix(.05,.3,lum); /* 3 roughness */
 vec3 col=base*(vec3(.62,.66,.78)+vec3(.62,.46,.28)*diff)+spec*2.*on[2]*vec3(1.,.82,.55);
 col=mix(base,col,on[3])*(1.+on[0]*(noise(v*240.)-.5)*.45); /* 4 golden hour */
 col*=mix(1.,mix(.45,1.,smoothstep(.45,1.,spread(v,.045))),on[5]); /* 6 AO */
 float edge=clamp(c.a-spread(v,.015),0.,1.);
 col+=edge*(base+.25)*vec3(1.,.45,.2)*1.3*on[6]; /* 7 subsurface */
 col+=edge*max(1.-tex(v-vec2(.02,.008)).a,0.)*vec3(1.,.7,.35)*2.*on[3]; /* rim */
 col+=smoothstep(.75,1.2,dot(col,vec3(.33)))*vec3(.3,.22,.12)*on[9]; /* 10 bloom */
 col=mix(base,aces(col*.95*1.05),grade*on[11]);  /* 12 ACES */
 float shadow=spread(v-vec2(.045,.035),.04)*.45*on[4]; /* 5 soft shadow */
 vec4 bg=vec4(0.,0.,0.,shadow);
 if(v.y>.87){vec4 r=tex(vec2(v.x,1.74-v.y));float a=r.a*.45*on[7]*(1.-smoothstep(.87,1.,v.y));bg=vec4(r.rgb*a,a+shadow*(1.-a));} /* 8 reflection */
 vec4 o=vec4(col*c.a,c.a)+bg*(1.-c.a);
 float fog=noise(v*3.+vec2(time*.08,0.))*.12*smoothstep(.3,1.,v.y); /* 9 haze + dust */
 float dust=step(.996,hash(floor((v+vec2(time*.01,-time*.02))*120.)))*.35;
 float f=on[8]*(fog*1.8+dust)*smoothstep(0.,.15,v.x)*smoothstep(1.,.85,v.x);
 gl_FragColor=o+vec4(1.,.86,.66,1.)*f*(1.-o.a*.7);
}`;

export default function Fx({ src, live, grade = true, off = "", children }: { src?: string; live?: boolean; grade?: boolean; off?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!, flat = el.firstElementChild as HTMLElement;
    const canvas = document.createElement("canvas");
    canvas.width = 600; canvas.height = 700; canvas.className = "absolute inset-0 h-full w-full";
    const gl = canvas.getContext("webgl");
    if (!gl) return;
    const prog = gl.createProgram()!;
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([type, code]) => {
      const s = gl.createShader(type as number)!;
      gl.shaderSource(s, code as string); gl.compileShader(s); gl.attachShader(prog, s);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    let frame = 0, dead = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const pad = document.createElement("canvas"); pad.width = 600; pad.height = 700;
      const k = Math.min(540 / img.width, 580 / img.height), w = img.width * k, h = img.height * k;
      pad.getContext("2d")!.drawImage(img, (600 - w) / 2, 600 - h, w, h);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pad);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform1f(u("grade"), grade ? 1 : 0);
      const hidden = off.split(",");
      gl.uniform1fv(u("on[0]"), Array.from({ length: 12 }, (_, i) => (hidden.includes(String(i)) ? 0 : 1)));
      el.appendChild(canvas); flat.style.visibility = "hidden";
      const start = performance.now();
      const draw = (now: number) => {
        const t = (now - start) / 1000;
        gl.uniform1f(u("time"), t);
        gl.uniform1f(u("blur"), live && !still && !hidden.includes("10") ? Math.max(0, 1 - t / .4) : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (live && !still) frame = requestAnimationFrame(draw);
      };
      draw(start);
    };
    const svg = flat.querySelector("svg");
    if (src) img.src = src;
    else if (svg) {
      const copy = svg.cloneNode(true) as SVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", "480"); copy.setAttribute("height", "560");
      copy.querySelectorAll("text").forEach(t => (t.style.fontFamily = "Impact, sans-serif"));
      img.src = "data:image/svg+xml," + encodeURIComponent(copy.outerHTML);
    }
    return () => { dead = true; cancelAnimationFrame(frame); canvas.remove(); flat.style.visibility = ""; gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [src, live, grade, off]);
  return <div ref={box} className="fx"><div className="h-full w-full">{children}</div></div>;
}
