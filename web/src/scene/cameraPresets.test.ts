import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  CAMERA_PRESETS,
  FIELD_OF_VIEW_DEG,
  MACHINE_CENTRE,
  MACHINE_CORNERS,
  cameraPosition,
} from './cameraPresets';

describe.each(CAMERA_PRESETS)('$id view', (preset) => {
  it.each([
    ['a wide screen', 1.9],
    ['a square', 1],
    ['a phone', 0.6],
  ])('shows the whole machine, and fills the picture, on %s', (_, aspect) => {
    const camera = new PerspectiveCamera(FIELD_OF_VIEW_DEG, aspect, 0.1, 40);
    camera.position.set(...cameraPosition(preset, aspect));
    camera.lookAt(...MACHINE_CENTRE);
    camera.updateMatrixWorld();
    const reach = MACHINE_CORNERS.map((corner) => {
      const { x, y } = new Vector3(...corner).project(camera);
      return Math.max(Math.abs(x), Math.abs(y));
    });
    expect(Math.max(...reach)).toBeLessThanOrEqual(0.901);
    expect(Math.max(...reach)).toBeGreaterThan(0.89);
  });
});
