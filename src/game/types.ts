export type GameState =
  | 'TITLE_MENU'
  | 'READY'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER_SLEEP'
  | 'VICTORY_GOLDEN_TOILET';

export type GameMode = 'WHOS_THE_BEST' | 'UNLIMITED';

export type StageIndex = 0 | 1 | 2 | 3;

export interface StageDefinition {
  index: StageIndex;
  name: string;
  shortName: string;
  subtitle: string;
  speedMultiplier: number;
  gapRatio: number;
  isDark: boolean;
}

export const OBSTACLES_PER_STAGE = 12;
export const CAMPAIGN_TOTAL_OBSTACLES = OBSTACLES_PER_STAGE * 4; // 48 obstacles for Hardcore Who's the Best

export const STAGES: StageDefinition[] = [
  {
    index: 0,
    name: 'New York High-Rises',
    shortName: 'New York',
    subtitle: 'Midtown Skyline',
    speedMultiplier: 1.0,
    gapRatio: 0.275,
    isDark: false,
  },
  {
    index: 1,
    name: 'The White House',
    shortName: 'White House',
    subtitle: '1600 Pennsylvania Ave',
    speedMultiplier: 1.1,
    gapRatio: 0.26,
    isDark: false,
  },
  {
    index: 2,
    name: 'Silicon Valley',
    shortName: 'Silicon Valley',
    subtitle: 'Tech Campus Corridor',
    speedMultiplier: 1.2,
    gapRatio: 0.248,
    isDark: false,
  },
  {
    index: 3,
    name: 'Cryptic AI World',
    shortName: 'Cryptic AI',
    subtitle: 'Neural Mainframe Void',
    speedMultiplier: 1.3,
    gapRatio: 0.238,
    isDark: true,
  },
];

export type CharacterPose = 'fly' | 'boost' | 'sleep' | 'throne';

export interface PlayerEntity {
  x: number;
  y: number;
  vy: number;
  rotation: number;
  radius: number;
  boostTimer: number;
  pose: CharacterPose;
  sleepProgress: number;
  bobPhase: number;
}

export interface PaperStackObstacle {
  id: number;
  x: number;
  width: number;
  gapY: number;
  gapHeight: number;
  passed: boolean;
  seed: number;
  ordinal: number; // 1-based stack number
}

export interface FartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  isStinkLine?: boolean;
}

export interface SleepZParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  wobbleOffset: number;
}

export interface SkyBird {
  x: number;
  y: number;
  speed: number;
  scale: number;
  flapPhase: number;
  flapSpeed: number;
  tint: string;
}

export interface CodeColumn {
  x: number;
  y: number;
  speed: number;
  fontSize: number;
  length: number;
  chars: string[];
  opacity: number;
}

export interface CodeTicker {
  x: number;
  y: number;
  speed: number;
  text: string;
  fontSize: number;
  opacity: number;
}

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
}

export interface SavedRecords {
  unlimitedBest: number;
  campaignBest: number;
  campaignClears: number;
  muted: boolean;
}

export interface HudSnapshot {
  gameState: GameState;
  mode: GameMode;
  score: number;
  stageIndex: StageIndex;
  stageName: string;
  stageSubtitle: string;
  stageAnnouncement: string | null;
  records: SavedRecords;
  isNewBest: boolean;
}
