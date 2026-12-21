import type { RemoteKeyCode } from '../../types/RemoteTypes';

export type TouchpadGesture = RemoteKeyCode;

export class TouchpadGestureEngine {
  private x = 0;
  private y = 0;
  private readonly threshold: number;
  private readonly sensitivity: number;

  constructor(sensitivity = 1, threshold = 18) {
    this.sensitivity = sensitivity;
    this.threshold = threshold;
  }

  addDelta(deltaX: number, deltaY: number): TouchpadGesture[] {
    this.x += deltaX * this.sensitivity;
    this.y += deltaY * this.sensitivity;

    const gestures: TouchpadGesture[] = [];
    while (Math.abs(this.x) >= this.threshold) {
      gestures.push(this.x > 0 ? 'DPAD_RIGHT' : 'DPAD_LEFT');
      this.x += this.x > 0 ? -this.threshold : this.threshold;
    }
    while (Math.abs(this.y) >= this.threshold) {
      gestures.push(this.y > 0 ? 'DPAD_DOWN' : 'DPAD_UP');
      this.y += this.y > 0 ? -this.threshold : this.threshold;
    }
    return gestures;
  }

  accumulate(deltaX: number, deltaY: number): TouchpadGesture[] {
    return this.addDelta(deltaX, deltaY);
  }

  processGesture(deltaX: number, deltaY: number): TouchpadGesture[] {
    return this.addDelta(deltaX, deltaY);
  }

  processDelta(deltaX: number, deltaY: number): TouchpadGesture[] {
    return this.addDelta(deltaX, deltaY);
  }

  reset(): void {
    this.x = 0;
    this.y = 0;
  }
}

export default TouchpadGestureEngine;
