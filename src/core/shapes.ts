export type ShapeId = 'circle' | 'triangle' | 'square' | 'star' | 'diamond';

export const SHAPES: ShapeId[] = ['circle', 'triangle', 'square', 'star', 'diamond'];

/** Returns the local-space outline of a shape centred on (0,0). */
export function shapePoints(id: ShapeId, radius: number): Phaser.Geom.Point[] {
  const points: Phaser.Geom.Point[] = [];
  const push = (x: number, y: number) => points.push(new Phaser.Geom.Point(x, y));

  switch (id) {
    case 'circle': {
      const steps = 40;
      for (let i = 0; i < steps; i += 1) {
        const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
        push(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      break;
    }
    case 'triangle': {
      for (let i = 0; i < 3; i += 1) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        push(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      break;
    }
    case 'square': {
      const half = radius * 0.82;
      push(-half, -half);
      push(half, -half);
      push(half, half);
      push(-half, half);
      break;
    }
    case 'star': {
      const inner = radius * 0.45;
      for (let i = 0; i < 10; i += 1) {
        const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? radius : inner;
        push(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      break;
    }
    case 'diamond': {
      push(0, -radius);
      push(radius * 0.8, 0);
      push(0, radius);
      push(-radius * 0.8, 0);
      break;
    }
  }
  return points;
}
