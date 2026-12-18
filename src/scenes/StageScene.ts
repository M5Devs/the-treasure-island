import Phaser from 'phaser';
import { DESIGN_HEIGHT, DESIGN_WIDTH, SCENE_KEYS, STAGES_PER_ISLAND } from '../config/game';
import { createSea, type SeaLayer } from '../gfx/sea';
import { makeIconButton } from '../ui/button';
import { makePill } from '../ui/pill';
import { createLanguageButton, createSoundButton } from '../ui/toggles';
import { celebrate } from '../ui/celebration';
import { COLORS } from '../ui/theme';
import { digits, isRtl, t, textStyle, type TKey } from '../i18n';
import { recordResult, starsForMistakes, type IslandId } from '../core/progress';
import { sfx } from '../core/audio';

export interface StageCarry {
  stage?: number;
  round?: number;
  mistakes?: number;
}

/**
 * Shared shell for every island: sea background, HUD (back, title, stage pill,
 * language/sound toggles), feedback line, star scoring and the stage celebration.
 * Subclasses decide how a stage is played and call `completeStage()` when it ends.
 */
export abstract class StageScene extends Phaser.Scene {
  protected abstract readonly islandId: IslandId;
  protected abstract readonly islandNameKey: TKey;
  protected abstract readonly accent: number;

  protected stage = 1;
  protected mistakes = 0;
  protected locked = false;
  protected stageFinished = false;
  protected sea!: SeaLayer;
  protected roundLayer!: Phaser.GameObjects.Container;
  protected feedbackY = DESIGN_HEIGHT - 78;

  private stagePill?: Phaser.GameObjects.Container;
  private feedback?: Phaser.GameObjects.Text;

  protected constructor(key: string) {
    super({ key });
  }

  create(data?: StageCarry): void {
    this.stage = Phaser.Math.Clamp(Math.round(data?.stage ?? 1), 1, STAGES_PER_ISLAND);
    this.mistakes = data?.mistakes ?? 0;
    this.locked = false;
    this.stageFinished = false;
    this.sea = createSea(this);
    this.cameras.main.fadeIn(220, 4, 18, 31);
    this.prepare();
    this.buildHud();
    this.roundLayer = this.add.container(0, 0);
    this.startStage();
  }

  override update(time: number, delta: number): void {
    this.sea.update(time, delta);
  }

  /** Everything a scene needs to restart itself with the same progress. */
  protected carryState(): StageCarry {
    return { stage: this.stage, mistakes: this.mistakes };
  }

  private buildHud(): void {
    makeIconButton(this, {
      x: 64,
      y: 62,
      size: 64,
      icon: 'back',
      flip: isRtl(),
      name: 'hud:back',
      onClick: () => this.goMap(),
    });
    makePill(this, DESIGN_WIDTH / 2, 52, t(this.islandNameKey), {
      fill: this.accent,
      textColor: '#ffffff',
      fontSize: 30,
      height: 56,
      paddingX: 34,
    });
    createLanguageButton(this, DESIGN_WIDTH - 64, 62, () => this.restartStage());
    createSoundButton(this, DESIGN_WIDTH - 146, 62);
    this.updateHud();
  }

  /** Redraws the secondary HUD pill (stage / round counter). */
  protected updateHud(): void {
    this.stagePill?.destroy(true);
    this.stagePill = makePill(this, DESIGN_WIDTH / 2, 118, this.hudSubtitle(), {
      fill: COLORS.ink,
      fontSize: 22,
      height: 42,
      paddingX: 38,
    });
  }

  protected hudSubtitle(): string {
    return t('stage.label', { n: digits(this.stage) });
  }

  /** Hook for subclasses to deal their stage content once `stage` is known. */
  protected prepare(): void {}

  protected startStage(): void {
    this.buildRound();
  }

  protected buildRound(): void {}

  protected showFeedback(message: string, good: boolean): void {
    this.feedback?.destroy();
    this.feedback = this.add
      .text(DESIGN_WIDTH / 2, this.feedbackY, message, {
        ...textStyle(32, good ? '#d6ffc9' : '#ffd0c2'),
        stroke: '#06263a',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(600);
    this.feedback.setAlpha(0);
    this.tweens.add({ targets: this.feedback, alpha: 1, y: this.feedbackY - 8, duration: 160 });
  }

  protected clearFeedback(): void {
    this.feedback?.destroy();
    this.feedback = undefined;
  }

  protected completeStage(extraSubtitle?: string): void {
    if (this.stageFinished) return;
    this.stageFinished = true;
    this.locked = true;
    const stars = starsForMistakes(this.mistakes);
    recordResult(this.islandId, this.stage, stars);
    sfx.play('fanfare');

    const isLast = this.stage >= STAGES_PER_ISLAND;
    const subtitle = [t('game.stageDone', { n: digits(this.stage) }), t(this.islandNameKey), extraSubtitle]
      .filter(Boolean)
      .join(' — ');

    celebrate(this, {
      title: stars === 3 ? t('game.perfect') : t('game.wellDone'),
      subtitle,
      stars,
      starsLabel: t('game.starsEarned'),
      primaryLabel: isLast ? t('game.backToMap') : t('game.nextStage'),
      onPrimary: () => {
        if (isLast) this.goMap();
        else this.scene.restart({ stage: this.stage + 1 });
      },
      secondaryLabel: isLast ? t('game.playAgain') : t('game.backToMap'),
      onSecondary: () => {
        if (isLast) this.scene.restart({ stage: this.stage });
        else this.goMap();
      },
    });
  }

  protected goMap(): void {
    sfx.play('click');
    this.cameras.main.fadeOut(200, 4, 18, 31);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start(SCENE_KEYS.map);
    });
  }

  protected restartStage(): void {
    this.scene.restart(this.carryState());
  }
}
