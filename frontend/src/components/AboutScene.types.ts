export type Theme = 'light' | 'dark';

export type CameraState = {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
};

/**
 * Wide architectural framing on desktop: leaves the left reading column open
 * while placing both the workspace desk and the dumbbell rack clearly on the right.
 */
export const INITIAL_CAMERA: CameraState = {
  x: 5.4,
  y: 2.55,
  z: 9.2,
  lookX: 1.75,
  lookY: 0.7,
  lookZ: 0.05,
};

/**
 * Centered compact wide framing for mobile & tablet viewports.
 */
export const MOBILE_CAMERA: CameraState = {
  x: 3.55,
  y: 1.9,
  z: 5.9,
  lookX: 3.3,
  lookY: 0.68,
  lookZ: 0.08,
};

/**
 * Synchronized scroll keyframes: wide shot -> workspace & rack -> desk -> intimate detail.
 */
export const CAMERA_KEYFRAMES: readonly CameraState[] = [
  {
    x: 4.7,
    y: 2.1,
    z: 7.2,
    lookX: 1.7,
    lookY: 0.76,
    lookZ: 0.05,
  },
  {
    x: 3.55,
    y: 1.55,
    z: 4.85,
    lookX: 1.65,
    lookY: 0.84,
    lookZ: -0.08,
  },
  {
    x: 2.8,
    y: 1.25,
    z: 3.1,
    lookX: 1.9,
    lookY: 0.88,
    lookZ: -0.22,
  },
];
