/**
 * Strategic Importance: Trust Score Foundation
 * This logger captures behavioral patterns to detect potential cheating or lack of focus.
 * The resulting JSON is used by advisors to verify the integrity of study sessions.
 */

export interface BehaviorEvent {
  event: 'start' | 'pause' | 'resume' | 'app_hidden' | 'app_visible' | 'check_in_trigger' | 'check_in_success' | 'check_in_fail' | 'auto_pause' | 'manual_finish' | 'idle_terminated' | 'mouse_pattern' | 'idle_period';
  timestamp: string;
  duration?: number; // Duration of the session at the time of event
  reason?: string;
  metadata?: any;
}

export class BehaviorLogger {
  private logs: BehaviorEvent[] = [];
  private lastMousePos: { x: number, y: number } | null = null;
  private mouseSmoothness: number[] = [];
  private lastActionTime: number = Date.now();

  log(event: BehaviorEvent['event'], duration?: number, reason?: string, metadata?: any) {
    const now = Date.now();
    const idleTime = now - this.lastActionTime;
    
    if (idleTime > 5000 && event !== 'idle_period') {
      this.log('idle_period', duration, `${idleTime}ms`);
    }

    const newEvent: BehaviorEvent = {
      event,
      timestamp: new Date().toISOString(),
      duration,
      reason,
      metadata
    };
    this.logs.push(newEvent);
    this.lastActionTime = now;
    console.log(`[BehaviorLogger] ${event}`, newEvent);
  }

  trackMouse(x: number, y: number) {
    if (this.lastMousePos) {
      const dist = Math.sqrt(Math.pow(x - this.lastMousePos.x, 2) + Math.pow(y - this.lastMousePos.y, 2));
      this.mouseSmoothness.push(dist);
      if (this.mouseSmoothness.length > 100) {
        const avg = this.mouseSmoothness.reduce((a, b) => a + b, 0) / this.mouseSmoothness.length;
        this.log('mouse_pattern', undefined, undefined, { avg_smoothness: avg });
        this.mouseSmoothness = [];
      }
    }
    this.lastMousePos = { x, y };
    this.lastActionTime = Date.now();
  }

  getLogs(): BehaviorEvent[] {
    return [...this.logs];
  }

  clear() {
    this.logs = [];
  }

  generatePayload() {
    return JSON.stringify(this.logs);
  }
}
