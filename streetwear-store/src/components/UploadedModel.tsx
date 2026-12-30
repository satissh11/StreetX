"use client";
import { useEffect, useRef, useState } from "react";
import { modelOperation } from "@/data/model-store";

export default function UploadedModel({ modelKey, name, active = true }: { modelKey: string; name: string; active?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stopped = false, cleanup = () => {};
    setError(false);
    async function start() {
      const blob = await modelOperation(modelKey, "get");
      if (!blob) throw new Error("Missing model");
      const [THREE, { GLTFLoader }] = await Promise.all([import("three"), import("three/examples/jsm/loaders/GLTFLoader.js")]);
      const gltf = await new GLTFLoader().parseAsync(await blob.arrayBuffer(), "");
      const disposeScene = () => gltf.scene.traverse(o => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(m => { for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose(); m.dispose(); });
        }
      });
      if (stopped || !el) { disposeScene(); return; }
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
      camera.position.set(0, 0, 3.8);
      const pivot = new THREE.Group();
      const box = new THREE.Box3().setFromObject(gltf.scene), center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3()), scale = 1.8 / Math.max(size.x, size.y, size.z, .001);
      gltf.scene.position.sub(center);
      const scaled = new THREE.Group(); scaled.scale.setScalar(scale); scaled.add(gltf.scene); pivot.add(scaled); scene.add(pivot);
      scene.add(new THREE.HemisphereLight(0xfff5df, 0xb7c9e5, 2.1));
      const key = new THREE.DirectionalLight(0xffe0ad, 3); key.position.set(3, 4, 5); scene.add(key);
      let angle = 0, pointer: number | null = null, frame = 0, last = 0;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      const resize = () => {
        if (!el) return;
        const w = Math.max(el.clientWidth, 1), h = Math.max(el.clientHeight, 1);
        renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
      };
      const observer = new ResizeObserver(resize); observer.observe(el); resize();
      const down = (e: PointerEvent) => { pointer = e.clientX; renderer.domElement.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => { if (pointer !== null) { angle += (e.clientX-pointer)*.012; pointer=e.clientX; } };
      const up = () => { pointer=null; };
      renderer.domElement.addEventListener("pointerdown", down);
      renderer.domElement.addEventListener("pointermove", move);
      renderer.domElement.addEventListener("pointerup", up);
      renderer.domElement.addEventListener("pointercancel", up);
      const draw = (now: number) => {
        if (last && active && !reduced.matches && pointer === null) angle += Math.min(50,now-last)*.00025;
        last=now; pivot.rotation.y=angle; renderer.render(scene,camera);
        if (!document.hidden) frame=requestAnimationFrame(draw);
      };
      const sync = () => { cancelAnimationFrame(frame); last=0; if (!document.hidden) frame=requestAnimationFrame(draw); };
      document.addEventListener("visibilitychange",sync); sync();
      cleanup = () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange",sync);
        renderer.domElement.remove(); renderer.dispose(); disposeScene(); };
    }
    void start().catch(() => { if (!stopped) setError(true); });
    return () => { stopped=true; cleanup(); };
  }, [modelKey, active]);
  return <div className="uploaded-model" role="img" aria-label={name}><div ref={host} />{error && <p>3D model could not be displayed.</p>}</div>;
}
