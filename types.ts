
export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface OrnamentData {
  chaosPosition: [number, number, number];
  targetPosition: [number, number, number];
  color: string;
  type: 'BALL' | 'GIFT' | 'LIGHT';
  weight: number; // For physics-like interpolation speed
  scale: number;
}

export interface AppState {
  treeState: TreeState;
  progress: number; // 0 for CHAOS, 1 for FORMED
}
