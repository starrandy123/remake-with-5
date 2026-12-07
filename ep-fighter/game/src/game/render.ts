import {
  fighterHurtboxProfile,
  type DebugHitbox,
  type PlatformSnapshot,
  type StageHazardSnapshot,
  type FighterSnapshot,
  type GameSnapshot,
  type ItemSnapshot,
  type ProjectileSnapshot,
} from "./engine";
import type { FighterId, GameSettings, PlayerSlot, StageId } from "./contracts";
import {
  CHARACTER_RENDER_PROFILES,
  CharacterSpriteLibrary,
  REMOTE_ANIMATION_CONFIG,
  type FighterSkinSelection,
  type ResolvedCharacterFrame,
} from "./characterAssets";
import {
  SPRITE_VISUAL_TO_BODY_HEIGHT_RATIO,
  FIGHTER_IDS,
  getFighterDefinition,
} from "./roster";
import {
  getStageDefinition,
  stagePixelToWorld,
} from "./stages";
import { ITEM_DEFINITIONS, ITEM_KINDS, type ItemKind } from "./items";
import { cameraViewScale } from "./cameraScale";
import { knockoffCameraTarget, mainPlatformFrame, stepKnockoffCamera } from "./knockoffCamera";
import { WeaponLayer } from "./weaponRender";
import { Vfx, type VfxView } from "./vfx";
import { sfxEvents } from "./sfxEvents";
import { PACK_DATA } from "./packArt";
import { offscreenFighters } from "./bubbles";
import { StageScene } from "./stageScene";
import { Hud } from "./hud";
import { interpolateSnapshot } from "./interp";
import { Blast, BLAST } from "./blast";
import { HitFeel } from "./hitfeel";
import { damageColor } from "../ui/hudDamage";
import {
  GAME_SPLASH_SECONDS,
  SLOT_COLORS,
  finisherFromEvents,
  finisherWeight,
  updateFinisher,
  type FinisherState,
} from "./finisher";
import { drawHitboxCircle, drawHurtboxCapsule, drawOriginMarker } from "./debugOverlay";
import type { ThreeStageRenderer } from "./threeStageRenderer";

type Vec2 = { x: number; y: number };

interface SpriteBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const findOpaquePixelBounds = (
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  alphaThreshold = 24,
): SpriteBounds | null => {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if ((pixels[(y * width + x) * 4 + 3] ?? 0) < alphaThreshold) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }

  return maxX < minX || maxY < minY
    ? null
    : {
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1,
      };
};

interface Palette {
  primary: string;
  secondary: string;
  dark: string;
  light: string;
  accent: string;
}

const PALETTES = Object.fromEntries(
  FIGHTER_IDS.map((fighter) => {
    const colors = getFighterDefinition(fighter).colors;
    return [fighter, {
      primary: colors.primary,
      secondary: colors.secondary,
      dark: "#171820",
      light: "#fff4dc",
      accent: colors.accent,
    }];
  }),
) as Record<FighterId, Palette>;

// Average opaque height of the supplied idle atlases, measured inside their
// 192 px browser cells. Normalising against the actual silhouette prevents a
// fighter from looking smaller merely because its source render leaves more
// transparent space around it.
export const SPRITE_REFERENCE_HEIGHT_PX = Object.fromEntries(
  FIGHTER_IDS.map((fighter) => [
    fighter,
    getFighterDefinition(fighter).spriteReferenceHeight,
  ]),
) as Readonly<Record<FighterId, number>>;

// A single art-to-body ratio keeps every silhouette aligned with the same
// collision contract while still allowing hats, ears and hands to overhang.
export const SPRITE_VISUAL_TO_BODY_RATIO = SPRITE_VISUAL_TO_BODY_HEIGHT_RATIO;

export const spritePixelScale = (fighter: FighterId): number =>
  (getFighterDefinition(fighter).size.height * SPRITE_VISUAL_TO_BODY_RATIO) /
  SPRITE_REFERENCE_HEIGHT_PX[fighter];

/**
 * Atlas sheets are pre-lit renders, so the renderer keeps their authored palette.
 */
export const fighterArtFootOffset = (fighterHeight: number, atlas: boolean): number =>
  atlas ? fighterHeight / 2 : 54;

export const fighterShadowOffset = (fighterHeight: number, atlas: boolean): number =>
  atlas ? fighterHeight / 2 : 53;

export const CAMERA_SCREEN_ANCHOR_RATIO = 0.42;
export const CAMERA_SAFE_TOP_RATIO = 0.12;
export const CAMERA_SAFE_BOTTOM_RATIO = 0.78;
export const CAMERA_REST_GROUND_RATIO = 0.68;
/**
 * Framing is defined for a 720-pixel-tall view and scaled to the real
 * viewport, so every window size sees the same part of the stage, as on a
 * console. Zoom limits below are for that reference height.
 */
export { CAMERA_REFERENCE_HEIGHT, CAMERA_REFERENCE_WIDTH, cameraViewScale } from "./cameraScale";
export const CAMERA_MIN_ZOOM = 0.54;
/** Closest zoom: a typical fighter body fills about 16% of the screen height (its art a little more), as in Smash. */
export const CAMERA_MAX_ZOOM = 1.3;
export const CAMERA_RISE_FOLLOW_RATE = 15;
export const CAMERA_FALL_FOLLOW_RATE = 4;
export const CAMERA_HORIZONTAL_FOLLOW_RATE = 6.5;
export const CAMERA_ZOOM_OUT_RATE = 10;
export const CAMERA_ZOOM_IN_RATE = 2.2;
export const CAMERA_RECENTER_DELAY_SECONDS = 0.8;
export const CAMERA_MAX_HORIZONTAL_SPEED = 560;
export const CAMERA_MAX_VERTICAL_SPEED = 760;
export const CAMERA_MAX_ZOOM_OUT_SPEED = 0.8;
export const CAMERA_MAX_ZOOM_IN_SPEED = 0.42;

/** The camera keeps at least this much of the stage around the fighters' centre in view. */
const CAMERA_MIN_FRAME_HALF_WIDTH = 300;
/** While fighters are near the ground, the framing includes it and this much above it. */
const CAMERA_STAGE_TOP = 220;
const CAMERA_STAGE_BOTTOM = -24;
const CAMERA_HORIZONTAL_MARGIN = 80;
const CAMERA_TOP_MARGIN = 32;
const CAMERA_BOTTOM_MARGIN = 20;
const CAMERA_UP_LOOKAHEAD_SECONDS = 0.15;
const CAMERA_DOWN_LOOKAHEAD_SECONDS = 0.04;
const CAMERA_MAX_UP_LOOKAHEAD = 160;
const CAMERA_MAX_DOWN_LOOKAHEAD = 45;
const CAMERA_TRIGGER_LEFT_RATIO = 0.1;
const CAMERA_TRIGGER_RIGHT_RATIO = 0.9;
const CAMERA_TRIGGER_TOP_RATIO = 0.18;
const CAMERA_TRIGGER_BOTTOM_RATIO = 0.76;
const CAMERA_PAD_LEFT_RATIO = 0.17;
const CAMERA_PAD_RIGHT_RATIO = 0.83;
const CAMERA_PAD_TOP_RATIO = 0.25;
const CAMERA_PAD_BOTTOM_RATIO = 0.7;
const CAMERA_ZOOM_HYSTERESIS = 0.045;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const lerp = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

export interface CameraFocusFighter {
  position: Vec2;
  velocity: Vec2;
  size: { width: number; height: number };
  respawnFrames: number;
}

export interface CameraTarget {
  x: number;
  y: number;
  zoom: number;
  vx?: number;
  vy?: number;
  vz?: number;
}

export interface GameRendererOptions {
  stageCanvas?: HTMLCanvasElement;
  stageBackdrop?: HTMLImageElement;
}

export interface MatchPreloadProgress {
  completed: number;
  total: number;
  phase: "fighters" | "stage" | "items";
}

export interface MatchPreloadOptions {
  items: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: MatchPreloadProgress) => void;
}

