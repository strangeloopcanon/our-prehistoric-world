import * as THREE from "three";

/**
 * Manages the Three.js renderer, canvas, and provides scene/camera factories.
 */
export class SceneManager {
  renderer: THREE.WebGLRenderer;
  private activeScene: THREE.Scene | null = null;
  private activeCamera: THREE.PerspectiveCamera | null = null;
  private animationId: number | null = null;
  private animateCallback: ((time: number) => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x2a1a0a);

    window.addEventListener("resize", () => this.onResize());
  }

  createScene(): THREE.Scene {
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x2a1a0a, 25, 65);

    const ambient = new THREE.AmbientLight(0xffeedd, 0.45);
    scene.add(ambient);

    // Warm sunlight from above
    const sun = new THREE.DirectionalLight(0xffd8a0, 0.9);
    sun.position.set(5, 12, 7);
    scene.add(sun);

    // Cool fill from the opposite side
    const fill = new THREE.DirectionalLight(0xa0c0ff, 0.25);
    fill.position.set(-5, 5, -5);
    scene.add(fill);

    // Warm rim from below/behind for volcanic glow
    const rim = new THREE.DirectionalLight(0xff6030, 0.15);
    rim.position.set(0, -2, -8);
    scene.add(rim);

    return scene;
  }

  createCamera(): THREE.PerspectiveCamera {
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.set(0, 4, 8);
    camera.lookAt(0, 0, 0);
    return camera;
  }

  setActive(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    onAnimate?: (time: number) => void,
  ): void {
    this.stop();
    this.activeScene = scene;
    this.activeCamera = camera;
    this.animateCallback = onAnimate ?? null;
    this.startLoop();
  }

  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private startLoop(): void {
    const loop = (time: number) => {
      this.animationId = requestAnimationFrame(loop);
      if (this.animateCallback) this.animateCallback(time * 0.001);
      if (this.activeScene && this.activeCamera) {
        this.renderer.render(this.activeScene, this.activeCamera);
      }
    };
    this.animationId = requestAnimationFrame(loop);
  }

  private onResize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    if (this.activeCamera) {
      this.activeCamera.aspect = w / h;
      this.activeCamera.updateProjectionMatrix();
    }
  }
}
