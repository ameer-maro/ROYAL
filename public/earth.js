import * as THREE from "three";

let current;
function mountEarth() {
  const host = document.getElementById("royalEarth");
  if (!host || host.dataset.mounted) return;
  host.dataset.mounted = "true";
  if (current) {
    current.renderer.dispose();
    current.geometry.dispose();
    current.material.map?.dispose();
    current.material.dispose();
    current = null;
  }
  try {
    const size = 220,
      scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.z = 5.2;
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.append(renderer.domElement);
    const geometry = new THREE.SphereGeometry(1.48, 64, 48);
    const material = new THREE.MeshPhongMaterial({
      map: new THREE.TextureLoader().load("/earth-texture.jpg"),
      shininess: 18,
      specular: 0x3b6c91,
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);
    scene.add(new THREE.AmbientLight(0xb5d9ff, 2.3));
    const sun = new THREE.DirectionalLight(0xffffff, 3.3);
    sun.position.set(-3, 2, 5);
    scene.add(sun);
    globe.rotation.y = -0.65;
    globe.rotation.x = 0.15;
    let dragging = false,
      lastX = 0;
    renderer.domElement.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    });
    renderer.domElement.addEventListener("pointermove", (e) => {
      if (dragging) {
        globe.rotation.y += (e.clientX - lastX) * 0.009;
        lastX = e.clientX;
      }
    });
    renderer.domElement.addEventListener("pointerup", () => (dragging = false));
    renderer.domElement.setAttribute(
      "aria-label",
      "Interactive rotating 3D Earth. Drag to rotate.",
    );
    renderer.domElement.setAttribute("role", "img");
    current = { renderer, geometry, material };
    const animate = () => {
      if (!host.isConnected || current?.renderer !== renderer) {
        renderer.dispose();
        geometry.dispose();
        material.dispose();
        return;
      }
      if (document.visibilityState === "visible") {
        if (
          !dragging &&
          document.body.dataset.motion !== "off" &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          globe.rotation.y += 0.002;
        renderer.render(scene, camera);
      }
      requestAnimationFrame(animate);
    };
    animate();
  } catch {
    host.classList.add("earth-fallback");
    host.textContent = "🌍";
  }
}
window.mountRoyalEarth = mountEarth;
const observer = new MutationObserver(() => {
  if (document.getElementById("royalEarth")) mountEarth();
});
observer.observe(document.getElementById("content"), {
  childList: true,
  subtree: true,
});
mountEarth();