const waitForImage = async (
  image: HTMLImageElement,
  signal?: AbortSignal,
): Promise<void> => {
  if (!image.complete || image.naturalWidth <= 0) {
    await new Promise<void>((resolve, reject) => {
      const onAbort = (): void => reject(signal?.reason ?? new DOMException("Aborted", "AbortError"));
      image.addEventListener("load", () => resolve(), { once: true });
      image.addEventListener("error", () => resolve(), { once: true });
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  if (signal?.aborted) throw signal.reason ?? new DOMException("Aborted", "AbortError");
  if (typeof image.decode === "function" && image.naturalWidth > 0) {
    await image.decode().catch(() => undefined);
  }
};

export const cameraSmoothingAmount = (dt: number, rate: number): number =>
  1 - Math.exp(-Math.max(0, dt) * rate);

export const smoothCameraValue = (
  current: number,
  goal: number,
  dt: number,
  rate: number,
  maximumSpeed: number,
): number => {
  const elapsed = Math.max(0, dt);
  const smoothed = lerp(current, goal, cameraSmoothingAmount(elapsed, rate));
  const maximumStep = Math.max(0, maximumSpeed) * elapsed;
  return current + clamp(smoothed - current, -maximumStep, maximumStep);
};

/** Coherent shake avoids the white-noise vibration produced by per-frame randomness. */
export const cameraShakeOffset = (
  elapsedSeconds: number,
  power: number,
): Vec2 => ({
  x: Math.sin(elapsedSeconds * 28) * power * 0.42,
  y: Math.sin(elapsedSeconds * 33 + 1.1) * power * 0.32,
});

export const computeGameplayCameraTarget = (
  fighters: readonly CameraFocusFighter[],
  viewportWidth: number,
  viewportHeight: number,
): CameraTarget => {
  const active = fighters.filter((fighter) => fighter.respawnFrames <= 0);
  const focus = active.length > 0
    ? active
    : [{
        position: { x: 0, y: 41 },
        velocity: { x: 0, y: 0 },
        size: { width: 62, height: 82 },
        respawnFrames: 0,
      }];

  // Smash-style: frame the fighters, not the whole stage, so the camera zooms
  // in on close fighting and out as they separate.
  const fightersLeft = Math.min(...focus.map((fighter) => fighter.position.x - fighter.size.width * 0.6));
  const fightersRight = Math.max(...focus.map((fighter) => fighter.position.x + fighter.size.width * 0.6));
  const fightersCenter = (fightersLeft + fightersRight) / 2;
  const physicalLeft = Math.min(fightersLeft, fightersCenter - CAMERA_MIN_FRAME_HALF_WIDTH) -
    CAMERA_HORIZONTAL_MARGIN;
  const physicalRight = Math.max(fightersRight, fightersCenter + CAMERA_MIN_FRAME_HALF_WIDTH) +
    CAMERA_HORIZONTAL_MARGIN;
  const actualTop = Math.max(
    ...focus.map((fighter) => fighter.position.y + fighter.size.height * 0.67),
  );
  const actualBottom = Math.min(
    ...focus.map((fighter) => fighter.position.y - fighter.size.height * 0.5),
  );
  const lowestCenter = Math.min(...focus.map((fighter) => fighter.position.y));
  const floorRelease = clamp((lowestCenter - 260) / 160, 0, 1);
  const physicalTop = Math.max(
    actualTop,
    lerp(CAMERA_STAGE_TOP, actualTop, floorRelease),
  ) + CAMERA_TOP_MARGIN;
  const physicalBottom = Math.min(
    actualBottom,
    lerp(CAMERA_STAGE_BOTTOM, actualBottom, floorRelease),
  ) - CAMERA_BOTTOM_MARGIN;

  const horizontalFit =
    viewportWidth * 0.84 / Math.max(1, physicalRight - physicalLeft);
  const verticalFit =
    viewportHeight * (CAMERA_SAFE_BOTTOM_RATIO - CAMERA_SAFE_TOP_RATIO) /
    Math.max(1, physicalTop - physicalBottom);
  const viewScale = cameraViewScale(viewportWidth, viewportHeight);
  const zoom = clamp(
    Math.min(horizontalFit, verticalFit),
    CAMERA_MIN_ZOOM * viewScale,
    CAMERA_MAX_ZOOM * viewScale,
  );

  const averageVelocityX =
    focus.reduce((total, fighter) => total + fighter.velocity.x, 0) / focus.length;
  const horizontalLead = clamp(averageVelocityX * 0.08, -90, 90);
  // Stage camera bounds (applied by the renderer) keep this inside the stage.
  const x = (physicalLeft + physicalRight) / 2 + horizontalLead;

  const anticipatedTop = Math.max(
    physicalTop,
    ...focus.map((fighter) =>
      fighter.position.y + fighter.size.height * 0.67 + CAMERA_TOP_MARGIN +
      clamp(
        Math.max(0, fighter.velocity.y) * CAMERA_UP_LOOKAHEAD_SECONDS,
        0,
        CAMERA_MAX_UP_LOOKAHEAD,
      ),
    ),
  );
  const anticipatedBottom = Math.min(
    physicalBottom,
    ...focus.map((fighter) =>
      fighter.position.y - fighter.size.height * 0.5 - CAMERA_BOTTOM_MARGIN -
      clamp(
        Math.max(0, -fighter.velocity.y) * CAMERA_DOWN_LOOKAHEAD_SECONDS,
        0,
        CAMERA_MAX_DOWN_LOOKAHEAD,
      ),
    ),
  );
  const anchorPx = viewportHeight * CAMERA_SCREEN_ANCHOR_RATIO;
  const safeTopPx = viewportHeight * CAMERA_SAFE_TOP_RATIO;
  const safeBottomPx = viewportHeight * CAMERA_SAFE_BOTTOM_RATIO;
  const minimumY = anticipatedTop - (anchorPx - safeTopPx) / zoom;
  const maximumY = anticipatedBottom + (safeBottomPx - anchorPx) / zoom;
  const restY =
    (CAMERA_REST_GROUND_RATIO - CAMERA_SCREEN_ANCHOR_RATIO) * viewportHeight / zoom;
  // When the lookahead does not fit the safe band too, keep the top fighter
  // in view and let the ground margin use the space down to the screen edge;
  // if even that is not enough, split what is left between top and bottom.
  const bottomAtScreenEdge = anticipatedBottom + (viewportHeight - anchorPx) / zoom;
  const y = minimumY <= maximumY
    ? clamp(restY, minimumY, maximumY)
    : minimumY <= bottomAtScreenEdge ? minimumY : (minimumY + bottomAtScreenEdge) / 2;

  // Position limits come from the stage's camera bounds (clampCameraToBounds).
  return { x, y, zoom };
};

export const updateGameplayCameraGoal = (
  camera: Readonly<CameraTarget>,
  previousGoal: Readonly<CameraTarget>,
  fittedTarget: Readonly<CameraTarget>,
  fighters: readonly CameraFocusFighter[],
  viewportWidth: number,
  viewportHeight: number,
  recenter: boolean,
): CameraTarget => {
  if (recenter) return { ...fittedTarget };
  const active = fighters.filter((fighter) => fighter.respawnFrames <= 0);
  if (active.length === 0) return { ...previousGoal };

  const screenBounds = active.map((fighter) => {
    const x = viewportWidth / 2 +
      (fighter.position.x - camera.x) * camera.zoom;
    const y = viewportHeight * CAMERA_SCREEN_ANCHOR_RATIO -
      (fighter.position.y - camera.y) * camera.zoom;
    const upwardLead = clamp(
      Math.max(0, fighter.velocity.y) * CAMERA_UP_LOOKAHEAD_SECONDS,
      0,
      CAMERA_MAX_UP_LOOKAHEAD,
    );
    const downwardLead = clamp(
      Math.max(0, -fighter.velocity.y) * CAMERA_DOWN_LOOKAHEAD_SECONDS,
      0,
      CAMERA_MAX_DOWN_LOOKAHEAD,
    );
    return {
      left: x - fighter.size.width * 0.6 * camera.zoom,
      right: x + fighter.size.width * 0.6 * camera.zoom,
      top: y - (fighter.size.height * 0.67 + upwardLead) * camera.zoom,
      bottom: y + (fighter.size.height * 0.5 + downwardLead) * camera.zoom,
    };
  });
  const left = Math.min(...screenBounds.map((bounds) => bounds.left));
  const right = Math.max(...screenBounds.map((bounds) => bounds.right));
  const top = Math.min(...screenBounds.map((bounds) => bounds.top));
  const bottom = Math.max(...screenBounds.map((bounds) => bounds.bottom));
  const leftBreach = left < viewportWidth * CAMERA_TRIGGER_LEFT_RATIO;
  const rightBreach = right > viewportWidth * CAMERA_TRIGGER_RIGHT_RATIO;
  const topBreach = top < viewportHeight * CAMERA_TRIGGER_TOP_RATIO;
  const bottomBreach = bottom > viewportHeight * CAMERA_TRIGGER_BOTTOM_RATIO;
  const next = { ...previousGoal };

  if (leftBreach && rightBreach) {
    next.x = fittedTarget.x;
  } else if (leftBreach) {
    next.x = camera.x -
      (viewportWidth * CAMERA_PAD_LEFT_RATIO - left) / camera.zoom;
  } else if (rightBreach) {
    next.x = camera.x +
      (right - viewportWidth * CAMERA_PAD_RIGHT_RATIO) / camera.zoom;
  }

  if (topBreach && bottomBreach) {
    next.y = fittedTarget.y;
  } else if (topBreach) {
    next.y = camera.y +
      (viewportHeight * CAMERA_PAD_TOP_RATIO - top) / camera.zoom;
  } else if (bottomBreach) {
    next.y = camera.y -
      (bottom - viewportHeight * CAMERA_PAD_BOTTOM_RATIO) / camera.zoom;
  }

  const anyBreach = leftBreach || rightBreach || topBreach || bottomBreach;
  // Zoom values scale with the view (see cameraViewScale).
  const viewScale = cameraViewScale(viewportWidth, viewportHeight);
  const hysteresis = CAMERA_ZOOM_HYSTERESIS * viewScale;
  if (
    anyBreach &&
    fittedTarget.zoom < previousGoal.zoom - hysteresis
  ) {
    next.zoom = fittedTarget.zoom;
  } else if (
    !anyBreach &&
    fittedTarget.zoom > previousGoal.zoom + hysteresis
  ) {
    // A KO can request a very wide frame for only a few frames. Always allow
    // the goal to zoom back in once the fitted combat area shrinks; waiting for
    // every fighter to become motionless can otherwise leave the camera wide
    // for the remainder of an active stock.
    next.zoom = fittedTarget.zoom;
  }

  // Position limits come from the stage's camera bounds (clampCameraToBounds).
  return {
    x: next.x,
    y: next.y,
    zoom: clamp(next.zoom, CAMERA_MIN_ZOOM * viewScale, CAMERA_MAX_ZOOM * viewScale),
  };
};

export interface CameraBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Smash-style camera range for a stage: the view never leaves it, however
 * far a fighter flies, and a fighter beyond it shows in the magnifying
 * bubble. Like Smash's stages, it sits inside the blast zone, so a launched
 * fighter leaves the view shortly before the blast line.
 */
export const stageCameraBounds = (blastZone: CameraBounds): CameraBounds => {
  const width = blastZone.right - blastZone.left;
  const height = blastZone.top - blastZone.bottom;
  return {
    left: blastZone.left + width * 0.1,
    right: blastZone.right - width * 0.1,
    top: blastZone.top - height * 0.09,
    bottom: blastZone.bottom + height * 0.1,
  };
};

/** Where the stage's art (and a 3D stage's model, which matches it) is, in world units. */
export const stageArtBounds = (stage: StageId): CameraBounds => {
  const { art } = getStageDefinition(stage);
  const topLeft = stagePixelToWorld(stage, { x: 0, y: 0 });
  return {
    left: topLeft.x,
    right: topLeft.x + art.width * art.worldUnitsPerPixel,
    top: topLeft.y,
    bottom: topLeft.y - art.height * art.worldUnitsPerPixel,
  };
};

/**
 * The camera range for a stage as drawn: a 2D stage's scenery continues
 * past its art (see drawStage), a 3D stage's model does not, so its range
 * also stops at the art.
 */
const cameraRange = (stage: StageId, blastZone: CameraBounds, native3d: boolean): CameraBounds => {
  const range = stageCameraBounds(blastZone);
  if (!native3d) return range;
  const art = stageArtBounds(stage);
  return {
    left: Math.max(range.left, art.left),
    right: Math.min(range.right, art.right),
    top: Math.min(range.top, art.top),
    bottom: Math.max(range.bottom, art.bottom),
  };
};

/** Keeps the whole view inside the camera bounds, zooming in if the view is larger. */
export const clampCameraToBounds = (
  camera: CameraTarget,
  bounds: CameraBounds,
  viewportWidth: number,
  viewportHeight: number,
): CameraTarget => {
  const zoom = Math.max(
    camera.zoom,
    viewportWidth / Math.max(1, bounds.right - bounds.left),
    viewportHeight / Math.max(1, bounds.top - bounds.bottom),
  );
  const halfWidth = viewportWidth / 2 / zoom;
  const x = clamp(camera.x, bounds.left + halfWidth, Math.max(bounds.left + halfWidth, bounds.right - halfWidth));
  // worldToScreen puts camera.y at the screen anchor, not the middle.
  const minimumY = bounds.bottom + (viewportHeight * (1 - CAMERA_SCREEN_ANCHOR_RATIO)) / zoom;
  const maximumY = bounds.top - (viewportHeight * CAMERA_SCREEN_ANCHOR_RATIO) / zoom;
  const y = minimumY <= maximumY ? clamp(camera.y, minimumY, maximumY) : (minimumY + maximumY) / 2;
  return { x, y, zoom, vx: camera.vx, vy: camera.vy, vz: camera.vz } as CameraTarget;
};

/** How far past the screen edges stage scenery is drawn, so camera shake never shows a gap. */
const STAGE_EDGE_MARGIN_PX = 96;

export class GameRenderer {
  private readonly context: CanvasRenderingContext2D;
  private width = 1600;
  private height = 900;
  private dpr = 1;
  private elapsed = 0;
  private camera: CameraTarget = { x: 0, y: 110, zoom: 1 };
  private shake = 0;
  private debugHitboxes: readonly DebugHitbox[] | null = null;
  private flash = 0;
  private flashColor = "#ffffff";
  private goTimer = 0;
  /** Whether the last frame showed a 3D stage model (its scenery stops at the art). */
  private nativeStageShown = false;
  /** The finishing blow being shown, with real seconds since it started. */
  private finisher: FinisherState | null = null;
  /** Real seconds into the GAME! splash; negative while it is not showing. */
  private gameSplash = -1;
  /** Read live, so turning the OS setting on mid-session takes effect. */
  private get reducedMotion(): boolean {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  private readonly vfx = new Vfx();
  // round 6: blast frames, hit-pause feel, the sim frame being drawn, the flat (silhouette) frames of a blast
  private readonly blast = new Blast();
  private readonly hitFeel = new HitFeel();
  private simFrame = 0;
  private blastFlat: { victim: number; attacker: number } | null = null;
  /** Where the fighters were drawn last frame, screen px by slot (wall SMOOTH reads it). */
  readonly lastFighterScreen: Array<{ x: number; y: number } | null> = [null, null];
  private readonly scene = new StageScene();
  private readonly hud = new Hud();
  /** Off-screen bubbles drawn on the last frame (the OFF wall reads this). */
  lastBubbles: number[] = [];
  private resizeObserver: ResizeObserver | null = null;
  private lastFrame = -1;
  private cameraPrimed = false;
  private readonly weaponLayer = new WeaponLayer();
  private tintCanvas: HTMLCanvasElement | null = null;
  private readonly characterSprites = new CharacterSpriteLibrary({
    remoteAnimation: REMOTE_ANIMATION_CONFIG,
  });
  private readonly spriteSampleCanvas = document.createElement("canvas");
  private readonly spriteSampleContext = this.spriteSampleCanvas.getContext("2d", {
    willReadFrequently: true,
  });
  private readonly atlasFrameCanvas = document.createElement("canvas");
  private readonly atlasFrameContext = this.atlasFrameCanvas.getContext("2d");
  private readonly spriteBounds = new WeakMap<
    HTMLImageElement,
    Map<string, SpriteBounds | null>
  >();
  private readonly stageArt = new Map<StageId, HTMLImageElement>();
  private readonly stageBackdrops = new Map<StageId, HTMLImageElement>();
  /** Moving-platform sprites, by URL. */
  private readonly platformSprites = new Map<string, HTMLImageElement>();
  private readonly itemArt = new Map<ItemKind, HTMLImageElement>();
  private nativeStageRenderer?: ThreeStageRenderer;
  private nativeStageLoad?: Promise<void>;
  private pendingNativeStage?: StageId;
  private nativeStageGeneration = 0;
  private readonly nativeStageCanvas?: HTMLCanvasElement;
  private readonly stageBackdropElement?: HTMLImageElement;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    options: GameRendererOptions = {},
  ) {
    const context = canvas.getContext("2d", { alpha: Boolean(options.stageCanvas) });
    if (!context) throw new Error("2D canvas is unavailable in this browser.");
    this.context = context;
    this.nativeStageCanvas = options.stageCanvas;
    this.stageBackdropElement = options.stageBackdrop;
    this.resize();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", this.resize);
    }
  }

  destroy(): void {
    this.nativeStageGeneration += 1;
    this.resizeObserver?.disconnect();
    window.removeEventListener("resize", this.resize);
    this.characterSprites.destroy();
    this.nativeStageRenderer?.destroy();
  }

  async preloadMatch(
    fighters: readonly FighterSkinSelection[],
    stage: StageId,
    options: MatchPreloadOptions,
  ): Promise<void> {
    this.prepareStage(stage);
    const definition = getStageDefinition(stage);
    const itemImages = options.items ? this.prepareItems() : [];
    let fighterCompleted = 0;
    let fighterTotal = 0;
    let stageCompleted = 0;
    let itemCompleted = 0;
    const nativeStageResources = definition.scene && this.nativeStageCanvas ? 1 : 0;
    // Arena, backdrop, and any moving-platform sprites.
    const stageImages = [
      this.stageArt.get(stage),
      this.stageBackdrops.get(stage),
      ...definition.platforms.map(({ motion }) =>
        motion?.spriteUrl ? this.platformSprites.get(motion.spriteUrl) : undefined),
    ].filter((image): image is HTMLImageElement => Boolean(image));
    const total = (): number =>
      fighterTotal + stageImages.length + nativeStageResources + itemImages.length;
    const report = (phase: MatchPreloadProgress["phase"]): void => {
      options.onProgress?.({
        completed: fighterCompleted + stageCompleted + itemCompleted,
        total: total(),
        phase,
      });
    };

    const fighterLoad = this.characterSprites.preloadMatch(fighters, {
      signal: options.signal,
      concurrency: 4,
      onProgress: (progress) => {
        fighterCompleted = progress.completed;
        fighterTotal = progress.total;
        report("fighters");
      },
    });
    const stageLoads = stageImages.map(async (image) => {
      await waitForImage(image, options.signal);
      stageCompleted += 1;
      report("stage");
    });
    if (nativeStageResources > 0) {
      stageLoads.push(this.preloadNativeStage(stage).then(() => {
        stageCompleted += 1;
        report("stage");
      }));
    }
    const itemLoads = itemImages.map(async (image) => {
      await waitForImage(image, options.signal);
      itemCompleted += 1;
      report("items");
    });

    await Promise.all([fighterLoad, ...stageLoads, ...itemLoads, this.scene.prepare(), this.weaponLayer.prepare(), this.hud.prepare(fighters.map((f) => f.fighter))]);
    if (options.signal?.aborted) {
      throw options.signal.reason ?? new DOMException("Aborted", "AbortError");
    }
  }

  beginMatch(
    fighters: readonly FighterSkinSelection[],
    stage: StageId,
    items = false,
  ): void {
    this.elapsed = 0;
    this.camera = { x: 0, y: 110, zoom: 1 };
    this.cameraPrimed = false;
    this.shake = 0;
    this.flash = 0;
    this.goTimer = 0;
    this.finisher = null;
    this.gameSplash = -1;
    this.nativeStageShown = false;
    this.vfx.reset();
    this.lastFrame = -1;
    this.prepareStage(stage);
    this.prepareNativeStage(stage);
    if (items) this.prepareItems();
    this.characterSprites.prepareMatch(fighters);
    void this.scene.prepare();
    void this.weaponLayer.prepare();
    void this.hud.prepare(fighters.map((f) => f.fighter));
  }

  /** What the match holds decoded in texture memory, in bytes, by part (printed at the match start; wall MEM). */
  textureBytes(): { packs: number; stage: number; icons: number; hud: number; total: number } {
    const packs = this.characterSprites.decodedBytes().total;
    const stage = this.scene.decodedBytes();
    const icons = this.weaponLayer.decodedBytes();
    const hud = this.hud.decodedBytes();
    return { packs, stage, icons, hud, total: packs + stage + icons + hud };
  }

  setHudTags(tags: [string, string]): void { this.hud.tags = tags; }

  private prepareItems(): HTMLImageElement[] {
    for (const kind of ITEM_KINDS) {
      if (this.itemArt.has(kind)) continue;
      const image = new Image();
      image.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      image.decoding = "async";
      image.src = ITEM_DEFINITIONS[kind].iconUrl;
      this.itemArt.set(kind, image);
    }
    return [...this.itemArt.values()];
  }

  private prepareStage(stage: StageId): void {
    // the Isle is drawn from its layer list (stageScene.ts); the stage pack's flat art is only for the stage picker, never loaded in a match
    if (stage === "isle") return;
    const definition = getStageDefinition(stage);
    if (this.stageBackdropElement && !this.stageBackdropElement.src.endsWith(definition.backdropUrl)) {
      this.stageBackdropElement.src = definition.backdropUrl;
    }
    if (!this.stageArt.has(stage)) {
      const arena = new Image();
      arena.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      arena.decoding = "async";
      arena.fetchPriority = "high";
      arena.src = definition.renderUrl;
      this.stageArt.set(stage, arena);
    }
    if (!this.stageBackdrops.has(stage)) {
      const backdrop = new Image();
      backdrop.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      backdrop.decoding = "async";
      backdrop.fetchPriority = "high";
      backdrop.src = definition.backdropUrl;
      this.stageBackdrops.set(stage, backdrop);
    }
    for (const { motion } of definition.platforms) {
      if (!motion?.spriteUrl || this.platformSprites.has(motion.spriteUrl)) continue;
      const sprite = new Image();
      sprite.crossOrigin = "anonymous"; // the panel runs the page on an opaque origin: pixel reads need CORS images
      sprite.decoding = "async";
      sprite.src = motion.spriteUrl;
      this.platformSprites.set(motion.spriteUrl, sprite);
    }
  }

  private prepareNativeStage(stage: StageId): void {
    const definition = getStageDefinition(stage);
    this.pendingNativeStage = definition.scene ? stage : undefined;
    if (this.nativeStageRenderer) {
      this.nativeStageRenderer.prepare(stage);
      return;
    }
    if (!definition.scene || !this.nativeStageCanvas || this.nativeStageLoad) return;
    const generation = ++this.nativeStageGeneration;
    this.nativeStageLoad = import("./threeStageRenderer")
      .then(({ ThreeStageRenderer: NativeRenderer }) => {
        if (generation !== this.nativeStageGeneration || !this.nativeStageCanvas) return;
        this.nativeStageRenderer = new NativeRenderer(this.nativeStageCanvas);
        if (this.pendingNativeStage) {
          this.nativeStageRenderer.prepare(this.pendingNativeStage);
        }
      })
      .catch((error: unknown) => {
        if (generation === this.nativeStageGeneration) {
          this.nativeStageLoad = undefined;
          console.warn("Native stage rendering is unavailable; using the 2D fallback.", error);
        }
      });
  }

  private async preloadNativeStage(stage: StageId): Promise<void> {
    this.prepareNativeStage(stage);
    await this.nativeStageLoad;
    await this.nativeStageRenderer?.preload(stage);
  }

  /**
   * `deltaSeconds` is game time (slowed during a finishing blow);
   * `realDeltaSeconds` paces presentation that must not slow down with it.
   */
  render(
    raw: GameSnapshot,
    deltaSeconds: number,
    settings: GameSettings,
    realDeltaSeconds = deltaSeconds,
    interp?: { prev: GameSnapshot; alpha: number },
  ): void {
    // `raw` is the newest sim step (events, the sim's own numbers); what is DRAWN is `snapshot`: the state alpha of the way from the previous step to `raw` (interp.ts)
    let snapshot = raw;
    if (raw.frame < this.lastFrame) { this.blast.reset(); this.hitFeel.reset(); this.characterSprites.resetPhase(); }
    this.simFrame = raw.frame;
    this.characterSprites.setSimFrame(raw.frame);
    const dt = clamp(deltaSeconds, 0, 1 / 15);
    // Same cap as the game loop's frame time, so the punch-in, its slow
    // motion, and the GAME! splash before the results all keep one clock.
    const realDt = clamp(realDeltaSeconds, 0, 0.1);
    this.elapsed += dt;
    if (snapshot.frame !== this.lastFrame) {
      this.vfx.shakeEnabled = settings.shake > 0;
      this.vfx.consume(snapshot);
      this.hitFeel.consume(snapshot);
      this.blast.consume(snapshot);
      sfxEvents.consume(snapshot);
      if (snapshot.events.some(({ type }) => type === "match-start")) this.goTimer = 1;
      if (finisherFromEvents(snapshot.events, snapshot) && !this.reducedMotion) {
        this.flash = Math.max(this.flash, 0.6);
        this.flashColor = "#ffffff";
      }
      if (snapshot.events.some(({ type }) => type === "match-end")) this.gameSplash = 0;
    }
    const newEvents = snapshot.frame !== this.lastFrame ? snapshot.events : [];
    this.finisher = updateFinisher(this.finisher, newEvents, snapshot, realDt);
    this.lastFrame = snapshot.frame;
    if (this.gameSplash >= 0) this.gameSplash += realDt;
    snapshot = interp ? interpolateSnapshot(interp.prev, raw, interp.alpha) : raw;
    // the launch eases out of the hit-pause: the drawn body trails the real one by a smooth, shrinking lag
    const eased = snapshot.fighters.map((f) => { const o = this.hitFeel.easing(f.slot, raw.frame); return o.x || o.y ? { ...f, position: { x: f.position.x + o.x, y: f.position.y + o.y } } : f; });
    if (eased.some((f, i) => f !== snapshot.fighters[i])) snapshot = { ...snapshot, fighters: eased as unknown as GameSnapshot["fighters"] };
    this.prepareStage(snapshot.stage.id);
    this.updateCamera(snapshot, dt);
    // The punch-in only changes what is drawn this frame; the gameplay camera
    // keeps smoothing underneath and takes over again as the punch eases out.
    const gameplayCamera = this.camera;
    this.camera = this.finisherCamera(snapshot) ?? gameplayCamera;
    // blast frames: the camera punches in x1.06 and eases back over 10 f; the first 2 f drop the background and draw the fighters flat
    const punch = this.reducedMotion ? 1 : this.blast.punchZoom(raw.frame);
    if (punch !== 1) this.camera = { ...this.camera, zoom: this.camera.zoom * punch };
    this.blastFlat = settings.flashes > 0 && !this.reducedMotion ? this.blast.silhouette(raw.frame) : null;

    const shakePower = this.shake * settings.shake;
    const { x: shakeX, y: shakeY } = cameraShakeOffset(this.elapsed, shakePower + this.vfx.shakePx() * settings.shake);
    this.shake = Math.max(0, this.shake - dt * 42);
    this.flash = Math.max(0, this.flash - dt * 3.8);
    this.goTimer = Math.max(0, this.goTimer - dt);

    const ctx = this.context;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    const nativeStageReady = (!this.blastFlat && this.nativeStageRenderer?.render(
      snapshot.stage.id,
      this.camera,
      this.width,
      this.height,
      this.dpr,
      { x: shakeX, y: shakeY },
    )) || false;
    this.nativeStageShown = nativeStageReady;
    this.canvas.parentElement?.setAttribute(
      "data-stage-renderer",
      nativeStageReady ? "native-3d" : "fallback-2d",
    );
    const sceneReady = snapshot.stage.id === "isle" && this.scene.ready;
    ctx.save();
    ctx.translate(shakeX, shakeY);
    // the Isle is drawn from its layer list (stageScene.json), animated on the MATCH clock (frames / 60), never wall time
    if (this.blastFlat) { ctx.fillStyle = BLAST.bg; ctx.fillRect(-20, -20, this.width + 40, this.height + 40); }
    else if (sceneReady) this.scene.draw(ctx, this.sceneView(), snapshot.frame / 60, "back");
    else if (!nativeStageReady) this.drawStageFallback(snapshot);
    // blast frames 0-1: navy, wedges, burst, THEN the two silhouettes on top (drawWorld's flat branch)
    if (this.blastFlat) this.blast.draw(ctx, this.effectView(), raw.frame, true);
    this.drawWorld(snapshot, !nativeStageReady && !sceneReady);
    if (sceneReady && !this.blastFlat) this.scene.draw(ctx, this.sceneView(), snapshot.frame / 60, "front");
    if (!this.blastFlat) this.blast.draw(ctx, this.effectView(), raw.frame, settings.flashes > 0 && !this.reducedMotion);
    if (this.debugHitboxes) this.drawCollisionDebug(snapshot, this.debugHitboxes);
    this.drawCountdown(snapshot);
    this.drawGo();
    ctx.restore();
    this.drawGameSplash();

    if (this.flash > 0.005 && settings.flashes > 0) {
      ctx.save();
      ctx.globalAlpha = this.flash * settings.flashes * 0.45;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
    // the HUD is ALWAYS drawn last: nothing (a KO burst, a flash, the splash) sits over a plaque
    this.hud.draw(ctx, snapshot, this.width, this.height, this.elapsed);
    this.camera = gameplayCamera;
  }

  /** How strongly the finishing blow is presented right now (0 when none is). */
  private finisherStrength(): number {
    return this.finisher ? finisherWeight(this.finisher.elapsed, this.finisher.timing.seconds) : 0;
  }

  /** The gameplay camera pulled toward the launched fighter, or null when there is no punch-in. */
  private finisherCamera(snapshot: GameSnapshot): typeof this.camera | null {
    const weight = this.finisherStrength();
    if (!this.finisher || weight <= 0 || this.reducedMotion) return null;
    const target = snapshot.fighters[this.finisher.target];
    const base = this.camera;
    const zoom = base.zoom * (1 + (this.finisher.timing.zoom - 1) * weight);
    // Centre the fighter a little above the middle of the screen.
    const centeredY = target.position.y + (this.height * (CAMERA_SCREEN_ANCHOR_RATIO - 0.48)) / zoom;
    return clampCameraToBounds({
      x: base.x + (target.position.x - base.x) * weight,
      y: base.y + (centeredY - base.y) * weight,
      zoom,
    }, cameraRange(snapshot.stage.id, snapshot.stage.blastZone, this.nativeStageShown), this.width, this.height);
  }

  /** Dims the stage behind the fighters during a finishing blow. */
  private drawFinisherBackdrop(): void {
    const weight = this.finisherStrength();
    if (weight <= 0) return;
    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = 0.5 * weight;
    ctx.fillStyle = "#050b1c";
    ctx.fillRect(-this.width, -this.height, this.width * 3, this.height * 3);
    ctx.restore();
  }

  /** Speed lines bursting from the launched fighter, in the attacker's colour. */
  private drawFinisherLines(snapshot: GameSnapshot): void {
    const weight = this.finisherStrength();
    if (!this.finisher || weight <= 0 || this.reducedMotion) return;
    const target = snapshot.fighters[this.finisher.target];
    if (target.state === "ko" || target.respawnFrames > 0) return;
    const center = this.worldToScreen(target.position);
    const color = this.finisher.attacker === undefined ? "#ffffff" : SLOT_COLORS[this.finisher.attacker];
    const reach = Math.hypot(this.width, this.height);
    const ctx = this.context;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let index = 0; index < 28; index += 1) {
      // Fixed angles and lengths per line, so the burst holds still.
      const angle = (index / 28) * Math.PI * 2 + Math.sin(index * 12.9898) * 0.09;
      const inner = 70 + ((index * 37) % 50);
      const width = 2 + ((index * 7) % 5);
      ctx.globalAlpha = weight * (index % 3 === 0 ? 0.7 : 0.4);
      ctx.strokeStyle = index % 3 === 0 ? color : "#ffffff";
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(center.x + Math.cos(angle) * inner, center.y + Math.sin(angle) * inner);
      ctx.lineTo(center.x + Math.cos(angle) * reach, center.y + Math.sin(angle) * reach);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawGameSplash(): void {
    if (this.gameSplash < 0 || this.gameSplash > GAME_SPLASH_SECONDS) return;
    const t = this.gameSplash;
    // Slams in from large, holds, then fades in the last quarter second.
    const scale = t < 0.18 ? 2.4 - (t / 0.18) * 1.4 : 1 + Math.max(0, 0.04 - (t - 0.18) * 0.1);
    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = clamp((GAME_SPLASH_SECONDS - t) / 0.25, 0, 1) * clamp(t / 0.06, 0, 1);
    ctx.translate(this.width / 2, this.height * 0.42);
    ctx.scale(scale, scale);
    ctx.rotate(-0.06);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const size = Math.round(clamp(this.width * 0.15, 96, 220));
    ctx.font = `italic 950 ${size}px Impact, Haettenschweiler, sans-serif`;
    ctx.lineJoin = "round";
    ctx.lineWidth = size * 0.12;
    ctx.strokeStyle = "#0b1020";
    ctx.shadowColor = "rgba(255, 70, 40, 0.85)";
    ctx.shadowBlur = 36;
    ctx.strokeText("GAME!", 0, 0);
    ctx.shadowBlur = 0;
    const fill = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
    fill.addColorStop(0, "#fff6c2");
    fill.addColorStop(0.5, "#ffd23a");
    fill.addColorStop(1, "#ff7a1a");
    ctx.fillStyle = fill;
    ctx.fillText("GAME!", 0, 0);
    ctx.restore();
  }

  private readonly resize = (): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth || 1600);
    this.height = Math.max(240, rect.height || window.innerHeight || 900);
    this.dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  };

  private updateCamera(snapshot: GameSnapshot, dt: number): void {
    // Knockoff Isle: frame both fighters AND the main platform (knockoffCamera.ts), eased, clamped inside the blast-zone bounds.
    const bounds = cameraRange(snapshot.stage.id, snapshot.stage.blastZone, this.nativeStageShown);
    const target = knockoffCameraTarget(
      snapshot.fighters,
      mainPlatformFrame(snapshot.stage.platforms),
      this.width,
      this.height,
    );
    const bounded = clampCameraToBounds(target, bounds, this.width, this.height);
    if (!this.cameraPrimed || snapshot.events.some(({ type }) => type === "respawn")) {
      this.camera = { ...bounded };
      this.cameraPrimed = true;
      return;
    }
    this.camera = clampCameraToBounds(
      stepKnockoffCamera(this.camera, bounded, dt, this.width, this.height),
      bounds,
      this.width,
      this.height,
    );
  }

  /** Pass the engine's live hitboxes to draw the collision overlay, or null to hide it. */
  setDebugHitboxes(hitboxes: readonly DebugHitbox[] | null): void {
    this.debugHitboxes = hitboxes;
  }

  private drawCollisionDebug(snapshot: GameSnapshot, hitboxes: readonly DebugHitbox[]): void {
    const ctx = this.context;
    const zoom = this.camera.zoom;
    ctx.save();
    ctx.lineWidth = 2;
    for (const fighter of snapshot.fighters) {
      if (fighter.state === "ko" || fighter.respawnFrames > 0) continue;
      const profile = fighterHurtboxProfile(
        fighter.size,
        fighter.statusEffect === "bury" ? "crouch" : fighter.state,
      );
      const center = this.worldToScreen({
        x: fighter.position.x,
        y: fighter.position.y + profile.centerOffsetY,
      });
      drawHurtboxCapsule(ctx, {
        x: center.x,
        y: center.y,
        radius: profile.radius * zoom,
        segment: Math.max(0, profile.halfHeight - profile.radius) * zoom,
      }, fighter);
      const feet = this.worldToScreen(fighter.position);
      drawOriginMarker(ctx, feet.x, feet.y);
    }
    for (const hitbox of hitboxes) {
      const center = this.worldToScreen(hitbox.position);
      drawHitboxCircle(ctx, center.x, center.y, hitbox.radius * zoom, hitbox.kind);
    }
    ctx.restore();
  }

  private worldToScreen(position: Vec2): Vec2 {
    return {
      x: this.width / 2 + (position.x - this.camera.x) * this.camera.zoom,
      // The calibrated art origin is the visible fighting surface. Keeping it
      // near the vertical centre makes the supplied stage itself the arena,
      // rather than a backdrop behind a second synthetic platform.
      y: this.height * CAMERA_SCREEN_ANCHOR_RATIO -
        (position.y - this.camera.y) * this.camera.zoom,
    };
  }

  private drawStageFallback(snapshot: GameSnapshot): void {
    const ctx = this.context;
    const backdrop = this.stageBackdrops.get(snapshot.stage.id);
    // 2D stages draw their backdrop in world space with the arena (drawStage).
    const art = this.stageArt.get(snapshot.stage.id);
    if (art?.complete && art.naturalWidth > 0 && backdrop?.complete && backdrop.naturalWidth > 0) return;
    if (backdrop?.complete && backdrop.naturalWidth > 0 && backdrop.naturalHeight > 0) {
      const sourceAspect = backdrop.naturalWidth / backdrop.naturalHeight;
      const viewportAspect = this.width / this.height;
      let sourceX = 0;
      let sourceY = 0;
      let sourceWidth = backdrop.naturalWidth;
      let sourceHeight = backdrop.naturalHeight;
      if (sourceAspect > viewportAspect) {
        sourceWidth = sourceHeight * viewportAspect;
        sourceX = (backdrop.naturalWidth - sourceWidth) / 2;
      } else {
        sourceHeight = sourceWidth / viewportAspect;
        sourceY = (backdrop.naturalHeight - sourceHeight) / 2;
      }
      ctx.drawImage(
        backdrop,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        this.width,
        this.height,
      );
      return;
    }
    const definition = getStageDefinition(snapshot.stage.id);
    const fallback = ctx.createLinearGradient(0, 0, 0, this.height);
    fallback.addColorStop(0, definition.colors.body);
    fallback.addColorStop(1, definition.colors.shadow);
    ctx.fillStyle = fallback;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawWorld(snapshot: GameSnapshot, drawFlattenedStage = true): void {
    if (this.blastFlat) { for (const fighter of snapshot.fighters) this.drawFighter(fighter); return; }
    if (drawFlattenedStage) this.drawStage(snapshot);
    // Over 2D art and 3D scenes alike: these parts are not in the stage art.
    for (const hazard of snapshot.stage.hazards) this.drawHazard(hazard);
    for (const platform of snapshot.stage.platforms) {
      if (platform.motion) this.drawMovingPlatform(snapshot.stage.id, platform);
    }
    this.drawFinisherBackdrop();
    this.vfx.drawBehind(this.context, this.effectView());
    const dim = this.vfx.dimAmount();
    if (dim > 0) {
      // the impact frame: everything but the fighters and the weapons goes dark
      this.context.save();
      this.context.fillStyle = `rgba(20,16,24,${dim})`;
      this.context.fillRect(-20, -20, this.width + 40, this.height + 40);
      this.context.restore();
    }
    for (const item of snapshot.items) this.drawItem(item);
    this.weaponLayer.draw(this.context, snapshot, (p) => this.worldToScreen(p), this.camera.zoom, this.elapsed);
    for (const projectile of snapshot.projectiles) this.drawProjectile(projectile);
    for (const image of this.vfx.afterImages(snapshot)) {
      const f = snapshot.fighters[image.slot]!;
      this.drawFighter({ ...f, position: { x: image.x, y: image.y }, hitTint: null }, image.alpha);
    }
    for (const fighter of snapshot.fighters) this.drawFighter(fighter);
    this.vfx.drawFront(this.context, this.effectView());
    this.drawFinisherLines(snapshot);
    this.drawOffscreenIndicators(snapshot);
  }

  private sceneView(): { width: number; height: number; camera: { x: number; y: number; zoom: number } } {
    return { width: this.width, height: this.height, camera: this.camera };
  }

  private effectView(): VfxView {
    return {
      worldToScreen: (position) => this.worldToScreen(position),
      zoom: this.camera.zoom,
      width: this.width,
      height: this.height,
    };
  }

  private drawStage(snapshot: GameSnapshot): void {
    const ctx = this.context;
    const definition = getStageDefinition(snapshot.stage.id);
    const art = this.stageArt.get(snapshot.stage.id);
    if (!art?.complete || art.naturalWidth <= 0) return;

    const topLeftWorld = stagePixelToWorld(snapshot.stage.id, { x: 0, y: 0 });
    const topLeft = this.worldToScreen(topLeftWorld);
    const width = definition.art.width * definition.art.worldUnitsPerPixel * this.camera.zoom;
    const height = definition.art.height * definition.art.worldUnitsPerPixel * this.camera.zoom;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // The world beyond the arena: the stage's backdrop (the same scene
    // without the stage) in world space, mirrored tile by tile sideways and
    // with its top and bottom rows carried on, so the scene continues with no
    // seam however far the camera goes. Mirroring never duplicates the arena.
    const backdrop = this.stageBackdrops.get(snapshot.stage.id);
    const tileWorldWidth = definition.art.width * definition.art.worldUnitsPerPixel;
    if (backdrop?.complete && backdrop.naturalWidth > 0) {
      const viewLeftWorld = this.camera.x - (this.width / 2 + STAGE_EDGE_MARGIN_PX) / this.camera.zoom;
      const viewRightWorld = this.camera.x + (this.width / 2 + STAGE_EDGE_MARGIN_PX) / this.camera.zoom;
      const first = Math.floor((viewLeftWorld - topLeftWorld.x) / tileWorldWidth);
      const last = Math.floor((viewRightWorld - topLeftWorld.x) / tileWorldWidth);
      for (let tile = first; tile <= last; tile += 1) {
        // Tile 0 is the arena's place; the arena covers it completely.
        if (tile === 0) continue;
        this.drawWorldTile(backdrop, topLeft.x + tile * width, topLeft.y, width, height, tile % 2 !== 0, true);
      }
    }
    // The arena once, at its calibrated place. Its top row matches the
    // backdrop's; its bottom row continues the stage's body downward.
    this.drawWorldTile(art, topLeft.x, topLeft.y, width, height, false, true);
    ctx.restore();
  }

  /**
   * Draws one stage image at a screen rectangle, optionally mirrored, and
   * carries its bottom row (and, for backdrops, its top row) on to the edges
   * of the screen.
   */
  private drawWorldTile(
    image: HTMLImageElement,
    x: number,
    y: number,
    width: number,
    height: number,
    mirrored: boolean,
    extendTop: boolean,
  ): void {
    const ctx = this.context;
    const margin = STAGE_EDGE_MARGIN_PX;
    ctx.save();
    if (mirrored) {
      ctx.translate(x + width, 0);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(x, 0);
    }
    // One pixel of overlap hides hairline gaps between neighbouring tiles.
    ctx.drawImage(image, -0.5, y, width + 1, height);
    if (extendTop && y > -margin) {
      ctx.drawImage(image, 0, 0, image.naturalWidth, 1, -0.5, -margin, width + 1, y + margin + 1);
    }
    const bottom = y + height;
    if (bottom < this.height + margin) {
      ctx.drawImage(
        image, 0, image.naturalHeight - 1, image.naturalWidth, 1,
        -0.5, bottom - 1, width + 1, this.height + margin - bottom + 1,
      );
    }
    ctx.restore();
  }

  /** World rectangle (centre and size) to a screen rectangle. */
  private worldRect(x: number, y: number, width: number, height: number) {
    const topLeft = this.worldToScreen({ x: x - width / 2, y: y + height / 2 });
    return { x: topLeft.x, y: topLeft.y, width: width * this.camera.zoom, height: height * this.camera.zoom };
  }

  /**
   * Idle: faint emitter caps, so players learn where hazards are. Warning: a
   * pulsing outline that fills in. Active: a glowing beam in the hazard colour.
   */
  private drawHazard(hazard: StageHazardSnapshot): void {
    const ctx = this.context;
    const { x, y, width, height } = hazard.area;
    const rect = this.worldRect(x, y, width, height);
    const vertical = height >= width;
    const cap = Math.max(4, 8 * this.camera.zoom);
    ctx.save();
    ctx.fillStyle = hazard.color;
    ctx.globalAlpha = 0.45;
    if (vertical) {
      ctx.fillRect(rect.x - cap * 0.25, rect.y - cap, rect.width + cap * 0.5, cap);
      ctx.fillRect(rect.x - cap * 0.25, rect.y + rect.height, rect.width + cap * 0.5, cap);
    } else {
      ctx.fillRect(rect.x - cap, rect.y - cap * 0.25, cap, rect.height + cap * 0.5);
      ctx.fillRect(rect.x + rect.width, rect.y - cap * 0.25, cap, rect.height + cap * 0.5);
    }
    if (hazard.state === "warning") {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 18);
      ctx.globalAlpha = 0.08 + hazard.progress * 0.2;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.globalAlpha = 0.45 + pulse * 0.45;
      ctx.strokeStyle = hazard.color;
      ctx.lineWidth = Math.max(2, 3 * this.camera.zoom);
      ctx.setLineDash([10 * this.camera.zoom, 8 * this.camera.zoom]);
      ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
    } else if (hazard.state === "active") {
      const flicker = 0.85 + 0.15 * Math.sin(this.elapsed * 60);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.55 * flicker;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      // A bright core along the zone's long axis.
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.5 * flicker;
      if (vertical) ctx.fillRect(rect.x + rect.width * 0.35, rect.y, rect.width * 0.3, rect.height);
      else ctx.fillRect(rect.x, rect.y + rect.height * 0.35, rect.width, rect.height * 0.3);
    }
    ctx.restore();
  }

  /** The pack's sprite at the arena's pixel scale, or a slab in the stage colours. */
  private drawMovingPlatform(stage: StageId, platform: PlatformSnapshot): void {
    const ctx = this.context;
    const definition = getStageDefinition(stage);
    const sprite = platform.motion?.spriteUrl ? this.platformSprites.get(platform.motion.spriteUrl) : undefined;
    const surfaceY = platform.y + platform.height / 2;
    if (sprite?.complete && sprite.naturalWidth > 0) {
      const scale = definition.art.worldUnitsPerPixel;
      const width = sprite.naturalWidth * scale;
      const height = sprite.naturalHeight * scale;
      const rect = this.worldRect(platform.x, surfaceY - height / 2, width, height);
      ctx.drawImage(sprite, rect.x, rect.y, rect.width, rect.height);
      return;
    }
    const rect = this.worldRect(platform.x, platform.y, platform.width, platform.height);
    const lip = Math.max(2, 5 * this.camera.zoom);
    ctx.save();
    ctx.fillStyle = definition.colors.shadow;
    ctx.fillRect(rect.x + lip, rect.y + lip, rect.width, rect.height);
    ctx.fillStyle = definition.colors.body;
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.fillStyle = definition.colors.surface;
    ctx.fillRect(rect.x, rect.y, rect.width, Math.min(rect.height, lip * 1.6));
    ctx.fillStyle = definition.colors.edge;
    ctx.fillRect(rect.x, rect.y, rect.width, Math.max(1.5, lip * 0.5));
    ctx.restore();
  }

  private drawFighter(fighter: FighterSnapshot, ghostAlpha?: number): void {
    if (ghostAlpha === undefined && fighter.respawnFrames > 0 && Math.floor(fighter.respawnFrames / 4) % 2 === 0) return;
    const screen = this.worldToScreen(fighter.position);
    // hit-pause: the victim vibrates along the hit (hitfeel.ts); the drawn place of the fighter is what wall SMOOTH reads
    if (ghostAlpha === undefined) {
      const shake = this.hitFeel.shake(fighter.slot, this.simFrame, fighter.hitTint !== null);
      screen.x += shake.x; screen.y += shake.y;
      this.lastFighterScreen[fighter.slot] = { x: screen.x, y: screen.y };
    }
    const flat = this.blastFlat;
    const palette = PALETTES[fighter.fighter];
    const scale = this.camera.zoom;
    const hurt = fighter.hitstunFrames > 0;
    const buried = fighter.statusEffect === "bury" && fighter.hitstunFrames > 0;
    const attacking = fighter.currentMove !== null;
    const atlasAnimation = this.characterSprites.usesAtlasAnimations();
    const bob = !atlasAnimation && fighter.grounded && !attacking
      ? Math.sin(this.elapsed * 5 + fighter.slot) * 2
      : 0;
    const lean = atlasAnimation ? 0 : clamp(fighter.velocity.x / 18, -0.25, 0.25);

    const ctx = this.context;
    ctx.save();
    // the 50% ghost of a spot dodge, the invulnerable flicker of a respawn (2 s), the after-images' own alpha
    const invulnerableFlicker = fighter.invulnerableFrames > 0 && fighter.state !== "dodge" && Math.floor(fighter.invulnerableFrames / 4) % 2 === 0 ? 0.35 : 1;
    ctx.globalAlpha = (ghostAlpha ?? 1) * this.vfx.fighterAlpha(fighter) * invulnerableFlicker;
    ctx.translate(screen.x, screen.y + bob * scale);
    ctx.scale(fighter.facing * scale, scale);
    if (ghostAlpha === undefined && !flat) this.drawFighterGroundShadow(fighter, atlasAnimation);
    if (buried) {
      ctx.save();
      ctx.scale(fighter.facing, 1);
      ctx.fillStyle = "rgba(65, 48, 34, .72)";
      ctx.beginPath();
      ctx.ellipse(0, fighter.size.height * 0.46, fighter.size.width * 0.58, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.translate(0, fighter.size.height * 0.28);
      ctx.scale(1, 0.68);
    }
    ctx.rotate(
      fighter.visualRotation +
      lean +
      (hurt && !buried ? Math.sin(this.elapsed * 40) * 0.08 : 0),
    );

    if (!flat) this.drawActiveItemEffects(fighter);
    if (fighter.shield > 0 && fighter.state === "shield") this.drawShield(fighter, palette);
    this.drawCharacterModel(fighter, palette);
    if (!flat) this.drawHeldItem(fighter);

    if (fighter.charge > 0.15 && !flat) {
      const glow = clamp(fighter.charge, 0.15, 1);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.35 + glow * 0.55;
      ctx.beginPath();
      ctx.arc(12, -4, 54 + Math.sin(this.elapsed * 16) * 4, -1.3, 1.35);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The contact shadow under a grounded fighter (art/stage_layout.json: an ellipse, NAVY at 25%, it is in no PNG). */
  private drawFighterGroundShadow(fighter: FighterSnapshot, atlasAnimation: boolean): void {
    if (!fighter.grounded) return;
    const ctx = this.context;
    ctx.save();
    ctx.scale(fighter.facing, 1);
    ctx.translate(0, fighterShadowOffset(fighter.size.height, atlasAnimation));
    ctx.fillStyle = "rgba(35,48,77,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 1, fighter.size.height * 0.4, fighter.size.height * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawActiveItemEffects(fighter: FighterSnapshot): void {
    const effects = fighter.activeEffects;
    const rings: string[] = [];
    if (effects.damageMultiplier > 1) rings.push("#ff513f");
    if (effects.speedMultiplier > 1) rings.push("#ffe455");
    if (effects.speedMultiplier < 1) rings.push("#75aaff");
    if (effects.defenseMultiplier < 1) rings.push("#d8e2ed");
    if (effects.projectileShieldFrames > 0) rings.push("#ffbd38");
    if (rings.length === 0) return;

    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = 0.62;
    rings.forEach((color, index) => {
      const radius = 48 + index * 7 + Math.sin(this.elapsed * 5 + index) * 2;
      ctx.strokeStyle = color;
      ctx.lineWidth = index === rings.length - 1 ? 3 : 2;
      ctx.setLineDash([12 + index * 2, 8]);
      ctx.lineDashOffset = -this.elapsed * (26 + index * 7);
      ctx.beginPath();
      ctx.ellipse(0, -3, radius, radius * 1.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  private drawCharacterModel(fighter: FighterSnapshot, palette: Palette): void {
    const frame = this.characterSprites.frameFor(fighter, this.elapsed);
    if (frame) {
      this.drawAnimatedCharacterSprite(fighter, frame);
      return;
    }
    this.drawFallbackFighter(fighter, palette);
  }

  private drawAnimatedCharacterSprite(
    fighter: FighterSnapshot,
    frame: ResolvedCharacterFrame,
  ): void {
    const ctx = this.context;
    const sprite = frame.image;
    const remote = frame.source === "remote";
    const localProfile = CHARACTER_RENDER_PROFILES[fighter.fighter];
    const sourceFrame = frame.sourceRect ?? {
      x: 0,
      y: 0,
      width: sprite.naturalWidth,
      height: sprite.naturalHeight,
    };
    const remotePixelScale = spritePixelScale(fighter.fighter);
    const footOffset = fighterArtFootOffset(fighter.size.height, remote);
    const remoteReference = remote
      ? this.referenceBoundsForSprite(sprite, sourceFrame)
      : null;
    const profile = remote
      ? {
          crop: sourceFrame,
          width: sourceFrame.width * remotePixelScale,
          height: sourceFrame.height * remotePixelScale,
          x: frame.trimOffset
            ? (frame.trimOffset.x - PACK_DATA.cell / 2) * remotePixelScale
            : -(sourceFrame.width * remotePixelScale) / 2,
          // round 4A: an AIR row stands on its hip anchor (the clip's constant lift), every other row on the frame's own sole
          y: frame.anchorY !== undefined
            ? footOffset - frame.anchorY * remotePixelScale
            : remoteReference
              ? footOffset - (remoteReference.y + remoteReference.height) * remotePixelScale
              : footOffset - sourceFrame.height * remotePixelScale,
        }
      : localProfile;

    ctx.save();
    // Correct the authored source basis before the outer world-facing transform.
    if (remote && frame.sourceFacing === "left") ctx.scale(-1, 1);
    const drawSpriteFrame = (): void => {
      if (profile.crop) {
        if (remote && this.drawAtlasSpriteFrame(
          sprite,
          profile.crop,
          profile,
        )) return;
        ctx.drawImage(
          sprite,
          profile.crop.x,
          profile.crop.y,
          profile.crop.width,
          profile.crop.height,
          profile.x,
          profile.y,
          profile.width,
          profile.height,
        );
      } else {
        ctx.drawImage(sprite, profile.x, profile.y, profile.width, profile.height);
      }
    };
    drawSpriteFrame();
    ctx.filter = "none";
    // Round 2 grey-box: the weapon pack swap shows as a tint of the weapon's colour (the real packs carry the weapon in the art).
    // The hit tint: the victim's sprite goes solid white on a light hit, the damage colour on a heavy one, for its hit-pause frames.
    if (this.blastFlat) {
      // blast frames 0-1: flat silhouettes, CREAM victim over INK attacker
      const victim = fighter.slot === this.blastFlat.victim;
      const rim = victim ? BLAST.rim.victim : BLAST.rim.attacker, rimPx = rim.px / Math.max(0.01, this.camera.zoom);
      for (let a = 0; a < 8; a += 1) this.drawSilhouette(sprite, profile, rim.color === "INK" ? "#141018" : "#F2E6C9", 1, Math.cos(a * Math.PI / 4) * rimPx, Math.sin(a * Math.PI / 4) * rimPx);
      this.drawSilhouette(sprite, profile, victim ? "#F2E6C9" : "#141018", 1);
    } else if (fighter.hitTint) {
      this.drawSilhouette(sprite, profile, fighter.hitTint === "light" ? "#ffffff" : damageColor(fighter.percent), 1);
    }
    ctx.restore();
  }

  /** The sprite's cell painted one solid colour (source-in on an offscreen canvas), over the sprite just drawn. */
  private drawSilhouette(
    sprite: HTMLImageElement,
    profile: Readonly<{ crop?: Readonly<{ x: number; y: number; width: number; height: number }>; x: number; y: number; width: number; height: number }>,
    color: string,
    alpha: number,
    dx = 0,
    dy = 0,
  ): void {
    const crop = profile.crop;
    if (!crop) return;
    const canvas = this.tintCanvas ?? (this.tintCanvas = document.createElement("canvas"));
    canvas.width = Math.max(1, Math.ceil(crop.width));
    canvas.height = Math.max(1, Math.ceil(crop.height));
    const t = canvas.getContext("2d");
    if (!t) return;
    t.clearRect(0, 0, canvas.width, canvas.height);
    t.drawImage(sprite, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = color;
    t.fillRect(0, 0, canvas.width, canvas.height);
    const ctx = this.context;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(canvas, profile.x + dx, profile.y + dy, profile.width, profile.height);
    ctx.restore();
  }

  private drawAtlasSpriteFrame(
    sprite: HTMLImageElement,
    crop: Readonly<{ x: number; y: number; width: number; height: number }>,
    profile: Readonly<{ x: number; y: number; width: number; height: number }>,
  ): boolean {
    const context = this.atlasFrameContext;
    if (
      !context ||
      !Number.isFinite(crop.width) ||
      !Number.isFinite(crop.height) ||
      crop.width <= 0 ||
      crop.height <= 0
    ) return false;
    const frameWidth = Math.ceil(crop.width);
    const frameHeight = Math.ceil(crop.height);
    if (this.atlasFrameCanvas.width !== frameWidth) this.atlasFrameCanvas.width = frameWidth;
    if (this.atlasFrameCanvas.height !== frameHeight) this.atlasFrameCanvas.height = frameHeight;
    context.resetTransform();
    context.globalAlpha = 1;
    context.filter = "none";
    context.clearRect(0, 0, frameWidth, frameHeight);
    // `copy` also replaces fully transparent source pixels. Together with the
    // full-buffer clear, this prevents pixels from the previous atlas cell
    // leaking into the next atlas frame when the backing size is unchanged.
    context.globalCompositeOperation = "copy";
    context.drawImage(
      sprite,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      frameWidth,
      frameHeight,
    );
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
    this.context.drawImage(
      this.atlasFrameCanvas,
      profile.x,
      profile.y,
      profile.width,
      profile.height,
    );
    return true;
  }

  private referenceBoundsForSprite(
    sprite: HTMLImageElement,
    source: SpriteBounds,
  ): SpriteBounds | null {
    const cacheKey = `${source.x}:${source.y}:${source.width}:${source.height}`;
    const spriteCache = this.spriteBounds.get(sprite);
    if (spriteCache?.has(cacheKey)) return spriteCache.get(cacheKey) ?? null;
    const context = this.spriteSampleContext;
    if (!context || source.width <= 0 || source.height <= 0) return null;
    if (this.spriteSampleCanvas.width !== source.width) this.spriteSampleCanvas.width = source.width;
    if (this.spriteSampleCanvas.height !== source.height) this.spriteSampleCanvas.height = source.height;
    context.clearRect(0, 0, source.width, source.height);
    context.drawImage(
      sprite,
      source.x,
      source.y,
      source.width,
      source.height,
      0,
      0,
      source.width,
      source.height,
    );
    try {
      const pixels = context.getImageData(0, 0, source.width, source.height).data;
      const bounds = findOpaquePixelBounds(pixels, source.width, source.height);
      const cache = spriteCache ?? new Map<string, SpriteBounds | null>();
      cache.set(cacheKey, bounds);
      if (!spriteCache) this.spriteBounds.set(sprite, cache);
      return bounds;
    } catch {
      return null;
    }
  }


  private drawFallbackFighter(fighter: FighterSnapshot, palette: Palette): void {
    const ctx = this.context;
    const halfWidth = fighter.size.width * 0.42;
    const halfHeight = fighter.size.height * 0.48;
    ctx.save();
    ctx.fillStyle = palette.primary;
    ctx.strokeStyle = palette.dark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfWidth, halfHeight, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.secondary;
    ctx.beginPath();
    ctx.arc(halfWidth * 0.24, -halfHeight * 0.2, Math.max(5, halfWidth * 0.18), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawShield(fighter: FighterSnapshot, palette: Palette): void {
    const ctx = this.context;
    const strength = clamp(fighter.shield / 100, 0.2, 1);
    const radius = 56 * (0.72 + strength * 0.28);
    ctx.save();
    ctx.globalAlpha = 0.26 + strength * 0.3;
    const gradient = ctx.createRadialGradient(0, -8, 5, 0, -8, radius);
    gradient.addColorStop(0, "rgba(255,255,255,.8)");
    gradient.addColorStop(0.5, palette.accent);
    gradient.addColorStop(1, palette.primary);
    ctx.fillStyle = gradient;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -8, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawProjectile(projectile: ProjectileSnapshot): void {
    const raw = projectile as unknown as Record<string, unknown>;
    const position = raw.position as Vec2;
    if (!position) return;
    const screen = this.worldToScreen(position);
    const radius = Number(raw.radius ?? 15) * this.camera.zoom;
    const kind = String(raw.kind ?? raw.type ?? "energy");
    const slot = Number(raw.owner ?? raw.slot ?? 0) as PlayerSlot;
    const ctx = this.context;
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.shadowBlur = 24;
    ctx.shadowColor = kind.includes("electric") ? "#8cecff" : slot === 0 ? "#ff634f" : "#55ccff";
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.7);
    gradient.addColorStop(0, "#fffde6");
    gradient.addColorStop(0.38, kind.includes("electric") ? "#74ebff" : "#ffd44d");
    gradient.addColorStop(1, kind.includes("bomb") ? "#622650" : "rgba(255,77,55,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawItem(item: ItemSnapshot): void {
    const screen = this.worldToScreen(item.position);
    const definition = ITEM_DEFINITIONS[item.kind];
    const image = this.itemArt.get(item.kind);
    const ctx = this.context;
    ctx.save();
    const bob = item.mode === "trap" ? 0 : Math.sin(this.elapsed * 4 + item.position.x) * 5;
    ctx.translate(screen.x, screen.y + bob);
    if (item.mode !== "trap") ctx.rotate(this.elapsed * (item.mode === "thrown" ? 3.4 : 0.7));
    const size = item.mode === "trap" ? 52 : 48;
    ctx.shadowColor = definition.color;
    ctx.shadowBlur = item.mode === "trap" ? 10 : 20;
    if (image?.complete && image.naturalWidth > 0) {
      ctx.drawImage(image, -size / 2, -size / 2, size, size);
    } else {
      ctx.fillStyle = definition.color;
      this.roundedRect(-size / 2, -size / 2, size, size, 9);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (item.mode === "trap") {
      ctx.strokeStyle = "rgba(255,255,255,.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawHeldItem(fighter: FighterSnapshot): void {
    const held = fighter.heldItem;
    if (!held) return;
    const image = this.itemArt.get(held.kind);
    const definition = ITEM_DEFINITIONS[held.kind];
    const ctx = this.context;
    ctx.save();
    ctx.translate(48, -10);
    ctx.rotate(Math.sin(this.elapsed * 4.5) * 0.08);
    ctx.shadowColor = definition.color;
    ctx.shadowBlur = 14;
    if (image?.complete && image.naturalWidth > 0) {
      ctx.drawImage(image, -21, -21, 42, 42);
    } else {
      ctx.fillStyle = definition.color;
      this.roundedRect(-18, -18, 36, 36, 8);
      ctx.fill();
    }
    ctx.restore();
  }

  /** The drop-in (no number), then 3, 2, 1 at one second a digit (60 sim frames each, measured), then GO. CREAM digits with an ink edge, SUN for 1 and GO. */
  private drawCountdown(snapshot: GameSnapshot): void {
    if (snapshot.phase !== "countdown") return;
    const seconds = Math.max(1, Math.ceil(snapshot.countdownFrames / 60));
    if (seconds > 3) return; // the first second is the drop-in
    const progress = (snapshot.countdownFrames % 60) / 60;
    const scale = 1 + progress * 0.35;
    const ctx = this.context;
    ctx.save();
    ctx.translate(this.width / 2, this.height * 0.3);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.min(1, 0.25 + (1 - progress) * 1.2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 18;
    ctx.strokeStyle = "#141018";
    ctx.font = `950 ${Math.round(this.height * 0.2)}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
    const label = String(seconds);
    ctx.strokeText(label, 0, 0);
    ctx.fillStyle = seconds === 1 ? "#F5C13D" : "#F2E6C9";
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }

  private drawGo(): void {
    if (this.goTimer <= 0) return;
    const progress = 1 - this.goTimer;
    const ctx = this.context;
    ctx.save();
    ctx.translate(this.width / 2, this.height * 0.3);
    ctx.scale(0.72 + progress * 0.75, 0.72 + progress * 0.75);
    ctx.globalAlpha = Math.min(1, this.goTimer * 2.5);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.font = `950 ${Math.round(this.height * 0.22)}px Impact, Haettenschweiler, "Arial Black", sans-serif`;
    ctx.lineWidth = 18;
    ctx.strokeStyle = "#141018";
    ctx.strokeText("GO!", 0, 0);
    ctx.fillStyle = "#F5C13D";
    ctx.fillText("GO!", 0, 0);
    ctx.restore();
  }

  /** The off-screen bubbles: a CREAM-edged circle at the nearest screen edge with the fighter's head and an arrow toward it (bubbles.ts decides who and where). */
  private drawOffscreenIndicators(snapshot: GameSnapshot): void {
    const bubbles = offscreenFighters({ width: this.width, height: this.height, camera: this.camera }, snapshot.fighters);
    this.lastBubbles = bubbles.map((b) => b.slot);
    const ctx = this.context;
    for (const b of bubbles) {
      const fighter = snapshot.fighters[b.slot]!;
      const color = SLOT_COLORS[fighter.slot];
      const r = 30;
      ctx.save();
      ctx.translate(b.x, b.y);
      // the arrow
      ctx.fillStyle = "#F2E6C9"; ctx.strokeStyle = "#141018"; ctx.lineWidth = 3; ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(Math.cos(b.angle) * (r + 16), Math.sin(b.angle) * (r + 16));
      ctx.lineTo(Math.cos(b.angle + 0.55) * (r + 2), Math.sin(b.angle + 0.55) * (r + 2));
      ctx.lineTo(Math.cos(b.angle - 0.55) * (r + 2), Math.sin(b.angle - 0.55) * (r + 2));
      ctx.closePath(); ctx.stroke(); ctx.fill();
      // the circle, the head
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = "#23304D"; ctx.fill();
      const head = this.hud.headFor(fighter.fighter);
      if (head) { ctx.save(); ctx.clip(); ctx.drawImage(head, -r, -r, r * 2, r * 2); ctx.restore(); }
      ctx.lineWidth = 4; ctx.strokeStyle = "#F2E6C9"; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke();
      ctx.restore();
    }
  }

  private roundedRect(x: number, y: number, width: number, height: number, radius: number): void {
    this.context.beginPath();
    this.context.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
  }

}
