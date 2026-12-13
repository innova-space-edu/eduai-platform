import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { bottles, locations, color, volume, type Bench } from "./bench";
export function scene(
  canvas: HTMLCanvasElement,
  action: (source: number, target: number) => void,
  fallback: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(39, 1, 0.1, 80);
  world.background = new T.Color(0xe7f2f5);
  const controls = new OrbitControls(cam, canvas);
  controls.enablePan = false;
  controls.minDistance = 6;
  controls.maxDistance = 26;
  controls.maxPolarAngle = 1.33;
  const root = new T.Group();
  world.add(root);
  const light = new T.DirectionalLight(0xfff4de, 2.1);
  light.position.set(4, 10, 5);
  world.add(new T.HemisphereLight(0xffffff, 0xd8e8ff, 1.85), light);
  const mats = new Map<number, T.MeshStandardMaterial>();
  const boxGeo = new T.BoxGeometry(),
    roundGeo = new T.CylinderGeometry(0.5, 0.5, 1, 36);
  function part(
    g: T.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    c: number,
    round = false,
  ) {
    if (!mats.has(c))
      mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.42 }));
    const m = new T.Mesh(round ? roundGeo : boxGeo, mats.get(c)!);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function label(
    g: T.Object3D,
    text: string,
    y: number,
    z: number,
    w: number,
    c = "#16354b",
  ) {
    const t = document.createElement("canvas");
    t.width = 512;
    t.height = 108;
    const ctx = t.getContext("2d")!;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(0, 0, 512, 108, 24);
    ctx.fill();
    ctx.font = "bold " + Math.min(68, 820 / text.length) + "px Arial";
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.fillText(text, 256, 73, 485);
    const map = new T.CanvasTexture(t);
    map.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(
      new T.SpriteMaterial({ map, transparent: true, depthWrite: false }),
    );
    s.position.set(0, y, z);
    s.scale.set(w, w * 0.211, 1);
    g.add(s);
    return s;
  }
  const navy = 0x234359,
    metal = 0x95aebc,
    white = 0xf9fdff,
    teal = 0x007b76;
  part(root, 13, 0.36, 8, 0, -0.2, 0, navy);
  part(root, 13, 0.12, 8, 0, -0.06, 0, 0xd3e7eb);
  part(root, 8.3, 0.04, 2.8, 0, 0.02, 0.25, 0xaacbd2);
  part(root, 11, 0.15, 1.64, 0, 0.08, -2.75, metal);
  for (const x of [-5.8, 5.8])
    for (const z of [-3.4, 3.4]) part(root, 0.32, 4, 0.32, x, -2.3, z, navy);
  part(root, 105, 0.1, 105, 0, -4.3, 0, 0xb9d2d9);
  const objects: T.Group[] = [],
    homes: T.Vector3[] = [],
    liquid: T.Mesh[] = [],
    rings: T.Mesh[] = [];
  function obj(x: number, y: number, z: number) {
    const g = new T.Group();
    g.position.set(x, y, z);
    objects.push(g);
    homes.push(g.position.clone());
    root.add(g);
    return g;
  }
  for (let i = 0; i < 2; i++) {
    const g = obj(i ? 1.9 : -1.9, 0.06, 0.16);
    const wall = part(g, 1.58, 1.96, 1.58, 0, 1, 0, 0x9fd6ea, true);
    wall.material = new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.25,
      color: 0xb1e6f6,
      side: T.DoubleSide,
      depthWrite: false,
    });
    for (const height of [0.08, 1.98]) {
      const rim = new T.Mesh(
        new T.TorusGeometry(0.79, 0.036, 8, 40),
        mats.get(navy),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = height;
      g.add(rim);
    }
    const fluid = part(g, 1.49, 1, 1.49, 0, 0.5, 0, teal, true);
    fluid.material = fluid.material.clone();
    liquid.push(fluid);
    for (let j = 1; j <= 10; j++)
      part(
        g,
        j % 2 ? 0.14 : 0.28,
        0.021,
        0.035,
        0,
        0.1 + j * 0.18,
        0.795,
        white,
      );
    const halo = new T.Mesh(
      new T.TorusGeometry(0.94, 0.052, 8, 40),
      new T.MeshBasicMaterial({ color: teal }),
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.02;
    g.add(halo);
    rings.push(halo);
    label(g, i ? "Vaso B" : "Vaso A", 0.32, 0.93, 1.48);
  }
  bottles.forEach((n, i) => {
    const g = obj((i - 1.5) * 2.65, 0.17, -2.74);
    part(
      g,
      1.16,
      1.45,
      1.16,
      0,
      0.73,
      0,
      [0x64bbde, 0xf4bb65, 0x82c8aa, 0x9662bc][i],
      true,
    );
    part(g, 0.73, 0.26, 0.73, 0, 1.53, 0, white, true);
    part(g, 0.79, 0.29, 0.79, 0, 1.76, 0, navy, true);
    part(g, 1.18, 0.59, 1.18, 0, 0.73, 0, white, true);
    label(g, n, 1.03, 0.69, 2.55);
  });
  locations.forEach((n, i) => {
    const g = obj((i - 2) * 2.46, 0, 2.69);
    part(g, 2.17, 0.16, 1.63, 0, 0.09, 0, i === 2 ? 0xc57939 : navy);
    part(g, 2, 0.08, 1.5, 0, 0.21, 0, white);
    if (i === 0) {
      part(g, 1.45, 0.13, 1.45, 0, 0.32, 0, metal, true);
      part(g, 0.87, 0.2, 0.15, 0, 0.31, 0.69, teal);
    }
    if (i === 1) {
      part(g, 0.12, 1.24, 0.12, 0, 0.84, 0, metal, true);
      part(g, 1, 0.63, 0.32, 0, 1.42, 0, navy);
      label(g, "22 °C", 1.41, 0.2, 0.85, "#007973");
    }
    if (i === 2) {
      part(g, 1.28, 0.68, 1.28, 0, 0.58, 0, 0xd38333, true);
      part(g, 1.05, 0.05, 1.05, 0, 0.93, 0, navy, true);
    }
    if (i === 3) {
      part(g, 1.62, 0.04, 1, 0, 0.27, 0, metal);
      part(g, 0.13, 1.18, 0.13, 0, 0.8, -0.54, navy);
      part(g, 0.13, 0.13, 0.72, 0, 1.38, -0.22, navy);
    }
    if (i === 4) {
      for (const x of [-0.93, 0.93]) part(g, 0.1, 0.94, 1.4, x, 0.68, 0, metal);
      part(g, 2, 0.09, 1.4, 0, 1.15, 0, metal);
    }
    label(g, n, 0.34, 0.97, 2.02, i === 2 ? "#9b4c17" : "#135363");
  });
  const stream = part(root, 0.092, 1, 0.092, 0, 0, 0, 0x41c1e7, true);
  stream.visible = false;
  const foam = Array.from({ length: 32 }, () => {
    const p = new T.Mesh(new T.SphereGeometry(0.055, 7, 6), mats.get(white));
    world.add(p);
    p.visible = false;
    return p;
  });
  let frame = 0,
    disposed = false,
    drag = -1,
    source = -1,
    target = -1,
    start = 0,
    duration = 0,
    bubble = false;
  let state: Bench,
    oldLevels = [0, 0],
    last = 0,
    slow = 0,
    quality = Math.min(devicePixelRatio, 1.5);
  function draw() {
    frame = 0;
    if (disposed || document.hidden) return;
    const now = performance.now(),
      t = duration ? Math.min(1, (now - start) / duration) : 1;
    if (state) {
      const f = Math.max(0, Math.min(1, (t - 0.28) * 2.4));
      stream.visible = false;
      state.cups.forEach((c, i) => {
        const level = oldLevels[i] + (volume(c) - oldLevels[i]) * f;
        liquid[i].visible = level > 0.001;
        liquid[i].scale.y = Math.max(0.001, level * 0.0072);
        liquid[i].position.y = 0.1 + level * 0.0036;
      });
      if (source >= 0 && source !== drag) {
        const g = objects[source],
          pulse = Math.sin(t * Math.PI);
        g.position.copy(homes[source]);
        if (target >= 0 && target !== source) {
          const dst = homes[target];
          const pouring = target < 2 || target === 8;
          const lift = Math.min(1, pulse * 1.32);
          const dx = dst.x > homes[source].x ? -1 : 1;
          g.position.lerp(dst, lift);
          g.position.x += pouring ? dx * 1.65 * lift : 0;
          g.position.y += lift * (pouring ? 3.18 : 1.49);
          g.rotation.z = dx * lift * (pouring ? 1.73 : 0.08);
          if (pouring && lift === 1 && t < 1) {
            stream.visible = true;
            stream.position.set(dst.x, 2.15, dst.z);
            stream.scale.y = 1.7;
          }
        }
        if (t === 1) {
          g.rotation.z = 0;
          g.position.copy(homes[source]);
          source = -1;
        }
      }
      foam.forEach((p, i) => {
        p.visible = bubble && t > 0.3 && t < 1 && target >= 0 && target < 2;
        if (p.visible) {
          p.position.copy(homes[target]);
          p.position.x += 0.52 * Math.cos(i * 7);
          p.position.z += 0.55 * Math.sin(i * 7);
          p.position.y += liquid[target].scale.y + 0.1 + ((t * 3 + i / 32) % 1);
        }
      });
    }
    renderer.render(world, cam);
    if (t < 1) {
      if (last && now - last > 36 && ++slow >= 8 && quality > 0.8) {
        quality = Math.max(0.8, quality * 0.75);
        renderer.setPixelRatio(quality);
        slow = 0;
      }
      last = now;
      request();
    } else last = 0;
  }
  function request() {
    if (!disposed && !frame) frame = requestAnimationFrame(draw);
  }
  function reset() {
    cam.position
      .set(0, 12.6, 10.3)
      .multiplyScalar(Math.min(1.56, Math.max(1, 1.46 / cam.aspect)));
    controls.target.set(0, 0.55, 0);
    controls.update();
    request();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(quality);
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    reset();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  controls.addEventListener("change", request);
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function hit(e: PointerEvent, ignore = -1) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) * 2) / r.width - 1,
        1 - ((e.clientY - r.top) * 2) / r.height,
      ),
      cam,
    );
    const found = ray
      .intersectObjects(
        objects.filter((g, i) => i !== ignore && g.visible),
        true,
      )
      .find((h) => h.object.visible);
    return objects.findIndex((g) => g === found?.object.parent);
  }
  let pointer = -1,
    press = -1,
    originX = 0,
    originY = 0;
  function down(e: PointerEvent) {
    if (pointer !== -1 || !e.isPrimary || e.button !== 0) return;
    originX = e.clientX;
    originY = e.clientY;
    press = hit(e);
    if (press < 0) return;
    controls.enabled = false;
    e.stopImmediatePropagation();
    canvas.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    if (press < 6) drag = press;
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== pointer || drag < 0) return;
    hit(e, drag);
    const p = ray.ray.intersectPlane(plane, new T.Vector3());
    if (p) {
      objects[drag].position.set(p.x, 0.78, p.z);
      request();
    }
  }
  function end(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    const dest = hit(e, drag),
      p = ray.ray.intersectPlane(plane, new T.Vector3());
    if (drag >= 0) {
      objects[drag].position.copy(homes[drag]);
      objects[drag].rotation.z = 0;
    }
    const from = press;
    if (
      e.type === "pointerup" &&
      from >= 0 &&
      from < 2 &&
      dest < 0 &&
      p &&
      Math.hypot(originX - e.clientX, originY - e.clientY) > 12 &&
      Math.abs(p.x) < 5.5 &&
      Math.abs(p.z) < 1.14 &&
      Math.hypot(p.x - homes[1 - from].x, p.z - homes[1 - from].z) > 1.85
    ) {
      homes[from].set(p.x, 0.06, p.z);
      objects[from].position.copy(homes[from]);
    }
    pointer = drag = press = -1;
    controls.enabled = true;
    request();
    if (e.type === "pointerup")
      action(
        from,
        dest < 0 && from < 2 && p && (Math.abs(p.x) > 6.5 || Math.abs(p.z) > 4)
          ? -2
          : dest,
      );
  }
  const listen = {
    pointerdown: down,
    pointermove: move,
    pointerup: end,
    pointercancel: end,
    lostpointercapture: end,
  };
  for (const [key, fn] of Object.entries(listen))
    canvas.addEventListener(key, fn as EventListener, true);
  function lost(e: Event) {
    e.preventDefault();
    fallback();
  }
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", request);
  return {
    reset,
    update(s: Bench, from: number, to: number, gas: boolean) {
      state = s;
      oldLevels = liquid.map((m) => (m.visible ? m.scale.y / 0.0072 : 0));
      if (source >= 0) {
        objects[source].position.copy(homes[source]);
        objects[source].rotation.z = 0;
      }
      s.cups.forEach((c, i) => {
        objects[i].visible = !c.stored;
        rings[i].visible = i === s.selected;
        (liquid[i].material as T.MeshStandardMaterial).color.setHex(color(c));
      });
      source = from;
      target = to;
      bubble = gas;
      start = performance.now();
      duration =
        from < 0 || matchMedia("(prefers-reduced-motion:reduce)").matches
          ? 0
          : gas
            ? 2800
            : 850;
      request();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      controls.dispose();
      for (const [key, fn] of Object.entries(listen))
        canvas.removeEventListener(key, fn as EventListener, true);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", request);
      world.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
