import type { Kind } from "@/data/products";

export const shapes: Record<Kind, string> = {
  tee: "M70 45 Q85 39 100 35 Q120 58 140 35 Q157 39 170 45 Q190 59 225 90 L200 125 Q187 118 175 108 Q173 160 178 250 Q120 256 62 250 Q67 160 65 108 Q53 118 40 125 L15 90 Q48 59 70 45Z",
  jersey: "M72 42 Q88 38 100 34 L120 62 L140 34 Q153 38 168 42 Q195 58 215 80 L195 118 Q183 112 172 105 Q170 170 176 255 Q120 260 64 255 Q70 170 68 105 Q55 112 45 118 L25 80 Q50 54 72 42Z",
  hoodie: "M75 55 Q80 12 120 12 Q160 12 165 55 Q183 63 195 70 Q210 137 228 225 L198 232 Q186 180 175 130 Q174 192 178 255 Q120 259 62 255 Q66 192 65 130 Q53 180 42 232 L12 225 Q30 137 45 70 Q58 62 75 55Z",
  jacket: "M75 40 L105 30 L120 48 L135 30 L165 40 Q182 49 198 62 Q210 142 225 230 L196 236 Q185 176 176 120 Q174 178 178 248 Q120 253 62 248 Q66 178 64 120 Q55 176 44 236 L15 230 Q30 142 42 62 Q58 49 75 40Z",
};

const cache = new Map<Kind, Float32Array>();
const W = 180, H = 210;
export function clothMesh(kind: Kind): Float32Array {
  const saved = cache.get(kind);
  if (saved) return saved;
  const ctx = document.createElement("canvas").getContext("2d")!;
  const path = new Path2D(shapes[kind]);
  const stride = W + 1;
  const dist = new Float32Array(stride * (H + 1));
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
    dist[y * stride + x] = ctx.isPointInPath(path, x * 240 / W, y * 280 / H) ? 1000 : 0;
  }
  for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) {
    const i = y * stride + x;
    if (dist[i]) dist[i] = Math.min(dist[i], dist[i-1]+1, dist[i-stride]+1, dist[i-stride-1]+1.414, dist[i-stride+1]+1.414);
  }
  for (let y = H-1; y > 0; y--) for (let x = W-1; x > 0; x--) {
    const i = y * stride + x;
    if (dist[i]) dist[i] = Math.min(dist[i], dist[i+1]+1, dist[i+stride]+1, dist[i+stride+1]+1.414, dist[i+stride-1]+1.414);
  }
  const smooth = (a: number, b: number, v: number) => {
    const t = Math.max(0, Math.min(1, (v-a)/(b-a))); return t*t*(3-2*t);
  };
  function height(x: number, y: number) {
    const u = x/W, v = y/H;
    const d = dist[Math.max(0, Math.min(H, y)) * stride + Math.max(0, Math.min(W, x))] || 0;
    const rim = smooth(0, 9, d);
    const body = .13 + .10 * Math.sin(Math.PI * v);
    const folds = .022 * Math.sin(38*u + 5*Math.sin(5*v)) * Math.pow(Math.abs(u-.5)*2, 1.5)
      + .012 * Math.sin(25*v + 15*u) * smooth(.65, .94, v);
    return rim * (body + folds);
  }
  const vertices: number[] = [];
  function vertex(x: number, y: number, side: number) {
    const u = x/W, v = y/H, z = height(x,y);
    const dx = (height(Math.min(W,x+1),y)-height(Math.max(0,x-1),y))/(4/W*1.7);
    const dy = (height(x,Math.min(H,y+1))-height(x,Math.max(0,y-1)))/(4/H*2);
    const nx = -dx, ny = dy, nz = side;
    const n = Math.hypot(nx, ny, nz);
    vertices.push((u-.5)*1.7, (.5-v)*2, z*side, nx/n, ny/n, nz/n, u, v, side,
      smooth(0, 5, dist[y*stride+x]));
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let near = false;
    for (let yy=Math.max(0,y-1); yy<=Math.min(H,y+2) && !near; yy++)
      for (let xx=Math.max(0,x-1); xx<=Math.min(W,x+2); xx++)
        if (dist[yy*stride+xx]) { near=true; break; }
    if (!near) continue;
    for (const side of [1,-1]) {
      vertex(x,y,side); vertex(x+1,y,side); vertex(x,y+1,side);
      vertex(x+1,y,side); vertex(x+1,y+1,side); vertex(x,y+1,side);
    }
  }
  const mesh = new Float32Array(vertices); cache.set(kind, mesh); return mesh;
}

export function clothMask(kind: Kind): HTMLCanvasElement {
  const canvas=document.createElement("canvas"); canvas.width=960; canvas.height=1120;
  const c=canvas.getContext("2d")!; c.scale(4,4); c.fillStyle="#fff"; c.fill(new Path2D(shapes[kind]));
  return canvas;
}

export async function clothTexture(kind: Kind, print?: string, back = false, fullCanvas = false): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas"); canvas.width = 480; canvas.height = 560;
  const c = canvas.getContext("2d")!; c.scale(2,2);
  c.save(); c.clip(new Path2D(shapes[kind]));
  c.strokeStyle = "rgba(0,0,0,.30)"; c.lineWidth = 1.5;
  const seams = ["M66 239 Q120 245 174 239", "M67 110 Q77 145 70 215 M173 110 Q163 145 170 215"];
  if (kind === "tee") seams.push("M98 36 Q120 68 142 36 M19 91l23 27 M221 91l-23 27");
  if (kind === "hoodie") seams.push("M92 55 Q120 90 148 55 M85 225l12-45h46l12 45Z");
  if (kind === "jacket") seams.push("M120 48V248 M78 170h25 M137 170h25");
  if (kind === "jersey") seams.push("M100 34l20 34 20-34 M35 86l17 25 M205 86l-17 25");
  seams.forEach(s => c.stroke(new Path2D(s)));
  c.save(); c.translate(0,-1);
  c.strokeStyle="rgba(255,255,255,.16)"; c.lineWidth=.8;
  seams.forEach(s => c.stroke(new Path2D(s)));
  c.restore();
  if (kind === "tee" || kind === "jersey") {
    c.strokeStyle="rgba(0,0,0,.42)"; c.lineWidth=3;
    c.stroke(new Path2D(kind === "tee" ? "M98 36 Q120 68 142 36" : "M100 35 L120 66 L140 35"));
    c.strokeStyle="rgba(255,255,255,.16)"; c.lineWidth=.8;
    c.stroke(new Path2D(kind === "tee" ? "M96 37 Q120 73 144 37" : "M97 37 L120 70 L143 37"));
  }
  c.restore();
  if (print) {
    const img = new Image(); img.src = print; await img.decode();
    if (fullCanvas || back) c.drawImage(img,0,0,240,280);
    else c.drawImage(img,70,78,100,90);
  } else if (!back) {
    c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `${kind === "jersey" ? 48 : 18}px Impact, sans-serif`;
    c.fillText(kind === "jersey" ? "04" : "StreetX", kind === "jacket" ? 151 : 120, 127);
  }
  return canvas;
}
