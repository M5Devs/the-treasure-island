import Phaser from 'phaser';
import { getLang } from '../i18n';
import { sfx } from './audio';
import { loadProgress, totalStars, type Progress } from './progress';
import { getDifficulty, type Difficulty } from './settings';
import type { HitTarget } from '../ui/hitTargets';

export interface TiDebugState {
  scene: string | null;
  stage: number;
  round: number;
  total: number;
  lang: string;
  muted: boolean;
  ambient: boolean;
  difficulty: Difficulty;
  stars: number;
  progress: Progress;
}

export interface TiDebugTarget {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TiDebugApi {
  state(): TiDebugState;
  targets(): TiDebugTarget[];
  texts(): string[];
  answer(): string | null;
  hitTestAt(x: number, y: number): string[];
  data(key: string): unknown;
}

declare global {
  interface Window {
    __ti?: TiDebugApi;
    __tiGame?: Phaser.Game;
  }
}

export function installDebugHook(game: Phaser.Game): void {
  window.__tiGame = game;
  window.__ti = {
    state(): TiDebugState {
      const scene = game.scene.getScenes(true)[0];
      const progress = loadProgress();
      const staged = scene as unknown as { stage?: number; roundIndex?: number; totalRounds?: number } | undefined;
      return {
        scene: scene ? scene.scene.key : null,
        stage: typeof staged?.stage === 'number' ? staged.stage : 0,
        round: typeof staged?.roundIndex === 'number' ? staged.roundIndex : 0,
        total: typeof staged?.totalRounds === 'number' ? staged.totalRounds : 0,
        lang: getLang(),
        muted: sfx.isMuted(),
        ambient: sfx.isAmbientOn(),
        difficulty: getDifficulty(),
        stars: totalStars(progress),
        progress,
      };
    },
    texts(): string[] {
      const scene = game.scene.getScenes(true)[0];
      if (!scene) return [];
      const out: string[] = [];
      const walk = (node: Phaser.GameObjects.GameObject) => {
        if (node instanceof Phaser.GameObjects.Text) out.push(node.text);
        const container = node as Phaser.GameObjects.Container;
        if (Array.isArray(container.list)) container.list.forEach(walk);
      };
      scene.children.list.forEach(walk);
      return out;
    },
    answer(): string | null {
      const scene = game.scene.getScenes(true)[0];
      const value = scene?.data.get('tiAnswer');
      return typeof value === 'string' ? value : null;
    },
    hitTestAt(x: number, y: number): string[] {
      const scene = game.scene.getScenes(true)[0];
      if (!scene) return [];
      const pointer = scene.input.activePointer;
      const previous = { x: pointer.x, y: pointer.y };
      pointer.position.set(x, y);
      const hits = scene.input.hitTestPointer(pointer);
      pointer.position.set(previous.x, previous.y);
      const list = (scene.data.get('hitTargets') as HitTarget[] | undefined) ?? [];
      return list.filter((target) => hits.includes(target.object)).map((target) => target.name);
    },
    data(key: string): unknown {
      const scene = game.scene.getScenes(true)[0];
      return scene ? scene.data.get(key) : undefined;
    },
    targets(): TiDebugTarget[] {
      const scene = game.scene.getScenes(true)[0];
      if (!scene) return [];
      const list = (scene.data.get('hitTargets') as HitTarget[] | undefined) ?? [];
      return list
        .filter((target) => target.object.active)
        .map((target) => {
          const matrix = target.object.getWorldTransformMatrix();
          return {
            name: target.name,
            x: matrix.tx,
            y: matrix.ty,
            width: target.width,
            height: target.height,
          };
        });
    },
  };
}
