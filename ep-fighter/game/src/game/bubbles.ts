/**
 * Off-screen bubbles (round 3): when a LIVING fighter is outside the camera's view, a circle at the nearest screen edge shows its head and an arrow
 * toward where it really is. Pure functions: render.ts draws what `offscreenFighters` returns, and wall OFF replays a match through the very same
 * camera and checks that every frame with a living fighter outside the view has its bubble.
 */
export interface BubbleFighter { slot: number; position: { x: number; y: number }; size: { width: number; height: number }; respawnFrames: number; stocks?: number; state?: string }
export interface BubbleView { width: number; height: number; camera: { x: number; y: number; zoom: number } }
export interface Bubble { slot: number; x: number; y: number; angle: number }

/** Where the camera puts a world point on the screen (render.ts worldToScreen). */
export const screenOf = (view: BubbleView, p: { x: number; y: number }): { x: number; y: number } => ({
  x: view.width / 2 + (p.x - view.camera.x) * view.camera.zoom,
  y: view.height * 0.42 - (p.y - view.camera.y) * view.camera.zoom,
});

/** A fighter is outside the view when its body centre is off the screen. */
export const isOutsideView = (view: BubbleView, f: BubbleFighter): boolean => {
  const s = screenOf(view, f.position);
  return s.x < 0 || s.x > view.width || s.y < 0 || s.y > view.height;
};

export const BUBBLE_RADIUS_PX = 34;
export const offscreenFighters = (view: BubbleView, fighters: readonly BubbleFighter[], margin = BUBBLE_RADIUS_PX + 8): Bubble[] => {
  const out: Bubble[] = [];
  for (const f of fighters) {
    if (f.respawnFrames > 0 || f.state === "ko") continue;
    if (!isOutsideView(view, f)) continue;
    const s = screenOf(view, f.position);
    const x = Math.max(margin, Math.min(view.width - margin, s.x));
    const y = Math.max(margin, Math.min(view.height - margin, s.y));
    out.push({ slot: f.slot, x, y, angle: Math.atan2(s.y - y, s.x - x) });
  }
  return out;
};
