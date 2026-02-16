import * as THREE from "three";

/**
 * Simple pan/zoom camera for the zoo view.
 * Click-drag to pan, scroll to zoom.
 */
export class ZooCamera {
  camera: THREE.PerspectiveCamera;
  private isDragging = false;
  private lastMouse = { x: 0, y: 0 };
  private target = new THREE.Vector3(4.5, 0, 4.5);
  private distance = 16;
  private angle = Math.PI / 4;
  private canvas: HTMLCanvasElement;

  // Stored listener refs for cleanup
  private onMouseDown: (e: MouseEvent) => void;
  private onMouseUp: () => void;
  private onMouseMove: (e: MouseEvent) => void;
  private onWheel: (e: WheelEvent) => void;

  constructor(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement) {
    this.camera = camera;
    this.canvas = canvas;

    this.onMouseDown = (e: MouseEvent) => {
      this.isDragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    };

    this.onMouseUp = () => {
      this.isDragging = false;
    };

    this.onMouseMove = (e: MouseEvent) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };

      this.target.x -= dx * 0.03;
      this.target.z -= dy * 0.03;

      this.target.x = Math.max(-5, Math.min(15, this.target.x));
      this.target.z = Math.max(-5, Math.min(15, this.target.z));

      this.updateCameraPosition();
    };

    this.onWheel = (e: WheelEvent) => {
      e.preventDefault();
      this.distance += e.deltaY * 0.01;
      this.distance = Math.max(6, Math.min(25, this.distance));
      this.updateCameraPosition();
    };

    this.canvas.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("mousemove", this.onMouseMove);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });

    this.updateCameraPosition();
  }

  private updateCameraPosition(): void {
    this.camera.position.set(
      this.target.x + Math.sin(this.angle) * this.distance,
      this.distance * 0.7,
      this.target.z + Math.cos(this.angle) * this.distance,
    );
    this.camera.lookAt(this.target);
  }

  destroy(): void {
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    this.canvas.removeEventListener("wheel", this.onWheel);
  }
}
