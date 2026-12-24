import { Vector3, type Vector3Tuple } from 'three';
import { Box, SquareArrowDown, SquareArrowRight, type LucideIcon } from 'lucide-react';

export type ViewId = 'three-quarter' | 'side' | 'overhead';

export type CameraPreset = {
  id: ViewId;
  label: string;
  icon: LucideIcon;
  /** From the machine towards the camera. */
  direction: Vector3Tuple;
};

type Box3Tuple = readonly [min: Vector3Tuple, max: Vector3Tuple];

/** What the machine takes up, in metres, with the tray well out. Measured from the model. */
const MACHINE_BOXES: readonly Box3Tuple[] = [
  [[-0.05, 0.36, -0.76], [0.56, 1.22, -0.02]], // seat
  [[-0.03, -0.114, -0.8], [0.54, 0.4, 0.52]], // frame and wheels
  [[-0.05, 0.1, -1.0], [0.58, 0.9, -0.75]], // push handle
  [[0.15, 0.2, 0.2], [0.42, 0.57, 1.03]], // tray
];
export const FLOOR_Y = -0.114;
export const MACHINE_CENTRE: Vector3Tuple = [0.26, 0.5, 0.02];
export const FIELD_OF_VIEW_DEG = 30;
/** Empty space kept round the machine, as a share of the picture. */
const MARGIN = 0.1;

export const CAMERA_PRESETS: readonly CameraPreset[] = [
  { id: 'three-quarter', label: 'Angle', icon: Box, direction: [0.7, 0.42, 0.85] },
  { id: 'side', label: 'Side', icon: SquareArrowRight, direction: [1, 0.12, 0] },
  { id: 'overhead', label: 'Above', icon: SquareArrowDown, direction: [0, 1, 0.12] },
];

export const MACHINE_CORNERS: readonly Vector3Tuple[] = MACHINE_BOXES.flatMap((box) =>
  [0, 1, 2, 3, 4, 5, 6, 7].map(
    (n) => [0, 1, 2].map((i) => box[(n >> i) & 1][i]) as Vector3Tuple,
  ),
);

/** Where the camera stands so the whole machine just fits a picture `aspect` wide for 1 high. */
export function cameraPosition(preset: CameraPreset, aspect: number): Vector3Tuple {
  const centre = new Vector3(...MACHINE_CENTRE);
  const back = new Vector3(...preset.direction).normalize();
  const across = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(across);
  const tanUp = Math.tan(((FIELD_OF_VIEW_DEG / 2) * Math.PI) / 180) * (1 - MARGIN);
  const tanAcross = tanUp * Math.max(aspect, 0.2);

  const distances = MACHINE_CORNERS.map((corner) => {
    const from = new Vector3(...corner).sub(centre);
    const needed = Math.max(Math.abs(from.dot(up)) / tanUp, Math.abs(from.dot(across)) / tanAcross);
    return from.dot(back) + needed;
  });
  return centre.addScaledVector(back, Math.max(...distances)).toArray();
}
