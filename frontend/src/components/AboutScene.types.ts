export type Theme = 'light' | 'dark';

export type CameraState = {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
};

export const INITIAL_CAMERA: CameraState = {
  x: 7.1,
  y: 3.2,
  z: 10,
  lookX: 2.65,
  lookY: 0.72,
  lookZ: 0,
};
