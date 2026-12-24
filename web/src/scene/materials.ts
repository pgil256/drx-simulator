import { Mesh, MeshStandardMaterial, type Object3D } from 'three';

type Finish = { color: string; metalness: number; roughness: number };

const STEEL: Finish = { color: '#7f8a95', metalness: 0.5, roughness: 0.45 };
const ALUMINIUM: Finish = { color: '#a9b2bb', metalness: 0.55, roughness: 0.4 };
const FABRIC: Finish = { color: '#30373f', metalness: 0, roughness: 0.8 };
const TRIM: Finish = { color: '#566069', metalness: 0.1, roughness: 0.6 };
const BLUE: Finish = { color: '#0169b0', metalness: 0, roughness: 0.55 };

// The model's materials carry a colour only, which draws as bare metal: near black with nothing to
// reflect. These finishes replace them by name.
const FINISHES: Record<string, Finish> = {
  mat_0: STEEL,
  mat_1: ALUMINIUM,
  mat_2: BLUE,
  mat_3: TRIM,
  mat_4: FABRIC,
  mat_5: FABRIC,
  mat_6: TRIM,
  mat_7: FABRIC,
  mat_8: FABRIC,
  mat_9: FABRIC,
};

export function applyFinishes(root: Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const materials: unknown[] = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const material of materials) {
      if (!(material instanceof MeshStandardMaterial)) continue;
      const finish = FINISHES[material.name];
      if (!finish) continue;
      material.color.set(finish.color);
      material.metalness = finish.metalness;
      material.roughness = finish.roughness;
    }
  });
}
