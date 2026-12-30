// A single photograph becomes a textured, shallow relief model. Its unseen back
// is inferred from the same photo, so it is suitable for visual mockups.
type Mesh = { positions:Float32Array; normals:Float32Array; uv:Float32Array; faceCount:number; texture:string };
const loadImage = (src:string) => new Promise<HTMLImageElement>((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
});
export async function preparePhoto(file:File) {
  const bitmap=await createImageBitmap(file);
  const canvas=document.createElement("canvas"),scale=Math.min(1,640/Math.max(bitmap.width,bitmap.height));
  const w=canvas.width=Math.max(1,Math.round(bitmap.width*scale)),h=canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext("2d")!;ctx.drawImage(bitmap,0,0,w,h);bitmap.close();
  const image=ctx.getImageData(0,0,w,h),data=image.data;
  // Remove only a near-uniform background connected to the image border.
  const corners=[0,(w-1)*4,(h-1)*w*4,(w*h-1)*4];
  const bg=[0,1,2].map(c=>corners.reduce((s,k)=>s+data[k+c],0)/4);
  const uniform=corners.every(k=>Math.hypot(...bg.map((v,c)=>v-data[k+c]))<55);
  if(uniform) {
    const original=new Uint8ClampedArray(data);
    const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
    const visit=(i:number)=>{if(i<0||i>=w*h||seen[i])return;seen[i]=1;const k=i*4;
      if(data[k+3]<20||Math.hypot(data[k]-bg[0],data[k+1]-bg[1],data[k+2]-bg[2])<42){queue[tail++]=i;data[k+3]=0;}};
    for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
    while(head<tail){const i=queue[head++],x=i%w;if(x>0)visit(i-1);if(x<w-1)visit(i+1);visit(i-w);visit(i+w);}
    if(tail>w*h*.92)data.set(original);
    ctx.putImageData(image,0,0);
  }
  return canvas.toDataURL("image/png");
}
export async function buildPhotoMesh(texture:string):Promise<Mesh> {
  const img=await loadImage(texture),canvas=document.createElement("canvas");
  const w=canvas.width=img.width,h=canvas.height=img.height,ctx=canvas.getContext("2d")!;
  ctx.drawImage(img,0,0);const pixels=ctx.getImageData(0,0,w,h).data;
  const nx=Math.max(8,Math.round(80*w/Math.max(w,h))),ny=Math.max(8,Math.round(80*h/Math.max(w,h)));
  const mask=new Uint8Array(nx*ny),dist=new Float32Array(nx*ny);
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const px=Math.min(w-1,Math.floor((x+.5)*w/nx)),py=Math.min(h-1,Math.floor((y+.5)*h/ny));
    mask[y*nx+x]=pixels[(py*w+px)*4+3]>100?1:0;dist[y*nx+x]=mask[y*nx+x]?1000:0;}
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=y*nx+x;if(dist[i])dist[i]=Math.min(dist[i],x?dist[i-1]+1:1,y?dist[i-nx]+1:1);}
  for(let y=ny-1;y>=0;y--)for(let x=nx-1;x>=0;x--){const i=y*nx+x;if(dist[i])dist[i]=Math.min(dist[i],x<nx-1?dist[i+1]+1:1,y<ny-1?dist[i+nx]+1:1);}
  const positions:number[]=[],normals:number[]=[],uv:number[]=[],aspect=w/h;
  type Point=[number,number,number,number,number];
  function point(x:number,y:number,sign:number):Point {
    let d=0;for(const cy of [y-1,y])for(const cx of [x-1,x])if(cx>=0&&cx<nx&&cy>=0&&cy<ny)d+=dist[cy*nx+cx]/4;
    const z=sign*(.035+.13*Math.min(1,d/10));
    return [(x/nx-.5)*2*aspect,(.5-y/ny)*2,z,x/nx,y/ny];
  }
  function tri(a:Point,b:Point,c:Point) {
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=Math.hypot(...n)||1;
    for(const p of [a,b,c]){positions.push(p[0],p[1],p[2]);normals.push(n[0]/len,n[1]/len,n[2]/len);uv.push(p[3],p[4]);}
  }
  const sides:Point[][]=[];
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)if(mask[y*nx+x]){
    const f=(a:number,b:number,s:number)=>point(a,b,s);
    const tl=f(x,y,1),tr=f(x+1,y,1),bl=f(x,y+1,1),br=f(x+1,y+1,1);
    const TL=f(x,y,-1),TR=f(x+1,y,-1),BL=f(x,y+1,-1),BR=f(x+1,y+1,-1);
    tri(tl,bl,tr);tri(tr,bl,br);tri(TL,TR,BL);tri(TR,BR,BL);
    if(x===0||!mask[y*nx+x-1])sides.push([tl,TL,BL,bl]);
    if(x===nx-1||!mask[y*nx+x+1])sides.push([tr,br,BR,TR]);
    if(y===0||!mask[(y-1)*nx+x])sides.push([tl,tr,TR,TL]);
    if(y===ny-1||!mask[(y+1)*nx+x])sides.push([bl,BL,BR,br]);
  }
  const faceCount=positions.length/3;
  if(!faceCount)throw new Error("No visible product pixels in image.");
  for(const [a,b,c,d] of sides){tri(a,b,c);tri(a,c,d);}
  return {positions:new Float32Array(positions),normals:new Float32Array(normals),uv:new Float32Array(uv),faceCount,texture};
}
export async function downloadPhotoGlb(texture:string,name:string) {
  const mesh=await buildPhotoMesh(texture);
  const png=Uint8Array.from(atob(texture.split(",")[1]),c=>c.charCodeAt(0));
  const chunks=[new Uint8Array(mesh.positions.buffer),new Uint8Array(mesh.normals.buffer),new Uint8Array(mesh.uv.buffer),png];
  let offset=0;const views=chunks.map(bytes=>{const view={buffer:0,byteOffset:offset,byteLength:bytes.length};offset+=(bytes.length+3)&~3;return view;});
  const binary=new Uint8Array(offset);chunks.forEach((bytes,i)=>binary.set(bytes,views[i].byteOffset));
  const count=mesh.positions.length/3;let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<mesh.positions.length;i++){const a=i%3;min[a]=Math.min(min[a],mesh.positions[i]);max[a]=Math.max(max[a],mesh.positions[i]);}
  const json={asset:{version:"2.0",generator:"StreetX photo relief"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],
    meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},material:0,mode:4}]}],
    materials:[{doubleSided:true,alphaMode:"MASK",alphaCutoff:.4,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.75}}],
    textures:[{source:0}],images:[{bufferView:3,mimeType:"image/png"}],buffers:[{byteLength:binary.length}],bufferViews:views,
    accessors:[{bufferView:0,componentType:5126,count,type:"VEC3",min,max},{bufferView:1,componentType:5126,count,type:"VEC3"},{bufferView:2,componentType:5126,count,type:"VEC2"}]};
  const text=new TextEncoder().encode(JSON.stringify(json)),jsonSize=(text.length+3)&~3;
  const glb=new ArrayBuffer(12+8+jsonSize+8+binary.length),dv=new DataView(glb),bytes=new Uint8Array(glb);
  dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,glb.byteLength,true);
  dv.setUint32(12,jsonSize,true);dv.setUint32(16,0x4e4f534a,true);bytes.fill(32,20,20+jsonSize);bytes.set(text,20);
  dv.setUint32(20+jsonSize,binary.length,true);dv.setUint32(24+jsonSize,0x004e4942,true);bytes.set(binary,28+jsonSize);
  const url=URL.createObjectURL(new Blob([glb],{type:"model/gltf-binary"}));
  const link=document.createElement("a");link.href=url;link.download=`${name.replace(/[^a-z0-9-]+/gi,"-")||"streetx-model"}.glb`;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
