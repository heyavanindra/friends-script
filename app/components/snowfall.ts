import * as THREE from "three";

export function mountSnowfall(parent: HTMLElement) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  parent.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 70);
  camera.position.z = 18;
  const count = 180;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let index = 0; index < count; index++) {
    positions[index * 3] = (Math.random() - 0.5) * 34;
    positions[index * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[index * 3 + 2] = (Math.random() - 0.5) * 15;
    speeds[index] = 0.22 + Math.random() * 0.66;
  }

  const geometry = new THREE.BufferGeometry();
  const location = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", location);
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const context = sprite.getContext("2d")!;
  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(250,244,229,1)");
  gradient.addColorStop(0.35, "rgba(250,244,229,.82)");
  gradient.addColorStop(1, "rgba(250,244,229,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);
  const texture = new THREE.CanvasTexture(sprite);
  const material = new THREE.PointsMaterial({ color: 0xffeed3, map: texture, size: 0.105, transparent: true, opacity: 0.59, depthWrite: false });
  scene.add(new THREE.Points(geometry, material));

  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = parent;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
  resize.observe(parent);
  let lastFrame = 0;
  const visibility = new IntersectionObserver(([entry]) => {
    lastFrame = 0;
    renderer.setAnimationLoop(entry.isIntersecting ? draw : null);
  });
  visibility.observe(parent);

  function draw(time: number) {
    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0;
    lastFrame = time;
    for (let index = 0; index < count; index++) {
      const point = index * 3;
      positions[point] += Math.sin(time * 0.0005 + index) * 0.18 * delta;
      positions[point + 1] -= speeds[index] * delta;
      if (positions[point + 1] < -9) positions[point + 1] = 9;
    }
    location.needsUpdate = true;
    renderer.render(scene, camera);
  }

  return () => {
    visibility.disconnect();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    geometry.dispose();
    texture.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
